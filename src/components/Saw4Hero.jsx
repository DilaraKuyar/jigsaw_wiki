import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Play, Square, Volume2, VolumeX } from 'lucide-react';

// İleride gerçek ses kaydı eklendiğinde örn. '/media/saw4-tape.mp3' olarak güncellenecek
const AUTOPSY_TAPE_AUDIO_SRC = null;

/**
 * Geçici otopsi kaseti ses simülasyonu (Web Audio API):
 * Kasete basılınca mekanik "PLAY" klik sesi, ardından analog kaset tıslaması (tape hiss)
 * ve derinden gelen gerilimli düşük frekanslı bant uğultusu üretir.
 */
function createPlaceholderTapeSynth(audioCtxRef) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtxRef.current) {
    audioCtxRef.current = new AudioCtx();
  }
  const ctx = audioCtxRef.current;
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.45, now + 0.18);
  masterGain.connect(ctx.destination);

  // 1) Kaset çalar mekanik "KLİK" sesi
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'square';
  clickOsc.frequency.setValueAtTime(220, now);
  clickOsc.frequency.exponentialRampToValueAtTime(55, now + 0.045);
  clickGain.gain.setValueAtTime(0.35, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.055);

  // 2) Sürekli analog kaset tıslaması (bandpass white noise loop)
  const noiseLen = ctx.sampleRate * 2;
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.35;
  }
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = noiseBuf;
  noiseSrc.loop = true;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1900, now);
  bandpass.Q.setValueAtTime(0.9, now);

  const hissGain = ctx.createGain();
  hissGain.gain.setValueAtTime(0.16, now);

  noiseSrc.connect(bandpass);
  bandpass.connect(hissGain);
  hissGain.connect(masterGain);
  noiseSrc.start(now);

  // 3) Gerilimli düşük bant uğultusu (analog wow/flutter LFO ile hafif dalgalanan drone)
  const drone = ctx.createOscillator();
  drone.type = 'sawtooth';
  drone.frequency.setValueAtTime(62, now);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.setValueAtTime(1.4, now);
  lfoGain.gain.setValueAtTime(2.5, now);
  lfo.connect(lfoGain);
  lfoGain.connect(drone.frequency);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(210, now);

  const droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0.28, now);

  drone.connect(lp);
  lp.connect(droneGain);
  droneGain.connect(masterGain);
  drone.start(now);
  lfo.start(now);

  return {
    masterGain,
    stop: () => {
      try {
        const t = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.001), t);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        setTimeout(() => {
          try {
            noiseSrc.stop();
            drone.stop();
            lfo.stop();
            masterGain.disconnect();
          } catch {
            // already stopped
          }
        }, 160);
      } catch {
        // ignore
      }
    },
    setMuted: (muted) => {
      try {
        masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.45, ctx.currentTime, 0.04);
      } catch {
        // ignore
      }
    },
  };
}

/**
 * SAW IV (2007) İnteraktif Morg & Otopsi Kaseti Hero Sahnesi:
 * - Boş çelik tepsili morg arka planı (dark / light) üzerinde şeffaf cassette-tape.png tepsinin içinde durur.
 * - Kasete tıklandığında animasyonla tepsiden yukarı yükselir ve ses kaydı çalmaya başlar.
 * - Tekrar tıklandığında ses durur ve kaset tepsiye geri iner.
 */
export default function Saw4Hero({ movieData, hero, t, isLight = false, onOpenCaseFile }) {
  const [isTapeActive, setIsTapeActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const synthRef = useRef(null);

  const year = movieData?.release_date?.slice(0, 4) || hero?.year || 2007;
  const runtime = movieData?.runtime || hero?.runtime || 93;
  const desc = hero?.desc || [
    'Jigsaw is dead — but a wax-covered cassette is found in his stomach during the autopsy.',
    'SWAT commander Rigg has 90 minutes to save his colleagues. The game goes on.',
  ];

  const stopPlayback = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.stop();
      synthRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  const handleToggleTape = () => {
    if (isTapeActive) {
      stopPlayback();
      setIsTapeActive(false);
      return;
    }

    setIsTapeActive(true);
    setIsMuted(false);

    if (AUTOPSY_TAPE_AUDIO_SRC && audioRef.current) {
      audioRef.current.muted = false;
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else {
      stopPlayback();
      synthRef.current = createPlaceholderTapeSynth(audioCtxRef);
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
    if (synthRef.current) {
      synthRef.current.setMuted(next);
    }
  };

  return (
    <section
      className={`relative w-full overflow-hidden ${
        isLight ? 'bg-transparent' : 'bg-[#020502] border-b border-[#162716]'
      }`}
    >
      {AUTOPSY_TAPE_AUDIO_SRC && (
        <audio
          ref={audioRef}
          src={AUTOPSY_TAPE_AUDIO_SRC}
          preload="auto"
          onEnded={() => setIsTapeActive(false)}
          className="hidden"
        />
      )}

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
        className={`relative w-full aspect-[2/1] min-h-[280px] select-none overflow-hidden ${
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
                ? '/backgrounds/light/saw4_empty-tray.png'
                : '/backgrounds/dark/saw4_empty-tray.png'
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

        {/* İNTERAKTİF KASET (Başlangıçta çelik tepsinin içinde, tıklanınca animasyonla yukarı çıkar) */}
        <button
          type="button"
          onClick={handleToggleTape}
          title={isTapeActive ? 'Stop autopsy tape' : 'Play autopsy tape'}
          aria-label={isTapeActive ? 'Stop autopsy tape' : 'Play autopsy tape'}
          style={{
            left: isTapeActive ? '73.5%' : '78.4%',
            top: isTapeActive ? '24.5%' : '48.6%',
            width: isTapeActive ? '15.2%' : '5.8%',
            transform: isTapeActive ? 'rotate(-3deg)' : 'rotate(2deg)',
            transitionProperty: 'left, top, width, transform, filter',
            transitionDuration: '450ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="group absolute z-30 block p-0 bg-transparent border-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8bba6]"
        >
          {/* Tepsi / havada süzülme gölgesi */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[8%] -bottom-[14%] h-[28%] rounded-full bg-black/75 blur-[6px] transition-all duration-450"
            style={{
              opacity: isTapeActive ? 0.45 : 0.78,
              transform: isTapeActive ? 'translateY(42px) scale(0.82)' : 'translateY(0) scale(1)',
            }}
          />

          {/* Şeffaf Kaset Görseli */}
          <img
            src="/media/cassette-tape.png"
            alt="Autopsy cassette tape"
            className={`relative block w-full h-auto transition-transform duration-300 ${
              isTapeActive
                ? 'drop-shadow-[0_14px_26px_rgba(0,0,0,0.75)]'
                : 'group-hover:-translate-y-1 group-hover:scale-105'
            }`}
            style={{
              filter: isLight
                ? 'brightness(0.95) contrast(1.05)'
                : 'brightness(0.88) contrast(1.12)',
            }}
          />

          {/* Durum etiketi: Tepsideyken "Play tape", havadayken "Playing · Stop" */}
          <span
            className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono-saw text-[clamp(8.5px,0.78vw,12px)] font-bold uppercase tracking-wider shadow-[0_4px_14px_rgba(0,0,0,0.65)] whitespace-nowrap transition-all ${
              isTapeActive
                ? 'bg-[#7A1C18] text-[#F5EFE6] border border-[#F5EFE6]/40'
                : 'bg-[#7A1C18]/90 group-hover:bg-[#99241e] text-[#F5EFE6] border border-[#F5EFE6]/30'
            }`}
          >
            {isTapeActive ? (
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
                SAW IV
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

              {isTapeActive && (
                <button
                  type="button"
                  onClick={toggleMute}
                  title={isMuted ? 'Unmute tape audio' : 'Mute tape audio'}
                  aria-label={isMuted ? 'Unmute tape audio' : 'Mute tape audio'}
                  className={`inline-flex items-center justify-center w-11 h-11 lg:w-12 lg:h-12 rounded-lg border shadow-[0_6px_20px_rgba(0,0,0,0.35)] transition-all cursor-pointer ${
                    isLight
                      ? 'bg-[#FAF6E8]/90 hover:bg-[#7A1C18] text-[#211D19] hover:text-[#F5EFE6] border-[#782E28]/50'
                      : 'bg-black/70 hover:bg-[#7A1C18] text-[#F5EFE6] border-[#F5EFE6]/25 hover:border-[#F5EFE6]/60'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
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

          {isTapeActive && (
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute tape audio' : 'Mute tape audio'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-black/70 text-[#F5EFE6] border border-[#F5EFE6]/25 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Alt devam geçişi (yalnızca koyu modda) */}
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
