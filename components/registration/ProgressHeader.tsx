'use client';

import Link from 'next/link';

interface ProgressHeaderProps {
  eventTitle: string;
  currentStep: number;
  totalSteps: number;
  progress: number;
}

export function ProgressHeader({
  eventTitle,
  currentStep,
  totalSteps,
  progress,
}: ProgressHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#0e0c1a]/90 backdrop-blur-md">
      <div className="flex items-center p-4 justify-between border-b border-theme-primary/10">
        <div className="flex items-center gap-3">
          <Link href="/events">
            <span className="material-symbols-outlined text-theme-primary text-[28px] cursor-pointer hover:opacity-70 transition-opacity">
              arrow_back_ios
            </span>
          </Link>
          <h2 className="text-[#0d0d1b] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
            {eventTitle}
          </h2>
        </div>
        <div className="flex items-center bg-theme-primary/10 px-3 py-1 rounded-full">
          <span className="text-theme-primary text-xs font-bold uppercase tracking-wider">
            Step {currentStep} of {totalSteps}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-2 p-4 bg-white dark:bg-[#0e0c1a]">
        <div className="flex justify-between items-center">
          <p className="text-[#0d0d1b] dark:text-gray-300 text-sm font-semibold">
            Registration Progress
          </p>
          <p className="text-theme-primary text-sm font-bold">{progress}% Complete</p>
        </div>
        <div className="rounded-full bg-gray-200 dark:bg-gray-800 h-2 overflow-hidden">
          <div
            className="h-full rounded-full bg-theme-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </header>
  );
}
