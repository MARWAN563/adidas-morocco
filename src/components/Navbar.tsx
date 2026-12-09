import { ShoppingBag } from 'lucide-react';
import type { CityCultureTheme } from '../data/catalog';

interface NavbarProps {
  bagCount: number;
  onOpenBag: () => void;
  activeCulture: CityCultureTheme;
}

export function Navbar({ bagCount, onOpenBag, activeCulture }: NavbarProps) {
  return (
    <header
      id="site-header"
      className="sticky top-0 z-40 border-b border-outline-dark backdrop-blur-md city-theme-transition"
      style={{
        backgroundColor: `${activeCulture.heroBgHex}EC`,
        borderBottomColor: `${activeCulture.primaryHex}66`,
      }}
    >
      <div className="max-w-[1440px] mx-auto px-unit-2 md:px-unit-4 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Mark */}
        <a
          href="#hero"
          aria-label="Adidas Morocco Home"
          className="flex items-center gap-unit-1 md:gap-unit-2 rounded-sm shrink-0 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-majorelle"
        >
          <svg width="28" height="20" viewBox="0 0 32 24" fill="none" aria-hidden="true">
            <path d="M2 22L7 14H12L7 22H2Z" fill="#F5F1EA" />
            <path d="M11 22L18 9H23L16 22H11Z" fill="#F5F1EA" />
            <path
              d="M20 22L29 4H32V8L25 22H20Z"
              fill={activeCulture.secondaryHex}
              className="city-theme-transition"
            />
          </svg>
          <span className="font-label text-label-sm uppercase tracking-wider text-on-obsidian whitespace-nowrap">
            adidas morocco
          </span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-unit-4">
          <a
            href="#collection"
            className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle rounded-sm"
          >
            Collection
          </a>
          <a
            href="#zellige"
            className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle rounded-sm"
          >
            Craft
          </a>
          <a
            href="#experience"
            className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle rounded-sm"
          >
            Experience
          </a>
          <a
            href="#stock-gestion"
            className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle rounded-sm"
          >
            Stock
          </a>
          <a
            href="#store-locator"
            className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle rounded-sm"
          >
            Stores
          </a>
        </nav>

        {/* Zone 3: Bag & Primary Action */}
        <div className="flex items-center gap-unit-1 md:gap-unit-2 shrink-0">
          <button
            id="bag-pill"
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="inline-flex items-center gap-unit-1 px-unit-2 py-unit-1 min-h-[40px] rounded border border-outline-dark bg-surface-dark-elevated text-on-surface-dark-elevated font-label text-label-sm uppercase tabular-nums hover:border-sand transition-colors duration-micro cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>{bagCount}</span>
          </button>

          <a
            href="#store-locator"
            style={{
              backgroundColor: activeCulture.primaryHex,
              color: activeCulture.onPrimaryHex,
            }}
            className="inline-flex items-center justify-center px-unit-2 md:px-unit-3 py-unit-1 min-h-[40px] rounded font-label text-label-sm uppercase tracking-wider whitespace-nowrap shrink-0 transition-transform duration-micro ease-micro hover:-translate-y-0.5 city-theme-transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-majorelle"
          >
            {activeCulture.cityName} flagship
          </a>
        </div>
      </div>
    </header>
  );
}
