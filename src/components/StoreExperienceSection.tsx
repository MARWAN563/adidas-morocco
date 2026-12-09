import { useEffect, useState, type FormEvent } from 'react';
import { CalendarCheck2, ChevronDown, Footprints, Landmark, PenTool, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CITY_CULTURES,
  EXPERIENCE_ZONES,
  STORE_CITY_ORDER,
  type CityCultureTheme,
  type CityId,
  type ExperienceZone,
} from '../data/catalog';

interface StoreExperienceSectionProps {
  activeCulture: CityCultureTheme;
}

interface StudioPass {
  passCode: string;
  cityId: CityId;
  zoneId: string;
  slot: string;
  guestName: string;
}

const VIP_PASS_STORAGE_KEY = 'adidas-morocco-vip-pass-v1';
const STUDIO_SLOTS = ['11:00', '15:30', '19:00'] as const;

function ZoneIcon({ icon, color }: { icon: ExperienceZone['icon']; color: string }) {
  if (icon === 'customization') {
    return <PenTool className="w-5 h-5 shrink-0" style={{ color }} aria-hidden="true" />;
  }
  if (icon === 'run-lab') {
    return <Footprints className="w-5 h-5 shrink-0" style={{ color }} aria-hidden="true" />;
  }
  return <Landmark className="w-5 h-5 shrink-0" style={{ color }} aria-hidden="true" />;
}

export function StoreExperienceSection({ activeCulture }: StoreExperienceSectionProps) {
  const [expandedId, setExpandedId] = useState<string>('customization');
  const [imgError, setImgError] = useState(false);

  const [bookingCity, setBookingCity] = useState<CityId>(activeCulture.id);
  const [bookingZoneId, setBookingZoneId] = useState<string>(EXPERIENCE_ZONES[0].id);
  const [bookingSlot, setBookingSlot] = useState<string>('15:30');
  const [guestName, setGuestName] = useState('');
  const [confirmedPass, setConfirmedPass] = useState<StudioPass | null>(() => {
    try {
      const raw = window.localStorage.getItem(VIP_PASS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StudioPass) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    setImgError(false);
    setBookingCity(activeCulture.id);
  }, [activeCulture.id]);

  useEffect(() => {
    try {
      if (confirmedPass) {
        window.localStorage.setItem(VIP_PASS_STORAGE_KEY, JSON.stringify(confirmedPass));
      } else {
        window.localStorage.removeItem(VIP_PASS_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [confirmedPass]);

  const handleMintPass = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = guestName.trim();
    if (!cleaned) return;
    const code = `MA-VIP-${Math.floor(1000 + (Date.now() % 9000))}`;
    setConfirmedPass({
      passCode: code,
      cityId: bookingCity,
      zoneId: bookingZoneId,
      slot: bookingSlot,
      guestName: cleaned,
    });
    setGuestName('');
  };

  return (
    <section
      id="experience"
      className="text-on-surface py-unit-12 border-b border-outline-light city-theme-transition"
      style={{ backgroundColor: activeCulture.surfaceTintHex }}
    >
      <div className="max-w-[1440px] mx-auto px-unit-2 md:px-unit-4 grid grid-cols-1 lg:grid-cols-12 gap-unit-6 items-start">
        {/* Left Sticky City Architectural & Tower Arch Frame */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <div
            className="p-unit-3 rounded-t-full border city-theme-transition"
            style={{
              backgroundColor: activeCulture.cardTintHex,
              borderColor: `${activeCulture.primaryHex}55`,
            }}
          >
            <div className="relative overflow-hidden rounded-t-full border border-outline-light bg-surface-container-low">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCulture.id}
                  initial={{ opacity: 0.25 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.35 }}
                >
                  {imgError ? (
                    <div className="w-full aspect-[3/4] bg-gradient-to-b from-sand via-surface-container-low to-majorelle/20 flex flex-col items-center justify-center p-unit-4 text-center">
                      <span className="font-display text-headline-md uppercase text-on-surface">
                        {activeCulture.cityName} Flagship
                      </span>
                      <span className="font-label text-label-sm uppercase text-muted-light mt-unit-1">
                        {activeCulture.towerName}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={activeCulture.riadImage}
                      alt={activeCulture.riadAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full aspect-[3/4] object-cover"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 p-unit-3 bg-gradient-to-t from-black/80 via-black/35 to-transparent text-white">
                <span
                  className="block font-label text-[11px] uppercase tracking-wider"
                  style={{ color: activeCulture.secondaryHex }}
                >
                  {activeCulture.cityName} · {activeCulture.arabicTitle}
                </span>
                <span className="block font-title text-title-md">
                  {activeCulture.id === 'marrakech'
                    ? 'Marrakech Courtyard Riad'
                    : activeCulture.towerName}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-unit-2 flex items-center justify-between px-unit-1">
            <span className="font-label text-label-sm uppercase text-muted-light">
              {activeCulture.culturalSubtitle}
            </span>
            <span
              className="font-label text-label-sm uppercase city-theme-transition shrink-0"
              style={{ color: activeCulture.primaryHex }}
            >
              3 Zones
            </span>
          </div>
        </div>

        {/* Right Feature Zones + VIP Flagship Studio Pass Booking */}
        <div className="lg:col-span-7 flex flex-col gap-unit-4">
          <div className="mb-unit-1">
            <span
              className="font-label text-label-lg uppercase city-theme-transition"
              style={{ color: activeCulture.primaryHex }}
            >
              In-Store Experience · {activeCulture.cityName} ({activeCulture.arabicTitle})
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface mt-unit-1 text-balance">
              More than a retail floor.
            </h2>
          </div>

          {EXPERIENCE_ZONES.map((zone, idx) => {
            const isOpen = expandedId === zone.id;
            return (
              <motion.article
                key={zone.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="p-unit-4 rounded border bg-white/80 city-theme-transition"
                style={{
                  borderColor: isOpen ? activeCulture.primaryHex : '#D2C5AD',
                }}
              >
                <header className="flex items-center justify-between gap-unit-2 mb-unit-2">
                  <h3 className="font-headline text-headline-md uppercase text-on-surface">
                    {zone.title}
                  </h3>
                  <div className="flex items-center gap-unit-2">
                    <ZoneIcon icon={zone.icon} color={activeCulture.primaryHex} />
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? '' : zone.id)}
                      aria-expanded={isOpen}
                      aria-label={`Toggle details for ${zone.title}`}
                      className="p-1.5 rounded border border-outline-light text-on-surface hover:border-obsidian transition-colors duration-micro cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-micro ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </header>

                <p className="font-body text-body-lg text-muted-light text-pretty">
                  {zone.description}
                </p>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-unit-3 pt-unit-2 border-t border-outline-light flex flex-col sm:flex-row sm:items-center justify-between gap-unit-2">
                        <span
                          className="font-label text-label-sm uppercase"
                          style={{ color: activeCulture.primaryHex }}
                        >
                          {zone.schedule}
                        </span>
                        <span className="font-body text-body-md text-on-surface">
                          {zone.highlight}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}

          {/* Interactive VIP Flagship Studio Pass Module */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="mt-unit-2 p-unit-4 rounded border bg-obsidian text-on-obsidian relative overflow-hidden"
            style={{ borderColor: `${activeCulture.secondaryHex}66` }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-unit-2 pb-unit-3 border-b border-outline-dark">
              <div>
                <span
                  className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase"
                  style={{ color: activeCulture.secondaryHex }}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  VIP Flagship Concierge
                </span>
                <h3 className="font-headline text-headline-md uppercase text-on-obsidian mt-0.5">
                  Mint Instant Studio Pass
                </h3>
              </div>
              <span className="font-label text-[11px] uppercase text-muted-dark tabular-nums">
                Zero Queue · Laser &amp; Run Lab Access
              </span>
            </div>

            {confirmedPass ? (
              <div className="mt-unit-3 p-unit-3 rounded border border-outline-dark bg-surface-dark-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-unit-3">
                <div className="flex items-start gap-unit-2">
                  <div
                    className="w-11 h-11 rounded flex items-center justify-center text-white shrink-0"
                    style={{
                      backgroundColor: CITY_CULTURES[confirmedPass.cityId].primaryHex,
                    }}
                  >
                    <CalendarCheck2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="font-label text-label-sm uppercase tabular-nums"
                        style={{ color: CITY_CULTURES[confirmedPass.cityId].secondaryHex }}
                      >
                        {confirmedPass.passCode}
                      </span>
                      <span className="font-label text-[11px] uppercase text-muted-dark">
                        · Confirmed Entry
                      </span>
                    </div>
                    <p className="font-title text-title-md text-on-obsidian mt-0.5">
                      {confirmedPass.guestName} · {CITY_CULTURES[confirmedPass.cityId].cityName}
                    </p>
                    <p className="font-label text-[11px] uppercase text-muted-dark mt-0.5 tabular-nums">
                      {EXPERIENCE_ZONES.find((z) => z.id === confirmedPass.zoneId)?.title} · Today{' '}
                      {confirmedPass.slot}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmedPass(null)}
                  className="px-unit-2.5 py-unit-1.5 rounded border border-outline-dark font-label text-label-sm uppercase text-on-obsidian hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  Book Another Slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleMintPass} className="mt-unit-3 grid grid-cols-1 sm:grid-cols-12 gap-unit-2">
                <div className="sm:col-span-3">
                  <label className="block font-label text-[10px] uppercase text-muted-dark mb-1">
                    City Flagship
                  </label>
                  <select
                    value={bookingCity}
                    onChange={(e) => setBookingCity(e.target.value as CityId)}
                    className="w-full px-unit-2 py-unit-1.5 rounded border border-outline-dark bg-surface-dark-elevated text-on-obsidian font-body text-sm"
                  >
                    {STORE_CITY_ORDER.map((cid) => (
                      <option key={cid} value={cid}>
                        {CITY_CULTURES[cid].cityName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-label text-[10px] uppercase text-muted-dark mb-1">
                    Studio Zone
                  </label>
                  <select
                    value={bookingZoneId}
                    onChange={(e) => setBookingZoneId(e.target.value)}
                    className="w-full px-unit-2 py-unit-1.5 rounded border border-outline-dark bg-surface-dark-elevated text-on-obsidian font-body text-sm"
                  >
                    {EXPERIENCE_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-label text-[10px] uppercase text-muted-dark mb-1">
                    Slot
                  </label>
                  <select
                    value={bookingSlot}
                    onChange={(e) => setBookingSlot(e.target.value)}
                    className="w-full px-unit-2 py-unit-1.5 rounded border border-outline-dark bg-surface-dark-elevated text-on-obsidian font-body text-sm tabular-nums"
                  >
                    {STUDIO_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-label text-[10px] uppercase text-muted-dark mb-1">
                    Guest Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-unit-2 py-unit-1.5 rounded border border-outline-dark bg-surface-dark-elevated text-on-obsidian font-body text-sm placeholder:text-muted-dark"
                  />
                </div>

                <div className="sm:col-span-12 flex items-center justify-between gap-unit-2 pt-unit-1">
                  <span className="font-body text-xs text-muted-dark">
                    Includes complimentary custom laser dubrae session &amp; Run Lab gait scan.
                  </span>
                  <button
                    type="submit"
                    style={{ backgroundColor: activeCulture.primaryHex }}
                    className="px-unit-3 py-unit-1.5 rounded text-white font-label text-label-sm uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Mint VIP Pass
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
