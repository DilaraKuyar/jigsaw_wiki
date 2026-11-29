import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, SkipForward, Play } from 'lucide-react';

/**
 * Kullanıcı siteyi ilk açtığında film başlığı (opening title) gibi oynatılan intro_saw.mp4 bileşeni.
 * - Doğrudan sesli (muted = false, volume = 1) başlatmayı dener.
 * - Tarayıcı sesli otomatik oynatmayı engellerse videoyu sessiz harcamak yerine
 *   00:00'da bekleyip tek tıkla tam sesli başlatan sinematik giriş kapısı gösterir.
 */
export default function IntroVideoOverlay({ onFinish }) {
  const videoRef = useRef(null);
  const [isZoomingOut, setIsZoomingOut] = useState(false);
  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [isMuted, setIsMuted] = useState(reduceMotion);
  const [needsUserStart, setNeedsUserStart] = useState(false);

  // Intro sayfası açıkken sağdaki kaydırma çubuğunu (scrollbar) tamamen gizle
  useEffect(() => {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;

    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';

    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, []);

  // Videoyu başlangıçta doğrudan ses açık (volume = 1, muted = false) başlatmayı dene
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = 1.0;
    video.muted = reduceMotion;

    const p = video.play();
    if (p !== undefined) {
      p.then(() => {
        setNeedsUserStart(false);
      }).catch(() => {
        // Tarayıcı sesli otomatik oynatmayı engellerse 00:00'da bekle ve
        // kullanıcının tek tıkla tam sesli başlatabileceği sinematik kapıyı göster
        video.pause();
        video.currentTime = 0;
        setNeedsUserStart(true);
      });
    }
  }, [reduceMotion]);

  const handleEnterWithSound = () => {
    const video = videoRef.current;
    setNeedsUserStart(false);
    if (!video) return;
    video.currentTime = 0;
    video.muted = false;
    video.volume = 1.0;
    setIsMuted(false);
    video.play().catch(() => {});
  };

  const triggerZoomTransition = () => {
    if (isZoomingOut) return;
    setIsZoomingOut(true);
    setTimeout(() => {
      onFinish?.();
    }, 800);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = 1.0;
    }
    setIsMuted(nextMuted);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black overflow-hidden select-none origin-center transform-gpu will-change-transform transition-all duration-[800ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${isZoomingOut
          ? 'scale-[3] opacity-0 pointer-events-none'
          : 'scale-100 opacity-100'
        }`}
    >
      {/* Tam Siyah Arka Plan Üzerinde Akıcı Video Katmanı */}
      <div className="relative w-full h-full flex items-center justify-center bg-black">
        <video
          ref={videoRef}
          src="/media/intro_saw.mp4"
          preload="metadata"
          playsInline
          onEnded={triggerZoomTransition}
          onError={triggerZoomTransition}
          className="max-w-full max-h-full w-full h-full object-contain bg-black transform-gpu"
        />

        {/* Tarayıcı sesli otomatik oynatmayı engellediyse 00:00'dan tam sesli başlatma kapısı */}
        {needsUserStart && !isZoomingOut && (
          <div className="absolute inset-0 z-[105] flex flex-col items-center justify-center gap-6 bg-black/92 px-6 text-center">
            <div className="space-y-2">
              <p className="font-mono-saw text-[11px] font-bold tracking-[0.28em] text-[#e9c389] uppercase">
                The Jigsaw Case Archive
              </p>
              <h1 className="font-cinzel text-4xl font-black tracking-[0.18em] text-[#FAF6E8] sm:text-6xl">
                SAW
              </h1>
              <div
                className="mx-auto h-[2px] w-32 rounded-full"
                style={{ background: 'linear-gradient(90deg, transparent, #8b1e18 50%, transparent)' }}
              />
            </div>

            <button
              type="button"
              onClick={handleEnterWithSound}
              className="group inline-flex cursor-pointer items-center gap-3 rounded-sm border border-[#a8362e] bg-[#782E28] px-7 py-3.5 font-cinzel text-sm font-bold tracking-[0.18em] text-[#FAF6E8] uppercase shadow-[0_0_32px_rgba(140,24,18,0.55)] transition-all duration-300 hover:border-[#e9c389]/80 hover:bg-[#92221d] hover:shadow-[0_0_44px_rgba(185,36,28,0.75)] sm:text-base"
            >
              <Play className="h-4 w-4 fill-current transition-transform duration-200 group-hover:scale-110" />
              <span>Enter with Sound</span>
            </button>
          </div>
        )}
      </div>

      {/* Sol Alt: Ses Açık / Kapat Butonu (Başlangıçta Ses Açık gelir, kişi isterse kapatır) */}
      <button
        type="button"
        onClick={toggleMute}
        className={`fixed bottom-4 left-4 z-[110] inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/80 hover:bg-[#782E28] text-[#FAF6E8]/90 hover:text-[#FAF6E8] border border-[#FAF6E8]/25 font-mono-saw text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${isZoomingOut ? 'opacity-0 pointer-events-none' : 'opacity-90 hover:opacity-100'
          }`}
      >
        {isMuted ? (
          <>
            <VolumeX className="w-3 h-3 text-[#DDC9AE]" />
            <span>Sound Off</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3 h-3 text-[#FAF6E8]" />
            <span>Sound On</span>
          </>
        )}
      </button>

      {/* Sağ Alt: Küçültülmüş SKIP Butonu */}
      <button
        type="button"
        onClick={triggerZoomTransition}
        className={`fixed bottom-4 right-4 z-[110] group inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#782E28]/90 hover:bg-[#782E28] text-[#FAF6E8] border border-[#FAF6E8]/50 hover:border-[#FAF6E8] font-cinzel text-[11px] font-bold uppercase tracking-widest shadow-md transition-colors cursor-pointer ${isZoomingOut ? 'opacity-0 pointer-events-none' : 'opacity-95 hover:opacity-100'
          }`}
      >
        <span>Skip</span>
        <SkipForward className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}
