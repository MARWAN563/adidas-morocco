import { useEffect, useState } from 'react';

interface PreloaderCurtainProps {
  active: boolean;
  onComplete: () => void;
}

export function PreloaderCurtain({ active, onComplete }: PreloaderCurtainProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setProgress(100);
      const timer = window.setTimeout(onComplete, 260);
      return () => window.clearTimeout(timer);
    }

    let current = 0;
    setProgress(0);
    const interval = window.setInterval(() => {
      current += 5;
      setProgress(Math.min(100, current));
      if (current >= 100) {
        window.clearInterval(interval);
        window.setTimeout(onComplete, 220);
      }
    }, 25);

    return () => window.clearInterval(interval);
  }, [active, onComplete]);

  return (
    <div
      id="preloader-overlay"
      aria-hidden={!active}
      className={`fixed inset-0 z-50 bg-obsidian text-on-obsidian flex flex-col items-center justify-center gap-unit-4 transition-transform duration-reveal ease-reveal ${
        active ? 'translate-y-0 pointer-events-auto' : '-translate-y-full pointer-events-none'
      }`}
    >
      <div className="flex items-end gap-unit-1 h-16" aria-hidden="true">
        <span
          className="w-3 h-6 bg-off-white transition-transform duration-reveal ease-reveal"
          style={{ transform: active ? `scaleY(${0.6 + (progress / 100) * 0.4})` : 'scaleY(1)' }}
        />
        <span
          className="w-3 h-10 bg-terracotta transition-transform duration-reveal ease-reveal"
          style={{ transform: active ? `scaleY(${0.5 + (progress / 100) * 0.5})` : 'scaleY(1)' }}
        />
        <span
          className="w-3 h-14 bg-majorelle transition-transform duration-reveal ease-reveal"
          style={{ transform: active ? `scaleY(${0.4 + (progress / 100) * 0.6})` : 'scaleY(1)' }}
        />
      </div>
      <div className="flex items-baseline gap-unit-2">
        <span className="font-display text-display-lg tabular-nums">
          {String(progress).padStart(3, '0')}
        </span>
        <span className="font-label text-label-sm uppercase text-muted-dark">
          Casablanca — Marrakech
        </span>
      </div>
    </div>
  );
}
