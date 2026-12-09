import { useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Box, Sparkles } from 'lucide-react';
import {
  CITY_CULTURES,
  getCityProductStock,
  PRODUCTS,
  STORE_CITY_ORDER,
  type CityCultureTheme,
  type CityId,
  type Product,
  type ProductCategory,
  type StockMatrix,
} from '../data/catalog';

interface CollectionSectionProps {
  activeCity: CityId;
  activeCulture: CityCultureTheme;
  stockMatrix: StockMatrix;
  onAddToBag: (product: Product, size?: number) => void;
  onInspectProduct: (product: Product) => void;
}

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Originals',
  'Running',
  'Football',
  'Terrazza',
];

interface ProductCardProps {
  product: Product;
  isCityMatch: boolean;
  localStock: number;
  activeCityName: string;
  index: number;
  activeCulture: CityCultureTheme;
  onAddToBag: (product: Product) => void;
  onInspect: (product: Product) => void;
}

function ProductCard({
  product,
  isCityMatch,
  localStock,
  activeCityName,
  index,
  activeCulture,
  onAddToBag,
  onInspect,
}: ProductCardProps) {
  const [cardTransform, setCardTransform] = useState(
    'perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)'
  );
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });
  const [btnTransform, setBtnTransform] = useState('translate(0px, 0px)');
  const [imgError, setImgError] = useState(false);

  const productCityCulture = CITY_CULTURES[product.cityId];

  const handleCardMove = (e: MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTransform(
      `perspective(950px) rotateX(${(-y * 11).toFixed(1)}deg) rotateY(${(x * 11).toFixed(
        1
      )}deg) translateY(-5px)`
    );
    setGlarePos({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
      active: true,
    });
  };

  const handleCardLeave = () => {
    setCardTransform('perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)');
    setGlarePos((prev) => ({ ...prev, active: false }));
  };

  const handleBtnMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width / 2) * 0.2;
    const dy = (e.clientY - rect.top - rect.height / 2) * 0.2;
    setBtnTransform(`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`);
  };

  const handleBtnLeave = () => {
    setBtnTransform('translate(0px, 0px)');
  };

  const stockLabel =
    localStock === 0
      ? `Transfer to ${activeCityName}`
      : localStock <= 8
      ? `Low Stock · ${localStock} left in ${activeCityName}`
      : `${localStock} pairs in ${activeCityName}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay: (index % 4) * 0.055 }}
      onMouseMove={handleCardMove}
      onMouseLeave={handleCardLeave}
      style={{
        transform: cardTransform,
        borderColor: isCityMatch ? activeCulture.primaryHex : '#D2C5AD',
      }}
      className="tilt-card relative flex flex-col justify-between p-unit-2 rounded-lg border bg-white/85 transition-transform duration-micro ease-micro city-theme-transition overflow-hidden"
    >
      {/* Dynamic Cursor Specular Light Sheen */}
      {glarePos.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle 220px at ${glarePos.x}% ${glarePos.y}%, ${productCityCulture.secondaryHex}22, transparent 70%)`,
          }}
        />
      )}

      <div>
        <button
          type="button"
          onClick={() => onInspect(product)}
          aria-label={`Inspect ${product.name}`}
          className="tilt-card-media relative block w-full text-left overflow-hidden rounded mb-unit-2 border border-outline-light bg-sand cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
        >
          {imgError ? (
            <div className="w-full aspect-[3/4] bg-gradient-to-br from-sand via-surface-container-low to-terracotta/20 flex flex-col items-center justify-center p-unit-3 text-center">
              <span className="font-display text-headline-md uppercase text-on-surface">
                {product.name}
              </span>
              <span className="font-label text-label-sm uppercase text-muted-light mt-unit-1">
                {product.category}
              </span>
            </div>
          ) : (
            <img
              src={product.image}
              alt={product.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full aspect-[3/4] object-cover transition-transform duration-reveal ease-reveal hover:scale-105"
            />
          )}
        </button>

        <header className="flex flex-col gap-unit-1 mb-unit-1">
          <div className="flex items-center justify-between gap-unit-1">
            <span className="font-label text-label-lg tabular-nums text-muted-light">
              {product.priceFormatted} · {product.cityTag}
            </span>
            <div className="flex items-center gap-1" aria-label="Color palette">
              {product.accentColors.map((hex) => (
                <span
                  key={hex}
                  className="w-2.5 h-2.5 rounded-full border border-black/20"
                  style={{ backgroundColor: hex }}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>

          <h3 className="font-title text-title-lg text-on-surface">
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="text-left hover:underline transition-colors duration-micro cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle rounded-sm"
              style={{ color: isCityMatch ? activeCulture.primaryHex : '#0A0A0A' }}
            >
              {product.name}
            </button>
          </h3>

          {/* City Craft Signature */}
          <p
            className="font-label text-[11px] uppercase tracking-wider"
            style={{ color: productCityCulture.primaryHex }}
          >
            {product.citySpecialCraft}
          </p>
        </header>

        <p className="font-body text-body-md text-muted-light mb-unit-2">{product.description}</p>
        <p className="font-label text-[11px] uppercase tabular-nums text-muted-light mb-unit-2">
          {stockLabel}
        </p>
      </div>

      <footer className="relative z-20 pt-unit-2 border-t border-outline-light flex items-center justify-between gap-unit-1">
        <span
          className="font-label text-label-sm uppercase"
          style={{ color: productCityCulture.primaryHex }}
        >
          {product.isCityExclusive ? `${product.cityTag} Special` : product.category}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={`Inspect ${product.name} in 3D`}
            className="inline-flex items-center gap-1 px-2 py-1 min-h-[40px] rounded border border-outline-light bg-surface text-on-surface font-label text-[11px] uppercase tracking-wider hover:border-obsidian transition-colors duration-micro cursor-pointer whitespace-nowrap"
          >
            <Box className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3D</span>
          </button>
          <button
            type="button"
            onClick={() => onAddToBag(product)}
            onMouseMove={handleBtnMove}
            onMouseLeave={handleBtnLeave}
            style={{
              transform: btnTransform,
              backgroundColor: isCityMatch ? activeCulture.primaryHex : '#0A0A0A',
              color: '#FFFFFF',
            }}
            className="px-unit-2 py-unit-1 min-h-[40px] rounded font-label text-label-sm uppercase tracking-wider hover:opacity-90 transition-opacity duration-micro cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
          >
            Add to bag
          </button>
        </div>
      </footer>
    </motion.article>
  );
}

export function CollectionSection({
  activeCity,
  activeCulture,
  stockMatrix,
  onAddToBag,
  onInspectProduct,
}: CollectionSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [selectedCityFilter, setSelectedCityFilter] = useState<'all' | CityId>('all');
  const [exclusivesOnly, setExclusivesOnly] = useState(false);

  const filteredProducts = PRODUCTS.filter((item) => {
    const categoryOk = selectedCategory === 'All' || item.category === selectedCategory;
    const cityOk = selectedCityFilter === 'all' || item.cityId === selectedCityFilter;
    const exclusiveOk = !exclusivesOnly || Boolean(item.isCityExclusive);
    return categoryOk && cityOk && exclusiveOk;
  });

  return (
    <section
      id="collection"
      className="text-on-surface py-unit-12 border-b border-outline-light city-theme-transition"
      style={{ backgroundColor: activeCulture.surfaceTintHex }}
    >
      <div className="max-w-[1440px] mx-auto px-unit-2 md:px-unit-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-unit-3 mb-unit-4">
          <div>
            <span
              className="font-label text-label-lg uppercase city-theme-transition"
              style={{ color: activeCulture.primaryHex }}
            >
              Flagship Capsule · {PRODUCTS.length} Moroccan Editions
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface mt-unit-1 text-balance">
              Medina Gallery Editions
            </h2>
          </div>
          <p className="font-body text-body-md text-muted-light max-w-md text-pretty">
            Twelve silhouettes engineered for Casablanca, Marrakech, Rabat, and Tangier — complete
            with live flagship inventory and futuristic 3D craft inspection.
          </p>
        </div>

        {/* Category & City Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-unit-2 mb-unit-6">
          <div
            className="flex flex-wrap items-center gap-unit-1"
            role="tablist"
            aria-label="Filter collection by category"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  style={
                    active
                      ? {
                          backgroundColor: '#0A0A0A',
                          borderColor: '#0A0A0A',
                          color: '#F5F1EA',
                        }
                      : undefined
                  }
                  className={`px-unit-2 py-unit-1 min-h-[40px] rounded border font-label text-label-sm uppercase tracking-wider transition-colors duration-micro cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle ${
                    active
                      ? ''
                      : 'border-outline-light bg-white/60 text-on-surface hover:border-obsidian'
                  }`}
                >
                  {category}
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={exclusivesOnly}
              onClick={() => setExclusivesOnly((prev) => !prev)}
              style={
                exclusivesOnly
                  ? {
                      backgroundColor: activeCulture.secondaryHex,
                      borderColor: activeCulture.secondaryHex,
                      color: '#0A0A0A',
                    }
                  : undefined
              }
              className={`inline-flex items-center gap-1.5 px-unit-2 py-unit-1 min-h-[40px] rounded border font-label text-label-sm uppercase tracking-wider transition-colors duration-micro cursor-pointer whitespace-nowrap shrink-0 ${
                exclusivesOnly
                  ? 'font-bold'
                  : 'border-outline-light bg-white/60 text-on-surface hover:border-obsidian'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>City Specials</span>
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-unit-1"
            role="tablist"
            aria-label="Filter collection by Moroccan city"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCityFilter === 'all'}
              onClick={() => setSelectedCityFilter('all')}
              className={`px-2.5 py-1 min-h-[38px] rounded border font-label text-[11px] uppercase tracking-wider transition-colors duration-micro cursor-pointer whitespace-nowrap ${
                selectedCityFilter === 'all'
                  ? 'border-obsidian bg-obsidian text-on-obsidian'
                  : 'border-outline-light bg-white/60 text-on-surface hover:border-obsidian'
              }`}
            >
              All Cities
            </button>
            {STORE_CITY_ORDER.map((cityId) => {
              const culture = CITY_CULTURES[cityId];
              const active = selectedCityFilter === cityId;
              return (
                <button
                  key={cityId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCityFilter(cityId)}
                  style={
                    active
                      ? {
                          backgroundColor: culture.primaryHex,
                          borderColor: culture.primaryHex,
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[38px] rounded border font-label text-[11px] uppercase tracking-wider transition-colors duration-micro cursor-pointer whitespace-nowrap ${
                    active
                      ? ''
                      : 'border-outline-light bg-white/60 text-on-surface hover:border-obsidian'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? culture.secondaryHex : culture.primaryHex }}
                    aria-hidden="true"
                  />
                  <span>{culture.cityName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-unit-6 rounded border border-outline-light bg-white/70 text-center">
            <p className="font-title text-title-md text-on-surface">
              No editions match that exact filter combination.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedCityFilter('all');
                setExclusivesOnly(false);
              }}
              className="mt-unit-2 px-unit-3 py-unit-1.5 rounded bg-obsidian text-on-obsidian font-label text-label-sm uppercase cursor-pointer"
            >
              Show all {PRODUCTS.length} editions
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-unit-3 items-stretch">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isCityMatch={product.cityId === activeCity}
                localStock={getCityProductStock(stockMatrix, product.id, activeCity)}
                activeCityName={activeCulture.cityName}
                index={index}
                activeCulture={activeCulture}
                onAddToBag={(p) => onAddToBag(p)}
                onInspect={onInspectProduct}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
