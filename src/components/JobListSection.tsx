import React from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  MapPin,
  Megaphone,
  Search,
  X,
} from 'lucide-react';
import type { JobListing } from '../types/jobs';
import { OrgLogo } from './OrgLogo';

interface JobListSectionProps {
  title: string;
  jobs: JobListing[];
  loading: boolean;
  searchQuery: string;
  selectedCategory: string;
  selectedLocation: string;
  showFilterBar: boolean;
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: string) => void;
  onLocationChange: (loc: string) => void;
  onResetFilters: () => void;
  onOpenJob: (slug: string) => void;
  onViewAllJobs: () => void;
}

export const JobListSection: React.FC<JobListSectionProps> = ({
  title,
  jobs,
  loading,
  searchQuery,
  selectedCategory,
  selectedLocation,
  showFilterBar,
  onSearchChange,
  onCategoryChange,
  onLocationChange,
  onResetFilters,
  onOpenJob,
  onViewAllJobs,
}) => {
  const hasFilters = Boolean(searchQuery || (selectedCategory && selectedCategory !== 'All') || selectedLocation);

  return (
    <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
      {/* Section Header Bar */}
      <div className="bg-[#085e2b] text-white px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-white shrink-0" />
          <h2 className="text-[19px] font-bold tracking-tight">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onViewAllJobs}
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>View All Jobs</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Bar (shown on /jobs, category views, or when searching) */}
      {(showFilterBar || hasFilters) && (
        <div className="bg-[#f5f9f6] border-b border-[#dde5e0] px-4 py-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-[#095d2b] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search title, FPSC, PIA, skills..."
              className="w-full pl-9 pr-3 py-1.5 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-1.5 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
          >
            <option value="All">All Categories</option>
            <option value="Govt Jobs">Govt Jobs</option>
            <option value="Private Jobs">Private Jobs</option>
            <option value="Education Jobs">Education Jobs</option>
            <option value="International Jobs">International Jobs</option>
          </select>
          <select
            value={selectedLocation}
            onChange={(e) => onLocationChange(e.target.value)}
            aria-label="Filter by city"
            className="px-3 py-1.5 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
          >
            <option value="">All Locations</option>
            <option value="Pakistan">Across Pakistan</option>
            <option value="Islamabad">Islamabad</option>
            <option value="Lahore">Lahore</option>
            <option value="Karachi">Karachi</option>
            <option value="Rawalpindi">Rawalpindi</option>
            <option value="UAE">UAE / Dubai</option>
            <option value="Saudi">Saudi Arabia</option>
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12.5px] font-semibold text-[#085e2b] hover:bg-[#e5f1ea] rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      )}

      {/* Job Cards List */}
      {loading ? (
        <div className="p-8 text-center text-[#4c5a52] text-[14px]">
          Loading latest verified jobs in Pakistan...
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-[15px] font-semibold text-[#18211c]">
            No matching jobs found for your current filters.
          </p>
          <p className="text-[13.5px] text-[#55645c] mt-1">
            Try clearing your search keywords or switching to All Categories.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-3 px-4 py-2 rounded-md bg-[#0a6b33] text-white text-[13.5px] font-semibold hover:bg-[#085628] cursor-pointer"
          >
            Show All Latest Jobs
          </button>
        </div>
      ) : (
        <div className="divide-y divide-dashed divide-[#ccd5cf]">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-[#fafcfb] transition-colors"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <a
                  href={`/jobs/${job.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenJob(job.slug);
                  }}
                  className="shrink-0"
                >
                  <OrgLogo logoType={job.logoType} organization={job.organization} />
                </a>

                <div className="min-w-0">
                  <h3 className="text-[17px] sm:text-[18.5px] font-bold text-[#141c17] leading-snug">
                    <a
                      href={`/jobs/${job.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenJob(job.slug);
                      }}
                      className="hover:text-[#085e2b] transition-colors"
                    >
                      {job.title}
                    </a>
                  </h3>

                  {/* Clean Metadata Row matching screenshot */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#4c5952]">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Calendar className="w-3.5 h-3.5 text-[#3e4b44]" />
                      <span>{job.postedDate}</span>
                    </span>
                    <span className="text-[#b8c4bc]" aria-hidden="true">|</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Bookmark className="w-3.5 h-3.5 text-[#3e4b44] fill-[#3e4b44]" />
                      <span>{job.category}</span>
                    </span>
                    <span className="text-[#b8c4bc]" aria-hidden="true">|</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <MapPin className="w-3.5 h-3.5 text-[#3e4b44] fill-[#3e4b44]/15" />
                      <span>{job.location}</span>
                    </span>
                  </div>

                  <p className="mt-1 text-[13.5px] italic text-[#3a463f] line-clamp-2">
                    {job.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center sm:justify-end gap-2 shrink-0 pl-[120px] sm:pl-0">
                <a
                  href={job.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[14.5px] font-semibold shadow-sm transition-colors whitespace-nowrap"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
