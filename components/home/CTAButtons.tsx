import Link from 'next/link';

export function CTAButtons() {
  return (
    <div className="flex justify-center z-10 mt-2">
      <div className="flex flex-1 gap-4 max-w-[480px] flex-col items-stretch py-3">
        <Link href="/events">
          <button className="w-full flex items-center justify-center rounded-xl h-14 px-5 btn-gradient text-white text-base font-bold shadow-lg shadow-primary/40 transition-transform active:scale-95 hover:shadow-xl hover:shadow-primary/50">
            <span className="material-symbols-outlined mr-2">how_to_reg</span>
            <span className="truncate">Register Now</span>
          </button>
        </Link>
        <Link href="/schedule">
          <button className="w-full flex items-center justify-center rounded-xl h-14 px-5 border border-white/20 bg-white/10 text-white text-base font-bold backdrop-blur-md transition-all active:scale-95 hover:bg-white/15">
            <span className="material-symbols-outlined mr-2 text-purple-200">
              event_note
            </span>
            <span className="truncate">View Schedule</span>
          </button>
        </Link>
        <Link href="/tickets">
          <button className="w-full flex items-center justify-center rounded-xl h-14 px-5 border border-white/20 bg-white/10 text-white text-base font-bold backdrop-blur-md transition-all active:scale-95 hover:bg-white/15">
            <span className="material-symbols-outlined mr-2 text-purple-200">
              confirmation_number
            </span>
            <span className="truncate">My Tickets</span>
          </button>
        </Link>
      </div>
    </div>
  );
}
