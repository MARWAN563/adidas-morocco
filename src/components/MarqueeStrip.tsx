import type { CityCultureTheme } from '../data/catalog';

interface MarqueeStripProps {
  activeCulture: CityCultureTheme;
}

export function MarqueeStrip({ activeCulture }: MarqueeStripProps) {
  const items = [
    { label: 'ORIGINALS', outlined: false, color: activeCulture.secondaryHex },
    { label: 'RUNNING', outlined: true, color: activeCulture.primaryHex },
    { label: 'FOOTBALL', outlined: false, color: activeCulture.secondaryHex },
    { label: 'TERRAZZA', outlined: true, color: activeCulture.primaryHex },
    { label: activeCulture.cityName.toUpperCase(), outlined: false, color: activeCulture.tertiaryHex },
  ];

  return (
    <section
      aria-label="Brand categories"
      className="text-on-sand border-b border-outline-light py-unit-3 overflow-hidden city-theme-transition"
      style={{ backgroundColor: activeCulture.cardTintHex }}
    >
      <div className="animate-marquee">
        {[0, 1].map((trackIndex) => (
          <div
            key={trackIndex}
            aria-hidden={trackIndex === 1}
            className="flex items-center gap-unit-4 pr-unit-4"
          >
            {items.map((item) => (
              <div key={`${trackIndex}-${item.label}`} className="flex items-center gap-unit-4">
                <span
                  className={`font-display text-display-lg-mobile md:text-display-lg uppercase ${
                    item.outlined ? 'text-stroke-dark' : ''
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className="font-display text-display-lg-mobile md:text-display-lg city-theme-transition"
                  style={{ color: item.color }}
                  aria-hidden="true"
                >
                  •
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
