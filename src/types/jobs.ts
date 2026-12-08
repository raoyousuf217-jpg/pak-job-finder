export type JobCategory =
  | 'Govt Jobs'
  | 'Private Jobs'
  | 'Education Jobs'
  | 'International Jobs';

export type JobLogoType =
  | 'fpsc'
  | 'pia'
  | 'ppsc'
  | 'mes'
  | 'railways'
  | 'nadra'
  | 'hec'
  | 'banking'
  | 'tech'
  | 'international'
  | 'generic';

export interface JobListing {
  id: string;
  slug: string;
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
  requirements: string[];
  howToApply: string[];
  applyUrl: string;
  logoType: JobLogoType;
  isFeatured: boolean;
  isPopular: boolean;
  status: 'active' | 'closed' | 'draft';
  source?: 'manual' | 'google-sheet';
  updatedAt?: string;
}

export interface ExamResultItem {
  id: string;
  slug: string;
  title: string;
  authority: string;
  announcedDate: string;
  category: string;
  summary: string;
  resultUrl: string;
}

export interface CareerTipArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedDate: string;
  excerpt: string;
  content: string[];
}

export interface PublicSheetConfig {
  sheetId: string;
  sheetName: string;
  sheetUrl: string;
  lastSyncedAt: string | null;
  autoSync: boolean;
}

export interface JobAlertSubscriber {
  id: string;
  email: string;
  categories: string[];
  subscribedAt: string;
}
