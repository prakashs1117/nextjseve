interface StatCardProps {
  icon: string;
  label: string;
  value: string;
}

function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <div className="flex min-w-[145px] flex-1 flex-col gap-2 glass-card rounded-2xl p-5 shadow-xl">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-purple-200/60 text-sm">
          {icon}
        </span>
        <p className="text-purple-100/60 text-[10px] font-bold uppercase tracking-widest">
          {label}
        </p>
      </div>
      <p className="text-white text-2xl font-bold leading-tight">{value}</p>
    </div>
  );
}

interface StatsCardsProps {
  attendees: number;
  sessions: number;
  speakers: number;
}

export function StatsCards({ attendees, sessions, speakers }: StatsCardsProps) {
  return (
    <div className="flex gap-3 py-4 overflow-x-auto no-scrollbar z-10">
      <StatCard icon="groups" label="Attendees" value={`${attendees}+`} />
      <StatCard icon="calendar_today" label="Sessions" value={`${sessions}+`} />
      <StatCard icon="mic" label="Speakers" value={`${speakers}+`} />
    </div>
  );
}
