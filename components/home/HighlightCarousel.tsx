import Image from 'next/image';

interface Highlight {
  id: string;
  title: string;
  subtitle: string;
  imagePath: string;
}

interface HighlightCarouselProps {
  highlights: Highlight[];
}

export function HighlightCarousel({ highlights }: HighlightCarouselProps) {
  if (highlights.length === 0) return null;

  return (
    <div className="z-10 mt-6">
      <div className="flex items-center justify-between px-6 pb-4">
        <h3 className="text-white text-xl font-bold leading-tight tracking-tight">
          Event Highlights
        </h3>
        <span className="text-white/60 text-sm font-semibold cursor-pointer hover:text-white/80 transition-colors">
          See all
        </span>
      </div>
      <div className="flex gap-4 px-6 overflow-x-auto no-scrollbar pb-10">
        {highlights.map((highlight) => (
          <div key={highlight.id} className="min-w-[280px] flex flex-col gap-3">
            <div className="w-full h-44 rounded-2xl overflow-hidden glass-card relative group shadow-lg cursor-pointer">
              <Image
                className="w-full h-full object-cover opacity-70 group-hover:opacity-80 group-hover:scale-105 transition-all duration-300"
                src={highlight.imagePath}
                alt={highlight.title}
                width={280}
                height={176}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2a1652]/90 via-[#2a1652]/20 to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <p className="text-white font-bold text-lg">{highlight.title}</p>
                <p className="text-purple-100/70 text-xs">{highlight.subtitle}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
