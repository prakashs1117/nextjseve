'use client';

import Link from 'next/link';

interface EventActionButtonsProps {
  eventSlug: string;
  eventTitle: string;
  eventDescription: string;
  googleCalendarLink: string;
  enableFeed: boolean;
  isRegistered: boolean;
}

export default function EventActionButtons({
  eventSlug,
  eventTitle,
  eventDescription,
  googleCalendarLink,
  enableFeed,
  isRegistered,
}: EventActionButtonsProps) {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: eventTitle,
          text: eventDescription,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled share
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
      {enableFeed && isRegistered && (
        <Link href={`/events/${eventSlug}/feed`}>
          <button className="w-full h-10 rounded-lg bg-theme-primary text-white font-semibold text-sm hover:bg-theme-primary-hover transition-colors flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-base">
              forum
            </span>
            Join Event Feed
          </button>
        </Link>
      )}
      <button
        onClick={handleShare}
        className="w-full h-10 rounded-lg border border-theme-primary text-theme-primary font-semibold text-sm hover:bg-theme-primary/5 transition-colors flex items-center justify-center gap-2"
      >
        <span className="material-symbols-outlined text-base">
          share
        </span>
        Share Event
      </button>
      <div className="relative group">
        <button className="w-full h-10 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
          <span className="material-symbols-outlined text-base">
            calendar_add_on
          </span>
          Add to Calendar
        </button>
        <div className="hidden group-hover:block absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-10">
          <a
            href={googleCalendarLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <span className="material-symbols-outlined text-base">event</span>
              Google Calendar
            </div>
          </a>
          <a
            href={`/api/v1/events/${eventSlug}/calendar`}
            download={`${eventSlug}.ics`}
            className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-t border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <span className="material-symbols-outlined text-base">download</span>
              Download .ics
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
