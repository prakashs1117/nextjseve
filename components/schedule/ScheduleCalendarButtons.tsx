'use client';

import { useState, useRef, useEffect } from 'react';

interface EventData {
  slug: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  venue: string;
}

interface ScheduleItemData {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location: string;
}

interface ScheduleCalendarButtonsProps {
  event: EventData;
  scheduleItems: ScheduleItemData[];
}

export default function ScheduleCalendarButtons({
  event,
  scheduleItems,
}: ScheduleCalendarButtonsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const generateGoogleCalendarUrl = (
    title: string,
    description: string,
    startTime: string,
    endTime: string,
    location: string
  ) => {
    const start = new Date(startTime)
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
    const end = new Date(endTime)
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      details: description,
      location: location,
      dates: `${start}/${end}`,
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const handleAddFullSchedule = () => {
    if (scheduleItems.length === 0) {
      // If no schedule items, add the main event
      const url = generateGoogleCalendarUrl(
        event.title,
        event.description,
        event.startTime,
        event.endTime,
        event.venue
      );
      window.open(url, '_blank');
    } else {
      // Open each schedule item in a new tab
      scheduleItems.forEach((item, index) => {
        setTimeout(() => {
          const url = generateGoogleCalendarUrl(
            `${event.title} - ${item.title}`,
            item.description,
            item.startTime,
            item.endTime,
            item.location
          );
          window.open(url, '_blank');
        }, index * 500); // Stagger the openings to avoid popup blockers
      });
    }
    setIsOpen(false);
  };

  const handleDownloadICS = () => {
    window.open(`/api/v1/events/${event.slug}/calendar`, '_blank');
    setIsOpen(false);
  };

  return (
    <div className="relative w-full sm:w-auto" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-10 px-4 rounded-xl bg-white/20 text-white font-semibold hover:bg-white/30 transition-colors flex items-center justify-center gap-2"
      >
        <span className="material-symbols-outlined text-base">
          calendar_add_on
        </span>
        <span className="text-sm sm:text-base">Add to Calendar</span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-10 w-full sm:min-w-[200px] sm:w-auto">
          <button
            onClick={handleAddFullSchedule}
            className="w-full px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <span className="material-symbols-outlined text-base">event</span>
              <span>
                Google Calendar
                {scheduleItems.length > 0 && (
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                    ({scheduleItems.length} items)
                  </span>
                )}
              </span>
            </div>
          </button>

          <button
            onClick={handleDownloadICS}
            className="w-full px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-t border-gray-200 dark:border-gray-700 text-left"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <span className="material-symbols-outlined text-base">download</span>
              Download .ics
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
