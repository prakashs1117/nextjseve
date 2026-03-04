'use client';

import { GlassCard } from '@/components/ui/glass-card';

interface PersonalInfoSectionProps {
  fullName: string;
  email: string;
  onFullNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
}

export function PersonalInfoSection({
  fullName,
  email,
  onFullNameChange,
  onEmailChange,
}: PersonalInfoSectionProps) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-theme-primary text-xl">
          account_circle
        </span>
        <h3 className="text-[#0d0d1b] dark:text-white text-lg font-bold tracking-tight">
          Personal Information
        </h3>
      </div>
      <GlassCard className="p-5 space-y-4">
        <div className="flex flex-col">
          <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1">
            Full Name
          </label>
          <input
            className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
            placeholder="e.g. Dr. Jane Smith"
            type="text"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1">
            Work Email
          </label>
          <input
            className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
            placeholder="jane.smith@healthcare.org"
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
          />
        </div>
      </GlassCard>
    </section>
  );
}
