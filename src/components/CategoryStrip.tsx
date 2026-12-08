import React from 'react';
import {
  Globe,
  GraduationCap,
  Landmark,
  Lightbulb,
  Newspaper,
  Star,
  Users,
} from 'lucide-react';

interface CategoryStripProps {
  activePath: string;
  onSelect: (path: string) => void;
}

const CATEGORIES = [
  {
    label: 'Govt Jobs',
    path: '/category/govt-jobs',
    icon: Landmark,
  },
  {
    label: 'Private Jobs',
    path: '/category/private-jobs',
    icon: Users,
  },
  {
    label: 'Education Jobs',
    path: '/category/education-jobs',
    icon: GraduationCap,
  },
  {
    label: 'International Jobs',
    path: '/category/international-jobs',
    icon: Globe,
  },
  {
    label: 'Results',
    path: '/results',
    icon: Newspaper,
  },
  {
    label: 'Career Tips',
    path: '/career-tips',
    icon: Lightbulb,
  },
  {
    label: 'Top Jobs',
    path: '/category/top-jobs',
    icon: Star,
  },
];

export const CategoryStrip: React.FC<CategoryStripProps> = ({ activePath, onSelect }) => {
  return (
    <section aria-label="Job Categories" className="max-w-[1260px] mx-auto px-3 sm:px-5 pt-4 pb-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = activePath === cat.path;
          return (
            <button
              key={cat.path}
              type="button"
              onClick={() => onSelect(cat.path)}
              className={`group flex flex-col items-center justify-center py-3 px-2 rounded-[7px] border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#edf7f1] border-[#0a6b33] shadow-sm'
                  : 'bg-white border-[#d7dfd9] hover:border-[#0a6b33] hover:bg-[#f7fbf8] shadow-[0_1px_3px_rgba(0,0,0,0.06)]'
              }`}
            >
              <Icon
                className={`w-9 h-9 mb-1.5 transition-transform duration-150 group-hover:scale-105 ${
                  cat.label === 'Top Jobs'
                    ? 'text-[#0a6b33] fill-[#0a6b33]'
                    : 'text-[#0a6b33]'
                }`}
                strokeWidth={1.8}
              />
              <span className="text-[14px] font-semibold text-[#18211c] whitespace-nowrap">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
