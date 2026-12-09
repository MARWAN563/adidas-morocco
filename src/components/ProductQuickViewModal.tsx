import { useEffect, useState } from 'react';
import { ArrowRightLeft, Box, Image as ImageIcon, X } from 'lucide-react';
import {
  CITY_CULTURES,
  LACE_DYE_OPTIONS,
  STORE_CITY_ORDER,
  type CityId,
  type Product,
  type StockMatrix,
} from '../data/catalog';
import { Relic3DStage } from './Relic3DStage';

interface ProductQuickViewModalProps {
  product: Product | null;
  activeCity: CityId;
  stockMatrix: StockMatrix;
  onClose: () => void;
  onAddToBag: (product: Product, size: number, customDubrae?: string) => void;
  onTransferStock: (
    productId: string,
    size: number,
    fromCity: CityId,
    toCity: CityId,
    qty: number
  ) => boolean;
}

export function ProductQuickViewModal({
  product,
  activeCity,
  stockMatrix,
  onClose,
  onAddToBag,
  onTransferStock,
}: ProductQuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<number>(42);
  const [customDubrae, setCustomDubrae] = useState('');
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('3d');
  const [pickupStore, setPickupStore] = useState<CityId>(activeCity);
  const [selectedLaceId, setSelectedLaceId] = useState<string>('majorelle');
  const [transferNotice, setTransferNotice] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.includes(42) ? 42 : product.sizes[0]);
      setCustomDubrae('');
      setViewMode('3d');
      setPickupStore(activeCity);
      setTransferNotice(null);
    }
  }, [product, activeCity]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const cityCulture = CITY_CULTURES[product.cityId];
  const selectedLace = LACE_DYE_OPTIONS.find((l) => l.id === selectedLaceId);
  const storeStockForSize = stockMatrix[product.id]?.[pickupStore]?.[selectedSize] ?? 0;

  const otherAvailableCity = STORE_CITY_ORDER.find(
    (c) => c !== pickupStore && (stockMatrix[product.id]?.[c]?.[selectedSize] ?? 0) > 0
  );

  const handleRequestTransfer = () => {
    if (!otherAvailableCity) return;
    const ok = onTransferStock(product.id, selectedSize, otherAvailableCity, pickupStore, 1);
    if (ok) {
      setTransferNotice(
        `Transferred 1 × EU ${selectedSize} from ${CITY_CULTURES[otherAvailableCity].cityName} → ${CITY_CULTURES[pickupStore].cityName}.`
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-unit-2 bg-obsidian/80"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-lg border border-outline-light bg-surface text-on-surface overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[92vh] overflow-y-auto"
      >
        {/* Image / 3D Side */}
        <div
          className="md:col-span-5 border-b md:border-b-0 md:border-r border-outline-light flex flex-col justify-between p-unit-2"
          style={{ backgroundColor: viewMode === '3d' ? cityCulture.heroBgHex : cityCulture.cardTintHex }}
        >
          <div className="flex items-center justify-between gap-unit-1 mb-unit-2">
            <div
              className="inline-flex rounded border border-white/20 bg-black/50 p-0.5"
              role="tablist"
              aria-label="Product view mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'photo'}
                onClick={() => setViewMode('photo')}
                style={
                  viewMode === 'photo'
                    ? { backgroundColor: cityCulture.primaryHex, color: '#FFFFFF' }
                    : undefined
                }
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm font-label text-[11px] uppercase cursor-pointer ${
                  viewMode === 'photo' ? '' : 'text-muted-dark hover:text-on-obsidian'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Photo</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '3d'}
                onClick={() => setViewMode('3d')}
                style={
                  viewMode === '3d'
                    ? { backgroundColor: cityCulture.primaryHex, color: '#FFFFFF' }
                    : undefined
                }
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm font-label text-[11px] uppercase cursor-pointer ${
                  viewMode === '3d' ? '' : 'text-muted-dark hover:text-on-obsidian'
                }`}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3D Hologram</span>
              </button>
            </div>

            <span
              className="font-label text-[11px] uppercase"
              style={{ color: viewMode === '3d' ? cityCulture.secondaryHex : cityCulture.primaryHex }}
            >
              {cityCulture.cityName} · {cityCulture.arabicTitle}
            </span>
          </div>

          {viewMode === '3d' ? (
            <Relic3DStage
              primaryHex={cityCulture.primaryHex}
              secondaryHex={cityCulture.secondaryHex}
              accentColors={product.accentColors}
              laceHex={selectedLace?.hex}
              title={product.name}
              subtitle="Drag to spin 360° · Live dye"
              heightClass="h-[320px] md:h-[380px]"
            />
          ) : (
            <div className="rounded overflow-hidden border border-black/10">
              <img
                src={product.image}
                alt={product.alt}
                referrerPolicy="no-referrer"
                className="w-full aspect-[3/4] object-cover"
              />
            </div>
          )}
        </div>

        {/* Details Side */}
        <div className="md:col-span-7 p-unit-4 flex flex-col justify-between gap-unit-3">
          <div>
            <div className="flex items-start justify-between gap-unit-2">
              <div>
                <span
                  className="font-label text-label-sm uppercase"
                  style={{ color: cityCulture.primaryHex }}
                >
                  {product.category} · {product.badge}
                </span>
                <h3
                  id="quick-view-title"
                  className="font-display text-headline-lg uppercase text-on-surface mt-unit-1"
                >
                  {product.name}
                </h3>
                <p className="font-label text-[11px] uppercase text-muted-light mt-0.5">
                  Craft Signature: {product.citySpecialCraft}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="p-2 rounded border border-outline-light text-on-surface hover:border-obsidian cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-unit-1 flex items-center justify-between gap-unit-2">
              <p
                className="font-label text-title-lg tabular-nums"
                style={{ color: cityCulture.secondaryHex }}
              >
                {product.priceFormatted}
              </p>
              <div className="flex items-center gap-1.5" aria-label="Color swatches">
                {product.accentColors.map((hex) => (
                  <span
                    key={hex}
                    className="w-3.5 h-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: hex }}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            <p className="font-body text-body-md text-muted-light mt-unit-2 text-pretty">
              {product.details}
            </p>

            {/* Flagship Pickup Stock Check */}
            <div className="mt-unit-3 pt-unit-2 border-t border-outline-light">
              <div className="flex flex-wrap items-center justify-between gap-unit-2 mb-unit-1">
                <span className="font-label text-label-sm uppercase text-on-surface">
                  Flagship Inventory Check
                </span>
                <span
                  className={`font-label text-[11px] uppercase tabular-nums ${
                    storeStockForSize === 0 ? 'text-error' : 'text-olive'
                  }`}
                >
                  {storeStockForSize === 0
                    ? `Out of stock in ${CITY_CULTURES[pickupStore].cityName}`
                    : `${storeStockForSize} pairs ready in ${CITY_CULTURES[pickupStore].cityName}`}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1 mb-unit-2">
                {STORE_CITY_ORDER.map((cId) => {
                  const qty = stockMatrix[product.id]?.[cId]?.[selectedSize] ?? 0;
                  const active = pickupStore === cId;
                  return (
                    <button
                      key={cId}
                      type="button"
                      onClick={() => {
                        setPickupStore(cId);
                        setTransferNotice(null);
                      }}
                      style={
                        active
                          ? {
                              backgroundColor: CITY_CULTURES[cId].primaryHex,
                              borderColor: CITY_CULTURES[cId].primaryHex,
                              color: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`px-2 py-1.5 rounded border text-center cursor-pointer transition-colors ${
                        active
                          ? ''
                          : 'border-outline-light bg-surface-container-low text-on-surface hover:border-obsidian'
                      }`}
                    >
                      <span className="block font-label text-[10px] uppercase">
                        {CITY_CULTURES[cId].cityName}
                      </span>
                      <span className="block font-label text-[11px] tabular-nums font-bold">
                        {qty}u
                      </span>
                    </button>
                  );
                })}
              </div>

              {storeStockForSize === 0 && otherAvailableCity && (
                <button
                  type="button"
                  onClick={handleRequestTransfer}
                  className="mb-unit-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-obsidian bg-obsidian text-on-obsidian font-label text-[11px] uppercase cursor-pointer"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Transfer 1 pair from {CITY_CULTURES[otherAvailableCity].cityName}
                  </span>
                </button>
              )}
              {transferNotice && (
                <p className="mb-unit-2 font-body text-xs text-majorelle">{transferNotice}</p>
              )}
            </div>

            {/* EU Size Selector */}
            <div className="mt-unit-1">
              <span className="block font-label text-label-sm uppercase text-on-surface mb-unit-1">
                Select Size (EU)
              </span>
              <div className="flex flex-wrap gap-unit-1">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      style={
                        active
                          ? {
                              backgroundColor: cityCulture.primaryHex,
                              borderColor: cityCulture.primaryHex,
                              color: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`min-w-[44px] min-h-[40px] px-unit-2 rounded border font-label text-label-sm tabular-nums transition-colors duration-micro cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle ${
                        active
                          ? ''
                          : 'border-outline-light bg-surface-container-low text-on-surface hover:border-obsidian'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Moroccan Zellige Lace Dye & Dubrae Studio */}
            <div className="mt-unit-3 grid grid-cols-1 sm:grid-cols-2 gap-unit-2">
              <div>
                <span className="block font-label text-[11px] uppercase text-on-surface mb-1">
                  3D Lace Dye Studio
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {LACE_DYE_OPTIONS.map((lace) => {
                    const active = selectedLaceId === lace.id;
                    return (
                      <button
                        key={lace.id}
                        type="button"
                        onClick={() => setSelectedLaceId(lace.id)}
                        title={lace.name}
                        aria-label={`Select ${lace.name} lace dye`}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          active ? 'scale-110 border-obsidian' : 'border-black/20'
                        }`}
                        style={{ backgroundColor: lace.hex }}
                      />
                    );
                  })}
                  <span className="font-label text-[10px] uppercase text-muted-light ml-1">
                    {selectedLace?.name}
                  </span>
                </div>
              </div>

              <label className="block">
                <span className="block font-label text-[11px] uppercase text-on-surface mb-1">
                  Laser Dubrae (Max 6 chars)
                </span>
                <input
                  type="text"
                  maxLength={6}
                  value={customDubrae}
                  onChange={(e) => setCustomDubrae(e.target.value)}
                  placeholder="e.g. CASA"
                  className="w-full px-unit-2 py-1.5 rounded border border-outline-light bg-surface-container-low text-on-surface font-body text-sm placeholder:text-muted-light focus:border-majorelle focus:outline-none"
                />
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const customTag = [customDubrae.trim(), selectedLace?.name]
                .filter(Boolean)
                .join(' · ');
              onAddToBag(product, selectedSize, customTag || undefined);
              onClose();
            }}
            style={{
              backgroundColor: cityCulture.primaryHex,
              color: cityCulture.onPrimaryHex,
            }}
            className="w-full py-unit-2 px-unit-3 min-h-[48px] rounded font-label text-label-lg uppercase tracking-widest hover:opacity-90 transition-opacity duration-micro cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
          >
            Add EU {selectedSize} to bag · {product.priceFormatted}
          </button>
        </div>
      </div>
    </div>
  );
}
