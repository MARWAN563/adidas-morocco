import { useCallback, useEffect, useRef, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import { BagDrawer, type BagItem } from './components/BagDrawer';
import { CollectionSection } from './components/CollectionSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MarqueeStrip } from './components/MarqueeStrip';
import { Navbar } from './components/Navbar';
import { PreloaderCurtain } from './components/PreloaderCurtain';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { StockControlSection } from './components/StockControlSection';
import { StoreExperienceSection } from './components/StoreExperienceSection';
import { StoreLocatorSection } from './components/StoreLocatorSection';
import { ZelligeWallSection } from './components/ZelligeWallSection';
import {
  CITY_CULTURES,
  createInitialStockMatrix,
  PRODUCTS,
  type CityId,
  type Product,
  type StockMatrix,
  type StockMovementEvent,
} from './data/catalog';

const BAG_STORAGE_KEY = 'adidas-morocco-bag-v1';
const STOCK_STORAGE_KEY = 'adidas-morocco-stock-v2';
const MOVES_STORAGE_KEY = 'adidas-morocco-stock-moves-v2';
const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

function formatClock(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

export default function App() {
  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  const [stockMatrix, setStockMatrix] = useState<StockMatrix>(() => {
    try {
      const saved = window.localStorage.getItem(STOCK_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StockMatrix;
        // Verify all current 12 catalog products exist cleanly in saved matrix
        const hasAllProducts = PRODUCTS.every((p) => Boolean(parsed[p.id]));
        if (hasAllProducts) return parsed;
      }
      return createInitialStockMatrix();
    } catch {
      return createInitialStockMatrix();
    }
  });

  const [stockMovements, setStockMovements] = useState<StockMovementEvent[]>(() => {
    try {
      const saved = window.localStorage.getItem(MOVES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as StockMovementEvent[]) : [];
    } catch {
      return [];
    }
  });

  const [activeCity, setActiveCity] = useState<CityId>('casablanca');
  const [bagOpen, setBagOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [preloaderActive, setPreloaderActive] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const activeCulture = CITY_CULTURES[activeCity];

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--city-primary', activeCulture.primaryHex);
    root.style.setProperty('--city-secondary', activeCulture.secondaryHex);
    root.style.setProperty('--city-tertiary', activeCulture.tertiaryHex);
    root.style.setProperty('--city-surface-tint', activeCulture.surfaceTintHex);
    root.style.setProperty('--city-card-tint', activeCulture.cardTintHex);
    root.style.setProperty('--city-dark-accent', activeCulture.darkAccentHex);
  }, [activeCulture]);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(stockMatrix));
    } catch {
      // Ignore storage quota errors
    }
  }, [stockMatrix]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MOVES_STORAGE_KEY, JSON.stringify(stockMovements));
    } catch {
      // Ignore storage quota errors
    }
  }, [stockMovements]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = useCallback(
    (product: Product, size = 42, customDubrae?: string) => {
      const key = `${product.id}-${size}-${customDubrae || 'std'}`;
      setBagItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [...prev, { key, product, size, quantity: 1, customDubrae }];
      });
      showToast(`${product.name} (EU ${size}) added to bag`);
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback((key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearBag = useCallback(() => {
    setBagItems([]);
  }, []);

  const handleTransferStock = useCallback(
    (productId: string, size: number, fromCity: CityId, toCity: CityId, qty: number): boolean => {
      if (fromCity === toCity || qty <= 0) return false;
      const available = stockMatrix[productId]?.[fromCity]?.[size] ?? 0;
      if (available < qty) return false;

      const product = PRODUCTS.find((p) => p.id === productId);
      const fromName = CITY_CULTURES[fromCity].cityName;
      const toName = CITY_CULTURES[toCity].cityName;

      setStockMatrix((prev) => ({
        ...prev,
        [productId]: {
          ...prev[productId],
          [fromCity]: {
            ...prev[productId][fromCity],
            [size]: Math.max(0, (prev[productId][fromCity][size] ?? 0) - qty),
          },
          [toCity]: {
            ...prev[productId][toCity],
            [size]: (prev[productId][toCity][size] ?? 0) + qty,
          },
        },
      }));

      setStockMovements((prev) => [
        {
          id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: formatClock(),
          type: 'transfer',
          summary: `Express Courier: ${product?.name ?? productId} EU ${size} (${fromName} → ${toName})`,
          cityId: toCity,
          productId,
          size,
          delta: qty,
        },
        ...prev.slice(0, 11),
      ]);

      showToast(`Transferred ${qty} pair EU ${size} from ${fromName} → ${toName}`);
      return true;
    },
    [stockMatrix, showToast]
  );

  const handleRestockSize = useCallback(
    (productId: string, cityId: CityId, size: number, qty: number) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      const cityName = CITY_CULTURES[cityId].cityName;

      setStockMatrix((prev) => ({
        ...prev,
        [productId]: {
          ...prev[productId],
          [cityId]: {
            ...prev[productId][cityId],
            [size]: (prev[productId][cityId][size] ?? 0) + qty,
          },
        },
      }));

      setStockMovements((prev) => [
        {
          id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: formatClock(),
          type: 'restock',
          summary: `Depot Replenishment: ${product?.name ?? productId} EU ${size} @ ${cityName}`,
          cityId,
          productId,
          size,
          delta: qty,
        },
        ...prev.slice(0, 11),
      ]);

      showToast(`+${qty} pairs EU ${size} stocked at ${cityName}`);
    },
    [showToast]
  );

  const handleResetStock = useCallback(() => {
    setStockMatrix(createInitialStockMatrix());
    setStockMovements([]);
    showToast('Morocco flagship stock matrix reset');
  }, [showToast]);

  const handleCheckoutSuccess = useCallback((items: BagItem[], targetCity: CityId) => {
    const cityName = CITY_CULTURES[targetCity].cityName;

    setStockMatrix((prev) => {
      const next: StockMatrix = { ...prev };
      items.forEach((item) => {
        const pid = item.product.id;
        const currentQty = next[pid]?.[targetCity]?.[item.size] ?? 0;
        next[pid] = {
          ...next[pid],
          [targetCity]: {
            ...next[pid][targetCity],
            [item.size]: Math.max(0, currentQty - item.quantity),
          },
        };
      });
      return next;
    });

    const newEvents: StockMovementEvent[] = items.map((item, idx) => ({
      id: `chk-${Date.now()}-${idx}`,
      timestamp: formatClock(),
      type: 'checkout',
      summary: `Order Allocation: ${item.product.name} EU ${item.size} · ${cityName}`,
      cityId: targetCity,
      productId: item.product.id,
      size: item.size,
      delta: -item.quantity,
    }));

    setStockMovements((prev) => [...newEvents, ...prev].slice(0, 12));
  }, []);

  const appShell = (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-obsidian text-on-obsidian">
        {/* Futuristic Scroll Progress Architectural Rail */}
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: scrollScaleX,
            background: `linear-gradient(90deg, ${activeCulture.primaryHex}, ${activeCulture.secondaryHex})`,
          }}
          className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left pointer-events-none"
        />

        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {/* Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-unit-2 focus:left-unit-2 focus:z-50 focus:px-unit-3 focus:py-unit-2 focus:rounded focus:bg-majorelle focus:text-on-majorelle font-label text-label-lg uppercase"
        >
          Skip to content
        </a>

        <PreloaderCurtain active={preloaderActive} onComplete={() => setPreloaderActive(false)} />

        <Navbar
          bagCount={totalBagCount}
          onOpenBag={() => setBagOpen(true)}
          activeCulture={activeCulture}
        />

        <main id="main-content" className="min-h-screen">
          <HeroSection
            activeCity={activeCity}
            activeCulture={activeCulture}
            onSelectCity={setActiveCity}
            onInspectProduct={(product) => setInspectedProduct(product)}
          />
          <MarqueeStrip activeCulture={activeCulture} />
          <CollectionSection
            activeCity={activeCity}
            activeCulture={activeCulture}
            stockMatrix={stockMatrix}
            onAddToBag={(product, size) => handleAddToBag(product, size)}
            onInspectProduct={(product) => setInspectedProduct(product)}
          />
          <ZelligeWallSection activeCulture={activeCulture} />
          <StoreExperienceSection activeCulture={activeCulture} />
          <StockControlSection
            activeCity={activeCity}
            activeCulture={activeCulture}
            stockMatrix={stockMatrix}
            movements={stockMovements}
            onTransferStock={handleTransferStock}
            onRestockSize={handleRestockSize}
            onResetStock={handleResetStock}
            onInspectProduct={(product) => setInspectedProduct(product)}
          />
          <StoreLocatorSection
            activeCity={activeCity}
            activeCulture={activeCulture}
            onSelectCity={setActiveCity}
            onInspectProduct={(product) => setInspectedProduct(product)}
            mapsApiKeyConfigured={Boolean(MAPS_API_KEY)}
          />
        </main>

        <Footer
          onReplayIntro={() => setPreloaderActive(true)}
          activeCulture={activeCulture}
        />

        {/* Product Quick View Modal */}
        <ProductQuickViewModal
          product={inspectedProduct}
          activeCity={activeCity}
          stockMatrix={stockMatrix}
          onClose={() => setInspectedProduct(null)}
          onAddToBag={(product, size, customDubrae) => handleAddToBag(product, size, customDubrae)}
          onTransferStock={handleTransferStock}
        />

        {/* Slide-Over Shopping Bag Drawer */}
        <BagDrawer
          open={bagOpen}
          items={bagItems}
          activeCity={activeCity}
          activeCulture={activeCulture}
          onClose={() => setBagOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearBag={handleClearBag}
          onCheckoutSuccess={handleCheckoutSuccess}
        />

        {/* Toast Notification */}
        <div
          id="bag-toast"
          role="status"
          aria-live="polite"
          className={`fixed bottom-unit-3 right-unit-3 z-40 flex items-center gap-unit-2 px-unit-3 py-unit-2 rounded border border-outline-dark bg-obsidian text-on-obsidian font-label text-label-sm uppercase transition-opacity duration-micro ${
            toastMessage ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <span>{toastMessage || 'Added to bag'}</span>
          {toastMessage && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setBagOpen(true);
              }}
              style={{ color: activeCulture.secondaryHex }}
              className="hover:text-on-obsidian underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              View bag
            </button>
          )}
        </div>
      </div>
    </MotionConfig>
  );

  if (MAPS_API_KEY) {
    return (
      <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="en" region="MA">
        {appShell}
      </APIProvider>
    );
  }

  return appShell;
}
