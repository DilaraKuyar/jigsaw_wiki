import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, Square } from 'lucide-react';

const SAW4_INTRO_AUDIO_SRC = '/media/saw4/audio/intro-tape.mp3';

/**
 * SAW IV (2007) Morg & Otopsi Masası Giriş Sahnesi:
 * - Kaset tepside ipucu olarak durur; tıklanınca giriş ses kaydı (intro-tape.mp3) çalar
 *   ve bitince The Story bölümüne kayar.
 * - Hoffman'ın gerçek kaset sesi ve dik kalkma animasyonu finalde (The Last Door) oynar.
 */
export default function Saw4Hero({ movieData, hero, t, isLight = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const year = movieData?.release_date?.slice(0, 4) || hero?.year || 2007;
  const runtime = movieData?.runtime || hero?.runtime || 93;
  const openingLine =
    'A wax-coated cassette is recovered during John Kramer’s autopsy. It’s addressed to Detective Mark Hoffman.';

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  const scrollToStory = () => {
    const target = document.getElementById('the-story');
    if (!target) return;

    const navbarOffset = 80;
    const startY = window.scrollY;
    const targetY = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navbarOffset);
    const distance = targetY - startY;

    if (
      Math.abs(distance) < 4 ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      window.scrollTo(0, targetY);
      return;
    }

    const duration = 900;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-in-out for a smooth cinematic camera descent
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + distance * eased);
      if (t < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  };

  const handleTapeClick = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
      return;
    }

    try {
      audio.currentTime = 0;
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      scrollToStory();
    }
  };

  return (
    <section
      className={`relative w-full overflow-hidden ${
        isLight ? 'bg-transparent' : 'bg-[#020502]'
      }`}
    >
      <audio
        ref={audioRef}
        src={SAW4_INTRO_AUDIO_SRC}
        preload="none"
        onEnded={() => {
          setIsPlaying(false);
          scrollToStory();
        }}
        onError={() => {
          setIsPlaying(false);
          scrollToStory();
        }}
        className="hidden"
      />
      {/* Üst devam geçişi (yalnızca koyu modda) */}
      {!isLight && (
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-20 z-30 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, #020502 0%, rgba(2, 5, 2, 0.45) 55%, transparent 100%)',
          }}
        />
      )}

      {/* =====================================================================
          1774x887 (2:1) KİLİTLİ SAHNE — Tepsi ve Kaset Her Ekranda Tam Hizalı
         ===================================================================== */}
      <div
        className={`relative w-full aspect-[2/1] min-h-[280px] max-md:h-[280px] md:min-h-[380px] select-none overflow-hidden ${
          isLight ? 'bg-transparent' : 'bg-[#020502]'
        }`}
      >
        {/* ARKA PLAN KATMANI (Boş tepsili morg görseli) */}
        <div
          className="absolute inset-0 z-0 overflow-hidden"
          style={
            isLight
              ? {
                  WebkitMaskImage:
                    'linear-gradient(to bottom, black 0%, black 60%, rgba(0,0,0,0.8) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, black 0%, black 60%, rgba(0,0,0,0.8) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)',
                }
              : undefined
          }
        >
          <img
            src={
              isLight
                ? '/backgrounds/light/saw4_empty-tray.jpg'
                : '/backgrounds/dark/saw4_empty-tray.jpg'
            }
            alt="SAW IV Morgue Autopsy Table with Empty Stainless Tray"
            className={`w-full h-full object-fill select-none ${
              isLight ? '' : 'animate-saw4-fluorescent'
            }`}
          />

          {/* Koyu modda tavan floresan tüpü ve otopsi masası soğuk yansıma flicker katmanı */}
          {!isLight && (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw4-tube-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(11% 3.2% at 73% 12.8%, rgba(240, 252, 255, 0.95) 0%, rgba(180, 235, 255, 0.55) 45%, rgba(110, 195, 230, 0.18) 75%, transparent 100%),
                    radial-gradient(28% 24% at 73% 14%, rgba(165, 225, 250, 0.32) 0%, rgba(110, 180, 210, 0.12) 50%, transparent 82%)
                  `,
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw4-tube-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(24% 12% at 71% 50%, rgba(185, 235, 255, 0.25) 0%, rgba(120, 185, 215, 0.08) 55%, transparent 85%),
                    radial-gradient(32% 48% at 72% 46%, rgba(150, 215, 240, 0.16) 0%, rgba(80, 145, 175, 0.06) 55%, transparent 85%)
                  `,
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.88) 28%, rgba(4, 10, 5, 0.25) 52%, transparent 74%)',
                }}
              />
            </>
          )}
        </div>

        {/* İNTERAKTİF KASET (Tepside durur; tıklanınca giriş sesini söyler ve The Story'ye kayar) */}
        <button
          type="button"
          onClick={handleTapeClick}
          title="Play Saw IV intro cassette"
          aria-label="Play Saw IV intro cassette"
          style={{
            left: '78.4%',
            top: '48.6%',
            width: '5.8%',
            transform: 'rotate(2deg)',
          }}
          className="group absolute z-30 block p-0 bg-transparent border-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8bba6]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[8%] -bottom-[14%] h-[28%] rounded-full bg-black/75 blur-[6px] opacity-75"
          />

          <img
            src="/media/saw4/cassette-tape.png"
            alt="Wax-coated autopsy cassette resting on the surgical tray"
            className="relative block w-full h-auto transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
            style={{
              filter: isLight
                ? 'brightness(0.95) contrast(1.05)'
                : 'brightness(0.88) contrast(1.12)',
            }}
          />

          <span className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono-saw text-[clamp(8.5px,0.78vw,12px)] font-bold uppercase tracking-wider shadow-[0_4px_14px_rgba(0,0,0,0.65)] whitespace-nowrap transition-all bg-[#7A1C18]/90 group-hover:bg-[#99241e] text-[#F5EFE6] border border-[#F5EFE6]/30">
            {isPlaying ? (
              <>
                <Square className="w-2.5 h-2.5 fill-current shrink-0" />
                <span>Playing tape</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current shrink-0" />
                <span>Play tape</span>
              </>
            )}
          </span>
        </button>

        {/* MASAÜSTÜ SOL METİN BLOĞU */}
        <div className="movie-hero-copy pointer-events-none absolute inset-x-0 top-0 z-25 hidden md:block">
          <div className="pointer-events-auto w-1/2 max-w-xl space-y-3 pr-4 lg:space-y-4">
            <div className="inline-block">
              <h1
                className={`movie-hero-title font-cinzel ${
                  isLight
                    ? 'text-[#211D19] drop-shadow-[0_2px_10px_rgba(243,239,220,0.75)]'
                    : 'text-[#F3EFE6] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]'
                }`}
              >
                SAW IV
              </h1>
              <div
                className="h-[3px] w-full mt-3 rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #8b1e18 0%, #782E28 75%, transparent 100%)',
                }}
              />
            </div>

            <div
              className={`font-cinzel text-sm lg:text-xl tracking-wide ${
                isLight ? 'text-[#423930] font-semibold' : 'text-[#dfd9cc]'
              }`}
            >
              {year} &middot; {runtime} {t('minShort')}
            </div>

            <p
              className={`font-serif text-sm lg:text-xl leading-relaxed max-w-lg ${
                isLight
                  ? 'text-[#26211d] drop-shadow-[0_1px_6px_rgba(243,239,220,0.85)]'
                  : 'text-[#e2ddd0]/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]'
              }`}
            >
              {openingLine}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={scrollToStory}
                className="group inline-flex items-center gap-3 px-6 py-2.5 lg:px-7 lg:py-3.5 rounded-lg bg-[#7A1C18] hover:bg-[#92221d] text-[#F5EFE6] font-serif text-sm lg:text-lg font-medium tracking-wide shadow-[0_6px_25px_rgba(0,0,0,0.45)] transition-all duration-200 cursor-pointer"
              >
                <span>Follow Rigg’s investigation</span>
                <ArrowRight className="w-4 h-4 lg:w-5 lg:h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MOBİL METİN BLOĞU */}
      <div
        className={`movie-hero-copy movie-hero-copy-below md:hidden relative z-30 space-y-3 ${
          isLight ? 'bg-transparent' : 'bg-[#040804]'
        }`}
      >
        <div className="inline-block">
          <h1
            className={`movie-hero-title font-cinzel ${
              isLight ? 'text-[#211D19]' : 'text-[#F3EFE6]'
            }`}
          >
            SAW IV
          </h1>
          <div
            className="h-[3px] w-full mt-2 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #8b1e18 0%, #782E28 75%, transparent 100%)',
            }}
          />
        </div>
        <div className={`font-cinzel text-sm ${isLight ? 'text-[#423930] font-semibold' : 'text-[#dfd9cc]'}`}>
          {year} &middot; {runtime} {t('minShort')}
        </div>
        <p className={`font-serif text-sm leading-relaxed ${isLight ? 'text-[#26211d]' : 'text-[#e2ddd0]/95'}`}>
          {openingLine}
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={scrollToStory}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7A1C18] text-[#F5EFE6] font-serif text-sm font-medium cursor-pointer"
          >
            <span>Follow Rigg’s investigation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
