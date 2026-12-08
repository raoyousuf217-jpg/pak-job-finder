import React from 'react';
import { Building2, Globe2, GraduationCap, Landmark, ShieldCheck, Train } from 'lucide-react';
import type { JobLogoType } from '../types/jobs';

interface OrgLogoProps {
  logoType: JobLogoType;
  organization: string;
  size?: 'sm' | 'md' | 'lg';
}

export const OrgLogo: React.FC<OrgLogoProps> = ({ logoType, organization, size = 'md' }) => {
  const boxClass =
    size === 'lg'
      ? 'w-24 h-20'
      : size === 'sm'
      ? 'w-14 h-12'
      : 'w-[104px] h-[78px]';

  if (logoType === 'fpsc') {
    return (
      <div className={`${boxClass} flex items-center justify-center shrink-0 bg-white rounded`}>
        <img
          src="/assets/extracted/fpsc-crest.png"
          alt={organization}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }

  if (logoType === 'pia') {
    return (
      <div className={`${boxClass} flex items-center justify-center shrink-0 bg-white rounded px-1`}>
        <img
          src="/assets/extracted/pia-logo.png"
          alt={organization}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }

  if (logoType === 'ppsc') {
    return (
      <div
        className={`${boxClass} flex flex-col items-center justify-center shrink-0 rounded border border-[#d6e4dc] bg-[#f6fbf8] text-[#095d2b] px-1`}
        aria-label={organization}
      >
        <ShieldCheck className="w-7 h-7 stroke-[1.8]" />
        <span className="text-[11px] font-extrabold tracking-tight mt-0.5">PPSC</span>
      </div>
    );
  }

  if (logoType === 'mes') {
    return (
      <div
        className={`${boxClass} flex flex-col items-center justify-center shrink-0 rounded border border-[#d6e4dc] bg-[#f4f8f5] text-[#095d2b] px-1`}
        aria-label={organization}
      >
        <Landmark className="w-7 h-7 stroke-[1.8]" />
        <span className="text-[11px] font-extrabold tracking-tight mt-0.5">MES</span>
      </div>
    );
  }

  if (logoType === 'railways') {
    return (
      <div
        className={`${boxClass} flex flex-col items-center justify-center shrink-0 rounded border border-[#d6e4dc] bg-[#f4f8f5] text-[#095d2b] px-1`}
        aria-label={organization}
      >
        <Train className="w-7 h-7 stroke-[1.8]" />
        <span className="text-[10px] font-extrabold tracking-tight mt-0.5">RAILWAYS</span>
      </div>
    );
  }

  if (logoType === 'hec') {
    return (
      <div
        className={`${boxClass} flex flex-col items-center justify-center shrink-0 rounded border border-[#d6e4dc] bg-[#f4f8f5] text-[#095d2b] px-1`}
        aria-label={organization}
      >
        <GraduationCap className="w-7 h-7 stroke-[1.8]" />
        <span className="text-[10px] font-extrabold tracking-tight mt-0.5">EDU PK</span>
      </div>
    );
  }

  if (logoType === 'international') {
    return (
      <div
        className={`${boxClass} flex flex-col items-center justify-center shrink-0 rounded border border-[#d6e4dc] bg-[#f4f8f5] text-[#095d2b] px-1`}
        aria-label={organization}
      >
        <Globe2 className="w-7 h-7 stroke-[1.8]" />
        <span className="text-[10px] font-extrabold tracking-tight mt-0.5">OVERSEAS</span>
      </div>
    );
  }

  return (
    <div
      className={`${boxClass} flex flex-col items-center justify-center shrink-0 rounded border border-[#d6e4dc] bg-[#f6fbf8] text-[#095d2b] px-1`}
      aria-label={organization}
    >
      <Building2 className="w-7 h-7 stroke-[1.8]" />
      <span className="text-[10px] font-bold tracking-tight mt-0.5 truncate max-w-full">
        {organization.split(' ')[0].toUpperCase()}
      </span>
    </div>
  );
};
