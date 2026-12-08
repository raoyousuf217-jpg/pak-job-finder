import React, { useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  FileText,
  Flame,
  Globe,
  GraduationCap,
  Home,
  Lightbulb,
  Menu,
  Search,
  Settings,
  X,
} from 'lucide-react';

interface SiteHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onSearchSubmit: (query: string) => void;
  searchQuery: string;
  onScrollToAlerts: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentPath,
  onNavigate,
  onSearchSubmit,
  searchQuery,
  onScrollToAlerts,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    onNavigate(path);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localSearch);
    setSearchBarOpen(false);
  };

  const isActive = (match: string) => {
    if (match === '/') return currentPath === '/';
    return currentPath.startsWith(match);
  };

  return (
    <header className="w-full bg-white shadow-sm">
      {/* 1. Top Forest Green Utility Bar */}
      <div className="w-full bg-[#075c2a] text-white text-[12.5px] border-b border-[#064e23]">
        <div className="max-w-[1260px] mx-auto px-3 sm:px-5 h-9 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 text-white/95 font-medium shrink-0">
              <Calendar className="w-3.5 h-3.5 text-white/90" />
              <span>{formattedDate}</span>
            </span>
            <span className="text-white/35">|</span>
            <button
              type="button"
              onClick={() => handleNavClick('/')}
              className="inline-flex items-center gap-1 text-white hover:text-yellow-300 transition-colors font-medium shrink-0 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Latest Updates</span>
            </button>
            <span className="text-white/35 hidden sm:inline">|</span>
            <nav className="hidden md:flex items-center gap-2.5 text-white/95">
              <button
                type="button"
                onClick={() => handleNavClick('/about-us')}
                className="hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                About Us
              </button>
              <span className="text-white/35">|</span>
              <button
                type="button"
                onClick={() => handleNavClick('/contact-us')}
                className="hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Contact Us
              </button>
              <span className="text-white/35">|</span>
              <button
                type="button"
                onClick={() => handleNavClick('/privacy-policy')}
                className="hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Privacy Policy
              </button>
              <span className="text-white/35">|</span>
              <button
                type="button"
                onClick={() => handleNavClick('/disclaimer')}
                className="hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Disclaimer
              </button>
              <span className="text-white/35">|</span>
              <button
                type="button"
                onClick={() => handleNavClick('/admin')}
                className="inline-flex items-center gap-1 text-yellow-200 hover:text-yellow-300 transition-colors cursor-pointer font-medium whitespace-nowrap"
              >
                <Settings className="w-3 h-3" />
                <span>Admin &amp; Sheets</span>
              </button>
            </nav>
          </div>

          {/* Right Social + Quick Search */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-5 h-5 rounded-full bg-white text-[#075c2a] flex items-center justify-center font-extrabold text-[11px] hover:bg-yellow-300 transition-colors"
            >
              f
            </a>
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-5 h-5 rounded-full bg-white text-[#075c2a] flex items-center justify-center hover:bg-yellow-300 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-5 h-5 rounded-sm bg-white text-[#075c2a] flex items-center justify-center font-extrabold text-[10px] hover:bg-yellow-300 transition-colors"
            >
              in
            </a>
            <button
              type="button"
              onClick={() => setSearchBarOpen((prev) => !prev)}
              aria-label="Toggle Search"
              className="ml-0.5 text-white hover:text-yellow-300 transition-colors cursor-pointer p-0.5"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. White Main Brand Header */}
      <div className="w-full bg-white py-2.5 sm:py-3">
        <div className="max-w-[1260px] mx-auto px-3 sm:px-5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
          {/* Left: Brand Logo Lockup */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="flex items-center gap-2.5 group shrink-0"
          >
            {/* Custom Crisp Vector Briefcase + Crescent + Swoosh */}
            <svg
              viewBox="0 0 110 86"
              className="w-16 h-13 sm:w-[78px] sm:h-[62px] shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="pjfGreen" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0f7b3c" />
                  <stop offset="100%" stopColor="#074d24" />
                </linearGradient>
              </defs>
              {/* Handle */}
              <path
                d="M35 16 V10 C35 6 38 4 42 4 H58 C62 4 65 6 65 10 V16"
                fill="none"
                stroke="#0a6630"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Briefcase body */}
              <rect x="14" y="16" width="72" height="54" rx="8" fill="url(#pjfGreen)" />
              {/* Briefcase flap clasp */}
              <path d="M14 35 Q50 43 86 35" fill="none" stroke="#ffffff" strokeWidth="2.5" />
              <rect x="44" y="31" width="12" height="14" rx="2" fill="#ffffff" />
              <rect x="47" y="34" width="6" height="8" rx="1" fill="#0a6630" />
              {/* Star above swoosh */}
              <polygon
                points="94,4 96.5,11 104,11 98,15.5 100.5,23 94,18.5 87.5,23 90,15.5 84,11 91.5,11"
                fill="#0a6630"
              />
              {/* Dynamic crescent swoosh */}
              <path
                d="M3 61 C18 84 55 72 106 23 C66 56 26 70 3 61 Z"
                fill="#0b6e35"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
            </svg>

            <div className="flex flex-col leading-none">
              <div className="font-display-serif font-bold tracking-tight">
                <span className="block text-[26px] sm:text-[32px] text-[#095d2b] leading-[0.95]">
                  Pakistan
                </span>
                <span className="block text-[24px] sm:text-[30px] text-[#171d19] leading-[1.02]">
                  Job Finder
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="h-[1.5px] w-4 bg-[#0a6630]" />
                <span className="text-[11px] font-semibold italic text-[#1e2b23] whitespace-nowrap">
                  Find Your Dream Job in Pakistan
                </span>
                <span className="h-[1.5px] w-4 bg-[#0a6630]" />
              </div>
            </div>
          </a>

          {/* Center: Pakistan Flag Banner Card */}
          <div className="hidden md:flex items-center gap-3 px-4 py-1.5 rounded-xl border border-[#d6e0da] bg-gradient-to-b from-[#f8fbf9] to-[#ebf1ed] shadow-[0_1px_4px_rgba(0,0,0,0.06)] max-w-[500px] flex-1 justify-center">
            <img
              src="/assets/extracted/pakistan-flag.png"
              alt="Flag of Pakistan"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain shrink-0 drop-shadow-sm"
            />
            <div className="text-center leading-tight">
              <div className="text-[16px] xl:text-[18px] font-bold italic text-[#17201b] whitespace-nowrap">
                Latest Jobs <span className="text-[#095d2b]">•</span> Govt Jobs{' '}
                <span className="text-[#095d2b]">•</span> Private Jobs
              </div>
              <div className="text-[15px] xl:text-[17px] font-bold italic text-[#17201b] mt-0.5">
                All in One Place
              </div>
            </div>
          </div>

          {/* Right: Get Job Alerts CTA Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onScrollToAlerts}
              className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-gradient-to-b from-[#0d7739] to-[#065226] hover:from-[#0e8440] hover:to-[#075d2b] text-white shadow-md border border-[#0a632f] transition-all cursor-pointer"
            >
              <Bell className="w-7 h-7 text-[#facc15] fill-[#facc15] shrink-0" />
              <div className="text-left leading-tight">
                <div className="text-[16px] sm:text-[18px] font-bold tracking-tight whitespace-nowrap">
                  Get Job Alerts
                </div>
                <div className="text-[12.5px] font-semibold italic text-[#fde047] whitespace-nowrap">
                  Subscribe Now!
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-lg border border-[#d6e0da] text-[#095d2b] hover:bg-[#f0f5f2] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Emerald Green Navigation Bar */}
      <nav
        aria-label="Main Navigation"
        className="w-full bg-gradient-to-b from-[#0b6f35] to-[#085628] text-white border-y border-[#064a22]"
      >
        <div className="max-w-[1260px] mx-auto px-3 sm:px-5 hidden lg:flex items-center justify-between h-11">
          <ul className="flex items-center h-full">
            <li className="h-full">
              <button
                type="button"
                onClick={() => handleNavClick('/')}
                className={`h-full px-4 inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive('/')
                    ? 'bg-[#128341] border-b-2 border-[#fde047] text-white'
                    : 'hover:bg-[#0e783a] text-white/95'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>
            </li>

            {/* Govt Jobs Dropdown */}
            <li
              className="relative h-full"
              onMouseEnter={() => setOpenDropdown('govt')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('/category/govt-jobs')}
                className={`h-full px-4 inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive('/category/govt-jobs')
                    ? 'bg-[#128341] border-b-2 border-[#fde047]'
                    : 'hover:bg-[#0e783a]'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Govt Jobs</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-85" />
              </button>
              {openDropdown === 'govt' && (
                <div className="absolute left-0 top-full w-56 bg-white text-[#18211c] shadow-lg border border-[#d6e0da] rounded-b-md py-1.5 z-50">
                  {[
                    { label: 'All Govt Jobs', path: '/category/govt-jobs' },
                    { label: 'FPSC Jobs 2025', path: '/jobs/federal-public-service-commission-fpsc-jobs-2025' },
                    { label: 'PPSC Jobs 2025', path: '/jobs/punjab-public-service-commission-ppsc-jobs-2025' },
                    { label: 'MES Jobs 2025', path: '/jobs/military-engineer-services-mes-jobs-2025' },
                    { label: 'Pakistan Railways Jobs', path: '/jobs/pakistan-railways-jobs-2025' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item.path)}
                      className="w-full text-left px-4 py-2 text-[13.5px] font-medium hover:bg-[#eef6f1] hover:text-[#085c2b] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </li>

            {/* Private Jobs Dropdown */}
            <li
              className="relative h-full"
              onMouseEnter={() => setOpenDropdown('private')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('/category/private-jobs')}
                className={`h-full px-4 inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive('/category/private-jobs')
                    ? 'bg-[#128341] border-b-2 border-[#fde047]'
                    : 'hover:bg-[#0e783a]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Private Jobs</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-85" />
              </button>
              {openDropdown === 'private' && (
                <div className="absolute left-0 top-full w-56 bg-white text-[#18211c] shadow-lg border border-[#d6e0da] rounded-b-md py-1.5 z-50">
                  {[
                    { label: 'All Private Jobs', path: '/category/private-jobs' },
                    { label: 'PIA Aviation Jobs', path: '/jobs/pakistan-international-airlines-pia-jobs-2025' },
                    { label: 'HBL Banking Careers', path: '/jobs/habib-bank-limited-hbl-management-trainee-2025' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item.path)}
                      className="w-full text-left px-4 py-2 text-[13.5px] font-medium hover:bg-[#eef6f1] hover:text-[#085c2b] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </li>

            {/* Education Jobs Dropdown */}
            <li
              className="relative h-full"
              onMouseEnter={() => setOpenDropdown('education')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('/category/education-jobs')}
                className={`h-full px-4 inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive('/category/education-jobs')
                    ? 'bg-[#128341] border-b-2 border-[#fde047]'
                    : 'hover:bg-[#0e783a]'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Education Jobs</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-85" />
              </button>
              {openDropdown === 'education' && (
                <div className="absolute left-0 top-full w-60 bg-white text-[#18211c] shadow-lg border border-[#d6e0da] rounded-b-md py-1.5 z-50">
                  {[
                    { label: 'All Education Jobs', path: '/category/education-jobs' },
                    { label: 'Punjab Educators 2025', path: '/jobs/punjab-school-education-educators-jobs-2025' },
                    { label: 'NUST Faculty Positions', path: '/jobs/nust-islamabad-faculty-research-jobs-2025' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item.path)}
                      className="w-full text-left px-4 py-2 text-[13.5px] font-medium hover:bg-[#eef6f1] hover:text-[#085c2b] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </li>

            {/* International Jobs Dropdown */}
            <li
              className="relative h-full"
              onMouseEnter={() => setOpenDropdown('international')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('/category/international-jobs')}
                className={`h-full px-4 inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive('/category/international-jobs')
                    ? 'bg-[#128341] border-b-2 border-[#fde047]'
                    : 'hover:bg-[#0e783a]'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>International Jobs</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-85" />
              </button>
              {openDropdown === 'international' && (
                <div className="absolute left-0 top-full w-60 bg-white text-[#18211c] shadow-lg border border-[#d6e0da] rounded-b-md py-1.5 z-50">
                  {[
                    { label: 'All International Jobs', path: '/category/international-jobs' },
                    { label: 'UAE / Dubai Engineering (OEC)', path: '/jobs/uae-dubai-civil-it-engineers-oec-jobs-2025' },
                    { label: 'Saudi Ministry of Health', path: '/jobs/saudi-ministry-of-health-medical-doctors-nurses-2025' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item.path)}
                      className="w-full text-left px-4 py-2 text-[13.5px] font-medium hover:bg-[#eef6f1] hover:text-[#085c2b] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </li>

            <li className="h-full">
              <button
                type="button"
                onClick={() => handleNavClick('/results')}
                className={`h-full px-4 inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive('/results')
                    ? 'bg-[#128341] border-b-2 border-[#fde047]'
                    : 'hover:bg-[#0e783a]'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Results</span>
              </button>
            </li>

            <li className="h-full">
              <button
                type="button"
                onClick={() => handleNavClick('/career-tips')}
                className={`h-full px-4 inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive('/career-tips')
                    ? 'bg-[#128341] border-b-2 border-[#fde047]'
                    : 'hover:bg-[#0e783a]'
                }`}
              >
                <Lightbulb className="w-4 h-4" />
                <span>Career Tips</span>
              </button>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => setSearchBarOpen((prev) => !prev)}
            aria-label="Search Jobs"
            className="p-2 text-white hover:text-yellow-300 transition-colors cursor-pointer"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#075628] border-t border-[#0d783a] px-4 py-3 space-y-1.5">
            {[
              { label: 'Home', path: '/' },
              { label: 'Govt Jobs', path: '/category/govt-jobs' },
              { label: 'Private Jobs', path: '/category/private-jobs' },
              { label: 'Education Jobs', path: '/category/education-jobs' },
              { label: 'International Jobs', path: '/category/international-jobs' },
              { label: 'Results', path: '/results' },
              { label: 'Career Tips', path: '/career-tips' },
              { label: 'Admin & Google Sheets', path: '/admin' },
              { label: 'About Us', path: '/about-us' },
              { label: 'Contact Us', path: '/contact-us' },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className="block w-full text-left px-3 py-2 rounded text-[14px] font-semibold text-white hover:bg-[#0d7739]"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Expandable Inline Search Bar */}
      {searchBarOpen && (
        <div className="w-full bg-[#eef5f0] border-b border-[#d0ddd5] py-3">
          <form
            onSubmit={handleSearch}
            className="max-w-[1260px] mx-auto px-3 sm:px-5 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#095d2b] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search FPSC, PPSC, PIA, Karachi, Islamabad, Education..."
                className="w-full pl-9 pr-4 py-2 rounded-md border border-[#bfd0c5] bg-white text-[14px] text-[#18211c] focus:outline-none focus:ring-2 focus:ring-[#0b6f35]"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[#0a6b33] hover:bg-[#085628] text-white text-[14px] font-semibold cursor-pointer whitespace-nowrap"
            >
              Search Jobs
            </button>
            <button
              type="button"
              onClick={() => setSearchBarOpen(false)}
              className="px-3 py-2 text-[#47554d] hover:text-[#18211c] text-[13px] cursor-pointer"
            >
              Close
            </button>
          </form>
        </div>
      )}
    </header>
  );
};
