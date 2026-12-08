import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import type { JobListing } from '../types/jobs';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
// In-memory cache only (never store access tokens in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthCleared?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onAuthCleared?.();
    }
  });
};

export const googleSignInForSheets = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Google Sheets access token.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getSheetsAccessToken = (): string | null => cachedAccessToken;

export const googleSignOut = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

export const SHEET_HEADERS = [
  'id',
  'slug',
  'title',
  'organization',
  'category',
  'subcategory',
  'location',
  'postedDate',
  'deadline',
  'salary',
  'vacancies',
  'qualification',
  'experience',
  'jobType',
  'summary',
  'description',
  'requirements',
  'howToApply',
  'applyUrl',
  'logoType',
  'isFeatured',
  'isPopular',
  'status',
];

export function jobToSheetRow(job: JobListing): string[] {
  return [
    job.id,
    job.slug,
    job.title,
    job.organization,
    job.category,
    job.subcategory,
    job.location,
    job.postedDate,
    job.deadline,
    job.salary,
    job.vacancies,
    job.qualification,
    job.experience,
    job.jobType,
    job.summary,
    job.description,
    job.requirements.join(' | '),
    job.howToApply.join(' | '),
    job.applyUrl,
    job.logoType,
    job.isFeatured ? 'true' : 'false',
    job.isPopular ? 'true' : 'false',
    job.status,
  ];
}

export async function getSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string
): Promise<{ title: string; sheetTitles: string[] }> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=properties.title,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || 'Unable to inspect Google Sheet metadata.');
  }
  const data = (await res.json()) as {
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };
  return {
    title: data.properties?.title || 'Pakistan Job Finder Sheet',
    sheetTitles: (data.sheets || [])
      .map((s) => s.properties?.title || '')
      .filter(Boolean),
  };
}

export async function readSpreadsheetRows(
  spreadsheetId: string,
  sheetTitle: string,
  accessToken: string
): Promise<string[][]> {
  const range = `${sheetTitle}!A1:W500`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || 'Failed to read spreadsheet rows.');
  }
  const data = (await res.json()) as { values?: string[][] };
  return data.values || [];
}

export async function createJobFinderSpreadsheet(
  accessToken: string,
  initialJobs: JobListing[]
): Promise<{ spreadsheetId: string; spreadsheetUrl: string; sheetTitle: string }> {
  const sheetTitle = 'Jobs';
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: 'Pakistan Job Finder – Live Jobs Database',
      },
      sheets: [
        {
          properties: {
            title: sheetTitle,
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err?.error?.message || 'Failed to create Google Sheet.');
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
  };

  await writeJobsToSpreadsheet(
    created.spreadsheetId,
    sheetTitle,
    initialJobs,
    accessToken
  );

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl: created.spreadsheetUrl,
    sheetTitle,
  };
}

export async function writeJobsToSpreadsheet(
  spreadsheetId: string,
  sheetTitle: string,
  jobs: JobListing[],
  accessToken: string
): Promise<void> {
  const values = [SHEET_HEADERS, ...jobs.map(jobToSheetRow)];

  // Clear existing range first so deleted jobs don't linger
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`${sheetTitle}!A1:W500`)}:clear`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`${sheetTitle}!A1`)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );

  if (!updateRes.ok) {
    const err = await updateRes.json().catch(() => ({}));
    throw new Error(err?.error?.message || 'Failed to update Google Sheet.');
  }
}
