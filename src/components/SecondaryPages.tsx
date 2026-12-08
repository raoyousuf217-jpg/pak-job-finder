import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Mail,
  Send,
  Shield,
} from 'lucide-react';
import type { CareerTipArticle, ExamResultItem } from '../types/jobs';

export const ResultsView: React.FC<{ results: ExamResultItem[] }> = ({ results }) => {
  const [filter, setFilter] = useState('');
  const filtered = results.filter(
    (r) =>
      r.title.toLowerCase().includes(filter.toLowerCase()) ||
      r.authority.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
      <div className="bg-[#085e2b] text-white px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          <h1 className="text-[19px] font-bold">Latest Exam Results &amp; Merit Lists 2025</h1>
        </div>
      </div>

      <div className="p-4 border-b border-[#e3eae5] bg-[#f7faf8]">
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by FPSC, PPSC, NTS, HEC..."
          className="w-full sm:max-w-sm px-3 py-2 text-[13.5px] bg-white border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
        />
      </div>

      <div className="divide-y divide-dashed divide-[#ccd5cf]">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#fafcfb]"
          >
            <div>
              <h2 className="text-[17px] font-bold text-[#141c17]">{item.title}</h2>
              <div className="text-[13px] text-[#4c5952] mt-1">
                {item.announcedDate} · {item.authority} · {item.category}
              </div>
              <p className="text-[13.5px] italic text-[#3a463f] mt-1">{item.summary}</p>
            </div>
            <a
              href={item.resultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[13.5px] font-semibold whitespace-nowrap shrink-0"
            >
              <span>Check Result</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CareerTipsView: React.FC<{ tips: CareerTipArticle[] }> = ({ tips }) => {
  const [expandedId, setExpandedId] = useState<string | null>(tips[0]?.id || null);

  return (
    <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
      <div className="bg-[#085e2b] text-white px-4 py-2.5 flex items-center gap-2">
        <BookOpen className="w-5 h-5" />
        <h1 className="text-[19px] font-bold">Career Tips &amp; Competitive Exam Guides</h1>
      </div>

      <div className="divide-y divide-dashed divide-[#ccd5cf]">
        {tips.map((tip) => {
          const isOpen = expandedId === tip.id;
          return (
            <article key={tip.id} className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="text-[12.5px] font-semibold text-[#085e2b]">
                    {tip.category} · {tip.publishedDate} · {tip.readTime}
                  </div>
                  <h2 className="text-[18.5px] font-bold text-[#141c17] mt-1">{tip.title}</h2>
                  <p className="text-[14px] text-[#3a463f] mt-1.5">{tip.excerpt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : tip.id)}
                  className="px-4 py-2 rounded-md bg-[#eef6f1] hover:bg-[#dff0e5] text-[#085e2b] text-[13.5px] font-semibold whitespace-nowrap cursor-pointer shrink-0"
                >
                  {isOpen ? 'Collapse Guide' : 'Read Full Guide'}
                </button>
              </div>
              {isOpen && (
                <div className="mt-4 pt-4 border-t border-[#e3eae5] space-y-3 text-[14.5px] leading-relaxed text-[#243029]">
                  {tip.content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export const ContactUsView: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not send message.' });
      } else {
        setFeedback({ type: 'success', text: data.message || 'Message received!' });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
      <div className="bg-[#085e2b] text-white px-5 py-3 flex items-center gap-2">
        <Mail className="w-5 h-5" />
        <h1 className="text-[19px] font-bold">Contact Pakistan Job Finder</h1>
      </div>
      <div className="p-5 sm:p-6 space-y-5">
        <p className="text-[14.5px] text-[#2c3831]">
          Have a job advertisement to share, need clarification on an active recruitment notice, or
          want to report a broken portal link? Send us a message below.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[13px] font-semibold text-[#18211c] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#18211c] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#18211c] mb-1">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Submit New Job Advertisement"
              className="w-full px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#18211c] mb-1">
              Message
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-[14px] border border-[#c8d4cd] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0a6b33]"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0a6b33] hover:bg-[#075628] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'Sending...' : 'Send Message'}</span>
          </button>

          {feedback && (
            <div
              className={`flex items-center gap-2 text-[13.5px] font-medium ${
                feedback.type === 'success' ? 'text-[#085e2b]' : 'text-red-700'
              }`}
            >
              {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
              <span>{feedback.text}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export const StaticInfoView: React.FC<{
  type: 'about-us' | 'privacy-policy' | 'disclaimer';
}> = ({ type }) => {
  const contentMap = {
    'about-us': {
      title: 'About Pakistan Job Finder',
      paragraphs: [
        'Pakistan Job Finder is an independent, free-of-cost career information portal dedicated to helping students, graduates, and experienced professionals across Pakistan discover verified employment opportunities.',
        'Every day, we curate announcements from federal and provincial public service commissions (FPSC, PPSC, SPSC, KPPSC, BPSC), armed forces civilian wings (MES, Pak Navy, PAF), major banks, universities, private enterprises, and Overseas Employment Corporation (OEC) international openings.',
        'Our mission is simple: deliver accurate deadlines, clear eligibility breakdowns, and direct links to official application portals without clutter or paywalls.',
      ],
    },
    'privacy-policy': {
      title: 'Privacy Policy',
      paragraphs: [
        'Pakistan Job Finder respects your privacy. We do not sell, rent, or trade your personal information or email address to third parties.',
        'When you subscribe to our Job Alerts service, your email address is used exclusively to notify you about new public and private sector vacancies matching your interests.',
        'External Apply Now links direct you to official government commissions and employer career portals, which operate under their own respective privacy policies.',
      ],
    },
    disclaimer: {
      title: 'Official Disclaimer',
      paragraphs: [
        'Pakistan Job Finder is an informational job portal and is not affiliated with FPSC, PPSC, PIA, MES, Pakistan Railways, or any government ministry unless explicitly stated.',
        'We strongly advise applicants to verify all dates, fee challans, and eligibility criteria directly on the official recruiting organization portal before submitting applications.',
        'Pakistan Job Finder never charges candidates any fee for viewing job listings or applying to advertised posts.',
      ],
    },
  };

  const info = contentMap[type];

  return (
    <div className="bg-white border border-[#d6ded9] rounded-[7px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
      <div className="bg-[#085e2b] text-white px-5 py-3 flex items-center gap-2">
        <Shield className="w-5 h-5" />
        <h1 className="text-[19px] font-bold">{info.title}</h1>
      </div>
      <div className="p-5 sm:p-6 space-y-4 text-[14.5px] leading-relaxed text-[#2c3831]">
        {info.paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>
    </div>
  );
};
