import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';

const STORE_INAUGURATION_VIDEO_SRC =
  '/assets/aistudio/__Um_sonho_realizado_com_muito_amor___Nossa_inaugura__o_foi_simplesmente_inesquec_vel____Cada_sorriso__cada_abra_o__cada_visita..._tudo_fez_esse_di__d2b49c24.mp4';
const VIDEO_FACADE_START_TIME = 0.35;

export function AfetoKidsLogo({ compact = false }: { compact?: boolean }) {
  return (
    <img
      src="/assets/brand/afeto-kids-logo.png"
      alt="Presente Afeto Kids"
      className={
        compact
          ? 'h-10 max-w-[185px] w-auto object-contain select-none drop-shadow-[0_1px_3px_rgba(92,32,16,0.28)]'
          : 'h-[44px] sm:h-[62px] max-w-[215px] sm:max-w-[310px] w-auto object-contain select-none drop-shadow-[0_2px_4px_rgba(92,32,16,0.28)]'
      }
      draggable={false}
    />
  );
}

export function ChristmasGarlandStrip() {
  return (
    <div
      className="w-full h-4 sm:h-6 bg-white select-none pointer-events-none"
      style={{
        backgroundImage: "url('/assets/brand/garland-natal.png')",
        backgroundRepeat: 'repeat-x',
        backgroundPosition: 'top center',
        backgroundSize: 'auto 100%',
      }}
      aria-hidden="true"
    />
  );
}

export function PromoBannerCarousel({ onOpenPromo }: { onOpenPromo?: () => void }) {
  // Slide 0 = Banner de Natal (imagem primeiro), Slide 1 = Vídeo da loja (sempre inicia da fachada sem tela preta)
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  const activeSlideRef = useRef<0 | 1>(activeSlide);
  activeSlideRef.current = activeSlide;

  // Guarantee the store video always starts bright at the storefront facade (0.35s, past fade-in)
  // when Slide 1 is visible, and stays paused/rewound when Slide 0 (image) is displayed.
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (activeSlide === 1) {
      try {
        videoEl.currentTime = VIDEO_FACADE_START_TIME;
      } catch {
        // Ignore if metadata is still loading; onLoadedData handles initial play
      }
      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          videoEl.muted = true;
          setIsMuted(true);
          videoEl.play().catch(() => {});
        });
      }
      return;
    }

    // Slide 0 (promo image) is active: pause & rewind cleanly to facade start after slide-out transition
    const rewindTimer = window.setTimeout(() => {
      videoEl.pause();
      try {
        videoEl.currentTime = VIDEO_FACADE_START_TIME;
      } catch {
        // Ignore if metadata not loaded yet
      }
    }, 750);

    return () => window.clearTimeout(rewindTimer);
  }, [activeSlide]);

  // Auto-advance horizontally: 5s on promo image first, then 9.5s on video, looping continuously
  useEffect(() => {
    const delayMs = activeSlide === 0 ? 5000 : 9500;
    const timer = window.setTimeout(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [activeSlide]);

  const toggleAudio = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const videoEl = videoRef.current;
    const nextMuted = !isMuted;
    if (videoEl) {
      videoEl.muted = nextMuted;
      if (videoEl.paused && activeSlideRef.current === 1) {
        videoEl.play().catch(() => {});
      }
    }
    setIsMuted(nextMuted);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX;
    touchStartXRef.current = null;
    if (startX === null || endX === undefined) return;
    const delta = startX - endX;
    if (Math.abs(delta) > 40) {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }
  };

  return (
    <div
      className="w-full space-y-1 sm:space-y-1.5 select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Destaques da Presente Afeto Kids"
    >
      <div
        className="group relative w-full aspect-[692/323] overflow-hidden rounded-2xl shadow-sm bg-white"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Diagonal Top-Right Corner Ribbon: PROMOÇÃO 50% OFF */}
        <div className="pointer-events-none absolute top-0 right-0 z-20 h-[112px] w-[112px] sm:h-[128px] sm:w-[128px] overflow-hidden">
          <button
            type="button"
            onClick={onOpenPromo}
            aria-label="Promoção 50% OFF — Ver presentes em destaque"
            className="pointer-events-auto absolute top-[28px] -right-[38px] sm:top-[32px] sm:-right-[42px] flex h-[28px] w-[160px] sm:h-[32px] sm:w-[180px] rotate-45 flex-col items-center justify-center border-y border-[#FDE68A]/80 bg-gradient-to-r from-[#C81E32] via-[#E11D48] to-[#B91C1C] shadow-[0_3px_10px_rgba(0,0,0,0.28)] transition-brightness hover:brightness-110 cursor-pointer"
          >
            <span className="text-[7px] sm:text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#FEF08A] leading-none">
              Promoção
            </span>
            <span className="text-[10.5px] sm:text-xs font-black uppercase tracking-tight text-white leading-tight drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]">
              50% OFF
            </span>
          </button>
        </div>

        {/* Horizontal sliding track */}
        <div
          className="flex h-full w-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {/* Slide 0: Christmas Promo Banner Image (displayed first) */}
          <button
            type="button"
            onClick={onOpenPromo}
            className="relative h-full w-full shrink-0 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#B85035]"
            aria-label="Promoção de Natal 50% OFF — Presentes especiais para o seu pequeno"
          >
            <img
              src="/assets/brand/promo-natal-50off.png"
              alt="Promoção de Natal 50% OFF — Presentes especiais para o seu pequeno"
              className="h-full w-full object-cover block"
              draggable={false}
            />
          </button>

          {/* Slide 1: Auto-playing Store Video Banner (bright facade poster + starts at 0.35s) */}
          <div className="relative h-full w-full shrink-0 overflow-hidden bg-white">
            <video
              ref={videoRef}
              src={STORE_INAUGURATION_VIDEO_SRC}
              poster="/assets/brand/video-facade-poster.jpg"
              muted={isMuted}
              loop
              playsInline
              preload="auto"
              onLoadedData={(e) => {
                const videoEl = e.currentTarget;
                if (activeSlideRef.current === 1) {
                  if (videoEl.paused) {
                    try {
                      videoEl.currentTime = VIDEO_FACADE_START_TIME;
                    } catch {
                      // Ignore seek error while loading
                    }
                    videoEl.play().catch(() => {});
                  }
                } else {
                  videoEl.pause();
                  try {
                    videoEl.currentTime = VIDEO_FACADE_START_TIME;
                  } catch {
                    // Ignore seek error while loading
                  }
                }
              }}
              aria-label="Vídeo da loja Presente Afeto Kids"
              className="h-full w-full object-cover object-[50%_38%] block"
            />

            <button
              type="button"
              onClick={toggleAudio}
              aria-label={isMuted ? 'Ativar som do vídeo' : 'Silenciar vídeo'}
              title={isMuted ? 'Ativar som' : 'Silenciar'}
              className="absolute bottom-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/70 cursor-pointer"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Subtle left/right slide buttons */}
        <button
          type="button"
          onClick={() => setActiveSlide((prev) => (prev === 0 ? 1 : 0))}
          aria-label="Banner anterior"
          className="absolute left-1.5 top-1/2 -translate-y-1/2 z-10 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-black/20 text-white opacity-55 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-black/45 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSlide((prev) => (prev === 0 ? 1 : 0))}
          aria-label="Próximo banner"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-black/20 text-white opacity-55 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-black/45 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Pagination indicator cleanly below banner */}
      <div
        className="flex items-center justify-center gap-1.5"
        aria-label="Selecionar banner"
      >
        {[0, 1].map((idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveSlide(idx as 0 | 1)}
            aria-label={idx === 0 ? 'Ver banner de Natal' : 'Ver banner em vídeo'}
            aria-current={activeSlide === idx ? 'true' : undefined}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              activeSlide === idx
                ? 'w-5 bg-[#B85035]'
                : 'w-1.5 bg-[#D27556]/35 hover:bg-[#B85035]/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
