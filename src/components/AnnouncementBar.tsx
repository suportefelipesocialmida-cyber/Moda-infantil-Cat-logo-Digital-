import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ANNOUNCEMENTS } from '../data/catalog';

function SnowflakeIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
    </svg>
  );
}

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const prev = () => {
    setIndex((i) => (i - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length);
  };

  const next = () => {
    setIndex((i) => (i + 1) % ANNOUNCEMENTS.length);
  };

  return (
    <div
      className="relative bg-[#963B24] text-[#FFF8EE] px-2 py-1 sm:py-1.5 text-xs sm:text-sm font-semibold select-none overflow-hidden"
      role="region"
      aria-label="Avisos promocionais"
    >
      {/* Subtle snowflake accents matching the video banner */}
      <div className="pointer-events-none absolute inset-0 text-white/30" aria-hidden="true">
        <SnowflakeIcon className="absolute left-3 -top-1 h-7 w-7" />
        <SnowflakeIcon className="absolute left-[17%] -bottom-2 h-6 w-6" />
        <SnowflakeIcon className="absolute left-[42%] -top-1.5 h-5 w-5" />
        <SnowflakeIcon className="absolute right-[19%] top-0.5 h-6 w-6" />
        <SnowflakeIcon className="absolute right-8 -bottom-1 h-6 w-6" />
        <span className="absolute left-[11%] bottom-1.5 h-1 w-1 rounded-full bg-white/50" />
        <span className="absolute right-[28%] top-2 h-1.5 w-1.5 rounded-full bg-white/40" />
      </div>

      <div className="relative mx-auto flex max-w-5xl items-center justify-between gap-2">
        <button
          type="button"
          onClick={prev}
          aria-label="Aviso anterior"
          className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <p className="truncate text-center tracking-wide">{ANNOUNCEMENTS[index]}</p>

        <button
          type="button"
          onClick={next}
          aria-label="Próximo aviso"
          className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
