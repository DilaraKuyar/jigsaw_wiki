import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Plug, Volume2, VolumeX, RotateCcw } from 'lucide-react';

/**
 * Fiş prize oturduğu anda kısa mekanik "klik" + elektrik arkı / TV tüp parazit sesi üretir.
 */
function playPlugAndStaticSound(audioCtxRef) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const now = ctx.currentTime;

    // 1) Mekanik priz oturma "TOK/KLİK" darbesi
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.065);
    oscGain.gain.setValueAtTime(0.42, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);

    // 2) 260ms CRT statik parazit hışırtısı
    const bufferSize = Math.floor(ctx.sampleRate * 0.27);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = i < bufferSize * 0.12 ? i / (bufferSize * 0.12) : 1 - (i / bufferSize) * 0.55;
      output[i] = (Math.random() * 2 - 1) * env;
    }
    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(2400, now);
    bandpass.Q.setValueAtTime(0.75, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.24, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.27);

    whiteNoise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    whiteNoise.start(now);
    whiteNoise.stop(now + 0.27);
  } catch {
    // Ses izni engellenirse sessiz devam et
  }
}

/**
 * Gerçek zamanlı tüplü TV karıncalanma (parazit) katmanı
 */
function CrtStaticCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    const w = (canvas.width = 200);
    const h = (canvas.height = 160);
    const imgData = ctx.createImageData(w, h);
    const buf = imgData.data;

    const renderNoise = () => {
      const tearY = Math.floor(Math.random() * h);
      for (let y = 0; y < h; y++) {
        const isTearBand = Math.abs(y - tearY) < 6;
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const v = isTearBand
            ? 185 + Math.floor(Math.random() * 70)
            : Math.floor(Math.random() * 225);
          buf[i] = v * 0.85;
          buf[i + 1] = v;
          buf[i + 2] = v * 0.92;
          buf[i + 3] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      rafId = requestAnimationFrame(renderNoise);
    };

    renderNoise();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full object-cover opacity-90 contrast-150"
    />
  );
}

// Ortamı diğer SAW sayfaları gibi daha soluk ve karanlık yapan atmosfer filtresi
const ROOM_DARK_FILTER = 'brightness-[0.64] saturate-[0.58] contrast-[1.1]';

/**
 * SAW II (2005) İnteraktif Hero Sahnesi:
 * - Başlangıçta ('idle'): Masada duran gerçekçi fiş karesi (saw2_unplugged.png) ve "Plug in" düğmesi görünür.
 * - Tıklanınca ('plugging'): Fişsiz masa (saw2.png) üzerinde şeffaf plug.png 350ms'de yukarı ve sağa
 *   tam priz konumuna kayar.
 * - Prize oturduğu anda ('static' -> 'playing'): Gerçekçi takılı fiş karesine (saw2_plugged.png / plug_in_photo.png)
 *   kilitlenir, TV camında kısa bir parazit patlar ve billy-saw2.mp4 sesli oynar.
 */
export default function Saw2Hero({ movieData, hero, t, isLight = false, onOpenCaseFile }) {
  // 'idle' | 'plugging' | 'static' | 'playing'
  const [phase, setPhase] = useState('idle');
  const [plugMoving, setPlugMoving] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const videoRef = useRef(null);
  const audioCtxRef = useRef(null);
  const timersRef = useRef([]);

  const year = movieData?.release_date?.slice(0, 4) || hero?.year || 2005;
  const runtime = movieData?.runtime || hero?.runtime || 93;
  const desc = hero?.desc || [
    'Eight strangers wake up in a locked house slowly filling with nerve gas.',
    'They have two hours to find the antidote — and Detective Matthews is watching on the monitors.',
  ];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, [clearTimers]);

  const handlePlugIn = () => {
    if (phase !== 'idle') return;
    clearTimers();

    // Kullanıcı tıklaması (gesture) içinde videoyu sesli oynatma izni için hazırla
    const vid = videoRef.current;
    if (vid) {
      vid.muted = false;
      setIsMuted(false);
      vid.currentTime = 0;
      const unlockPromise = vid.play();
      if (unlockPromise !== undefined) {
        unlockPromise
          .then(() => {
            vid.pause();
            vid.currentTime = 0;
          })
          .catch(() => {});
      }
    }

    // 1) Fişsiz masa açığa çıkar, şeffaf plug.png masadaki başlangıç noktasından prize doğru 350ms'de hareket eder
    setPhase('plugging');
    setPlugMoving(false);

    // Bir sonraki boyama karesinde (requestAnimationFrame) hedef priz konumunu ver ki 350ms CSS geçişi pürüzsüz çalışsın
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPlugMoving(true);
      });
    });

    // 2) 350ms sonunda fiş prize tam oturur -> saw2_plugged.png (plug_in_photo) devreye girer + kısa parazit başlar
    const staticTimer = setTimeout(() => {
      playPlugAndStaticSound(audioCtxRef);
      setPhase('static');
    }, 350);

    // 3) Kısa parazitin (270ms) ardından Billy videosu sesli başlar
    const playTimer = setTimeout(() => {
      setPhase('playing');
      if (videoRef.current) {
        videoRef.current.muted = false;
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }, 620);

    timersRef.current.push(staticTimer, playTimer);
  };

  const handleUnplug = () => {
    clearTimers();
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setPlugMoving(false);
    setPhase('idle');
  };

  const handleReplay = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    setPhase('playing');
    videoRef.current.play().catch(() => {});
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
  };

  const isSeatedInSocket = phase === 'static' || phase === 'playing';
  const isTvLit = phase === 'static' || phase === 'playing';
  const roomFilter = isLight ? '' : ROOM_DARK_FILTER;

  return (
    <section
      className={`relative w-full overflow-hidden ${
        isLight ? 'bg-transparent' : 'bg-[#020502] border-b border-[#162716]'
      }`}
    >
      {/* Üst devam geçişi (yalnızca koyu modda) */}
      {!isLight && (
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-20 z-30 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, #020502 0%, rgba(2, 5, 2, 0.55) 55%, transparent 100%)',
          }}
        />
      )}

      {/* =====================================================================
          1900x828 KİLİTLİ EN-BOY ORANLI SAHNE
         ===================================================================== */}
      <div
        className={`relative w-full aspect-[1900/828] min-h-[260px] select-none overflow-hidden ${
          isLight ? 'bg-transparent' : 'bg-[#020502]'
        }`}
      >
        {/* ARKA PLAN KATMANLARI (Açık modda alt kenar mask-image ile yumuşakça zemine erir) */}
        <div
          className="absolute inset-0 z-0"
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
          {/* KATMAN 1: Koyu modda fişsiz masa (animasyon sırasındaki 350ms temel arka plan) */}
          {!isLight && (
            <img
              src="/backgrounds/dark/saw2.png"
              alt="SAW II Television and Rusty Table"
              className={`absolute inset-0 w-full h-full object-fill pointer-events-none ${roomFilter}`}
            />
          )}

          {/* KATMAN 2: Masada duran gerçekçi fiş karesi (başlangıç 'idle' durumu) */}
          <img
            src={
              isLight
                ? '/backgrounds/light/saw2_unplugged.png'
                : '/backgrounds/dark/saw2_unplugged.png'
            }
            alt="SAW II Television and Rusty Table"
            className={`absolute inset-0 w-full h-full object-fill pointer-events-none transition-opacity duration-200 ${roomFilter} ${
              phase === 'idle' || (isLight && phase === 'plugging') ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* KATMAN 3: Prizde takılı gerçekçi fiş karesi (fiş prize oturduğu andan itibaren) */}
          <img
            src={
              isLight
                ? '/backgrounds/light/saw2_plugged.png'
                : '/backgrounds/dark/saw2_plugged.png'
            }
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-fill pointer-events-none transition-opacity duration-150 ${roomFilter} ${
              isSeatedInSocket ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* KATMAN 4: 350ms hareket anında ('plugging') masadan prize uçan şeffaf fiş */}
        {phase === 'plugging' && (
          <>
            {!isLight && (
              <svg
                viewBox="0 0 1900 828"
                aria-hidden="true"
                className="absolute inset-0 z-15 w-full h-full pointer-events-none"
              >
                <path
                  d={
                    plugMoving
                      ? 'M 1615 622 C 1682 618, 1705 458, 1742 428'
                      : 'M 1615 622 C 1650 642, 1732 666, 1688 592'
                  }
                  fill="none"
                  stroke="#0c0e0a"
                  strokeWidth="14"
                  strokeLinecap="round"
                  className="transition-all duration-350 ease-out"
                />
              </svg>
            )}
            <img
              src="/media/plug.png"
              alt=""
              aria-hidden="true"
              style={{
                left: plugMoving ? '90.4%' : '86.8%',
                top: plugMoving ? '44.4%' : '60.2%',
                width: plugMoving ? '9.2%' : '10.6%',
                transform: plugMoving ? 'rotate(-4deg)' : 'rotate(2deg)',
                clipPath: plugMoving
                  ? 'polygon(0% 0%, 69% 0%, 76% 65%, 76% 100%, 0% 100%)'
                  : 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                transition:
                  'left 350ms cubic-bezier(0.22, 1, 0.36, 1), top 350ms cubic-bezier(0.22, 1, 0.36, 1), width 350ms cubic-bezier(0.22, 1, 0.36, 1), transform 350ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 220ms ease-in 120ms',
              }}
              className={`pointer-events-none absolute z-20 block h-auto ${roomFilter}`}
            />
          </>
        )}

        {/* KATMAN 5: KARANLIK & SOLUK SİNEMATİK VİNYET GEÇİŞİ (yalnızca koyu modda) */}
        {!isLight && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background: `
                linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.92) 28%, rgba(4, 9, 5, 0.48) 48%, rgba(3, 7, 4, 0.18) 72%, rgba(2, 5, 3, 0.32) 100%),
                radial-gradient(120% 95% at 68% 48%, transparent 45%, rgba(1, 3, 1, 0.72) 100%)
              `,
            }}
          />
        )}

        {/* TV açıldığında masaya ve çerçeveye vuran hafif soğuk CRT fosfor halesi */}
        {isTvLit && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-15 pointer-events-none transition-opacity duration-300 mix-blend-screen"
            style={{
              background:
                'radial-gradient(22% 38% at 67.8% 45%, rgba(145, 195, 215, 0.2) 0%, rgba(80, 125, 145, 0.07) 55%, transparent 85%)',
            }}
          />
        )}

        {/* KATMAN 6: CRT TV İÇ CAM EKRANI (left: 55.35%, top: 19.8%, width: 25.0%, height: 48.0%) */}
        <div
          className="absolute z-20 overflow-hidden pointer-events-none"
          style={{
            left: '55.35%',
            top: '19.8%',
            width: '25.0%',
            height: '48.0%',
            borderRadius: '6.5% / 7.5%',
          }}
        >
          {/* Billy SAW II Videosu */}
          <video
            ref={videoRef}
            src="/media/billy-saw2.mp4"
            playsInline
            preload="auto"
            className={`w-full h-full object-cover transition-opacity duration-100 ${
              phase === 'playing' ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              filter: 'contrast(1.12) saturate(0.85) brightness(0.9)',
            }}
          />

          {/* Kısa Parazit (Static) Katmanı */}
          {phase === 'static' && (
            <div className="absolute inset-0 z-10 animate-crt-turn-on">
              <CrtStaticCanvas />
            </div>
          )}

          {/* Tüplü TV tarama çizgileri + bombeli cam iç gölgesi */}
          {isTvLit && (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20 opacity-35 mix-blend-multiply"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(0,0,0,0.7) 0px, rgba(0,0,0,0.7) 1px, transparent 1px, transparent 3px)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20"
                style={{
                  boxShadow:
                    'inset 0 0 30px 11px rgba(0, 0, 0, 0.9), inset 0 0 6px 2px rgba(0, 0, 0, 0.96)',
                  background:
                    'radial-gradient(28% 14% at 83% 11%, rgba(255, 255, 240, 0.12) 0%, transparent 80%)',
                }}
              />
            </>
          )}
        </div>

        {/* KATMAN 7: İNTERAKTİF "Plug in" DÜĞMESİ (Masadayken fişin tam üstünde, takılıyken priz üzerinde) */}
        {phase === 'idle' && (
          <button
            type="button"
            onClick={handlePlugIn}
            title="Plug in the TV"
            aria-label="Plug in"
            style={{
              left: '85.2%',
              top: '58.5%',
              width: '13.5%',
              height: '25%',
            }}
            className="group absolute z-30 flex flex-col items-center justify-end pb-1 bg-transparent border-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8bba6]"
          >
            {/* Masadaki fişin üzerine gelince hafif vurgu */}
            <img
              src="/media/plug.png"
              alt=""
              aria-hidden="true"
              style={{ width: '78%', transform: 'rotate(2deg)' }}
              className="opacity-0 group-hover:opacity-25 transition-opacity duration-200 pointer-events-none mb-auto mt-1 brightness-125"
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#7A1C18]/95 group-hover:bg-[#99241e] text-[#F5EFE6] border border-[#F5EFE6]/30 font-mono-saw text-[clamp(9px,0.82vw,12.5px)] font-bold uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.9)] whitespace-nowrap transition-all group-hover:-translate-y-0.5">
              <Plug className="w-3.5 h-3.5 shrink-0" />
              <span>Plug in</span>
            </span>
          </button>
        )}

        {isSeatedInSocket && (
          <button
            type="button"
            onClick={handleUnplug}
            title="Unplug TV"
            aria-label="Unplug TV"
            style={{
              left: '90%',
              top: '41%',
              width: '9.5%',
              height: '17%',
            }}
            className="absolute z-30 bg-transparent border-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c8bba6]"
          >
            <span className="sr-only">Unplug TV</span>
          </button>
        )}

        {/* MASAÜSTÜ SOL METİN BLOĞU */}
        <div className="hidden md:flex absolute inset-y-0 left-0 z-25 w-[50%] items-center pl-8 lg:pl-16 xl:pl-20 pr-4">
          <div className="max-w-xl space-y-3 lg:space-y-4">
            <div className="inline-block">
              <h1
                className={`font-cinzel text-4xl lg:text-6xl xl:text-7xl font-black tracking-[0.06em] leading-none ${
                  isLight
                    ? 'text-[#211D19] drop-shadow-[0_2px_10px_rgba(243,239,220,0.75)]'
                    : 'text-[#F3EFE6] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]'
                }`}
              >
                SAW II
              </h1>
              <div
                className="h-[3px] w-full mt-2.5 rounded-full"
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
              {desc[0]}
              <br />
              {desc[1]}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenCaseFile}
                className="group inline-flex items-center gap-3 px-6 py-2.5 lg:px-7 lg:py-3.5 rounded-lg bg-[#7A1C18] hover:bg-[#92221d] text-[#F5EFE6] font-serif text-sm lg:text-lg font-medium tracking-wide shadow-[0_6px_25px_rgba(0,0,0,0.45)] transition-all duration-200 cursor-pointer"
              >
                <span>Open case file</span>
                <ArrowRight className="w-4 h-4 lg:w-5 lg:h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              {phase === 'playing' && (
                <>
                  <button
                    type="button"
                    onClick={toggleMute}
                    title={isMuted ? 'Unmute Billy video' : 'Mute Billy video'}
                    aria-label={isMuted ? 'Unmute Billy video' : 'Mute Billy video'}
                    className={`inline-flex items-center justify-center w-11 h-11 lg:w-12 lg:h-12 rounded-lg border shadow-[0_6px_20px_rgba(0,0,0,0.35)] transition-all cursor-pointer ${
                      isLight
                        ? 'bg-[#FAF6E8]/90 hover:bg-[#7A1C18] text-[#211D19] hover:text-[#F5EFE6] border-[#782E28]/50'
                        : 'bg-black/70 hover:bg-[#7A1C18] text-[#F5EFE6] border-[#F5EFE6]/25 hover:border-[#F5EFE6]/60'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleReplay}
                    title="Replay tape"
                    aria-label="Replay tape"
                    className={`inline-flex items-center justify-center w-11 h-11 lg:w-12 lg:h-12 rounded-lg border shadow-[0_6px_20px_rgba(0,0,0,0.35)] transition-all cursor-pointer ${
                      isLight
                        ? 'bg-[#FAF6E8]/90 hover:bg-[#7A1C18] text-[#211D19] hover:text-[#F5EFE6] border-[#782E28]/50'
                        : 'bg-black/70 hover:bg-[#7A1C18] text-[#F5EFE6] border-[#F5EFE6]/25 hover:border-[#F5EFE6]/60'
                    }`}
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MOBİL METİN BLOĞU */}
      <div
        className={`md:hidden px-6 py-6 space-y-3 border-t ${
          isLight ? 'bg-transparent border-[#B5B398]/50' : 'bg-[#040804] border-[#162716]/60'
        }`}
      >
        <div className="inline-block">
          <h1
            className={`font-cinzel text-4xl font-black tracking-[0.06em] leading-none ${
              isLight ? 'text-[#211D19]' : 'text-[#F3EFE6]'
            }`}
          >
            SAW II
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
          {desc[0]} {desc[1]}
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenCaseFile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7A1C18] text-[#F5EFE6] font-serif text-sm font-medium cursor-pointer"
          >
            <span>Open case file</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {phase === 'playing' && (
            <>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute Billy video' : 'Mute Billy video'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-black/70 text-[#F5EFE6] border border-[#F5EFE6]/25 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay tape"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-black/70 text-[#F5EFE6] border border-[#F5EFE6]/25 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alt devam geçişi (yalnızca koyu modda; açık modda mask-image yumuşak eritme sağlar) */}
      {!isLight && (
        <div
          aria-hidden="true"
          className="hidden md:block h-20 w-full pointer-events-none -mt-20 relative z-25"
          style={{
            background:
              'linear-gradient(to bottom, transparent 0%, rgba(5, 11, 6, 0.75) 55%, #050b06 100%)',
          }}
        />
      )}
    </section>
  );
}
