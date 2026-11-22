import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';

/**
 * Kullanıcı siteyi ilk açtığında film başlığı (opening title) gibi oynatılan intro_saw.mp4 bileşeni.
 * - Varsayılan olarak SES AÇIK (isMuted = false) gelir; kişi isterse sol alttan kapatabilir.
 * - Donma olmaması için arka plan sayfası intro sırasında yüklenmez ve video GPU katmanında (transform-gpu) akıcı oynar.
 * - Bu ekran açıkken sağdaki aşağı inme barı (scrollbar) tamamen kaldırılır.
 */
export default function IntroVideoOverlay({ onFinish }) {
  const { lang } = useLanguage();
  const videoRef = useRef(null);
  const [isZoomingOut, setIsZoomingOut] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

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

  // Videoyu başlangıçta doğrudan ses açık (volume = 1, muted = false) başlat
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = 1.0;
    video.muted = false;

    const p = video.play();
    if (p !== undefined) {
      p.catch(() => {
        // Tarayıcı sesli otomatik oynatmaya ilk karede izin vermezse videonun donmaması için
        // hemen akışı başlat ve ilk tıklama/tuş ile sesi aç
        video.muted = true;
        video.play().catch(() => {});

        const enableSoundOnFirstInteraction = () => {
          if (videoRef.current) {
            videoRef.current.muted = false;
            videoRef.current.volume = 1.0;
            setIsMuted(false);
          }
        };
        window.addEventListener('pointerdown', enableSoundOnFirstInteraction, { once: true });
        window.addEventListener('keydown', enableSoundOnFirstInteraction, { once: true });
      });
    }
  }, []);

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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black overflow-hidden select-none origin-center transform-gpu will-change-transform transition-all duration-[800ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isZoomingOut
          ? 'scale-[3] opacity-0 pointer-events-none'
          : 'scale-100 opacity-100'
      }`}
    >
      {/* Tam Siyah Arka Plan Üzerinde Akıcı Video Katmanı */}
      <div className="relative w-full h-full flex items-center justify-center bg-black">
        <video
          ref={videoRef}
          src="/intro_saw.mp4"
          preload="auto"
          playsInline
          autoPlay
          onEnded={triggerZoomTransition}
          onError={triggerZoomTransition}
          className="max-w-full max-h-full w-full h-full object-contain bg-black transform-gpu"
        />
      </div>

      {/* Sol Alt: Ses Açık / Kapat Butonu (Başlangıçta Ses Açık gelir, kişi isterse kapatır) */}
      <button
        type="button"
        onClick={toggleMute}
        className={`fixed bottom-4 left-4 z-[110] inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/80 hover:bg-[#782E28] text-[#FAF6E8]/90 hover:text-[#FAF6E8] border border-[#FAF6E8]/25 font-mono-saw text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
          isZoomingOut ? 'opacity-0 pointer-events-none' : 'opacity-90 hover:opacity-100'
        }`}
      >
        {isMuted ? (
          <>
            <VolumeX className="w-3 h-3 text-[#DDC9AE]" />
            <span>{lang === 'tr' ? 'Sesi Aç' : 'Sound Off'}</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3 h-3 text-[#FAF6E8]" />
            <span>{lang === 'tr' ? 'Ses Açık' : 'Sound On'}</span>
          </>
        )}
      </button>

      {/* Sağ Alt: Küçültülmüş ATLA / SKIP Butonu */}
      <button
        type="button"
        onClick={triggerZoomTransition}
        className={`fixed bottom-4 right-4 z-[110] group inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#782E28]/90 hover:bg-[#782E28] text-[#FAF6E8] border border-[#FAF6E8]/50 hover:border-[#FAF6E8] font-cinzel text-[11px] font-bold uppercase tracking-widest shadow-md transition-colors cursor-pointer ${
          isZoomingOut ? 'opacity-0 pointer-events-none' : 'opacity-95 hover:opacity-100'
        }`}
      >
        <span>{lang === 'tr' ? 'Atla' : 'Skip'}</span>
        <SkipForward className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}
