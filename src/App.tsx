import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CategoryStrip } from './components/CategoryStrip';
import { HeroSection } from './components/HeroSection';
import { JobDetailView } from './components/JobDetailView';
import { JobListSection } from './components/JobListSection';
import {
  CareerTipsView,
  ContactUsView,
  ResultsView,
  StaticInfoView,
} from './components/SecondaryPages';
import { SidebarWidgets } from './components/SidebarWidgets';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import type {
  CareerTipArticle,
  ExamResultItem,
  JobListing,
  PublicSheetConfig,
} from './types/jobs';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [results, setResults] = useState<ExamResultItem[]>([]);
  const [careerTips, setCareerTips] = useState<CareerTipArticle[]>([]);
  const [sheetConfig, setSheetConfig] = useState<PublicSheetConfig>({
    sheetId: '',
    sheetName: 'Jobs',
    sheetUrl: '',
    lastSyncedAt: null,
    autoSync: false,
  });
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('');

  const alertBoxRef = useRef<HTMLDivElement | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [jobsRes, contentRes] = await Promise.all([
        fetch('/api/jobs?includeAll=true'),
        fetch('/api/content'),
      ]);
      const jobsData = await jobsRes.json();
      const contentData = await contentRes.json();
      setJobs(jobsData.jobs || []);
      setResults(contentData.results || []);
      setCareerTips(contentData.careerTips || []);
      if (contentData.sheetConfig) {
        setSheetConfig(contentData.sheetConfig);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Listen to browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);

    if (path === '/') {
      setSelectedCategory('All');
      setSelectedLocation('');
      setSearchQuery('');
    } else if (path === '/category/govt-jobs') {
      setSelectedCategory('Govt Jobs');
    } else if (path === '/category/private-jobs') {
      setSelectedCategory('Private Jobs');
    } else if (path === '/category/education-jobs') {
      setSelectedCategory('Education Jobs');
    } else if (path === '/category/international-jobs') {
      setSelectedCategory('International Jobs');
    } else if (path === '/category/top-jobs') {
      setSelectedCategory('All');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Sync client document.title & meta description for SPA transitions
  useEffect(() => {
    let title = 'Pakistan Job Finder – Latest Govt, Private & Education Jobs in Pakistan';
    if (currentPath.startsWith('/jobs/')) {
      const slug = currentPath.replace('/jobs/', '').split('/')[0];
      const match = jobs.find((j) => j.slug === slug || j.id === slug);
      if (match) {
        title = `${match.title} – Apply Online | Pakistan Job Finder`;
      }
    } else if (currentPath === '/category/govt-jobs') {
      title = 'Latest Govt Jobs in Pakistan 2025 – FPSC, PPSC, MES | Pakistan Job Finder';
    } else if (currentPath === '/category/private-jobs') {
      title = 'Latest Private Jobs in Pakistan 2025 | Pakistan Job Finder';
    } else if (currentPath === '/category/education-jobs') {
      title = 'Education & Teaching Jobs in Pakistan 2025 | Pakistan Job Finder';
    } else if (currentPath === '/category/international-jobs') {
      title = 'International & OEC Jobs for Pakistanis 2025 | Pakistan Job Finder';
    } else if (currentPath === '/results') {
      title = 'Exam Results & Merit Lists 2025 | Pakistan Job Finder';
    } else if (currentPath === '/career-tips') {
      title = 'Career Tips & Exam Preparation Guides | Pakistan Job Finder';
    } else if (currentPath === '/admin') {
      title = 'Admin & Google Sheets Job Manager | Pakistan Job Finder';
    }
    document.title = title;
  }, [currentPath, jobs]);

  const activeJobs = useMemo(
    () => jobs.filter((j) => j.status === 'active'),
    [jobs]
  );

  const popularJobs = useMemo(
    () => activeJobs.filter((j) => j.isPopular).slice(0, 6),
    [activeJobs]
  );

  const filteredJobs = useMemo(() => {
    let list = activeJobs;

    if (currentPath === '/category/top-jobs') {
      list = list.filter((j) => j.isPopular || j.isFeatured);
    }

    if (selectedCategory && selectedCategory !== 'All') {
      list = list.filter((j) => j.category === selectedCategory);
    }

    if (selectedLocation) {
      list = list.filter((j) =>
        j.location.toLowerCase().includes(selectedLocation.toLowerCase())
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.organization.toLowerCase().includes(q) ||
          j.summary.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeJobs, currentPath, selectedCategory, selectedLocation, searchQuery]);

  const handleOpenJob = (slug: string) => {
    navigate(`/jobs/${slug}`);
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    if (currentPath !== '/' && currentPath !== '/jobs' && !currentPath.startsWith('/category/')) {
      navigate('/jobs');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLocation('');
    if (currentPath.startsWith('/category/')) {
      navigate('/jobs');
    }
  };

  const scrollToAlerts = () => {
    if (currentPath === '/admin') {
      navigate('/');
      setTimeout(() => {
        alertBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    } else {
      alertBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const isJobDetail = currentPath.startsWith('/jobs/') && currentPath !== '/jobs/';
  const detailSlug = isJobDetail ? currentPath.replace('/jobs/', '').split('/')[0] : '';
  const detailJob = isJobDetail
    ? jobs.find((j) => j.slug === detailSlug || j.id === detailSlug)
    : undefined;

  const listTitle = useMemo(() => {
    if (currentPath === '/category/govt-jobs') return 'Latest Govt Jobs in Pakistan';
    if (currentPath === '/category/private-jobs') return 'Latest Private Jobs in Pakistan';
    if (currentPath === '/category/education-jobs') return 'Latest Education Jobs in Pakistan';
    if (currentPath === '/category/international-jobs') return 'Latest International Jobs';
    if (currentPath === '/category/top-jobs') return 'Top & Popular Jobs in Pakistan';
    if (currentPath === '/jobs') return 'All Latest Jobs in Pakistan';
    return 'Latest Jobs';
  }, [currentPath]);

  const showHeroAndCategories =
    currentPath === '/' ||
    currentPath === '/jobs' ||
    currentPath.startsWith('/category/');

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f6f4] text-[#18211c]">
      <SiteHeader
        currentPath={currentPath}
        onNavigate={navigate}
        onSearchSubmit={handleSearchSubmit}
        searchQuery={searchQuery}
        onScrollToAlerts={scrollToAlerts}
      />

      {showHeroAndCategories && (
        <>
          <HeroSection />
          <CategoryStrip activePath={currentPath} onSelect={navigate} />
        </>
      )}

      <main className="flex-1 w-full max-w-[1260px] mx-auto px-3 sm:px-5 pt-2 pb-6">
        {currentPath === '/admin' ? (
          <AdminDashboard
            jobs={jobs}
            sheetConfig={sheetConfig}
            onJobsUpdated={loadData}
            onOpenJob={handleOpenJob}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_335px] gap-4 items-start">
            {/* Main Left Column */}
            <div className="min-w-0">
              {isJobDetail ? (
                detailJob ? (
                  <JobDetailView
                    job={detailJob}
                    relatedJobs={activeJobs
                      .filter((j) => j.id !== detailJob.id && j.category === detailJob.category)
                      .slice(0, 4)}
                    onBack={() => navigate('/')}
                    onOpenJob={handleOpenJob}
                    onSelectCategory={navigate}
                  />
                ) : (
                  <div className="bg-white border border-[#d6ded9] rounded-[7px] p-8 text-center">
                    <h1 className="text-[20px] font-bold text-[#18211c]">Job Listing Not Found</h1>
                    <p className="text-[14px] text-[#55645c] mt-1">
                      This job posting may have expired or been updated.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/')}
                      className="mt-4 px-5 py-2 rounded-md bg-[#0a6b33] text-white font-semibold cursor-pointer"
                    >
                      Browse Latest Jobs
                    </button>
                  </div>
                )
              ) : currentPath === '/results' ? (
                <ResultsView results={results} />
              ) : currentPath === '/career-tips' ? (
                <CareerTipsView tips={careerTips} />
              ) : currentPath === '/contact-us' ? (
                <ContactUsView />
              ) : currentPath === '/about-us' ||
                currentPath === '/privacy-policy' ||
                currentPath === '/disclaimer' ? (
                <StaticInfoView
                  type={currentPath.slice(1) as 'about-us' | 'privacy-policy' | 'disclaimer'}
                />
              ) : (
                <JobListSection
                  title={listTitle}
                  jobs={filteredJobs}
                  loading={loading}
                  searchQuery={searchQuery}
                  selectedCategory={selectedCategory}
                  selectedLocation={selectedLocation}
                  showFilterBar={currentPath === '/jobs' || currentPath.startsWith('/category/')}
                  onSearchChange={setSearchQuery}
                  onCategoryChange={setSelectedCategory}
                  onLocationChange={setSelectedLocation}
                  onResetFilters={handleResetFilters}
                  onOpenJob={handleOpenJob}
                  onViewAllJobs={() => navigate('/jobs')}
                />
              )}
            </div>

            {/* Right Sidebar */}
            <SidebarWidgets
              popularJobs={popularJobs.length > 0 ? popularJobs : activeJobs.slice(0, 4)}
              onOpenJob={handleOpenJob}
              alertBoxRef={alertBoxRef}
            />
          </div>
        )}
      </main>

      <SiteFooter onNavigate={navigate} />
    </div>
  );
}
