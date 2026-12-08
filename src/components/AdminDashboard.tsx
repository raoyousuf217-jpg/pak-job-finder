import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  createJobFinderSpreadsheet,
  getSheetsAccessToken,
  getSpreadsheetMetadata,
  googleSignInForSheets,
  googleSignOut,
  initGoogleAuth,
  readSpreadsheetRows,
  writeJobsToSpreadsheet,
} from '../lib/googleSheetsAuth';
import type {
  JobAlertSubscriber,
  JobCategory,
  JobListing,
  JobLogoType,
  PublicSheetConfig,
} from '../types/jobs';

interface AdminDashboardProps {
  jobs: JobListing[];
  sheetConfig: PublicSheetConfig;
  onJobsUpdated: () => Promise<void>;
  onOpenJob: (slug: string) => void;
}

interface ConfirmModalState {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

const EMPTY_FORM: {
  title: string;
  organization: string;
  category: JobCategory;
  subcategory: string;
  location: string;
  postedDate: string;
  deadline: string;
  salary: string;
  vacancies: string;
  qualification: string;
  experience: string;
  jobType: string;
  summary: string;
  description: string;
  requirementsText: string;
  howToApplyText: string;
  applyUrl: string;
  logoType: JobLogoType;
  isFeatured: boolean;
  isPopular: boolean;
  status: 'active' | 'closed' | 'draft';
} = {
  title: '',
  organization: '',
  category: 'Govt Jobs',
  subcategory: 'Federal / Provincial',
  location: 'Across Pakistan',
  postedDate: new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date()),
  deadline: 'Dec 31, 2025',
  salary: 'PKR 75,000 – 160,000',
  vacancies: 'Multiple Posts',
  qualification: 'Bachelor / Master (16 Years)',
  experience: '0 – 3 Years',
  jobType: 'Full-Time / Regular',
  summary: '',
  description: '',
  requirementsText: 'Pakistani citizenship with valid CNIC.\nRelevant qualification from HEC-recognized institution.',
  howToApplyText: 'Click Apply Now to open the official application portal.\nSubmit your application before the closing date.',
  applyUrl: 'https://',
  logoType: 'generic',
  isFeatured: true,
  isPopular: false,
  status: 'active',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  jobs,
  sheetConfig,
  onJobsUpdated,
  onOpenJob,
}) => {
  // In-memory Admin Bearer token (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [hasPasswordConfigured, setHasPasswordConfigured] = useState<boolean>(true);
  const [ownerEmailHint, setOwnerEmailHint] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState('');
  const [setupPasswordInput, setSetupPasswordInput] = useState('');

  // Google Sheets OAuth state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [sheetsToken, setSheetsToken] = useState<string | null>(getSheetsAccessToken());
  const [availableTabs, setAvailableTabs] = useState<string[]>([]);
  const [sheetInput, setSheetInput] = useState(sheetConfig.sheetUrl || sheetConfig.sheetId || '');
  const [sheetTab, setSheetTab] = useState(sheetConfig.sheetName || 'Jobs');

  const [subscribers, setSubscribers] = useState<JobAlertSubscriber[]>([]);
  const [activeTab, setActiveTab] = useState<'jobs' | 'sheets' | 'subscribers'>('sheets');
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [showJobForm, setShowJobForm] = useState(false);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);

  useEffect(() => {
    setSheetInput(sheetConfig.sheetUrl || sheetConfig.sheetId || '');
    setSheetTab(sheetConfig.sheetName || 'Jobs');
  }, [sheetConfig]);

  useEffect(() => {
    const checkStatus = async () => {
      const res = await fetch('/api/admin/status');
      const data = await res.json();
      setHasPasswordConfigured(Boolean(data.hasPasswordConfigured));
      setOwnerEmailHint(data.ownerEmailHint || '');
    };
    checkStatus();

    const unsub = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setSheetsToken(token);
      },
      () => {
        setGoogleUser(null);
        setSheetsToken(null);
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!adminToken) return;
    fetch('/api/admin/subscribers', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((r) => (r.ok ? r.json() : { subscribers: [] }))
      .then((d) => setSubscribers(d.subscribers || []))
      .catch(() => setSubscribers([]));
  }, [adminToken]);

  const handleGoogleLogin = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const result = await googleSignInForSheets();
      if (!result) return;
      setGoogleUser(result.user);
      setSheetsToken(result.accessToken);

      // Verify on server to obtain Admin session token
      const verifyRes = await fetch('/api/admin/google-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: result.accessToken }),
      });
      const data = await verifyRes.json();
      if (!verifyRes.ok) {
        setNotice({ type: 'error', text: data.error || 'Google account not authorized as admin.' });
      } else {
        setAdminToken(data.token);
        setAdminEmail(data.email);
        setNotice({ type: 'success', text: `Connected with Google (${data.email}) & Google Sheets ready!` });
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const endpoint = hasPasswordConfigured ? '/api/admin/login' : '/api/admin/setup-password';
      const payload = hasPasswordConfigured
        ? { password: passwordInput }
        : { password: setupPasswordInput };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'error', text: data.error || 'Authentication failed.' });
      } else {
        setAdminToken(data.token);
        setAdminEmail(data.email);
        setHasPasswordConfigured(true);
        setPasswordInput('');
        setSetupPasswordInput('');
        setNotice({ type: 'success', text: 'Signed in to Pakistan Job Finder Admin.' });
      }
    } catch {
      setNotice({ type: 'error', text: 'Network error during sign-in.' });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await googleSignOut();
    setAdminToken(null);
    setAdminEmail(null);
    setGoogleUser(null);
    setSheetsToken(null);
    setNotice(null);
  };

  const extractId = (val: string) => {
    const match = val.trim().match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{10,120})/);
    if (match) return match[1];
    return val.trim();
  };

  const handleInspectTabs = async () => {
    if (!sheetsToken) {
      setNotice({ type: 'error', text: 'Please Sign in with Google first to access your Google Sheets.' });
      return;
    }
    const id = extractId(sheetInput);
    if (!id) {
      setNotice({ type: 'error', text: 'Paste a Google Sheet URL or ID first.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const meta = await getSpreadsheetMetadata(id, sheetsToken);
      setAvailableTabs(meta.sheetTitles);
      if (meta.sheetTitles.length > 0 && !meta.sheetTitles.includes(sheetTab)) {
        setSheetTab(meta.sheetTitles[0]);
      }
      setNotice({
        type: 'success',
        text: `Connected to "${meta.title}" (${meta.sheetTitles.length} tab${meta.sheetTitles.length === 1 ? '' : 's'} found).`,
      });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to inspect sheet.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateNewSheet = async () => {
    if (!sheetsToken || !adminToken) {
      setNotice({ type: 'error', text: 'Click "Sign in with Google" first to create a spreadsheet in your Google account.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const created = await createJobFinderSpreadsheet(sheetsToken, jobs);
      setSheetInput(created.spreadsheetUrl);
      setSheetTab(created.sheetTitle);
      setAvailableTabs([created.sheetTitle]);

      await fetch('/api/admin/sheet-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          sheetIdOrUrl: created.spreadsheetId,
          sheetName: created.sheetTitle,
          autoSync: true,
        }),
      });
      await onJobsUpdated();
      setNotice({
        type: 'success',
        text: 'Created "Pakistan Job Finder – Live Jobs Database" in your Google Sheets with all current jobs!',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Could not create sheet.' });
    } finally {
      setBusy(false);
    }
  };

  const handlePullFromSheet = async () => {
    if (!adminToken) return;
    const id = extractId(sheetInput);
    if (!id) {
      setNotice({ type: 'error', text: 'Enter a Google Sheet URL or ID first.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      if (sheetsToken) {
        // Authenticated Google Sheets API read
        const meta = await getSpreadsheetMetadata(id, sheetsToken);
        const targetTab = meta.sheetTitles.includes(sheetTab) ? sheetTab : meta.sheetTitles[0] || 'Jobs';
        setAvailableTabs(meta.sheetTitles);
        setSheetTab(targetTab);
        const rows = await readSpreadsheetRows(id, targetTab, sheetsToken);
        const importRes = await fetch('/api/admin/import-rows', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            rows,
            sheetId: id,
            sheetName: targetTab,
            replaceSheetJobs: true,
          }),
        });
        const data = await importRes.json();
        if (!importRes.ok) throw new Error(data.error || 'Import failed.');
        await onJobsUpdated();
        setNotice({
          type: 'success',
          text: `Imported ${data.importedCount} job listings directly from "${meta.title}" (${targetTab})!`,
        });
      } else {
        // Public Google Sheet CSV sync fallback
        const res = await fetch('/api/admin/sync-public-sheet', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ sheetIdOrUrl: id, sheetName: sheetTab }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Public sync failed.');
        await onJobsUpdated();
        setNotice({
          type: 'success',
          text: `Synced ${data.importedCount} jobs from your public Google Sheet!`,
        });
      }
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Sync failed.' });
    } finally {
      setBusy(false);
    }
  };

  const requestPushToSheet = () => {
    if (!sheetsToken || !adminToken) {
      setNotice({ type: 'error', text: 'Please Sign in with Google first to update your Google Sheet.' });
      return;
    }
    const id = extractId(sheetInput);
    if (!id) {
      setNotice({ type: 'error', text: 'Connect or create a Google Sheet first.' });
      return;
    }
    setConfirmModal({
      title: 'Update Google Sheet with Current Jobs?',
      description: `This will overwrite rows in tab "${sheetTab}" of Google Sheet (${id}) with all ${jobs.length} current job listings from Pakistan Job Finder.`,
      confirmLabel: 'Confirm Update Sheet',
      onConfirm: async () => {
        await writeJobsToSpreadsheet(id, sheetTab, jobs, sheetsToken);
        await fetch('/api/admin/sheet-config', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ sheetIdOrUrl: id, sheetName: sheetTab, autoSync: true }),
        });
        await onJobsUpdated();
        setNotice({
          type: 'success',
          text: `Successfully updated Google Sheet tab "${sheetTab}" with ${jobs.length} jobs.`,
        });
      },
    });
  };

  const handleOpenCreateJob = () => {
    setEditingJobId(null);
    setFormState(EMPTY_FORM);
    setShowJobForm(true);
    setActiveTab('jobs');
  };

  const handleOpenEditJob = (job: JobListing) => {
    setEditingJobId(job.id);
    setFormState({
      title: job.title,
      organization: job.organization,
      category: job.category,
      subcategory: job.subcategory,
      location: job.location,
      postedDate: job.postedDate,
      deadline: job.deadline,
      salary: job.salary,
      vacancies: job.vacancies,
      qualification: job.qualification,
      experience: job.experience,
      jobType: job.jobType,
      summary: job.summary,
      description: job.description,
      requirementsText: job.requirements.join('\n'),
      howToApplyText: job.howToApply.join('\n'),
      applyUrl: job.applyUrl,
      logoType: job.logoType,
      isFeatured: job.isFeatured,
      isPopular: job.isPopular,
      status: job.status,
    });
    setShowJobForm(true);
    setActiveTab('jobs');
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setBusy(true);
    setNotice(null);
    try {
      const payload = {
        ...formState,
        requirements: formState.requirementsText.split('\n').map((s) => s.trim()).filter(Boolean),
        howToApply: formState.howToApplyText.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      const url = editingJobId ? `/api/admin/jobs/${editingJobId}` : '/api/admin/jobs';
      const method = editingJobId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save job.');

      await onJobsUpdated();
      setShowJobForm(false);
      setEditingJobId(null);
      setNotice({
        type: 'success',
        text: editingJobId
          ? 'Job updated! Remember to click "Push to Sheet" if syncing to Google Sheets.'
          : 'New job published live on Pakistan Job Finder!',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setBusy(false);
    }
  };

  const requestDeleteJob = (job: JobListing) => {
    if (!adminToken) return;
    setConfirmModal({
      title: 'Delete Job Listing?',
      description: `Are you sure you want to delete "${job.title}"? This removes it from the public job board immediately.`,
      confirmLabel: 'Delete Job',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/jobs/${job.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (!res.ok) throw new Error('Failed to delete job.');
        await onJobsUpdated();
        setNotice({ type: 'success', text: `Deleted "${job.title}".` });
      },
    });
  };

  const handleDownloadSubscribersCsv = () => {
    const csv = [
      'email,categories,subscribedAt',
      ...subscribers.map(
        (s) => `"${s.email}","${s.categories.join('; ')}","${s.subscribedAt}"`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pakistan-job-finder-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!adminToken) {
    return (
      <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)] max-w-2xl mx-auto">
        <div className="bg-[#085e2b] text-white px-5 py-3 flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5" />
          <h1 className="text-[19px] font-bold">Admin &amp; Google Sheets Job Manager</h1>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-[16px] font-bold text-[#141c17]">
              Sign in with Google to Manage Jobs &amp; Sync Google Sheets
            </h2>
            <p className="text-[13.5px] text-[#4c5952] mt-1">
              Connect your Google account ({ownerEmailHint || 'admin'}) to create, edit, and import
              Pakistan Job Finder listings directly from Google Sheets without editing any code.
            </p>

            <div className="mt-4">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={busy}
                className="gsi-material-button"
              >
                <div className="gsi-material-button-state" />
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">Sign in with Google</span>
                </div>
              </button>
            </div>
          </div>

          <div className="border-t border-[#e3eae5] pt-5">
            <h3 className="text-[14.5px] font-bold text-[#18211c] flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#085e2b]" />
              <span>
                {hasPasswordConfigured
                  ? 'Or Sign In with Admin Password'
                  : 'First-Run Setup: Claim Admin Password'}
              </span>
            </h3>
            <p className="text-[12.5px] text-[#55645c] mt-1">
              {hasPasswordConfigured
                ? 'Use your admin password for quick dashboard access (you can connect Google Sheets afterward).'
                : 'No admin password has been set yet. Create an 8+ character password to claim local admin access.'}
            </p>
            <form onSubmit={handlePasswordLogin} className="mt-3 flex flex-wrap gap-2">
              <input
                type="password"
                required
                minLength={hasPasswordConfigured ? 1 : 8}
                value={hasPasswordConfigured ? passwordInput : setupPasswordInput}
                onChange={(e) =>
                  hasPasswordConfigured
                    ? setPasswordInput(e.target.value)
                    : setSetupPasswordInput(e.target.value)
                }
                placeholder={
                  hasPasswordConfigured
                    ? 'Enter admin password'
                    : 'Set new admin password (min 8 chars)'
                }
                className="flex-1 min-w-[200px] px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {hasPasswordConfigured ? 'Sign In' : 'Claim Admin Access'}
              </button>
            </form>
          </div>

          {notice && (
            <div
              className={`p-3 rounded-md text-[13.5px] font-medium ${
                notice.type === 'success'
                  ? 'bg-[#eef6f1] text-[#085e2b] border border-[#bfd8c8]'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {notice.text}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Admin Top Summary Bar */}
      <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <div className="bg-[#085e2b] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[19px] font-bold">Admin &amp; Google Sheets Job Manager</h1>
            <div className="text-[12.5px] text-white/85">
              Signed in as {adminEmail}
              {googleUser ? ` · Google Sheets Connected (${googleUser.email})` : ''}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!sheetsToken && (
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={busy}
                className="gsi-material-button"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg viewBox="0 0 48 48" style={{ display: 'block' }}>
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">Connect Google Sheets</span>
                </div>
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenCreateJob}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#fde047] hover:bg-yellow-300 text-[#141c17] text-[13.5px] font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Job</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-white/15 hover:bg-white/25 text-white text-[13px] font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Admin Sub-tabs */}
        <div className="flex flex-wrap border-b border-[#e3eae5] bg-[#f5f9f6] px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('sheets')}
            className={`px-4 py-2 text-[13.5px] font-bold rounded-t-md border-b-2 cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'sheets'
                ? 'bg-white border-[#085e2b] text-[#085e2b]'
                : 'border-transparent text-[#4c5952] hover:text-[#18211c]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Google Sheets Sync</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 text-[13.5px] font-bold rounded-t-md border-b-2 cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'jobs'
                ? 'bg-white border-[#085e2b] text-[#085e2b]'
                : 'border-transparent text-[#4c5952] hover:text-[#18211c]'
            }`}
          >
            <span>Manage Jobs ({jobs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('subscribers')}
            className={`px-4 py-2 text-[13.5px] font-bold rounded-t-md border-b-2 cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'subscribers'
                ? 'bg-white border-[#085e2b] text-[#085e2b]'
                : 'border-transparent text-[#4c5952] hover:text-[#18211c]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Alert Subscribers ({subscribers.length})</span>
          </button>
        </div>

        {notice && (
          <div
            className={`mx-4 mt-4 p-3 rounded-md text-[13.5px] font-medium flex items-center gap-2 ${
              notice.type === 'success'
                ? 'bg-[#eef6f1] text-[#085e2b] border border-[#bfd8c8]'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {notice.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{notice.text}</span>
          </div>
        )}

        {/* TAB 1: GOOGLE SHEETS SYNC */}
        {activeTab === 'sheets' && (
          <div className="p-5 space-y-5">
            <div className="p-4 rounded-md bg-[#f6faf7] border border-[#d6e4dc] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-[16px] font-bold text-[#141c17]">
                  Add &amp; Edit Jobs in Google Sheets Without Touching Code
                </h2>
                <p className="text-[13.5px] text-[#4c5952] mt-1">
                  Create a pre-formatted Google Sheet in one click or paste an existing Google Sheet
                  link below. Add new job rows anytime from Google Sheets and click{' '}
                  <strong>Sync Jobs from Sheet</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateNewSheet}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[13.5px] font-bold whitespace-nowrap cursor-pointer disabled:opacity-60 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Job Sheet</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-3">
              <div>
                <label className="block text-[13px] font-semibold text-[#18211c] mb-1">
                  Google Sheet URL or Spreadsheet ID
                </label>
                <input
                  type="text"
                  value={sheetInput}
                  onChange={(e) => setSheetInput(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="w-full px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#18211c] mb-1">
                  Sheet Tab Name
                </label>
                {availableTabs.length > 0 ? (
                  <select
                    value={sheetTab}
                    onChange={(e) => setSheetTab(e.target.value)}
                    className="w-full px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
                  >
                    {availableTabs.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={sheetTab}
                    onChange={(e) => setSheetTab(e.target.value)}
                    placeholder="Jobs"
                    className="w-full px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {sheetsToken && (
                <button
                  type="button"
                  onClick={handleInspectTabs}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#0a6b33] text-[#085e2b] hover:bg-[#eef6f1] text-[13.5px] font-semibold cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Load Sheet Tabs</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePullFromSheet}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[13.5px] font-semibold cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>Sync Jobs from Sheet</span>
              </button>

              <button
                type="button"
                onClick={requestPushToSheet}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1f2933] hover:bg-[#111827] text-white text-[13.5px] font-semibold cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-4 h-4" />
                <span>Push Website Jobs to Sheet</span>
              </button>

              {sheetConfig.sheetUrl && (
                <a
                  href={sheetConfig.sheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-semibold text-[#085e2b] hover:underline"
                >
                  <span>Open Connected Sheet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="text-[12.5px] text-[#55645c] border-t border-[#e3eae5] pt-3">
              <strong>Expected Sheet Headers:</strong>{' '}
              <code>
                title, organization, category, location, postedDate, deadline, salary, vacancies,
                qualification, summary, description, applyUrl, isPopular, status
              </code>
              {sheetConfig.lastSyncedAt && (
                <div className="mt-1">
                  Last synced: {new Date(sheetConfig.lastSyncedAt).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE JOBS */}
        {activeTab === 'jobs' && (
          <div className="p-5 space-y-5">
            {showJobForm && (
              <form
                onSubmit={handleSaveJob}
                className="p-4 rounded-md bg-[#f7faf8] border border-[#cddad2] space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#dde6e0] pb-2">
                  <h2 className="text-[16px] font-bold text-[#141c17]">
                    {editingJobId ? 'Edit Job Listing' : 'Publish New Job Listing'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowJobForm(false)}
                    className="text-[#4c5952] hover:text-[#18211c] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">Job Title *</label>
                    <input
                      type="text"
                      required
                      value={formState.title}
                      onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                      placeholder="e.g., NADRA Registration Executive Jobs 2025"
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">
                      Organization / Department *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.organization}
                      onChange={(e) => setFormState({ ...formState, organization: e.target.value })}
                      placeholder="e.g., NADRA"
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">Category</label>
                    <select
                      value={formState.category}
                      onChange={(e) =>
                        setFormState({ ...formState, category: e.target.value as JobCategory })
                      }
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    >
                      <option value="Govt Jobs">Govt Jobs</option>
                      <option value="Private Jobs">Private Jobs</option>
                      <option value="Education Jobs">Education Jobs</option>
                      <option value="International Jobs">International Jobs</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">Location</label>
                    <input
                      type="text"
                      value={formState.location}
                      onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">Posted Date</label>
                    <input
                      type="text"
                      value={formState.postedDate}
                      onChange={(e) => setFormState({ ...formState, postedDate: e.target.value })}
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">
                      Last Date / Deadline
                    </label>
                    <input
                      type="text"
                      value={formState.deadline}
                      onChange={(e) => setFormState({ ...formState, deadline: e.target.value })}
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">
                      External Apply URL (https://) *
                    </label>
                    <input
                      type="url"
                      required
                      value={formState.applyUrl}
                      onChange={(e) => setFormState({ ...formState, applyUrl: e.target.value })}
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">Salary / Scale</label>
                    <input
                      type="text"
                      value={formState.salary}
                      onChange={(e) => setFormState({ ...formState, salary: e.target.value })}
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">Qualification</label>
                    <input
                      type="text"
                      value={formState.qualification}
                      onChange={(e) => setFormState({ ...formState, qualification: e.target.value })}
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1">Status</label>
                    <select
                      value={formState.status}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          status: e.target.value as 'active' | 'closed' | 'draft',
                        })
                      }
                      className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                    >
                      <option value="active">Active (Visible)</option>
                      <option value="draft">Draft (Hidden)</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">
                    One-Line Card Summary
                  </label>
                  <input
                    type="text"
                    value={formState.summary}
                    onChange={(e) => setFormState({ ...formState, summary: e.target.value })}
                    placeholder="e.g., NADRA is hiring talented professionals across Pakistan. Apply today!"
                    className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={formState.description}
                    onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                    className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <label className="inline-flex items-center gap-2 text-[13.5px] font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.isPopular}
                      onChange={(e) => setFormState({ ...formState, isPopular: e.target.checked })}
                    />
                    <span>Show in Popular Jobs sidebar</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-[13.5px] font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.isFeatured}
                      onChange={(e) => setFormState({ ...formState, isFeatured: e.target.checked })}
                    />
                    <span>Featured / Top Job</span>
                  </label>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingJobId ? 'Update Job' : 'Publish Job'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowJobForm(false)}
                    className="px-4 py-2 rounded-md border border-[#c8d4cd] text-[13.5px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto border border-[#e3eae5] rounded-md">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead className="bg-[#f4f8f5] text-[#18211c] border-b border-[#dde5e0]">
                  <tr>
                    <th className="py-2.5 px-3 font-bold">Job Title</th>
                    <th className="py-2.5 px-3 font-bold">Category</th>
                    <th className="py-2.5 px-3 font-bold">Location</th>
                    <th className="py-2.5 px-3 font-bold">Status</th>
                    <th className="py-2.5 px-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2ef]">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-[#fafcfb]">
                      <td className="py-2.5 px-3 font-semibold text-[#18211c]">
                        <button
                          type="button"
                          onClick={() => onOpenJob(job.slug)}
                          className="text-left hover:text-[#085e2b] cursor-pointer"
                        >
                          {job.title}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-[#4c5952]">{job.category}</td>
                      <td className="py-2.5 px-3 text-[#4c5952]">{job.location}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-[12px] font-semibold ${
                            job.status === 'active'
                              ? 'text-[#085e2b]'
                              : job.status === 'closed'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditJob(job)}
                          className="text-[#085e2b] hover:underline font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => requestDeleteJob(job)}
                          className="text-red-700 hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SUBSCRIBERS */}
        {activeTab === 'subscribers' && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13.5px] text-[#4c5952]">
                Job seekers who subscribed for daily Pakistan Job Alerts via the homepage sidebar.
              </p>
              {subscribers.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadSubscribersCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[13px] font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            {subscribers.length === 0 ? (
              <div className="p-6 text-center text-[14px] text-[#55645c] border border-dashed border-[#cdd6d0] rounded-md">
                No email subscribers recorded yet. Test the sidebar Subscribe box on the homepage!
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#e3eae5] rounded-md">
                <table className="w-full text-left border-collapse text-[13.5px]">
                  <thead className="bg-[#f4f8f5] border-b border-[#dde5e0]">
                    <tr>
                      <th className="py-2 px-3 font-bold">Email Address</th>
                      <th className="py-2 px-3 font-bold">Subscribed At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2ef]">
                    {subscribers.map((sub) => (
                      <tr key={sub.id}>
                        <td className="py-2 px-3 font-medium">{sub.email}</td>
                        <td className="py-2 px-3 text-[#4c5952] tabular-nums">
                          {new Date(sub.subscribedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Explicit Confirmation Modal for Mutating Operations */}
      {confirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-lg max-w-md w-full border border-[#d6ded9] shadow-xl overflow-hidden">
            <div className="bg-[#085e2b] text-white px-4 py-3 font-bold text-[16px]">
              {confirmModal.title}
            </div>
            <div className="p-5 text-[14px] text-[#2c3831] leading-relaxed">
              {confirmModal.description}
            </div>
            <div className="px-5 py-3 bg-[#f5f9f6] border-t border-[#e3eae5] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-md border border-[#c8d4cd] bg-white text-[13.5px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await confirmModal.onConfirm();
                  } catch (err) {
                    setNotice({
                      type: 'error',
                      text: err instanceof Error ? err.message : 'Action failed.',
                    });
                  } finally {
                    setBusy(false);
                    setConfirmModal(null);
                  }
                }}
                className="px-4 py-2 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[13.5px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Working...' : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
