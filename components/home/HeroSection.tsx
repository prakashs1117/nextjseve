interface HeroSectionProps {
  title?: string;
  subtitle?: string;
}

export function HeroSection({
  title = 'Pharma Connect 2026',
  subtitle = 'The future of medical innovation and pharmaceutical excellence.',
}: HeroSectionProps) {
  return (
    <div className="px-6 pt-10 pb-8 z-10">
      <h1 className="text-gradient text-[42px] md:text-[56px] font-extrabold leading-[1.1] tracking-tight text-center">
        {title.split(' ').map((word, i) => (
          <span key={i}>
            {word}
            {i < title.split(' ').length - 1 && ' '}
            {i === title.split(' ').length - 2 && <br />}
          </span>
        ))}
      </h1>
      <p className="text-white/80 text-center mt-4 text-base md:text-lg font-medium max-w-[280px] md:max-w-md mx-auto">
        {subtitle}
      </p>
    </div>
  );
}
