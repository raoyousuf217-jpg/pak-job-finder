import React from 'react';

interface SiteFooterProps {
  onNavigate: (path: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#075427] text-white mt-10 border-t-4 border-[#0a7537]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-5 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-[13.5px]">
        <div>
          <h3 className="font-display-serif text-[19px] font-bold text-white">
            Pakistan Job Finder
          </h3>
          <p className="mt-2 text-white/85 leading-relaxed">
            Your trusted platform for verified latest government, private, education, and
            international jobs across Pakistan. Updated daily and completely free of cost.
          </p>
        </div>

        <div>
          <h4 className="font-bold text-[15px] text-yellow-300 mb-2.5">Job Categories</h4>
          <ul className="space-y-1.5 text-white/90">
            <li>
              <a href="/category/govt-jobs" onClick={(e) => handleLink(e, '/category/govt-jobs')} className="hover:text-yellow-300">
                Govt Jobs in Pakistan
              </a>
            </li>
            <li>
              <a href="/category/private-jobs" onClick={(e) => handleLink(e, '/category/private-jobs')} className="hover:text-yellow-300">
                Private Sector Jobs
              </a>
            </li>
            <li>
              <a href="/category/education-jobs" onClick={(e) => handleLink(e, '/category/education-jobs')} className="hover:text-yellow-300">
                Education &amp; Teaching Jobs
              </a>
            </li>
            <li>
              <a href="/category/international-jobs" onClick={(e) => handleLink(e, '/category/international-jobs')} className="hover:text-yellow-300">
                International &amp; OEC Jobs
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-[15px] text-yellow-300 mb-2.5">Career Resources</h4>
          <ul className="space-y-1.5 text-white/90">
            <li>
              <a href="/results" onClick={(e) => handleLink(e, '/results')} className="hover:text-yellow-300">
                Exam Results &amp; Merit Lists
              </a>
            </li>
            <li>
              <a href="/career-tips" onClick={(e) => handleLink(e, '/career-tips')} className="hover:text-yellow-300">
                Career Tips &amp; Preparation
              </a>
            </li>
            <li>
              <a href="/jobs" onClick={(e) => handleLink(e, '/jobs')} className="hover:text-yellow-300">
                Browse All Active Jobs
              </a>
            </li>
            <li>
              <a href="/admin" onClick={(e) => handleLink(e, '/admin')} className="hover:text-yellow-300">
                Admin &amp; Google Sheets Sync
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-[15px] text-yellow-300 mb-2.5">Information</h4>
          <ul className="space-y-1.5 text-white/90">
            <li>
              <a href="/about-us" onClick={(e) => handleLink(e, '/about-us')} className="hover:text-yellow-300">
                About Us
              </a>
            </li>
            <li>
              <a href="/contact-us" onClick={(e) => handleLink(e, '/contact-us')} className="hover:text-yellow-300">
                Contact Us
              </a>
            </li>
            <li>
              <a href="/privacy-policy" onClick={(e) => handleLink(e, '/privacy-policy')} className="hover:text-yellow-300">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="/disclaimer" onClick={(e) => handleLink(e, '/disclaimer')} className="hover:text-yellow-300">
                Disclaimer
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-[#05401d] py-3 px-4 text-center text-[12.5px] text-white/80">
        © {new Date().getFullYear()} Pakistan Job Finder. All rights reserved. Built for job seekers across Pakistan.
      </div>
    </footer>
  );
};
