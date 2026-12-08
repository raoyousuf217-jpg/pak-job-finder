import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, Mail, Star } from 'lucide-react';
import type { JobListing } from '../types/jobs';

interface SidebarWidgetsProps {
  popularJobs: JobListing[];
  onOpenJob: (slug: string) => void;
  alertBoxRef?: React.RefObject<HTMLDivElement | null>;
}

export const SidebarWidgets: React.FC<SidebarWidgetsProps> = ({
  popularJobs,
  onOpenJob,
  alertBoxRef,
}) => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Could not subscribe.' });
      } else {
        setStatusMsg({ type: 'success', text: data.message || 'Subscribed successfully!' });
        setEmail('');
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="space-y-4">
      {/* Subscribe for Job Alerts Widget */}
      <div
        ref={alertBoxRef}
        id="job-alerts-box"
        className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
      >
        <div className="bg-[#085e2b] text-white px-4 py-2.5 flex items-center gap-2">
          <Mail className="w-5 h-5 fill-white stroke-[#085e2b] shrink-0" />
          <h2 className="text-[18px] font-bold tracking-tight whitespace-nowrap">
            Subscribe for Job Alerts
          </h2>
        </div>

        <div className="p-3.5">
          <p className="text-[14px] font-semibold text-[#18211c] mb-2.5">
            Get latest jobs directly in your inbox!
          </p>
          <form onSubmit={handleSubscribe} className="flex items-stretch gap-1.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your Email Address"
              aria-label="Email address for job alerts"
              className="flex-1 min-w-0 px-3 py-2 text-[13.5px] border border-[#c9d2cd] rounded-md bg-white text-[#18211c] placeholder:text-[#6c7871] focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-md bg-[#0a6b33] hover:bg-[#075628] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {submitting ? '...' : 'Subscribe'}
            </button>
          </form>

          {statusMsg && (
            <div
              className={`mt-2.5 text-[12.5px] font-medium flex items-center gap-1.5 ${
                statusMsg.type === 'success' ? 'text-[#085e2b]' : 'text-red-700'
              }`}
            >
              {statusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{statusMsg.text}</span>
            </div>
          )}
        </div>
      </div>

      {/* Popular Jobs Widget */}
      <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <div className="bg-[#085e2b] text-white px-4 py-2.5 flex items-center gap-2">
          <Star className="w-5 h-5 text-white fill-white shrink-0" />
          <h2 className="text-[18px] font-bold tracking-tight whitespace-nowrap">
            Popular Jobs
          </h2>
        </div>

        <ul className="divide-y divide-[#eef2ef] px-3 py-1.5">
          {popularJobs.map((job) => {
            const shortLabel = job.title
              .replace('Federal Public Service Commission (FPSC)', 'FPSC')
              .replace('Punjab Public Service Commission (PPSC)', 'PPSC')
              .replace('Military Engineer Services (MES)', 'MES');
            return (
              <li key={job.id}>
                <a
                  href={`/jobs/${job.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenJob(job.slug);
                  }}
                  className="flex items-center gap-1.5 py-2 text-[14.5px] font-medium text-[#1c2620] hover:text-[#085e2b] transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-[#0a6b33] shrink-0" />
                  <span className="truncate">{shortLabel}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};
