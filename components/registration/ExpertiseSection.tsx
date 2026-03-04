'use client';

import { GlassCard } from '@/components/ui/glass-card';

interface ExpertiseSectionProps {
  specialization: string;
  experienceYears: number;
  onSpecializationChange: (value: string) => void;
  onExperienceYearsChange: (value: number) => void;
}

export function ExpertiseSection({
  specialization,
  experienceYears,
  onSpecializationChange,
  onExperienceYearsChange,
}: ExpertiseSectionProps) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-theme-primary text-xl">
          biotech
        </span>
        <h3 className="text-[#0d0d1b] dark:text-white text-lg font-bold tracking-tight">
          Expertise & Experience
        </h3>
      </div>
      <GlassCard className="p-5 space-y-4">
        <div className="flex flex-col">
          <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1">
            Specialization
          </label>
          <select
            className="form-select w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary"
            value={specialization}
            onChange={(e) => onSpecializationChange(e.target.value)}
          >
            <option value="">Select...</option>
            <option value="Oncology">Oncology</option>
            <option value="Immunology">Immunology</option>
            <option value="Endocrinology">Endocrinology</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Neurology">Neurology</option>
            <option value="Infectious Disease">Infectious Disease</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="flex flex-col">
          <div className="flex justify-between items-center pb-2 ml-1">
            <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium">
              Experience Level
            </label>
            <span className="text-theme-primary font-bold text-sm">
              {experienceYears} Years
            </span>
          </div>
          <input
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-theme-primary"
            max="40"
            min="0"
            type="range"
            value={experienceYears}
            onChange={(e) => onExperienceYearsChange(Number(e.target.value))}
          />
          <div className="flex justify-between text-[10px] text-gray-500 mt-1 px-1 font-medium">
            <span>0</span>
            <span>10</span>
            <span>20</span>
            <span>30</span>
            <span>40+</span>
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
