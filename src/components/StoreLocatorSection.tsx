import { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Compass, Copy, Globe2, MapPin, Sparkles } from 'lucide-react';
import {
  CITY_CULTURES,
  MOROCCO_OVERVIEW_CAMERA,
  PRODUCTS,
  STORE_CITY_ORDER,
  STORES,
  type CityCultureTheme,
  type CityId,
  type Product,
  type StoreLocation,
} from '../data/catalog';
import { CityMotifBanner } from './CityMotifBanner';

interface StoreLocatorSectionProps {
  activeCity: CityId;
  activeCulture: CityCultureTheme;
  onSelectCity: (city: CityId) => void;
  onInspectProduct: (product: Product) => void;
  mapsApiKeyConfigured: boolean;
}

interface StoreMarkerItemProps {
  store: StoreLocation;
  culture: CityCultureTheme;
  isSelected: boolean;
  infoOpen: boolean;
  onMarkerClick: () => void;
  onCloseInfo: () => void;
}

function StoreMarkerItem({
  store,
  culture,
  isSelected,
  infoOpen,
  onMarkerClick,
  onCloseInfo,
}: StoreMarkerItemProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={store.latLng}
        onClick={onMarkerClick}
        title={`${store.name} — ${culture.culturalSubtitle}`}
        zIndex={isSelected ? 20 : 10}
      >
        <button
          type="button"
          aria-label={`Select ${store.name} (${store.cityLabel})`}
          className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
        >
          {isSelected && (
            <span
              className="absolute -inset-2 rounded-full animate-ping opacity-40"
              style={{ backgroundColor: culture.primaryHex }}
              aria-hidden="true"
            />
          )}
          <div
            className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded border-2 shadow-lg transition-transform duration-micro group-hover:scale-105"
            style={{
              backgroundColor: isSelected ? culture.primaryHex : '#0A0A0A',
              borderColor: isSelected ? culture.secondaryHex : '#F5F1EA',
              color: '#FFFFFF',
            }}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: culture.secondaryHex }}
              aria-hidden="true"
            />
            <span className="font-label text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
              {store.cityLabel}
            </span>
          </div>
          <div
            className="w-2.5 h-2.5 rotate-45 -mt-1.5 border-r-2 border-b-2"
            style={{
              backgroundColor: isSelected ? culture.primaryHex : '#0A0A0A',
              borderColor: isSelected ? culture.secondaryHex : '#F5F1EA',
            }}
            aria-hidden="true"
          />
        </button>
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={270} onCloseClick={onCloseInfo}>
          <div className="p-1 text-obsidian font-body">
            <p
              className="font-label text-[10px] font-bold uppercase tracking-widest"
              style={{ color: culture.primaryHex }}
            >
              {culture.arabicTitle} · {culture.cityName}
            </p>
            <p className="font-title text-sm font-bold text-obsidian mt-0.5">{store.name}</p>
            <p className="text-xs text-muted-light mt-0.5">{culture.culturalSubtitle}</p>
            <p className="text-xs text-obsidian/80 mt-1">{store.address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MoroccanGoogleMap({
  activeCity,
  activeCulture,
  activeStore,
  cameraProps,
  infoOpenCity,
  onCameraChange,
  onMarkerClick,
  onCloseInfo,
}: {
  activeCity: CityId;
  activeCulture: CityCultureTheme;
  activeStore: StoreLocation;
  cameraProps: { center: { lat: number; lng: number }; zoom: number };
  infoOpenCity: CityId | null;
  onCameraChange: (next: { center: { lat: number; lng: number }; zoom: number }) => void;
  onMarkerClick: (cityId: CityId) => void;
  onCloseInfo: () => void;
}) {
  const apiStatus = useApiLoadingStatus();

  if (apiStatus === APILoadingStatus.FAILED) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-unit-4 text-center bg-obsidian text-on-obsidian">
        <Compass
          className="w-8 h-8 mb-unit-2"
          style={{ color: activeCulture.secondaryHex }}
          aria-hidden="true"
        />
        <p className="font-title text-title-lg uppercase">
          {activeStore.name} · {activeStore.coordinates}
        </p>
        <p className="font-body text-body-md text-muted-dark mt-unit-1 max-w-md">
          Interactive map is currently unavailable. Select a city tab on the right to explore each
          flagship.
        </p>
      </div>
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      center={cameraProps.center}
      zoom={cameraProps.zoom}
      onCameraChanged={(ev) =>
        onCameraChange({ center: ev.detail.center, zoom: ev.detail.zoom })
      }
      gestureHandling="greedy"
      mapTypeControl={false}
      streetViewControl={false}
      fullscreenControl={true}
      className="w-full h-full"
    >
      {STORE_CITY_ORDER.map((cityId) => (
        <StoreMarkerItem
          key={cityId}
          store={STORES[cityId]}
          culture={CITY_CULTURES[cityId]}
          isSelected={activeCity === cityId}
          infoOpen={infoOpenCity === cityId}
          onMarkerClick={() => onMarkerClick(cityId)}
          onCloseInfo={onCloseInfo}
        />
      ))}
    </GoogleMap>
  );
}

export function StoreLocatorSection({
  activeCity,
  activeCulture,
  onSelectCity,
  onInspectProduct,
  mapsApiKeyConfigured,
}: StoreLocatorSectionProps) {
  const [cameraProps, setCameraProps] = useState<{
    center: { lat: number; lng: number };
    zoom: number;
  }>(MOROCCO_OVERVIEW_CAMERA);
  const [infoOpenCity, setInfoOpenCity] = useState<CityId | null>('casablanca');
  const [showDirections, setShowDirections] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [towerImgError, setTowerImgError] = useState(false);

  const activeStore = STORES[activeCity];
  const signatureProduct =
    PRODUCTS.find((p) => p.id === activeCulture.recommendedProductId) || PRODUCTS[0];

  useEffect(() => {
    setCopiedAddress(false);
    setTowerImgError(false);
  }, [activeCity]);

  const handleFocusCity = (city: CityId, zoomIn = true) => {
    const store = STORES[city];
    onSelectCity(city);
    setInfoOpenCity(city);
    if (zoomIn) {
      setCameraProps({
        center: store.latLng,
        zoom: store.zoomLevel,
      });
    }
  };

  const handleResetOverview = () => {
    setCameraProps(MOROCCO_OVERVIEW_CAMERA);
    setInfoOpenCity(null);
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${activeStore.name}, ${activeStore.address}`);
    } catch {
      // Clipboard fallback
    }
    setCopiedAddress(true);
    window.setTimeout(() => setCopiedAddress(false), 2000);
  };

  return (
    <section
      id="store-locator"
      className="py-unit-12 border-b border-outline-light city-theme-transition"
      style={{ backgroundColor: activeCulture.cardTintHex, color: '#0A0A0A' }}
    >
      <div className="max-w-[1440px] mx-auto px-unit-2 md:px-unit-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-unit-3 mb-unit-6">
          <div>
            <span
              className="font-label text-label-lg uppercase city-theme-transition"
              style={{ color: activeCulture.primaryHex }}
            >
              Morocco Flagships · {activeCulture.arabicTitle}
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-sand mt-unit-1 text-balance">
              Find your nearest medina.
            </h2>
          </div>
          <p className="font-body text-body-md text-muted-light max-w-md text-pretty">
            Click any flagship pin on the map to zoom into the city and transform the experience
            with local Moroccan architectural motifs and palettes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-4 items-stretch">
          {/* Interactive Google Map Framed in Active City Cultural Design */}
          <div
            className="lg:col-span-7 flex flex-col rounded-lg border-2 overflow-hidden bg-surface city-theme-transition"
            style={{ borderColor: activeCulture.primaryHex }}
          >
            {/* Cultural Map Frame Header */}
            <div
              className="flex flex-wrap items-center justify-between gap-unit-2 px-unit-3 py-unit-2 border-b city-theme-transition"
              style={{
                backgroundColor: activeCulture.darkAccentHex,
                borderBottomColor: `${activeCulture.secondaryHex}55`,
                color: '#F5F1EA',
              }}
            >
              <div className="flex items-center gap-unit-2">
                <MapPin
                  className="w-4 h-4 shrink-0"
                  style={{ color: activeCulture.secondaryHex }}
                  aria-hidden="true"
                />
                <span className="font-label text-label-sm uppercase tracking-wider">
                  {activeCulture.cityName} · {activeCulture.culturalSubtitle}
                </span>
              </div>

              <div className="flex items-center gap-unit-2">
                <button
                  type="button"
                  onClick={handleResetOverview}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-white/25 bg-black/25 hover:bg-black/45 font-label text-[11px] uppercase tracking-wider text-off-white transition-colors duration-micro cursor-pointer whitespace-nowrap"
                >
                  <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>All Morocco</span>
                </button>
              </div>
            </div>

            {/* Real Google Map Canvas */}
            <div className="relative w-full h-[460px] md:h-[520px] bg-surface-container-low">
              {mapsApiKeyConfigured ? (
                <MoroccanGoogleMap
                  activeCity={activeCity}
                  activeCulture={activeCulture}
                  activeStore={activeStore}
                  cameraProps={cameraProps}
                  infoOpenCity={infoOpenCity}
                  onCameraChange={setCameraProps}
                  onMarkerClick={(cityId) => handleFocusCity(cityId, true)}
                  onCloseInfo={() => setInfoOpenCity(null)}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-unit-4 text-center bg-obsidian text-on-obsidian">
                  <Compass
                    className="w-8 h-8 mb-unit-2"
                    style={{ color: activeCulture.secondaryHex }}
                    aria-hidden="true"
                  />
                  <p className="font-title text-title-lg uppercase">
                    {activeStore.name} · {activeStore.coordinates}
                  </p>
                  <p className="font-body text-body-md text-muted-dark mt-unit-1 max-w-md">
                    Google Maps API key not configured. Use the city tabs to inspect all Moroccan
                    flagships.
                  </p>
                </div>
              )}
            </div>

            {/* Map Footer Cultural Swatches Bar */}
            <div
              className="px-unit-3 py-unit-2 border-t flex flex-wrap items-center justify-between gap-unit-2 city-theme-transition"
              style={{
                backgroundColor: activeCulture.surfaceTintHex,
                borderTopColor: `${activeCulture.primaryHex}33`,
              }}
            >
              <div className="flex flex-wrap items-center gap-unit-3">
                {[
                  { hex: activeCulture.primaryHex, label: activeCulture.swatchNames[0] },
                  { hex: activeCulture.secondaryHex, label: activeCulture.swatchNames[1] },
                  { hex: activeCulture.tertiaryHex, label: activeCulture.swatchNames[2] },
                ].map((swatch) => (
                  <span key={swatch.label} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <span className="font-label text-[11px] uppercase text-on-surface">
                      {swatch.label}
                    </span>
                  </span>
                ))}
              </div>
              <span className="font-label text-[11px] uppercase text-muted-light tabular-nums">
                {activeStore.coordinates}
              </span>
            </div>
          </div>

          {/* Right Panel: City Tabs + Dynamic Cultural Store Card */}
          <div className="lg:col-span-5 flex flex-col gap-unit-2">
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-unit-1"
              role="tablist"
              aria-label="Store cities"
            >
              {STORE_CITY_ORDER.map((cityId) => {
                const store = STORES[cityId];
                const culture = CITY_CULTURES[cityId];
                const active = activeCity === cityId;
                return (
                  <button
                    key={cityId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleFocusCity(cityId, true)}
                    style={
                      active
                        ? {
                            backgroundColor: culture.primaryHex,
                            borderColor: culture.primaryHex,
                            color: culture.onPrimaryHex,
                          }
                        : undefined
                    }
                    className={`px-unit-2 py-unit-1 min-h-[42px] rounded border font-label text-label-sm uppercase transition-colors duration-micro cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle ${
                      active
                        ? 'font-bold'
                        : 'border-outline-light bg-surface text-on-surface hover:border-obsidian'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: active ? culture.secondaryHex : culture.primaryHex,
                        }}
                        aria-hidden="true"
                      />
                      <span>{store.cityLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.article
                key={activeCity}
                id="store-detail-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex-1 flex flex-col justify-between rounded-lg border-2 overflow-hidden city-theme-transition"
                style={{
                  backgroundColor: activeCulture.surfaceTintHex,
                  borderColor: activeCulture.primaryHex,
                }}
              >
                <div>
                  {/* Architectural Cultural SVG Motif Header */}
                  <div
                    className="border-b"
                    style={{ borderBottomColor: `${activeCulture.primaryHex}33` }}
                  >
                    <CityMotifBanner
                      motif={activeCulture.architecturalMotif}
                      primaryHex={activeCulture.primaryHex}
                      secondaryHex={activeCulture.secondaryHex}
                    />
                  </div>

                  {/* City Tower & Landmark Photograph */}
                  <div className="relative h-44 overflow-hidden border-b border-black/10">
                    {towerImgError ? (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-unit-3 text-center text-white"
                        style={{ backgroundColor: activeCulture.darkAccentHex }}
                      >
                        <span className="font-display text-headline-md uppercase">
                          {activeCulture.towerName}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={activeCulture.towerImage}
                        alt={activeCulture.towerAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setTowerImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 px-unit-3 py-unit-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between gap-unit-2 text-white">
                      <div>
                        <span
                          className="block font-label text-[10px] uppercase tracking-widest"
                          style={{ color: activeCulture.secondaryHex }}
                        >
                          Iconic City Tower &amp; Culture
                        </span>
                        <span className="block font-title text-title-md">
                          {activeCulture.towerName}
                        </span>
                      </div>
                      <span className="font-title text-title-md" dir="rtl">
                        {activeCulture.arabicTitle}
                      </span>
                    </div>
                  </div>

                  <div className="p-unit-4">
                    <header
                      className="mb-unit-3 border-b pb-unit-2"
                      style={{ borderBottomColor: `${activeCulture.primaryHex}28` }}
                    >
                      <div className="flex items-center justify-between gap-unit-2">
                        <span
                          className="font-label text-label-sm uppercase"
                          style={{ color: activeCulture.primaryHex }}
                        >
                          {activeStore.badge}
                        </span>
                        <span
                          className="font-title text-title-md"
                          style={{ color: activeCulture.secondaryHex }}
                          dir="rtl"
                        >
                          {activeCulture.arabicTitle}
                        </span>
                      </div>
                      <h3 className="font-headline text-headline-md uppercase text-on-surface mt-unit-1">
                        {activeStore.name}
                      </h3>
                      <p
                        className="font-label text-label-sm uppercase mt-0.5"
                        style={{ color: activeCulture.tertiaryHex }}
                      >
                        {activeCulture.culturalSubtitle}
                      </p>
                    </header>

                    {/* Cultural Identity Story */}
                    <p className="font-body text-body-md text-muted-light mb-unit-3 text-pretty">
                      {activeCulture.culturalStory}
                    </p>

                    <div className="flex flex-col gap-unit-1.5 mb-unit-3">
                      <p className="font-body text-body-md font-semibold text-on-surface">
                        {activeStore.address}
                      </p>
                      <p className="font-body text-body-md text-muted-light tabular-nums">
                        {activeStore.hours}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-unit-2 gap-y-unit-1 text-xs text-muted-light font-label uppercase pt-unit-1">
                        {activeStore.services.map((service, idx) => (
                          <span key={service} className="inline-flex items-center gap-unit-2">
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <span>{service}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Local Cultural Landmarks */}
                    <div
                      className="pt-unit-2 border-t mb-unit-3"
                      style={{ borderTopColor: `${activeCulture.primaryHex}22` }}
                    >
                      <span className="block font-label text-[11px] uppercase text-muted-light mb-1">
                        Neighborhood Landmarks
                      </span>
                      <div className="flex flex-wrap items-center gap-x-unit-2 gap-y-1 font-body text-xs text-on-surface">
                        {activeCulture.landmarks.map((landmark, idx) => (
                          <span key={landmark} className="inline-flex items-center gap-unit-2">
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <span>{landmark}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* City Signature Edition Spotlight */}
                    <button
                      type="button"
                      onClick={() => onInspectProduct(signatureProduct)}
                      className="w-full flex items-center gap-unit-2 p-unit-2 rounded border text-left transition-colors duration-micro cursor-pointer group focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
                      style={{
                        backgroundColor: activeCulture.cardTintHex,
                        borderColor: `${activeCulture.primaryHex}44`,
                      }}
                    >
                      <img
                        src={signatureProduct.image}
                        alt={signatureProduct.alt}
                        referrerPolicy="no-referrer"
                        className="w-14 h-16 object-cover rounded shrink-0 border border-black/10"
                      />
                      <div className="flex-1 min-w-0">
                        <span
                          className="inline-flex items-center gap-1 font-label text-[10px] uppercase tracking-wider"
                          style={{ color: activeCulture.primaryHex }}
                        >
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          <span>{activeCulture.cityName} Signature Edition</span>
                        </span>
                        <p className="font-title text-title-md text-on-surface truncate group-hover:underline">
                          {signatureProduct.name}
                        </p>
                        <p className="font-label text-label-sm tabular-nums text-muted-light">
                          {signatureProduct.priceFormatted} · Inspect in 3D
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Action Row */}
                <div
                  className="px-unit-4 pb-unit-4 pt-unit-2 border-t flex flex-wrap items-center gap-unit-2"
                  style={{ borderTopColor: `${activeCulture.primaryHex}22` }}
                >
                  <button
                    type="button"
                    onClick={() => setShowDirections((prev) => !prev)}
                    style={{
                      backgroundColor: activeCulture.primaryHex,
                      borderColor: activeCulture.primaryHex,
                      color: activeCulture.onPrimaryHex,
                    }}
                    className="inline-flex items-center gap-unit-1 px-unit-3 py-unit-2 min-h-[44px] rounded border font-label text-label-lg uppercase tracking-widest hover:opacity-90 transition-opacity duration-micro cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
                  >
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    <span>{showDirections ? 'Hide GPS' : 'View GPS & pickup'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-unit-1 px-unit-2 py-unit-2 min-h-[44px] rounded border border-outline-light bg-white/70 text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-obsidian transition-colors duration-micro cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
                  >
                    {copiedAddress ? (
                      <>
                        <Check
                          className="w-4 h-4"
                          style={{ color: activeCulture.primaryHex }}
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy address</span>
                      </>
                    )}
                  </button>

                  {showDirections && (
                    <div className="w-full pt-unit-2 flex items-center justify-between gap-unit-2">
                      <span className="font-label text-label-sm uppercase text-muted-light tabular-nums">
                        GPS · {activeStore.coordinates}
                      </span>
                      <span
                        className="font-label text-label-sm uppercase"
                        style={{ color: activeCulture.secondaryHex }}
                      >
                        Walk-ins &amp; Pickup Open
                      </span>
                    </div>
                  )}
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
