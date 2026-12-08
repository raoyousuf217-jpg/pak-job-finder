import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export const HeroSection: React.FC = () => {
  return (
    <section
      aria-label="Pakistan Job Finder Hero"
      className="relative w-full overflow-hidden border-b border-[#dbe3de] bg-gradient-to-r from-[#cfe6f9] via-[#f7fbfe] to-[#d9ecfb]"
    >
      <div className="max-w-[1440px] mx-auto relative min-h-[185px] sm:min-h-[210px] lg:min-h-[222px] flex items-center justify-between">
        {/* Left: Faisal Mosque Islamabad backdrop */}
        <div className="hidden sm:block relative w-[240px] md:w-[320px] lg:w-[410px] h-[210px] lg:h-[222px] shrink-0 overflow-hidden">
          <img
            src="/assets/extracted/faisal-mosque.png"
            alt="Faisal Mosque Islamabad, Pakistan"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-left"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(247,251,254,0) 62%, rgba(247,251,254,0.88) 88%, rgba(247,251,254,1) 100%)',
            }}
          />
        </div>

        {/* Center: Hero Headline, Tagline, Swoosh, and 3 Checkmarks */}
        <div className="relative z-10 flex-1 text-center px-4 py-6 sm:py-4 flex flex-col items-center justify-center">
          <h1 className="text-[28px] sm:text-[36px] lg:text-[44px] font-extrabold tracking-tight leading-tight text-balance">
            <span className="text-[#095f2c]">Pakistan</span>{' '}
            <span className="text-[#18211c]">Job Finder</span>
          </h1>
          <p className="text-[14px] sm:text-[17px] lg:text-[19px] font-bold italic text-[#1e2722] mt-1">
            Your Trusted Platform for Latest Jobs in Pakistan
          </p>

          {/* Curved green underline swoosh */}
          <svg
            viewBox="0 0 420 18"
            className="w-[240px] sm:w-[360px] h-3.5 mt-1"
            aria-hidden="true"
          >
            <path
              d="M10 13 Q210 2 410 11 Q210 7 10 13 Z"
              fill="#0a6630"
            />
          </svg>

          {/* 3 Green Checkmark Highlights */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] sm:text-[15px] font-semibold text-[#18211c]">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#0d7c3c] fill-[#0d7c3c] stroke-white" />
              <span>Latest Job Updates</span>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#0d7c3c] fill-[#0d7c3c] stroke-white" />
              <span>Easy Access</span>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#0d7c3c] fill-[#0d7c3c] stroke-white" />
              <span>Free of Cost</span>
            </span>
          </div>
        </div>

        {/* Right: Build Your Career With Us! + Ambassador */}
        <div className="hidden md:block relative w-[330px] lg:w-[465px] h-[210px] lg:h-[222px] shrink-0 overflow-hidden">
          <img
            src="/assets/extracted/career-hero-right.png"
            alt="Build Your Career With Us at Pakistan Job Finder"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(270deg, rgba(247,251,254,0) 78%, rgba(247,251,254,0.85) 95%, rgba(247,251,254,1) 100%)',
            }}
          />
        </div>
      </div>
    </section>
  );
};
