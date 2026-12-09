import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRightLeft, Box, PackageCheck, PlusCircle, RotateCcw, Search } from 'lucide-react';
import {
  CITY_CULTURES,
  getCityProductStock,
  getProductTotalStock,
  PRODUCTS,
  STORE_CITY_ORDER,
  STORES,
  type CityCultureTheme,
  type CityId,
  type Product,
  type StockMatrix,
  type StockMovementEvent,
} from '../data/catalog';

interface StockControlSectionProps {
  activeCity: CityId;
  activeCulture: CityCultureTheme;
  stockMatrix: StockMatrix;
  movements: StockMovementEvent[];
  onTransferStock: (
    productId: string,
    size: number,
    fromCity: CityId,
    toCity: CityId,
    qty: number
  ) => boolean;
  onRestockSize: (productId: string, cityId: CityId, size: number, qty: number) => void;
  onResetStock: () => void;
  onInspectProduct: (product: Product) => void;
}

export function StockControlSection({
  activeCity,
  activeCulture,
  stockMatrix,
  movements,
  onTransferStock,
  onRestockSize,
  onResetStock,
  onInspectProduct,
}: StockControlSectionProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'exclusive' | 'low'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [transferFrom, setTransferFrom] = useState<CityId>('marrakech');
  const [transferTo, setTransferTo] = useState<CityId>(activeCity === 'marrakech' ? 'casablanca' : activeCity);
  const [transferSize, setTransferSize] = useState<number>(42);
  const [transferFeedback, setTransferFeedback] = useState<string | null>(null);

  const totalFleetUnits = PRODUCTS.reduce(
    (sum, p) => sum + getProductTotalStock(stockMatrix, p.id),
    0
  );
  const activeCityUnits = PRODUCTS.reduce(
    (sum, p) => sum + getCityProductStock(stockMatrix, p.id, activeCity),
    0
  );
  const lowStockCount = PRODUCTS.reduce((acc, p) => {
    const qty = getCityProductStock(stockMatrix, p.id, activeCity);
    return qty <= 10 ? acc + 1 : acc;
  }, 0);

  const filteredProducts = PRODUCTS.filter((p) => {
    const cityQty = getCityProductStock(stockMatrix, p.id, activeCity);
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.cityTag.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filterMode === 'exclusive') return Boolean(p.isCityExclusive);
    if (filterMode === 'low') return cityQty <= 12;
    return true;
  });

  const selectedProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) || filteredProducts[0] || PRODUCTS[0];

  const handleSelectProductRow = (p: Product) => {
    setSelectedProductId(p.id);
    setTransferSize(p.sizes.includes(42) ? 42 : p.sizes[0]);
    setTransferFrom(p.cityId);
    setTransferTo(p.cityId === activeCity ? (activeCity === 'casablanca' ? 'tangier' : 'casablanca') : activeCity);
    setTransferFeedback(null);
  };

  const handleExecuteTransfer = () => {
    if (transferFrom === transferTo) {
      setTransferFeedback('Choose two different Moroccan stores to transfer stock.');
      return;
    }
    const ok = onTransferStock(selectedProduct.id, transferSize, transferFrom, transferTo, 2);
    if (ok) {
      setTransferFeedback(
        `Dispatched 2 × EU ${transferSize} (${selectedProduct.name}) from ${CITY_CULTURES[transferFrom].cityName} → ${CITY_CULTURES[transferTo].cityName}.`
      );
    } else {
      const available = stockMatrix[selectedProduct.id]?.[transferFrom]?.[transferSize] || 0;
      if (available === 1) {
        const singleOk = onTransferStock(
          selectedProduct.id,
          transferSize,
          transferFrom,
          transferTo,
          1
        );
        if (singleOk) {
          setTransferFeedback(
            `Dispatched last 1 × EU ${transferSize} from ${CITY_CULTURES[transferFrom].cityName} → ${CITY_CULTURES[transferTo].cityName}.`
          );
          return;
        }
      }
      setTransferFeedback(
        `No EU ${transferSize} pairs left in ${CITY_CULTURES[transferFrom].cityName}. Try another size or restock.`
      );
    }
  };

  return (
    <section
      id="stock-gestion"
      style={{ backgroundColor: activeCulture.heroBgHex }}
      className="relative text-on-obsidian py-unit-12 border-b border-white/15 city-theme-transition"
    >
      <div className="max-w-[1440px] mx-auto px-unit-2 md:px-unit-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-unit-3 mb-unit-6">
          <div>
            <span
              className="font-label text-label-lg uppercase city-theme-transition"
              style={{ color: activeCulture.secondaryHex }}
            >
              Moroccan Inventory Control · {activeCulture.cityName} Hub
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-obsidian mt-unit-1 text-balance">
              Live Flagship Stock Matrix
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-unit-2">
            <p className="font-body text-body-md text-muted-dark max-w-md text-pretty">
              Inspect real-time EU size stock across all four Moroccan cities, restock shelves, or
              dispatch express inter-city transfers.
            </p>
            <button
              type="button"
              onClick={onResetStock}
              className="inline-flex items-center gap-1.5 px-unit-2 py-unit-1 min-h-[40px] rounded border border-white/20 bg-black/40 text-muted-dark hover:text-on-obsidian hover:border-sand font-label text-[11px] uppercase tracking-wider cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Stock</span>
            </button>
          </div>
        </div>

        {/* 4 Futuristic Metric Cards (Full-Width Row) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-unit-2 mb-unit-6">
          {[
            {
              label: 'Morocco Fleet Stock',
              value: `${totalFleetUnits.toLocaleString()} Pairs`,
              sub: `Across 4 flagships`,
            },
            {
              label: `${activeCulture.cityName} Stock`,
              value: `${activeCityUnits.toLocaleString()} Pairs`,
              sub: STORES[activeCity].name,
            },
            {
              label: 'Scarce Editions',
              value: `${lowStockCount} Models`,
              sub: `≤ 12 pairs in ${activeCulture.cityName}`,
            },
            {
              label: 'Stock Movements',
              value: `${movements.length} Logged`,
              sub: 'Transfers, restocks & orders',
            },
          ].map((kpi) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.35 }}
              className="p-unit-3 rounded-lg border border-white/15 bg-black/40 flex flex-col justify-between gap-1"
            >
              <span className="font-label text-[11px] uppercase tracking-wider text-muted-dark">
                {kpi.label}
              </span>
              <span
                className="font-display text-headline-md md:text-headline-lg uppercase tabular-nums city-theme-transition"
                style={{ color: activeCulture.secondaryHex }}
              >
                {kpi.value}
              </span>
              <span className="font-body text-xs text-muted-dark">{kpi.sub}</span>
            </motion.div>
          ))}
        </div>

        {/* Main 12-Col Matrix & Transfer Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-4 items-start">
          {/* Left 7 Cols: Interactive Inventory Grid */}
          <div className="lg:col-span-7 rounded-lg border border-white/15 bg-black/45 overflow-hidden">
            {/* Search & Filter Toolbar */}
            <div className="p-unit-3 border-b border-white/15 flex flex-wrap items-center justify-between gap-unit-2">
              <div className="flex flex-wrap items-center gap-unit-1" role="tablist">
                {[
                  { id: 'all' as const, label: 'All 12 Drops' },
                  { id: 'exclusive' as const, label: 'City Specials' },
                  { id: 'low' as const, label: 'Low Local Stock' },
                ].map((tab) => {
                  const active = filterMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilterMode(tab.id)}
                      style={
                        active
                          ? {
                              backgroundColor: activeCulture.primaryHex,
                              borderColor: activeCulture.secondaryHex,
                              color: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`px-2.5 py-1.5 min-h-[36px] rounded border font-label text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                        active
                          ? ''
                          : 'border-white/20 bg-black/40 text-muted-dark hover:text-on-obsidian'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-dark pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter silhouette or city..."
                  aria-label="Filter stock matrix"
                  className="w-full pl-8 pr-3 py-1.5 rounded border border-white/20 bg-black/50 text-on-obsidian font-body text-xs placeholder:text-muted-dark focus:outline-none focus:border-sand"
                />
              </div>
            </div>

            {/* Product × City Matrix Rows */}
            <div className="divide-y divide-white/10 max-h-[540px] overflow-y-auto">
              {filteredProducts.map((product) => {
                const isSelected = selectedProduct.id === product.id;
                const cityTotal = getCityProductStock(stockMatrix, product.id, activeCity);
                const maxCap = product.sizes.length * 9;
                const fillPct = Math.min(100, Math.round((cityTotal / maxCap) * 100));

                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleSelectProductRow(product)}
                    className={`w-full text-left p-unit-3 flex flex-col sm:flex-row sm:items-center justify-between gap-unit-2 transition-colors cursor-pointer ${
                      isSelected ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-unit-2 min-w-0">
                      <img
                        src={product.image}
                        alt={product.alt}
                        referrerPolicy="no-referrer"
                        className="w-12 h-14 object-cover rounded border border-white/15 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="font-label text-[10px] uppercase tracking-wider"
                            style={{ color: CITY_CULTURES[product.cityId].secondaryHex }}
                          >
                            {product.cityTag} · {product.category}
                          </span>
                        </div>
                        <p className="font-title text-title-md text-on-obsidian truncate">
                          {product.name}
                        </p>
                        {/* Holographic Capacity Bar */}
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="w-28 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${fillPct}%`,
                                backgroundColor:
                                  cityTotal <= 6 ? '#E05D44' : activeCulture.secondaryHex,
                              }}
                            />
                          </div>
                          <span className="font-label text-[11px] tabular-nums text-muted-dark">
                            {cityTotal} in {activeCulture.cityName}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 4-City Micro Readout */}
                    <div className="grid grid-cols-4 gap-1.5 shrink-0">
                      {STORE_CITY_ORDER.map((cId) => {
                        const qty = getCityProductStock(stockMatrix, product.id, cId);
                        const activeCol = cId === activeCity;
                        return (
                          <div
                            key={cId}
                            className="px-2 py-1 rounded border text-center"
                            style={{
                              borderColor: activeCol
                                ? CITY_CULTURES[cId].secondaryHex
                                : 'rgba(255,255,255,0.12)',
                              backgroundColor: activeCol ? 'rgba(255,255,255,0.08)' : 'transparent',
                            }}
                          >
                            <span className="block font-label text-[9px] uppercase text-muted-dark">
                              {cId.slice(0, 3)}
                            </span>
                            <span className="block font-label text-xs font-bold tabular-nums text-on-obsidian">
                              {qty}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Selected SKU Size Matrix, Transfer Dispatch & Activity Feed */}
          <div className="lg:col-span-5 flex flex-col gap-unit-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedProduct.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="p-unit-4 rounded-lg border bg-black/50"
                style={{ borderColor: `${activeCulture.primaryHex}88` }}
              >
                <div className="flex items-start justify-between gap-unit-2 pb-unit-3 border-b border-white/15">
                  <div>
                    <span
                      className="font-label text-[11px] uppercase tracking-wider"
                      style={{ color: activeCulture.secondaryHex }}
                    >
                      {selectedProduct.citySpecialCraft}
                    </span>
                    <h3 className="font-headline text-headline-md uppercase text-on-obsidian mt-0.5">
                      {selectedProduct.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectProduct(selectedProduct)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-white/25 bg-black/40 hover:bg-white/10 font-label text-[11px] uppercase text-on-obsidian cursor-pointer shrink-0"
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>3D Inspect</span>
                  </button>
                </div>

                {/* Live EU Size Grid for Active City */}
                <div className="mt-unit-3">
                  <div className="flex items-center justify-between mb-unit-1.5">
                    <span className="font-label text-[11px] uppercase text-muted-dark">
                      EU Size Availability · {activeCulture.cityName}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRestockSize(selectedProduct.id, activeCity, transferSize, 3)}
                      style={{ color: activeCulture.secondaryHex }}
                      className="inline-flex items-center gap-1 font-label text-[11px] uppercase hover:underline cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Restock +3 (EU {transferSize})</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {selectedProduct.sizes.map((size) => {
                      const qty = stockMatrix[selectedProduct.id]?.[activeCity]?.[size] ?? 0;
                      const chosen = transferSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setTransferSize(size)}
                          style={
                            chosen
                              ? {
                                  backgroundColor: activeCulture.primaryHex,
                                  borderColor: activeCulture.secondaryHex,
                                }
                              : undefined
                          }
                          className={`p-1.5 rounded border text-center cursor-pointer transition-colors ${
                            chosen
                              ? 'text-white'
                              : 'border-white/15 bg-black/40 text-on-obsidian hover:border-white/40'
                          }`}
                        >
                          <span className="block font-label text-[11px] tabular-nums">
                            {size}
                          </span>
                          <span
                            className={`block font-label text-[10px] tabular-nums ${
                              qty === 0 ? 'text-red-400' : 'text-sand'
                            }`}
                          >
                            {qty}u
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Express Inter-City Transfer Console */}
                <div className="mt-unit-4 pt-unit-3 border-t border-white/15">
                  <span className="block font-label text-[11px] uppercase text-muted-dark mb-unit-2">
                    Express Inter-Flagship Transfer (EU {transferSize})
                  </span>

                  <div className="grid grid-cols-2 gap-unit-2 mb-unit-2">
                    <label className="block">
                      <span className="block font-label text-[10px] uppercase text-muted-dark mb-1">
                        From Store
                      </span>
                      <select
                        value={transferFrom}
                        onChange={(e) => setTransferFrom(e.target.value as CityId)}
                        className="w-full px-2.5 py-2 rounded border border-white/20 bg-obsidian text-on-obsidian font-body text-xs"
                      >
                        {STORE_CITY_ORDER.map((cId) => (
                          <option key={cId} value={cId}>
                            {CITY_CULTURES[cId].cityName} (
                            {stockMatrix[selectedProduct.id]?.[cId]?.[transferSize] ?? 0}u)
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="block font-label text-[10px] uppercase text-muted-dark mb-1">
                        To Store
                      </span>
                      <select
                        value={transferTo}
                        onChange={(e) => setTransferTo(e.target.value as CityId)}
                        className="w-full px-2.5 py-2 rounded border border-white/20 bg-obsidian text-on-obsidian font-body text-xs"
                      >
                        {STORE_CITY_ORDER.map((cId) => (
                          <option key={cId} value={cId}>
                            {CITY_CULTURES[cId].cityName} (
                            {stockMatrix[selectedProduct.id]?.[cId]?.[transferSize] ?? 0}u)
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={handleExecuteTransfer}
                    style={{
                      backgroundColor: activeCulture.primaryHex,
                      color: activeCulture.onPrimaryHex,
                    }}
                    className="w-full inline-flex items-center justify-center gap-unit-1 py-unit-2 px-unit-3 min-h-[42px] rounded font-label text-label-sm uppercase tracking-wider cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    <ArrowRightLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Dispatch Express Transfer</span>
                  </button>

                  {transferFeedback && (
                    <p
                      className="mt-unit-2 font-body text-xs"
                      style={{ color: activeCulture.secondaryHex }}
                    >
                      {transferFeedback}
                    </p>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Real-Time Movement Ledger */}
            <div className="p-unit-3 rounded-lg border border-white/15 bg-black/40">
              <div className="flex items-center justify-between mb-unit-2">
                <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-wider text-sand">
                  <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Flagship Stock Ledger</span>
                </span>
                <span className="font-label text-[10px] uppercase text-muted-dark tabular-nums">
                  Last {Math.min(movements.length, 4)} Actions
                </span>
              </div>

              {movements.length === 0 ? (
                <p className="font-body text-xs text-muted-dark">
                  Transfer stock between stores, restock an EU size, or complete a bag reservation
                  to record live inventory movements.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {movements.slice(0, 4).map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-unit-2 text-xs font-body text-on-obsidian/90 border-t border-white/10 pt-1.5"
                    >
                      <span className="truncate">{m.summary}</span>
                      <span className="font-label text-[10px] uppercase tabular-nums text-muted-dark shrink-0">
                        {m.timestamp}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
