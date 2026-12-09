import { useEffect, useState, type FormEvent } from 'react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  CITY_CULTURES,
  STORE_CITY_ORDER,
  STORES,
  type CityCultureTheme,
  type CityId,
  type Product,
} from '../data/catalog';

export interface BagItem {
  key: string;
  product: Product;
  size: number;
  quantity: number;
  customDubrae?: string;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  activeCity: CityId;
  activeCulture: CityCultureTheme;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onCheckoutSuccess: (items: BagItem[], targetCity: CityId) => void;
}

export function BagDrawer({
  open,
  items,
  activeCity,
  activeCulture,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onCheckoutSuccess,
}: BagDrawerProps) {
  const [fulfillment, setFulfillment] = useState<'pickup' | 'cod'>('pickup');
  const [pickupCity, setPickupCity] = useState<CityId>(activeCity);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    method: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setPickupCity(activeCity);
    }
  }, [open, activeCity]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.priceMad * item.quantity, 0);
  const deliveryFee = fulfillment === 'cod' && subtotal > 0 && subtotal < 1500 ? 60 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const targetCity = fulfillment === 'pickup' ? pickupCity : activeCity;
    const targetCityName = CITY_CULTURES[targetCity].cityName;
    const orderNum = `MA-${Math.floor(1040 + (Date.now() % 8900))}`;

    onCheckoutSuccess(items, targetCity);

    setConfirmedOrder({
      orderId: orderNum,
      total,
      method:
        fulfillment === 'pickup'
          ? `Flagship Pickup · ${targetCityName}`
          : `Courier Dispatch (${targetCityName} Hub)`,
    });
    onClearBag();
    setCustomerName('');
    setCustomerPhone('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-obsidian/75"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-surface text-on-surface border-l border-outline-light flex flex-col justify-between overflow-hidden"
      >
        {/* Header */}
        <div className="p-unit-3 border-b border-outline-light flex items-center justify-between">
          <div className="flex items-center gap-unit-1">
            <ShoppingBag
              className="w-5 h-5"
              style={{ color: activeCulture.primaryHex }}
              aria-hidden="true"
            />
            <h2 className="font-headline text-headline-md uppercase text-on-surface">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 rounded border border-outline-light text-on-surface hover:border-obsidian cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-unit-3">
          {confirmedOrder ? (
            <div className="p-unit-4 rounded border border-outline-light bg-surface-container-low flex flex-col gap-unit-2">
              <div
                className="w-10 h-10 rounded text-white flex items-center justify-center"
                style={{ backgroundColor: activeCulture.primaryHex }}
              >
                <Check className="w-5 h-5" aria-hidden="true" />
              </div>
              <span
                className="font-label text-label-sm uppercase"
                style={{ color: activeCulture.primaryHex }}
              >
                Order {confirmedOrder.orderId} Confirmed
              </span>
              <h3 className="font-headline text-headline-md uppercase text-on-surface">
                Preparing your capsule.
              </h3>
              <p className="font-body text-body-md text-muted-light">
                {confirmedOrder.method} · Total due:{' '}
                <strong className="tabular-nums text-on-surface">
                  {confirmedOrder.total.toLocaleString()} MAD
                </strong>
                . Flagship stock matrix updated in real time.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                style={{ backgroundColor: activeCulture.primaryHex }}
                className="mt-unit-2 py-unit-2 px-unit-3 rounded text-white font-label text-label-sm uppercase tracking-wider hover:opacity-90 transition-opacity duration-micro cursor-pointer"
              >
                Continue exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-unit-8 text-center flex flex-col items-center gap-unit-2">
              <span className="font-headline text-headline-md uppercase text-on-surface">
                Your bag is empty
              </span>
              <p className="font-body text-body-md text-muted-light max-w-xs">
                Explore the Medina Gallery Editions to reserve pairs for flagship pickup or Morocco
                delivery.
              </p>
              <a
                href="#collection"
                onClick={onClose}
                style={{ backgroundColor: activeCulture.primaryHex }}
                className="mt-unit-1 px-unit-3 py-unit-2 rounded text-white font-label text-label-sm uppercase tracking-wider hover:-translate-y-0.5 transition-transform duration-micro"
              >
                Explore collection
              </a>
            </div>
          ) : (
            <div className="flex flex-col gap-unit-3">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-unit-2 pb-unit-3 border-b border-outline-light"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.alt}
                    referrerPolicy="no-referrer"
                    className="w-20 h-24 object-cover rounded border border-outline-light bg-sand shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-unit-1">
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">
                          {item.product.name}
                        </h3>
                        <p className="font-label text-label-sm uppercase text-muted-light tabular-nums">
                          EU {item.size} · {item.product.cityTag}
                          {item.customDubrae ? ` · ${item.customDubrae}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.product.name}`}
                        className="p-1 text-muted-light hover:text-error transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-unit-2">
                      <div className="inline-flex items-center border border-outline-light rounded bg-surface-container-low">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          className="p-1.5 hover:opacity-75 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="px-unit-2 font-label text-label-sm tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Increase quantity of ${item.product.name}`}
                          className="p-1.5 hover:opacity-75 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-label text-label-lg tabular-nums text-on-surface">
                        {(item.product.priceMad * item.quantity).toLocaleString()} MAD
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Fulfillment Options */}
              <div className="pt-unit-1">
                <span className="block font-label text-label-sm uppercase text-on-surface mb-unit-1">
                  Fulfillment
                </span>
                <div className="grid grid-cols-2 gap-unit-1">
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    style={
                      fulfillment === 'pickup'
                        ? {
                            backgroundColor: activeCulture.primaryHex,
                            borderColor: activeCulture.primaryHex,
                            color: '#FFFFFF',
                          }
                        : undefined
                    }
                    className={`p-unit-1.5 rounded border font-label text-label-sm uppercase transition-colors cursor-pointer ${
                      fulfillment === 'pickup'
                        ? ''
                        : 'border-outline-light bg-surface-container-low text-on-surface'
                    }`}
                  >
                    Flagship Pickup
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('cod')}
                    style={
                      fulfillment === 'cod'
                        ? {
                            backgroundColor: activeCulture.primaryHex,
                            borderColor: activeCulture.primaryHex,
                            color: '#FFFFFF',
                          }
                        : undefined
                    }
                    className={`p-unit-1.5 rounded border font-label text-label-sm uppercase transition-colors cursor-pointer ${
                      fulfillment === 'cod'
                        ? ''
                        : 'border-outline-light bg-surface-container-low text-on-surface'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>

                {fulfillment === 'pickup' && (
                  <div className="mt-unit-2">
                    <label className="block font-label text-label-sm uppercase text-muted-light mb-unit-1">
                      Select Flagship Store (Deducts Live Stock)
                    </label>
                    <select
                      value={pickupCity}
                      onChange={(e) => setPickupCity(e.target.value as CityId)}
                      className="w-full px-unit-2 py-unit-1.5 rounded border border-outline-light bg-surface-container-low font-body text-body-md text-on-surface"
                    >
                      {STORE_CITY_ORDER.map((cid) => (
                        <option key={cid} value={cid}>
                          {STORES[cid].name} · {STORES[cid].address.split(',')[0]}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Checkout Form */}
        {items.length > 0 && !confirmedOrder && (
          <form
            onSubmit={handleCheckout}
            className="p-unit-3 border-t border-outline-light bg-surface-container-low flex flex-col gap-unit-2"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-body text-muted-light">
                {fulfillment === 'cod'
                  ? subtotal >= 1500
                    ? 'Free Morocco delivery (1,500+ MAD)'
                    : 'Courier delivery'
                  : `Same-day hold · ${CITY_CULTURES[pickupCity].cityName}`}
              </span>
              <span className="font-label text-label-sm tabular-nums text-on-surface">
                {deliveryFee === 0 ? 'FREE' : `${deliveryFee} MAD`}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg uppercase text-on-surface">Total</span>
              <span className="font-title text-title-lg tabular-nums text-on-surface">
                {total.toLocaleString()} MAD
              </span>
            </div>

            <div className="grid grid-cols-2 gap-unit-1">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full name"
                className="px-unit-2 py-unit-1.5 rounded border border-outline-light bg-surface text-on-surface font-body text-body-md placeholder:text-muted-light"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+212 6..."
                className="px-unit-2 py-unit-1.5 rounded border border-outline-light bg-surface text-on-surface font-body text-body-md placeholder:text-muted-light tabular-nums"
              />
            </div>

            <button
              type="submit"
              style={{ backgroundColor: activeCulture.primaryHex }}
              className="w-full py-unit-2 px-unit-3 min-h-[44px] rounded text-white font-label text-label-lg uppercase tracking-widest hover:opacity-90 transition-opacity duration-micro cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
            >
              Reserve &amp; Confirm Order
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
