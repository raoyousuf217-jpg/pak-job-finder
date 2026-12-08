import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  GraduationCap,
  MapPin,
  Share2,
  Users,
} from 'lucide-react';
import type { JobListing } from '../types/jobs';
import { OrgLogo } from './OrgLogo';

interface JobDetailViewProps {
  job: JobListing;
  relatedJobs: JobListing[];
  onBack: () => void;
  onOpenJob: (slug: string) => void;
  onSelectCategory: (cat: string) => void;
}

export const JobDetailView: React.FC<JobDetailViewProps> = ({
  job,
  relatedJobs,
  onBack,
  onOpenJob,
  onSelectCategory,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const categorySlug = job.category.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#4c5952]">
        <button
          type="button"
          onClick={onBack}
          className="hover:text-[#085e2b] font-medium cursor-pointer"
        >
          Home
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => onSelectCategory(`/category/${categorySlug}`)}
          className="hover:text-[#085e2b] font-medium cursor-pointer"
        >
          {job.category}
        </button>
        <span>/</span>
        <span className="text-[#18211c] font-semibold truncate">{job.title}</span>
      </nav>

      {/* Main Job Detail Card */}
      <article className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <div className="bg-[#085e2b] text-white px-5 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold hover:text-yellow-300 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Latest Jobs</span>
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium bg-white/15 hover:bg-white/25 px-3 py-1 rounded cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied' : 'Share Job'}</span>
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Header block */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#e3eae5]">
            <div className="flex items-start gap-4">
              <OrgLogo logoType={job.logoType} organization={job.organization} size="lg" />
              <div>
                <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#141c17] leading-tight">
                  {job.title}
                </h1>
                <p className="text-[14.5px] font-semibold text-[#085e2b] mt-1">
                  {job.organization}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#4c5952]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Posted: {job.postedDate}</span>
                  </span>
                  <span className="text-[#c1ccc5]">|</span>
                  <span className="inline-flex items-center gap-1">
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{job.category}</span>
                  </span>
                  <span className="text-[#c1ccc5]">|</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{job.location}</span>
                  </span>
                </div>
              </div>
            </div>

            <a
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[15px] font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Key Facts Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 py-5 border-b border-[#e3eae5]">
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#f7faf8] border border-[#e3eae5]">
              <Clock className="w-4.5 h-4.5 text-[#085e2b] mt-0.5 shrink-0" />
              <div>
                <div className="text-[12px] text-[#55645c] font-medium">Last Date to Apply</div>
                <div className="text-[14px] font-bold text-[#18211c] tabular-nums">{job.deadline}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#f7faf8] border border-[#e3eae5]">
              <Users className="w-4.5 h-4.5 text-[#085e2b] mt-0.5 shrink-0" />
              <div>
                <div className="text-[12px] text-[#55645c] font-medium">Total Vacancies</div>
                <div className="text-[14px] font-bold text-[#18211c] tabular-nums">{job.vacancies}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#f7faf8] border border-[#e3eae5]">
              <DollarSign className="w-4.5 h-4.5 text-[#085e2b] mt-0.5 shrink-0" />
              <div>
                <div className="text-[12px] text-[#55645c] font-medium">Salary / Pay Scale</div>
                <div className="text-[14px] font-bold text-[#18211c]">{job.salary}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#f7faf8] border border-[#e3eae5]">
              <GraduationCap className="w-4.5 h-4.5 text-[#085e2b] mt-0.5 shrink-0" />
              <div>
                <div className="text-[12px] text-[#55645c] font-medium">Qualification</div>
                <div className="text-[14px] font-bold text-[#18211c]">{job.qualification}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#f7faf8] border border-[#e3eae5]">
              <Briefcase className="w-4.5 h-4.5 text-[#085e2b] mt-0.5 shrink-0" />
              <div>
                <div className="text-[12px] text-[#55645c] font-medium">Employment Type</div>
                <div className="text-[14px] font-bold text-[#18211c]">{job.jobType}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#f7faf8] border border-[#e3eae5]">
              <Building2 className="w-4.5 h-4.5 text-[#085e2b] mt-0.5 shrink-0" />
              <div>
                <div className="text-[12px] text-[#55645c] font-medium">Experience</div>
                <div className="text-[14px] font-bold text-[#18211c]">{job.experience}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="py-5 space-y-5">
            <div>
              <h2 className="text-[18px] font-bold text-[#141c17] mb-2">Job Overview</h2>
              <p className="text-[15px] leading-relaxed text-[#2c3831]">{job.description}</p>
            </div>

            <div>
              <h2 className="text-[18px] font-bold text-[#141c17] mb-2.5">
                Eligibility &amp; Requirements
              </h2>
              <ul className="space-y-2">
                {job.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-[14.5px] text-[#2c3831]">
                    <CheckCircle2 className="w-4.5 h-4.5 text-[#0a6b33] mt-0.5 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-[18px] font-bold text-[#141c17] mb-2.5">How to Apply</h2>
              <ol className="space-y-2 list-decimal list-inside text-[14.5px] text-[#2c3831]">
                {job.howToApply.map((step, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#e3eae5]">
              <span className="text-[13px] text-[#55645c]">
                Always verify official advertisement before paying any recruitment challan.
              </span>
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[14.5px] font-bold shadow-sm transition-colors"
              >
                <span>Proceed to Official Application</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </article>

      {/* Related Jobs */}
      {relatedJobs.length > 0 && (
        <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="bg-[#085e2b] text-white px-4 py-2.5">
            <h2 className="text-[16px] font-bold">More Jobs in {job.category}</h2>
          </div>
          <div className="divide-y divide-dashed divide-[#ccd5cf]">
            {relatedJobs.map((rel) => (
              <div
                key={rel.id}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#f7faf8]"
              >
                <div>
                  <a
                    href={`/jobs/${rel.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenJob(rel.slug);
                    }}
                    className="text-[15px] font-bold text-[#18211c] hover:text-[#085e2b]"
                  >
                    {rel.title}
                  </a>
                  <div className="text-[12.5px] text-[#55645c] mt-0.5">
                    {rel.postedDate} · {rel.location}
                  </div>
                </div>
                <a
                  href={`/jobs/${rel.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenJob(rel.slug);
                  }}
                  className="text-[13px] font-semibold text-[#085e2b] hover:underline whitespace-nowrap"
                >
                  View Details →
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
