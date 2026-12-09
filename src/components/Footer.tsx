import { useState, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import type { CityCultureTheme } from '../data/catalog';

interface FooterProps {
  onReplayIntro: () => void;
  activeCulture: CityCultureTheme;
}

export function Footer({ onReplayIntro, activeCulture }: FooterProps) {
  const [email, setEmail] = useState('');
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setConfirmedEmail(trimmed);
    setEmail('');
  };

  return (
    <footer
      style={{ backgroundColor: activeCulture.heroBgHex }}
      className="text-on-obsidian py-unit-12 city-theme-transition"
    >
      <div className="max-w-[1440px] mx-auto px-unit-2 md:px-unit-4">
        {/* Outlined Wordmark */}
        <div className="mb-unit-6 overflow-hidden">
          <p className="font-display text-display-lg-mobile md:text-display-xl uppercase text-stroke-light tracking-tight">
            ADIDAS MOROCCO
          </p>
          <p
            className="font-title text-title-lg mt-unit-1 city-theme-transition"
            style={{ color: activeCulture.secondaryHex }}
          >
            Three stripes. One medina. · {activeCulture.cityName} ({activeCulture.arabicTitle})
          </p>
        </div>

        {/* Three-Stripe Divider */}
        <div className="grid grid-cols-3 gap-unit-1 h-1 mb-unit-6" aria-hidden="true">
          <div className="bg-off-white" />
          <div
            className="city-theme-transition"
            style={{ backgroundColor: activeCulture.secondaryHex }}
          />
          <div
            className="city-theme-transition"
            style={{ backgroundColor: activeCulture.primaryHex }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-unit-6 items-start">
          {/* Newsletter */}
          <div className="md:col-span-6">
            <form
              id="newsletter-form"
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-end gap-unit-2 max-w-lg"
            >
              <label className="flex-1 flex flex-col gap-unit-1">
                <span className="font-label text-label-lg uppercase text-on-obsidian">
                  Drop alerts
                </span>
                <div className="relative flex items-center">
                  <Mail
                    aria-hidden="true"
                    className="w-4 h-4 absolute left-unit-2 text-muted-dark pointer-events-none"
                  />
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    inputMode="email"
                    className="w-full pl-unit-6 pr-unit-2 py-unit-2 rounded border border-outline-dark bg-surface-dark-elevated text-on-surface-dark-elevated font-body text-body-md placeholder:text-muted-dark focus:border-majorelle focus:outline-none focus:ring-1 focus:ring-majorelle"
                  />
                </div>
              </label>
              <button
                type="submit"
                style={{
                  backgroundColor: activeCulture.primaryHex,
                  color: activeCulture.onPrimaryHex,
                }}
                className="inline-flex items-center justify-center px-unit-4 py-unit-2 min-h-[44px] rounded font-label text-label-lg uppercase tracking-widest transition-transform duration-micro ease-micro hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 city-theme-transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-majorelle"
              >
                Join the list
              </button>
            </form>
            <p
              id="newsletter-status"
              className="font-label text-label-sm uppercase mt-unit-2"
              style={{ color: confirmedEmail ? activeCulture.secondaryHex : '#9B8F7A' }}
            >
              {confirmedEmail
                ? `Confirmed — drop alerts enabled for ${confirmedEmail}`
                : 'Casablanca · Marrakech · Rabat · Tangier'}
            </p>
          </div>

          {/* Links & Replay Intro */}
          <div className="md:col-span-6 flex flex-wrap items-center md:justify-end gap-unit-4">
            <a
              href="#collection"
              className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap"
            >
              Collection
            </a>
            <a
              href="#zellige"
              className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap"
            >
              Zellige
            </a>
            <a
              href="#experience"
              className="font-label text-label-lg uppercase text-muted-dark hover:text-on-obsidian transition-colors duration-micro whitespace-nowrap"
            >
              Riad
            </a>
            <button
              id="replay-intro-btn"
              type="button"
              onClick={onReplayIntro}
              style={{ color: activeCulture.secondaryHex }}
              className="font-label text-label-lg uppercase hover:text-on-obsidian transition-colors duration-micro cursor-pointer whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle rounded-sm"
            >
              Replay intro
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
