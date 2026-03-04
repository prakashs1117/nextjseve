'use client';

import { useColorTheme } from '@/lib/theme-context';
import { useState, useRef, useEffect } from 'react';

const themes = [
  { value: 'purple', label: 'Purple', color: '#503291' },
  { value: 'green', label: 'Green', color: '#2d7a4a' },
  { value: 'blue', label: 'Blue', color: '#2563eb' },
  { value: 'yellow', label: 'Amber', color: '#d97706' },
] as const;

export function ThemeSwitcher() {
  const { colorTheme: theme, setColorTheme: setTheme } = useColorTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentTheme = themes.find((t) => t.value === theme);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 h-10 px-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        aria-label="Change theme color"
      >
        <div
          className="w-5 h-5 rounded-full border-2 border-white dark:border-gray-900 shadow-sm"
          style={{ backgroundColor: currentTheme?.color }}
        />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:inline">
          {currentTheme?.label}
        </span>
        <span className="material-symbols-outlined text-base text-gray-500 dark:text-gray-400">
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50 min-w-[160px]">
          {themes.map((t) => (
            <button
              key={t.value}
              onClick={() => {
                setTheme(t.value);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left flex items-center gap-3 ${
                theme === t.value ? 'bg-gray-50 dark:bg-gray-700' : ''
              }`}
            >
              <div
                className="w-5 h-5 rounded-full border-2 border-white dark:border-gray-900 shadow-sm flex-shrink-0"
                style={{ backgroundColor: t.color }}
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.label}
              </span>
              {theme === t.value && (
                <span className="material-symbols-outlined text-base text-gray-500 dark:text-gray-400 ml-auto">
                  check
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
