import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, Box, Building2, Footprints, Landmark } from 'lucide-react';
import {
  CITY_CULTURES,
  PRODUCTS,
  STORE_CITY_ORDER,
  STORES,
  type CityCultureTheme,
  type CityId,
  type Product,
} from '../data/catalog';
import { Hero3DCanvas } from './Hero3DCanvas';
import { Relic3DStage } from './Relic3DStage';

interface HeroSectionProps {
  activeCity: CityId;
  activeCulture: CityCultureTheme;
  onSelectCity: (city: CityId) => void;
  onInspectProduct: (product: Product) => void;
}

export function HeroSection({
  activeCity,
  activeCulture,
  onSelectCity,
  onInspectProduct,
}: HeroSectionProps) {
  const [stageMode, setStageMode] = useState<'tower' | 'sneaker' | '3d'>('tower');
  const [tilt, setTilt] = useState({ rx: '0', ry: '0' });
  const [btnOffset, setBtnOffset] = useState({ x: 0, y: 0 });
  const [imgError, setImgError] = useState(false);

  const recommendedProduct =
    PRODUCTS.find((p) => p.id === activeCulture.recommendedProductId) || PRODUCTS[0];
  const activeStore = STORES[activeCity];

  const handleStageMove = (e: MouseEvent<HTMLDivElement>) => {
    if (stageMode === '3d') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: (-y * 14).toFixed(1),
      ry: (x * 14).toFixed(1),
    });
  };

  const handleStageLeave = () => {
    setTilt({ rx: '0', ry: '0' });
  };

  const handlePrimaryMove = (e: MouseEvent<HTMLAnchorElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width / 2) * 0.15;
    const dy = (e.clientY - rect.top - rect.height / 2) * 0.15;
    setBtnOffset({ x: Number(dx.toFixed(1)), y: Number(dy.toFixed(1)) });
  };

  const handlePrimaryLeave = () => {
    setBtnOffset({ x: 0, y: 0 });
  };

  const displayedPhoto =
    stageMode === 'tower' ? activeCulture.towerImage : recommendedProduct.image;
  const displayedAlt =
    stageMode === 'tower' ? activeCulture.towerAlt : recommendedProduct.alt;

  return (
    <section
      id="hero"
      style={{ backgroundColor: activeCulture.heroBgHex }}
      className="relative text-on-obsidian overflow-hidden border-b border-outline-dark city-theme-transition"
    >
      <Hero3DCanvas
        primaryHex={activeCulture.primaryHex}
        secondaryHex={activeCulture.secondaryHex}
      />
      <div className="film-grain pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Dynamic City-Specific Moorish Arch & Tower Wireframe */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
        viewBox="0 0 1440 820"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M480 820V380C480 225.36 587.452 100 720 100C852.548 100 960 225.36 960 380V820"
          stroke={activeCulture.primaryHex}
          strokeWidth="1.25"
        />
        <path
          d="M540 820V395C540 265.213 620.589 160 720 160C819.411 160 900 265.213 900 395V820"
          stroke={activeCulture.secondaryHex}
          strokeWidth="0.9"
          strokeDasharray="6 6"
        />
      </svg>

      <div className="relative max-w-[1440px] mx-auto px-unit-2 md:px-unit-4 py-unit-8 md:py-unit-12 grid grid-cols-1 lg:grid-cols-12 gap-unit-6 items-center">
        {/* Left Copy Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 flex flex-col items-start gap-unit-3 z-10"
        >
          {/* Interactive City Culture Switcher */}
          <div
            className="flex flex-wrap items-center gap-unit-1"
            role="tablist"
            aria-label="Choose Moroccan city culture theme"
          >
            {STORE_CITY_ORDER.map((cityId) => {
              const culture = CITY_CULTURES[cityId];
              const active = activeCity === cityId;
              return (
                <button
                  key={cityId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setImgError(false);
                    onSelectCity(cityId);
                  }}
                  style={
                    active
                      ? {
                          backgroundColor: culture.primaryHex,
                          borderColor: culture.secondaryHex,
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded border font-label text-[11px] uppercase tracking-wider transition-colors duration-micro cursor-pointer whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle ${
                    active
                      ? 'font-bold'
                      : 'border-white/20 bg-black/35 text-muted-dark hover:text-on-obsidian hover:border-sand'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: culture.secondaryHex }}
                    aria-hidden="true"
                  />
                  <span>{culture.cityName}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCity}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="flex flex-col items-start gap-unit-2"
            >
              <span
                className="font-label text-label-lg uppercase city-theme-transition"
                style={{ color: activeCulture.secondaryHex }}
              >
                {activeCulture.cityName} · {activeCulture.arabicTitle} · {activeCulture.towerName}
              </span>

              <h1 className="font-display text-display-xl-mobile md:text-display-xl uppercase text-on-obsidian text-balance">
                {activeCulture.heroHeadline}
              </h1>

              <p className="font-body text-body-lg text-muted-dark max-w-prose text-pretty">
                {activeCulture.culturalStory}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-unit-2 pt-unit-1">
            <a
              href="#collection"
              onMouseMove={handlePrimaryMove}
              onMouseLeave={handlePrimaryLeave}
              style={{
                transform: `translate(${btnOffset.x}px, ${btnOffset.y}px)`,
                backgroundColor: activeCulture.primaryHex,
                color: activeCulture.onPrimaryHex,
              }}
              className="inline-flex items-center justify-center px-unit-4 py-unit-2 rounded font-label text-label-lg uppercase tracking-widest transition-transform duration-micro ease-micro hover:-translate-y-0.5 city-theme-transition whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-majorelle"
            >
              Explore collection
            </a>

            <button
              type="button"
              onClick={() => onInspectProduct(recommendedProduct)}
              style={{ borderColor: activeCulture.secondaryHex }}
              className="inline-flex items-center gap-unit-1 px-unit-3 py-unit-2 rounded border bg-black/40 text-on-obsidian font-label text-label-lg uppercase tracking-widest transition-colors duration-micro ease-micro hover:bg-black/70 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-majorelle"
            >
              <Box className="w-4 h-4" style={{ color: activeCulture.secondaryHex }} aria-hidden="true" />
              <span>{recommendedProduct.name}</span>
            </button>

            <a
              href="#store-locator"
              className="inline-flex items-center gap-unit-1 px-unit-3 py-unit-2 rounded border border-white/20 bg-black/35 text-muted-dark hover:text-on-obsidian font-label text-label-lg uppercase tracking-widest transition-colors duration-micro whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-majorelle"
            >
              <Landmark className="w-4 h-4" aria-hidden="true" />
              <span>Real store map</span>
            </a>
          </div>
        </motion.div>

        {/* Right Stage: City Tower Landmark + Signature Drop + Interactive 3D */}
        <div
          id="hero-stage"
          onMouseMove={handleStageMove}
          onMouseLeave={handleStageLeave}
          className="lg:col-span-6 relative flex flex-col items-center justify-center z-10"
        >
          <div
            className="pointer-events-none absolute w-80 h-80 rounded-full blur-3xl opacity-35 city-theme-transition"
            style={{ backgroundColor: activeCulture.primaryHex }}
            aria-hidden="true"
          />

          <div className="w-full max-w-xl">
            {/* Stage Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-unit-2 mb-unit-2">
              <div
                className="inline-flex rounded border border-white/20 bg-black/45 p-0.5"
                role="tablist"
                aria-label="Hero showcase view mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === 'tower'}
                  onClick={() => {
                    setImgError(false);
                    setStageMode('tower');
                  }}
                  style={
                    stageMode === 'tower'
                      ? { backgroundColor: activeCulture.primaryHex, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm font-label text-[11px] uppercase tracking-wider cursor-pointer transition-colors duration-micro whitespace-nowrap ${
                    stageMode === 'tower' ? '' : 'text-muted-dark hover:text-on-obsidian'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>City &amp; Tower</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === 'sneaker'}
                  onClick={() => {
                    setImgError(false);
                    setStageMode('sneaker');
                  }}
                  style={
                    stageMode === 'sneaker'
                      ? { backgroundColor: activeCulture.primaryHex, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm font-label text-[11px] uppercase tracking-wider cursor-pointer transition-colors duration-micro whitespace-nowrap ${
                    stageMode === 'sneaker' ? '' : 'text-muted-dark hover:text-on-obsidian'
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>City Sneaker</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === '3d'}
                  onClick={() => setStageMode('3d')}
                  style={
                    stageMode === '3d'
                      ? { backgroundColor: activeCulture.primaryHex, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm font-label text-[11px] uppercase tracking-wider cursor-pointer transition-colors duration-micro whitespace-nowrap ${
                    stageMode === '3d' ? '' : 'text-muted-dark hover:text-on-obsidian'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Interactive 3D</span>
                </button>
              </div>

              <span
                className="font-label text-label-sm uppercase truncate max-w-[220px]"
                style={{ color: activeCulture.secondaryHex }}
              >
                {activeCulture.culturalSubtitle}
              </span>
            </div>

            {stageMode === '3d' ? (
              <Relic3DStage
                primaryHex={activeCulture.primaryHex}
                secondaryHex={activeCulture.secondaryHex}
                accentColors={recommendedProduct.accentColors}
                title={recommendedProduct.name}
                subtitle={`Drag to orbit · ${activeCulture.cityName} Zellige Pedestal`}
                heightClass="aspect-[4/3]"
              />
            ) : (
              <div
                id="hero-sneaker-tilt"
                style={{
                  transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
                className="relative w-full animate-bob transition-transform duration-micro ease-micro"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeCity}-${stageMode}`}
                    initial={{ opacity: 0.25, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.35 }}
                    className="relative rounded-lg overflow-hidden border bg-surface-dark-elevated city-theme-transition"
                    style={{ borderColor: `${activeCulture.primaryHex}99` }}
                  >
                    {imgError ? (
                      <div className="w-full aspect-[4/3] bg-gradient-to-br from-obsidian via-surface-dark-elevated to-majorelle/30 flex flex-col items-center justify-center p-unit-4 text-center">
                        <span className="font-display text-headline-lg uppercase text-sand">
                          {activeCulture.cityName} · {activeCulture.towerName}
                        </span>
                        <span className="font-label text-label-sm uppercase text-muted-dark mt-unit-1">
                          {activeStore.name}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={displayedPhoto}
                        alt={displayedAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="w-full aspect-[4/3] object-cover"
                      />
                    )}

                    {/* Measured Contrast Scrim with City Tower & Signature Sneaker Inset */}
                    <div className="absolute inset-x-0 bottom-0 p-unit-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between gap-unit-2">
                      <div>
                        <p
                          className="font-label text-[11px] uppercase tracking-wider"
                          style={{ color: activeCulture.secondaryHex }}
                        >
                          {activeCulture.cityName} · {activeCulture.arabicTitle}
                        </p>
                        <p className="font-title text-title-md text-white">
                          {stageMode === 'tower'
                            ? activeCulture.towerName
                            : recommendedProduct.name}
                        </p>
                      </div>

                      {stageMode === 'tower' && (
                        <button
                          type="button"
                          onClick={() => onInspectProduct(recommendedProduct)}
                          className="inline-flex items-center gap-2 p-1.5 pr-2.5 rounded border border-white/25 bg-black/70 hover:bg-black/90 text-left cursor-pointer transition-colors"
                        >
                          <img
                            src={recommendedProduct.image}
                            alt={recommendedProduct.alt}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 object-cover rounded-sm shrink-0"
                          />
                          <div>
                            <span className="block font-label text-[10px] uppercase text-sand">
                              City Drop
                            </span>
                            <span className="block font-label text-[11px] font-semibold text-white whitespace-nowrap">
                              {recommendedProduct.priceFormatted}
                            </span>
                          </div>
                        </button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-unit-2 flex items-center justify-between px-unit-1">
                  <span className="font-label text-label-sm uppercase text-muted-dark">
                    {activeCulture.towerName} · Move cursor to tilt
                  </span>
                  <span
                    className="font-label text-label-sm uppercase tabular-nums"
                    style={{ color: activeCulture.secondaryHex }}
                  >
                    {tilt.rx}° / {tilt.ry}°
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="relative max-w-[1440px] mx-auto px-unit-2 md:px-unit-4 pb-unit-4 flex items-center justify-between border-t border-white/15 pt-unit-3">
        <span className="font-label text-label-sm uppercase text-muted-dark tabular-nums">
          {activeStore.name} · {activeStore.coordinates}
        </span>
        <a
          href="#collection"
          className="inline-flex items-center gap-unit-1 font-label text-label-sm uppercase text-on-obsidian hover:text-sand transition-colors duration-micro whitespace-nowrap"
        >
          <span>Scroll to discover</span>
          <ArrowDown className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
