import type { ArchitecturalMotif } from '../data/catalog';

interface CityMotifBannerProps {
  motif: ArchitecturalMotif;
  primaryHex: string;
  secondaryHex: string;
}

export function CityMotifBanner({ motif, primaryHex, secondaryHex }: CityMotifBannerProps) {
  if (motif === 'art-deco') {
    // Casablanca: Hassan II Minaret Tower & Art Deco sunburst colonnade
    return (
      <svg
        viewBox="0 0 600 96"
        className="w-full h-20 block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="600" height="96" fill={primaryHex} opacity="0.1" />
        {[60, 180, 420, 540].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 0)`}>
            <path
              d="M-36 96 V48 A36 36 0 0 1 36 48 V96"
              fill="none"
              stroke={primaryHex}
              strokeWidth="1.25"
              opacity="0.45"
            />
            <path
              d="M0 96 L-24 26 M0 96 L0 16 M0 96 L24 26"
              stroke={secondaryHex}
              strokeWidth="1.1"
              opacity="0.55"
            />
          </g>
        ))}
        {/* Central Hassan II Minaret Tower silhouette */}
        <g transform="translate(300, 0)">
          <path
            d="M-24 96 V38 H-16 V24 L0 8 L16 24 V38 H24 V96"
            fill={primaryHex}
            fillOpacity="0.18"
            stroke={primaryHex}
            strokeWidth="1.6"
          />
          <rect x="-12" y="42" width="24" height="10" fill={secondaryHex} opacity="0.7" />
          <path
            d="M-8 96 V68 A8 8 0 0 1 8 68 V96"
            fill="none"
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          <circle cx="0" cy="6" r="3" fill={secondaryHex} />
        </g>
      </svg>
    );
  }

  if (motif === 'zellige') {
    // Marrakech: Koutoubia Minaret Tower & 8-point khatam zellige lattice
    return (
      <svg
        viewBox="0 0 600 96"
        className="w-full h-20 block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="600" height="96" fill={primaryHex} opacity="0.1" />
        {[56, 152, 448, 544].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 48)`}>
            <rect
              x="-22"
              y="-22"
              width="44"
              height="44"
              fill="none"
              stroke={primaryHex}
              strokeWidth="1.35"
              opacity="0.6"
            />
            <rect
              x="-22"
              y="-22"
              width="44"
              height="44"
              transform="rotate(45)"
              fill="none"
              stroke={secondaryHex}
              strokeWidth="1.35"
              opacity="0.75"
            />
            <circle cx="0" cy="0" r="4.5" fill={primaryHex} opacity="0.8" />
          </g>
        ))}
        {/* Koutoubia Minaret & Medina Battlements */}
        <g transform="translate(300, 0)">
          <path
            d="M-56 96 V82 H-48 V88 H-40 V82 H-32 V96 M32 96 V82 H40 V88 H48 V82 H56 V96"
            fill="none"
            stroke={primaryHex}
            strokeWidth="1.4"
          />
          <rect
            x="-22"
            y="26"
            width="44"
            height="70"
            fill={primaryHex}
            fillOpacity="0.16"
            stroke={primaryHex}
            strokeWidth="1.6"
          />
          <rect
            x="-13"
            y="14"
            width="26"
            height="12"
            fill={secondaryHex}
            fillOpacity="0.25"
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          <path d="M-8 14 Q0 4 8 14" fill={secondaryHex} />
          <line x1="0" y1="2" x2="0" y2="8" stroke={secondaryHex} strokeWidth="1.5" />
          <path d="M-12 52 H12 M-12 64 H12" stroke={secondaryHex} strokeWidth="1.2" />
        </g>
      </svg>
    );
  }

  if (motif === 'kasbah') {
    // Rabat: Hassan Tower & Colonnade Pillars + Scalloped Kasbah Arches
    return (
      <svg
        viewBox="0 0 600 96"
        className="w-full h-20 block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="600" height="96" fill={primaryHex} opacity="0.1" />
        {[40, 100, 160, 440, 500, 560].map((x) => (
          <g key={x} transform={`translate(${x}, 0)`}>
            <rect
              x="-5"
              y="48"
              width="10"
              height="48"
              fill="none"
              stroke={secondaryHex}
              strokeWidth="1.3"
              opacity="0.7"
            />
            <path
              d="M-24 96 V58 C-24 38 -12 24 0 24 C12 24 24 38 24 58 V96"
              fill="none"
              stroke={primaryHex}
              strokeWidth="1.2"
              opacity="0.55"
            />
          </g>
        ))}
        {/* Hassan Tower monumental flat-top Almohad silhouette */}
        <g transform="translate(300, 0)">
          <rect
            x="-26"
            y="14"
            width="52"
            height="82"
            fill={secondaryHex}
            fillOpacity="0.18"
            stroke={secondaryHex}
            strokeWidth="1.7"
          />
          <path
            d="M-18 32 L0 22 L18 32 M-18 44 L0 34 L18 44 M-18 56 L0 46 L18 56"
            fill="none"
            stroke={primaryHex}
            strokeWidth="1.2"
          />
          <path
            d="M-10 96 V72 A10 10 0 0 1 10 72 V96"
            fill={primaryHex}
            fillOpacity="0.28"
            stroke={primaryHex}
            strokeWidth="1.4"
          />
        </g>
      </svg>
    );
  }

  // Tangier: Cap Spartel Lighthouse Beacon Rays & Strait Coastal Waves
  return (
    <svg
      viewBox="0 0 600 96"
      className="w-full h-20 block"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="600" height="96" fill={primaryHex} opacity="0.1" />
      <path
        d="M0 74 Q75 54 150 74 T300 74 T450 74 T600 74"
        fill="none"
        stroke={secondaryHex}
        strokeWidth="1.6"
        opacity="0.75"
      />
      <path
        d="M0 60 Q75 40 150 60 T300 60 T450 60 T600 60"
        fill="none"
        stroke={primaryHex}
        strokeWidth="1.3"
        strokeDasharray="5 5"
        opacity="0.6"
      />
      {/* Cap Spartel Lighthouse & Beacon Beams */}
      <g transform="translate(300, 0)">
        <polygon points="-240,12 0,24 -240,36" fill={secondaryHex} opacity="0.14" />
        <polygon points="240,12 0,24 240,36" fill={secondaryHex} opacity="0.14" />
        <path
          d="M-28 96 V58 H-16 V32 H16 V58 H28 V96"
          fill={primaryHex}
          fillOpacity="0.2"
          stroke={primaryHex}
          strokeWidth="1.6"
        />
        <rect
          x="-11"
          y="18"
          width="22"
          height="14"
          fill={secondaryHex}
          fillOpacity="0.4"
          stroke={secondaryHex}
          strokeWidth="1.4"
        />
        <path d="M-12 18 L0 8 L12 18 Z" fill={primaryHex} />
        <circle cx="0" cy="25" r="3.5" fill="#FDE68A" />
      </g>
    </svg>
  );
}
