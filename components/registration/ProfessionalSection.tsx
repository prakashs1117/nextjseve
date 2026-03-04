'use client';

import { GlassCard } from '@/components/ui/glass-card';

interface ProfessionalSectionProps {
  company: string;
  department: string;
  designation: string;
  onCompanyChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  onDesignationChange: (value: string) => void;
}

export function ProfessionalSection({
  company,
  department,
  designation,
  onCompanyChange,
  onDepartmentChange,
  onDesignationChange,
}: ProfessionalSectionProps) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-theme-primary text-xl">
          corporate_fare
        </span>
        <h3 className="text-[#0d0d1b] dark:text-white text-lg font-bold tracking-tight">
          Professional Affiliation
        </h3>
      </div>
      <GlassCard className="p-5 space-y-4">
        <div className="flex flex-col">
          <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1">
            Company / Institution
          </label>
          <input
            className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
            placeholder="Search institution..."
            type="text"
            value={company}
            onChange={(e) => onCompanyChange(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1">
              Department
            </label>
            <select
              className="form-select w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary"
              value={department}
              onChange={(e) => onDepartmentChange(e.target.value)}
            >
              <option value="">Select...</option>
              <option value="R&D">R&D</option>
              <option value="Clinical Ops">Clinical Ops</option>
              <option value="Innovation">Innovation</option>
              <option value="Medical Affairs">Medical Affairs</option>
              <option value="Regulatory">Regulatory</option>
              <option value="Quality">Quality</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1">
              Designation
            </label>
            <input
              className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
              placeholder="e.g. Director"
              type="text"
              value={designation}
              onChange={(e) => onDesignationChange(e.target.value)}
            />
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
