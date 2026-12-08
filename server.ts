import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { SEED_CAREER_TIPS, SEED_JOBS, SEED_RESULTS } from './server/seedJobs.ts';
import type {
  JobAlertSubscriber,
  JobCategory,
  JobListing,
  JobLogoType,
  PublicSheetConfig,
} from './src/types/jobs.ts';

dotenv.config();

const PORT = 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const JOBS_FILE = path.resolve(DATA_DIR, 'jobs.json');
const SUBSCRIBERS_FILE = path.resolve(DATA_DIR, 'subscribers.json');
const SHEET_CONFIG_FILE = path.resolve(DATA_DIR, 'sheet-config.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'contact-messages.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const OWNER_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'raoyousuf217@gmail.com').trim().toLowerCase();

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw) as T;
    }
  } catch (err) {
    console.error(`Failed to read ${filePath}:`, err);
  }
  return fallback;
}

function writeJsonFile<T>(filePath: string, data: T): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Seed initial files if missing
if (!fs.existsSync(JOBS_FILE)) {
  writeJsonFile(JOBS_FILE, SEED_JOBS);
}
if (!fs.existsSync(SUBSCRIBERS_FILE)) {
  writeJsonFile(SUBSCRIBERS_FILE, []);
}
if (!fs.existsSync(SHEET_CONFIG_FILE)) {
  const defaultSheetConfig: PublicSheetConfig = {
    sheetId: '',
    sheetName: 'Jobs',
    sheetUrl: '',
    lastSyncedAt: null,
    autoSync: false,
  };
  writeJsonFile(SHEET_CONFIG_FILE, defaultSheetConfig);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

function sanitizeHttpUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return '';
}

function normalizeCategory(val: string): JobCategory {
  const lower = (val || '').toLowerCase();
  if (lower.includes('private')) return 'Private Jobs';
  if (lower.includes('edu') || lower.includes('teach') || lower.includes('school') || lower.includes('univ')) {
    return 'Education Jobs';
  }
  if (lower.includes('inter') || lower.includes('abroad') || lower.includes('dubai') || lower.includes('uae') || lower.includes('saudi')) {
    return 'International Jobs';
  }
  return 'Govt Jobs';
}

function normalizeLogoType(val: string, org: string): JobLogoType {
  const combined = `${val || ''} ${org || ''}`.toLowerCase();
  if (combined.includes('fpsc')) return 'fpsc';
  if (combined.includes('pia')) return 'pia';
  if (combined.includes('ppsc')) return 'ppsc';
  if (combined.includes('mes')) return 'mes';
  if (combined.includes('railway')) return 'railways';
  if (combined.includes('nadra')) return 'nadra';
  if (combined.includes('hec') || combined.includes('nust') || combined.includes('school') || combined.includes('educat')) return 'hec';
  if (combined.includes('bank') || combined.includes('hbl') || combined.includes('ubl') || combined.includes('mcb')) return 'banking';
  if (combined.includes('uae') || combined.includes('saudi') || combined.includes('oec') || combined.includes('qatar')) return 'international';
  if (combined.includes('tech') || combined.includes('soft') || combined.includes('it')) return 'tech';
  return 'generic';
}

function extractSheetId(input: string): string {
  const trimmed = (input || '').trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{10,120})/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9-_]{10,120}$/.test(trimmed)) return trimmed;
  return '';
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\r' && next === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }
  return rows;
}

function rowsToJobs(rows: string[][]): JobListing[] {
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));

  const colIndex = (...names: string[]): number => {
    for (const name of names) {
      const idx = headers.indexOf(name.toLowerCase().replace(/[^a-z0-9]/g, ''));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const titleIdx = colIndex('title', 'jobtitle', 'position');
  if (titleIdx === -1) return [];

  const getVal = (row: string[], ...names: string[]): string => {
    const idx = colIndex(...names);
    return idx !== -1 && row[idx] !== undefined ? String(row[idx]).trim() : '';
  };

  const parsedJobs: JobListing[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const title = getVal(row, 'title', 'jobtitle', 'position');
    if (!title) continue;

    const org = getVal(row, 'organization', 'department', 'company') || title;
    const rawApplyUrl = getVal(row, 'applyurl', 'applylink', 'link', 'url') || 'https://www.fpsc.gov.pk';
    const safeUrl = sanitizeHttpUrl(rawApplyUrl) || 'https://pakistanjobfinder.pk';
    const rawSlug = getVal(row, 'slug');
    const slug = rawSlug ? slugify(rawSlug) : slugify(title) || `job-${i}`;
    const id = getVal(row, 'id') || `sheet-${slug}`;
    const rawReq = getVal(row, 'requirements', 'eligibility');
    const rawHow = getVal(row, 'howtoapply', 'applysteps');
    const statusRaw = getVal(row, 'status').toLowerCase();
    const status: 'active' | 'closed' | 'draft' =
      statusRaw === 'closed' ? 'closed' : statusRaw === 'draft' ? 'draft' : 'active';

    parsedJobs.push({
      id,
      slug,
      title,
      organization: org,
      category: normalizeCategory(getVal(row, 'category', 'sector')),
      subcategory: getVal(row, 'subcategory', 'departmenttype') || 'General Recruitment',
      location: getVal(row, 'location', 'city', 'province') || 'Across Pakistan',
      postedDate: getVal(row, 'posteddate', 'date', 'published') || 'Dec 09, 2025',
      deadline: getVal(row, 'deadline', 'lastdate', 'closingdate') || 'Open Until Filled',
      salary: getVal(row, 'salary', 'payscale', 'bps') || 'Market Competitive / BPS Scale',
      vacancies: getVal(row, 'vacancies', 'posts') || 'Multiple Posts',
      qualification: getVal(row, 'qualification', 'education') || 'Graduate / Relevant Degree',
      experience: getVal(row, 'experience') || '0 – 3 Years',
      jobType: getVal(row, 'jobtype', 'type') || 'Full-Time',
      summary:
        getVal(row, 'summary', 'shortdescription') ||
        `${org} has announced new vacancies for ${title}. Apply online now!`,
      description:
        getVal(row, 'description', 'details') ||
        `${org} invites applications from eligible Pakistani candidates for ${title}. Review eligibility criteria and submit your application before the closing date.`,
      requirements: rawReq
        ? rawReq.split(/\||;|\n/).map((s) => s.trim()).filter(Boolean)
        : ['Pakistani citizenship with valid CNIC.', 'Relevant academic credentials from HEC-recognized institute.'],
      howToApply: rawHow
        ? rawHow.split(/\||;|\n/).map((s) => s.trim()).filter(Boolean)
        : ['Click the Apply Now button to visit the official recruitment portal.', 'Submit your online application before the closing date.'],
      applyUrl: safeUrl,
      logoType: normalizeLogoType(getVal(row, 'logotype', 'logo'), org),
      isFeatured: ['true', 'yes', '1'].includes(getVal(row, 'isfeatured', 'featured').toLowerCase()),
      isPopular: ['true', 'yes', '1'].includes(getVal(row, 'ispopular', 'popular').toLowerCase()),
      status,
      source: 'google-sheet',
      updatedAt: new Date().toISOString(),
    });
  }

  return parsedJobs;
}

// Admin credential helpers
interface StoredAdminAuth {
  passwordHash: string;
  salt: string;
  updatedAt: string;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function hasClaimedOrEnvAdminPassword(): boolean {
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0) {
    return true;
  }
  const stored = readJsonFile<StoredAdminAuth | null>(ADMIN_AUTH_FILE, null);
  return Boolean(stored?.passwordHash && stored?.salt);
}

function verifyAdminPassword(password: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    const a = Buffer.from(password);
    const b = Buffer.from(envPass);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const stored = readJsonFile<StoredAdminAuth | null>(ADMIN_AUTH_FILE, null);
  if (!stored?.passwordHash || !stored?.salt) return false;
  const candidate = Buffer.from(hashPassword(password, stored.salt), 'hex');
  const expected = Buffer.from(stored.passwordHash, 'hex');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function createAdminSessionToken(email: string): string {
  const payload = {
    email,
    role: 'admin',
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminSessionToken(token: string): { email: string } | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      email: string;
      role: string;
      exp: number;
    };
    if (!payload.exp || payload.exp < Date.now() || payload.role !== 'admin') return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verified = token ? verifyAdminSessionToken(token) : null;
  if (!verified) {
    res.status(401).json({ error: 'Admin authorization required.' });
    return;
  }
  (req as express.Request & { adminEmail?: string }).adminEmail = verified.email;
  next();
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectSeoIntoHtml(html: string, reqPath: string, origin: string): string {
  const jobs = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
  let title = 'Pakistan Job Finder – Latest Govt, Private & Education Jobs in Pakistan';
  let description =
    'Find your dream job in Pakistan. Browse verified FPSC, PPSC, government, private, education, and international job updates all in one place.';
  let jsonLd = '';

  if (reqPath.startsWith('/jobs/')) {
    const slug = reqPath.replace('/jobs/', '').split('/')[0];
    const job = jobs.find((j) => j.slug === slug || j.id === slug);
    if (job) {
      title = `${job.title} – Apply Online | Pakistan Job Finder`;
      description = `${job.summary} Location: ${job.location}. Last date: ${job.deadline}.`;
      const schemaObj = {
        '@context': 'https://schema.org/',
        '@type': 'JobPosting',
        title: job.title,
        description: job.description,
        datePosted: job.postedDate,
        validThrough: job.deadline,
        employmentType: job.jobType,
        hiringOrganization: {
          '@type': 'Organization',
          name: job.organization,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: job.location,
            addressCountry: 'PK',
          },
        },
      };
      jsonLd = `<script type="application/ld+json">${JSON.stringify(schemaObj).replace(/</g, '\\u003c')}</script>`;
    }
  } else if (reqPath.startsWith('/category/')) {
    const catSlug = reqPath.replace('/category/', '').split('/')[0];
    const map: Record<string, string> = {
      'govt-jobs': 'Latest Government Jobs in Pakistan 2025 – FPSC, PPSC, MES',
      'private-jobs': 'Latest Private Jobs in Pakistan 2025 – Aviation, Banking & IT',
      'education-jobs': 'Latest Education & Teaching Jobs in Pakistan 2025 – SED & HEC',
      'international-jobs': 'Latest International Jobs for Pakistanis 2025 – UAE & Saudi Arabia',
      'top-jobs': 'Top & Popular Jobs in Pakistan 2025 – Pakistan Job Finder',
    };
    if (map[catSlug]) {
      title = `${map[catSlug]} | Pakistan Job Finder`;
      description = `Browse verified ${map[catSlug]} with direct official application links on Pakistan Job Finder.`;
    }
  } else if (reqPath === '/results') {
    title = 'Exam Results & Merit Lists 2025 – FPSC, PPSC, NTS | Pakistan Job Finder';
    description = 'Check latest FPSC, PPSC, NTS, and HEC written results and merit lists across Pakistan.';
  } else if (reqPath === '/career-tips') {
    title = 'Career Tips & Exam Preparation Guides | Pakistan Job Finder';
    description = 'Read expert guides on FPSC/PPSC one-paper MCQs, ATS-friendly CVs, and government job interviews.';
  } else if (reqPath === '/admin') {
    title = 'Admin & Google Sheets Sync | Pakistan Job Finder';
    description = 'Manage Pakistan Job Finder listings and synchronize jobs directly with Google Sheets.';
  }

  const canonicalUrl = `${origin}${reqPath === '/' ? '/' : reqPath}`;
  let output = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  output = output.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  output = output.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  output = output.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  output = output.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  output = output.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  output = output.replace(
    '</head>',
    `  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />\n    ${jsonLd}\n  </head>`
  );
  return output;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'pakistan-job-finder' });
  });

  // Public Jobs API
  app.get('/api/jobs', (req, res) => {
    const jobs = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const location = String(req.query.location || '').trim().toLowerCase();
    const popular = String(req.query.popular || '').trim();
    const includeAll = String(req.query.includeAll || '').trim() === 'true';

    let filtered = includeAll ? jobs : jobs.filter((j) => j.status === 'active');

    if (category && category !== 'All') {
      filtered = filtered.filter((j) => j.category.toLowerCase() === category.toLowerCase());
    }
    if (location) {
      filtered = filtered.filter((j) => j.location.toLowerCase().includes(location));
    }
    if (popular === 'true') {
      filtered = filtered.filter((j) => j.isPopular);
    }
    if (q) {
      filtered = filtered.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.organization.toLowerCase().includes(q) ||
          j.summary.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q) ||
          j.subcategory.toLowerCase().includes(q)
      );
    }

    res.json({ jobs: filtered });
  });

  app.get('/api/jobs/:slug', (req, res) => {
    const jobs = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
    const param = req.params.slug;
    const job = jobs.find((j) => j.slug === param || j.id === param);
    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    res.json({ job });
  });

  app.get('/api/content', (_req, res) => {
    const sheetConfig = readJsonFile<PublicSheetConfig>(SHEET_CONFIG_FILE, {
      sheetId: '',
      sheetName: 'Jobs',
      sheetUrl: '',
      lastSyncedAt: null,
      autoSync: false,
    });
    res.json({
      results: SEED_RESULTS,
      careerTips: SEED_CAREER_TIPS,
      sheetConfig,
    });
  });

  // Job alert subscription
  app.post('/api/subscribe', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const categories = Array.isArray(req.body?.categories)
      ? req.body.categories.map((c: unknown) => String(c))
      : ['All Jobs'];

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const subscribers = readJsonFile<JobAlertSubscriber[]>(SUBSCRIBERS_FILE, []);
    const existing = subscribers.find((s) => s.email === email);
    if (existing) {
      existing.categories = categories;
      existing.subscribedAt = new Date().toISOString();
    } else {
      subscribers.unshift({
        id: `sub-${crypto.randomUUID()}`,
        email,
        categories,
        subscribedAt: new Date().toISOString(),
      });
    }
    writeJsonFile(SUBSCRIBERS_FILE, subscribers);
    res.json({ ok: true, message: 'Subscribed to daily Pakistan job alerts!' });
  });

  // Contact form
  app.post('/api/contact', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      res.status(400).json({ error: 'Please complete your name, valid email, and message.' });
      return;
    }

    const messages = readJsonFile<Array<Record<string, string>>>(MESSAGES_FILE, []);
    messages.unshift({
      id: crypto.randomUUID(),
      name,
      email,
      subject: subject || 'General Inquiry',
      message,
      receivedAt: new Date().toISOString(),
    });
    writeJsonFile(MESSAGES_FILE, messages);
    res.json({ ok: true, message: 'Your message has been sent to our editorial team.' });
  });

  // Admin auth status
  app.get('/api/admin/status', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = token ? verifyAdminSessionToken(token) : null;
    res.json({
      authenticated: Boolean(verified),
      adminEmail: verified?.email || null,
      hasPasswordConfigured: hasClaimedOrEnvAdminPassword(),
      ownerEmailHint: OWNER_ADMIN_EMAIL,
    });
  });

  // First-run password claim (only when no env password and no saved password exist)
  app.post('/api/admin/setup-password', (req, res) => {
    if (hasClaimedOrEnvAdminPassword()) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = String(req.body?.password || '');
    if (password.length < 8) {
      res.status(400).json({ error: 'Choose a password of at least 8 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    writeJsonFile<StoredAdminAuth>(ADMIN_AUTH_FILE, {
      passwordHash,
      salt,
      updatedAt: new Date().toISOString(),
    });
    const sessionToken = createAdminSessionToken(OWNER_ADMIN_EMAIL);
    res.json({ token: sessionToken, email: OWNER_ADMIN_EMAIL });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = String(req.body?.password || '');
    if (!password || !verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }
    const sessionToken = createAdminSessionToken(OWNER_ADMIN_EMAIL);
    res.json({ token: sessionToken, email: OWNER_ADMIN_EMAIL });
  });

  // Verify Google OAuth access token server-side via Google UserInfo API
  app.post('/api/admin/google-auth', async (req, res) => {
    const accessToken = String(req.body?.accessToken || '').trim();
    if (!accessToken) {
      res.status(400).json({ error: 'Google access token is required.' });
      return;
    }
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        res.status(401).json({ error: 'Unable to verify Google account token.' });
        return;
      }
      const userInfo = (await response.json()) as { email?: string; email_verified?: boolean };
      const email = (userInfo.email || '').trim().toLowerCase();
      if (!email || !userInfo.email_verified) {
        res.status(403).json({ error: 'Verified Google email is required.' });
        return;
      }
      if (OWNER_ADMIN_EMAIL && email !== OWNER_ADMIN_EMAIL) {
        res.status(403).json({
          error: `Signed in as ${email}. Admin access is restricted to ${OWNER_ADMIN_EMAIL}.`,
        });
        return;
      }
      const sessionToken = createAdminSessionToken(email);
      res.json({ token: sessionToken, email });
    } catch (err) {
      console.error('Google auth verification failed:', err);
      res.status(500).json({ error: 'Failed to verify Google sign-in.' });
    }
  });

  // Admin job CRUD
  app.post('/api/admin/jobs', requireAdmin, (req, res) => {
    const body = req.body as Partial<JobListing>;
    const title = String(body.title || '').trim();
    const organization = String(body.organization || '').trim();
    const applyUrl = sanitizeHttpUrl(String(body.applyUrl || ''));

    if (!title || !organization || !applyUrl) {
      res.status(400).json({
        error: 'Title, organization, and a valid https:// or http:// Apply URL are required.',
      });
      return;
    }

    const jobs = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
    const baseSlug = slugify(body.slug || title) || `job-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (jobs.some((j) => j.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    const newJob: JobListing = {
      id: `job-${crypto.randomUUID().slice(0, 8)}`,
      slug: uniqueSlug,
      title,
      organization,
      category: normalizeCategory(String(body.category || 'Govt Jobs')),
      subcategory: String(body.subcategory || 'General').trim(),
      location: String(body.location || 'Across Pakistan').trim(),
      postedDate: String(body.postedDate || 'Dec 09, 2025').trim(),
      deadline: String(body.deadline || 'Open Until Filled').trim(),
      salary: String(body.salary || 'Market Competitive').trim(),
      vacancies: String(body.vacancies || 'Multiple Posts').trim(),
      qualification: String(body.qualification || 'Bachelor / Relevant Degree').trim(),
      experience: String(body.experience || '0 – 3 Years').trim(),
      jobType: String(body.jobType || 'Full-Time').trim(),
      summary: String(body.summary || `${organization} is hiring. Apply online today!`).trim(),
      description: String(body.description || body.summary || `${organization} invites applications.`).trim(),
      requirements: Array.isArray(body.requirements) && body.requirements.length > 0
        ? body.requirements.map((r) => String(r).trim()).filter(Boolean)
        : ['Pakistani citizenship with valid CNIC.'],
      howToApply: Array.isArray(body.howToApply) && body.howToApply.length > 0
        ? body.howToApply.map((s) => String(s).trim()).filter(Boolean)
        : ['Click Apply Now to submit your application on the official portal.'],
      applyUrl,
      logoType: normalizeLogoType(String(body.logoType || ''), organization),
      isFeatured: Boolean(body.isFeatured),
      isPopular: Boolean(body.isPopular),
      status: body.status === 'closed' ? 'closed' : body.status === 'draft' ? 'draft' : 'active',
      source: 'manual',
      updatedAt: new Date().toISOString(),
    };

    jobs.unshift(newJob);
    writeJsonFile(JOBS_FILE, jobs);
    res.status(201).json({ job: newJob });
  });

  app.put('/api/admin/jobs/:id', requireAdmin, (req, res) => {
    const jobs = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
    const idx = jobs.findIndex((j) => j.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }

    const body = req.body as Partial<JobListing>;
    const nextApplyUrl = body.applyUrl ? sanitizeHttpUrl(String(body.applyUrl)) : jobs[idx].applyUrl;
    if (!nextApplyUrl) {
      res.status(400).json({ error: 'Apply URL must start with http:// or https://' });
      return;
    }

    jobs[idx] = {
      ...jobs[idx],
      title: body.title !== undefined ? String(body.title).trim() : jobs[idx].title,
      organization: body.organization !== undefined ? String(body.organization).trim() : jobs[idx].organization,
      category: body.category !== undefined ? normalizeCategory(String(body.category)) : jobs[idx].category,
      subcategory: body.subcategory !== undefined ? String(body.subcategory).trim() : jobs[idx].subcategory,
      location: body.location !== undefined ? String(body.location).trim() : jobs[idx].location,
      postedDate: body.postedDate !== undefined ? String(body.postedDate).trim() : jobs[idx].postedDate,
      deadline: body.deadline !== undefined ? String(body.deadline).trim() : jobs[idx].deadline,
      salary: body.salary !== undefined ? String(body.salary).trim() : jobs[idx].salary,
      vacancies: body.vacancies !== undefined ? String(body.vacancies).trim() : jobs[idx].vacancies,
      qualification: body.qualification !== undefined ? String(body.qualification).trim() : jobs[idx].qualification,
      experience: body.experience !== undefined ? String(body.experience).trim() : jobs[idx].experience,
      jobType: body.jobType !== undefined ? String(body.jobType).trim() : jobs[idx].jobType,
      summary: body.summary !== undefined ? String(body.summary).trim() : jobs[idx].summary,
      description: body.description !== undefined ? String(body.description).trim() : jobs[idx].description,
      requirements: Array.isArray(body.requirements)
        ? body.requirements.map((r) => String(r).trim()).filter(Boolean)
        : jobs[idx].requirements,
      howToApply: Array.isArray(body.howToApply)
        ? body.howToApply.map((s) => String(s).trim()).filter(Boolean)
        : jobs[idx].howToApply,
      applyUrl: nextApplyUrl,
      logoType: body.logoType !== undefined ? normalizeLogoType(String(body.logoType), jobs[idx].organization) : jobs[idx].logoType,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : jobs[idx].isFeatured,
      isPopular: body.isPopular !== undefined ? Boolean(body.isPopular) : jobs[idx].isPopular,
      status:
        body.status === 'closed' || body.status === 'draft' || body.status === 'active'
          ? body.status
          : jobs[idx].status,
      updatedAt: new Date().toISOString(),
    };

    writeJsonFile(JOBS_FILE, jobs);
    res.json({ job: jobs[idx] });
  });

  app.delete('/api/admin/jobs/:id', requireAdmin, (req, res) => {
    const jobs = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
    const filtered = jobs.filter((j) => j.id !== req.params.id);
    if (filtered.length === jobs.length) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }
    writeJsonFile(JOBS_FILE, filtered);
    res.json({ ok: true });
  });

  // Save Google Sheet config
  app.post('/api/admin/sheet-config', requireAdmin, (req, res) => {
    const sheetInput = String(req.body?.sheetIdOrUrl || '').trim();
    const sheetName = String(req.body?.sheetName || 'Jobs').trim() || 'Jobs';
    const autoSync = Boolean(req.body?.autoSync);
    const sheetId = sheetInput ? extractSheetId(sheetInput) : '';

    if (sheetInput && !sheetId) {
      res.status(400).json({ error: 'Invalid Google Sheet URL or ID.' });
      return;
    }

    const existing = readJsonFile<PublicSheetConfig>(SHEET_CONFIG_FILE, {
      sheetId: '',
      sheetName: 'Jobs',
      sheetUrl: '',
      lastSyncedAt: null,
      autoSync: false,
    });

    const updated: PublicSheetConfig = {
      sheetId,
      sheetName,
      sheetUrl: sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit` : '',
      lastSyncedAt: existing.lastSyncedAt,
      autoSync,
    };
    writeJsonFile(SHEET_CONFIG_FILE, updated);
    res.json({ sheetConfig: updated });
  });

  // Sync from public Google Sheet CSV feed (hardcoded docs.google.com host, SSRF-safe)
  app.post('/api/admin/sync-public-sheet', requireAdmin, async (req, res) => {
    const sheetInput = String(req.body?.sheetIdOrUrl || '').trim();
    const sheetName = String(req.body?.sheetName || 'Jobs').trim() || 'Jobs';
    const saved = readJsonFile<PublicSheetConfig>(SHEET_CONFIG_FILE, {
      sheetId: '',
      sheetName: 'Jobs',
      sheetUrl: '',
      lastSyncedAt: null,
      autoSync: false,
    });
    const sheetId = sheetInput ? extractSheetId(sheetInput) : saved.sheetId;
    if (!sheetId || !/^[a-zA-Z0-9-_]{10,120}$/.test(sheetId)) {
      res.status(400).json({ error: 'Provide a valid Google Sheet ID or URL first.' });
      return;
    }

    try {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
      const response = await fetch(csvUrl);
      if (!response.ok) {
        res.status(400).json({
          error:
            'Could not read the public Google Sheet. Ensure Link Sharing is set to "Anyone with the link can view" or use Google Sign-In API Sync.',
        });
        return;
      }
      const csvText = await response.text();
      if (csvText.trim().startsWith('<!DOCTYPE html') || csvText.includes('ServiceLogin')) {
        res.status(400).json({
          error:
            'This Google Sheet is private. Share it as "Anyone with the link can view" or connect with Sign in with Google.',
        });
        return;
      }

      const rows = parseCsvRows(csvText);
      const sheetJobs = rowsToJobs(rows);
      if (sheetJobs.length === 0) {
        res.status(400).json({
          error: 'No valid job rows found. Make sure the first row has headers like title, organization, category, location, applyUrl.',
        });
        return;
      }

      const existing = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
      const manualOnly = existing.filter((j) => j.source !== 'google-sheet' && !sheetJobs.some((s) => s.slug === j.slug));
      const merged = [...sheetJobs, ...manualOnly];
      writeJsonFile(JOBS_FILE, merged);

      const updatedConfig: PublicSheetConfig = {
        sheetId,
        sheetName,
        sheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
        lastSyncedAt: new Date().toISOString(),
        autoSync: saved.autoSync,
      };
      writeJsonFile(SHEET_CONFIG_FILE, updatedConfig);

      res.json({ importedCount: sheetJobs.length, jobs: merged, sheetConfig: updatedConfig });
    } catch (err) {
      console.error('Public sheet sync error:', err);
      res.status(500).json({ error: 'Failed to fetch data from Google Sheets.' });
    }
  });

  // Import rows retrieved via authenticated Google Sheets API from Admin client
  app.post('/api/admin/import-rows', requireAdmin, (req, res) => {
    const rows = req.body?.rows as string[][];
    const sheetId = extractSheetId(String(req.body?.sheetId || ''));
    const sheetName = String(req.body?.sheetName || 'Jobs').trim() || 'Jobs';
    const replaceSheetJobs = Boolean(req.body?.replaceSheetJobs);

    if (!Array.isArray(rows) || rows.length < 2) {
      res.status(400).json({ error: 'Spreadsheet has no data rows to import.' });
      return;
    }

    const parsed = rowsToJobs(rows);
    if (parsed.length === 0) {
      res.status(400).json({ error: 'Missing required "title" header column in spreadsheet.' });
      return;
    }

    const existing = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS);
    let merged: JobListing[];
    if (replaceSheetJobs) {
      const manual = existing.filter((j) => j.source !== 'google-sheet' && !parsed.some((p) => p.slug === j.slug));
      merged = [...parsed, ...manual];
    } else {
      const parsedSlugs = new Set(parsed.map((p) => p.slug));
      merged = [...parsed, ...existing.filter((j) => !parsedSlugs.has(j.slug))];
    }

    writeJsonFile(JOBS_FILE, merged);

    const saved = readJsonFile<PublicSheetConfig>(SHEET_CONFIG_FILE, {
      sheetId: '',
      sheetName: 'Jobs',
      sheetUrl: '',
      lastSyncedAt: null,
      autoSync: false,
    });
    const updatedConfig: PublicSheetConfig = {
      sheetId: sheetId || saved.sheetId,
      sheetName,
      sheetUrl: sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit` : saved.sheetUrl,
      lastSyncedAt: new Date().toISOString(),
      autoSync: saved.autoSync,
    };
    writeJsonFile(SHEET_CONFIG_FILE, updatedConfig);

    res.json({ importedCount: parsed.length, jobs: merged, sheetConfig: updatedConfig });
  });

  app.get('/api/admin/subscribers', requireAdmin, (_req, res) => {
    const subscribers = readJsonFile<JobAlertSubscriber[]>(SUBSCRIBERS_FILE, []);
    res.json({ subscribers });
  });

  // Dynamic SEO sitemap.xml & robots.txt
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
    const jobs = readJsonFile<JobListing[]>(JOBS_FILE, SEED_JOBS).filter((j) => j.status === 'active');
    const staticPaths = [
      '/',
      '/category/govt-jobs',
      '/category/private-jobs',
      '/category/education-jobs',
      '/category/international-jobs',
      '/results',
      '/career-tips',
      '/about-us',
      '/contact-us',
      '/privacy-policy',
      '/disclaimer',
    ];
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${escapeHtml(origin + p)}</loc><changefreq>daily</changefreq></url>`),
      ...jobs.map(
        (j) =>
          `<url><loc>${escapeHtml(`${origin}/jobs/${j.slug}`)}</loc><changefreq>weekly</changefreq></url>`
      ),
    ];
    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
      );
  });

  // Vite dev middleware or production static assets
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const templatePath = path.resolve(ROOT_DIR, 'index.html');
        let html = fs.readFileSync(templatePath, 'utf-8');
        html = await vite.transformIndexHtml(url, html);
        const origin = `${req.protocol}://${req.get('host')}`;
        const seoHtml = injectSeoIntoHtml(html, req.originalUrl.split('?')[0], origin);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(seoHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.use('*', (req, res) => {
      const indexHtml = path.resolve(distDir, 'index.html');
      if (!fs.existsSync(indexHtml)) {
        res.status(404).send('Build not found. Run npm run build first.');
        return;
      }
      const html = fs.readFileSync(indexHtml, 'utf-8');
      const origin = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
      const seoHtml = injectSeoIntoHtml(html, req.originalUrl.split('?')[0], origin);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(seoHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pakistan Job Finder running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
