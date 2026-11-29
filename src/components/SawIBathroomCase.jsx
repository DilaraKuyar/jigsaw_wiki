import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Square } from 'lucide-react';
import EvidenceScene from './EvidenceScene';
import { SAW_I_CASE } from '../data/sawICase';

const { tapes, scenes } = SAW_I_CASE;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function SawIBathroomCase({
  isLight,
  backButtonRef,
  onBack,
  scene = 'tapes',
  onSceneChange,
  endingRevealed = false,
}) {
  const [selected, setSelected] = useState(tapes[1]);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(tapes[1].duration);
  const [audioError, setAudioError] = useState(false);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const rafRef = useRef(null);
  const barsRef = useRef([]);
  const lastSecRef = useRef(0);

  const resetBars = useCallback(() => {
    barsRef.current.forEach((bar) => {
      if (!bar) return;
      bar.style.opacity = '';
      bar.style.transform = '';
    });
  }, []);

  const stopPlayback = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const audio = audioRef.current;
    audioRef.current = null;
    if (audio) {
      audio.pause();
      audio.onended = null;
      audio.onloadedmetadata = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // ignore disconnect errors
      }
      sourceNodeRef.current = null;
    }
    analyserRef.current = null;
    dataArrayRef.current = null;
    lastSecRef.current = 0;
    setCurrentTime(0);
    resetBars();
  }, [resetBars]);

  useEffect(() => {
    if (scene !== 'tapes') {
      stopPlayback();
      setPlaying(false);
    }
  }, [scene, stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopPlayback]);

  function goToScene(nextScene) {
    stopPlayback();
    setPlaying(false);
    onSceneChange?.(nextScene);
  }

  function startAnimationLoop(audio, barCount, fallbackDuration) {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      if (audioRef.current !== audio) return;

      const total = Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : fallbackDuration;
      const now = audio.currentTime || 0;
      const ratio = total > 0 ? Math.min(1, Math.max(0, now / total)) : 0;

      const wholeSec = Math.floor(now);
      if (wholeSec !== lastSecRef.current) {
        lastSecRef.current = wholeSec;
        setCurrentTime(now);
      }

      let liveLevel = 0;
      if (!prefersReducedMotion && analyserRef.current && dataArrayRef.current) {
        analyserRef.current.getByteTimeDomainData(dataArrayRef.current);
        let sumSq = 0;
        for (let i = 0; i < dataArrayRef.current.length; i += 1) {
          const centered = (dataArrayRef.current[i] - 128) / 128;
          sumSq += centered * centered;
        }
        const rms = Math.sqrt(sumSq / dataArrayRef.current.length);
        liveLevel = Math.min(1, Math.pow(rms * 4.2, 0.85));
      }

      const headPos = ratio * barCount;

      for (let i = 0; i < barCount; i += 1) {
        const bar = barsRef.current[i];
        if (!bar) continue;

        const barProgress = Math.min(1, Math.max(0, headPos - i));
        const distFromHead = Math.abs(i + 0.5 - headPos);

        if (barProgress >= 1) {
          bar.style.opacity = '0.95';
        } else if (barProgress > 0) {
          bar.style.opacity = String(0.32 + barProgress * 0.68);
        } else {
          bar.style.opacity = '0.28';
        }

        if (!prefersReducedMotion) {
          if (distFromHead < 3.5) {
            const proximity = 1 - distFromHead / 3.5;
            const scale = 0.78 + proximity * (0.18 + liveLevel * 0.52);
            bar.style.transform = `scaleY(${scale.toFixed(3)})`;
          } else if (barProgress >= 1) {
            const subtle = 0.92 + liveLevel * 0.14;
            bar.style.transform = `scaleY(${subtle.toFixed(3)})`;
          } else {
            bar.style.transform = 'scaleY(0.88)';
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }

  async function startPlayback(tape, seekRatio = null) {
    stopPlayback();

    const audio = new Audio(tape.audio);
    audio.preload = 'auto';
    audioRef.current = audio;
    setAudioError(false);
    setPlaying(true);

    audio.onloadedmetadata = () => {
      if (audioRef.current !== audio) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
        if (seekRatio !== null) {
          audio.currentTime = seekRatio * audio.duration;
          setCurrentTime(audio.currentTime);
        }
      }
    };

    audio.onended = () => {
      if (audioRef.current !== audio) return;
      stopPlayback();
      setPlaying(false);
    };

    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioContextCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const source = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);
        analyser.connect(ctx.destination);
        sourceNodeRef.current = source;
        analyserRef.current = analyser;
        dataArrayRef.current = new Uint8Array(analyser.fftSize);
      }
    } catch {
      // Fallback gracefully: progress fill still stays synced via audio.currentTime
    }

    try {
      await audio.play();
      if (audioRef.current !== audio) return;
      if (seekRatio !== null && Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = seekRatio * audio.duration;
        setCurrentTime(audio.currentTime);
      }
      startAnimationLoop(audio, tape.waveform.length, tape.duration);
    } catch {
      if (audioRef.current !== audio) return;
      stopPlayback();
      setPlaying(false);
      setAudioError(true);
    }
  }

  function selectTape(tape) {
    if (selected === tape) return;
    stopPlayback();
    setPlaying(false);
    setAudioError(false);
    setDuration(tape.duration);
    setSelected(tape);
  }

  function togglePlayback() {
    if (playing) {
      stopPlayback();
      setPlaying(false);
      return;
    }
    startPlayback(selected);
  }

  function seekToRatio(ratio) {
    const clamped = Math.min(1, Math.max(0, ratio));
    const audio = audioRef.current;
    if (audio && playing) {
      const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
      audio.currentTime = clamped * total;
      lastSecRef.current = Math.floor(audio.currentTime);
      setCurrentTime(audio.currentTime);
    } else {
      startPlayback(selected, clamped);
    }
  }

  function handleWaveformClick(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    seekToRatio((event.clientX - rect.left) / rect.width);
  }

  function handleWaveformKeyDown(event) {
    const total = duration || selected.duration || 1;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      seekToRatio((currentTime + 5) / total);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      seekToRatio((currentTime - 5) / total);
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      togglePlayback();
    }
  }

  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const divider = isLight ? 'border-[#7A1C18]/20' : 'border-[#a78753]/30';
  const actionButtonClass =
    'mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#7A1C18] px-3.5 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current';
  const backLinkClass = `mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-mono tracking-wider uppercase opacity-80 hover:opacity-100 ${accent}`;

  const isGordonHouse = scene === 'surveillance' || scene === 'open-door';

  const renderPanel = () => {
    if (isGordonHouse) {
      return (
        <aside id="bathroom-tape-player" aria-label={scenes.gordonHouse.title} className="tape-notes">
          <h3 className="font-cinzel text-xl leading-tight font-bold tracking-wide sm:text-2xl">
            {scenes.gordonHouse.title}
          </h3>
          <p className={`mt-3 font-serif text-base leading-relaxed ${bodyText}`}>
            {scenes.gordonHouse.text}
          </p>
          {scene === 'surveillance' && (
            <p className={`mt-3 font-mono text-xs tracking-wide opacity-80 ${accent}`}>
              Click the CRT screen to step closer to the doorway.
            </p>
          )}
          <div className={`mt-4 flex flex-wrap items-center gap-3 border-t pt-4 ${divider}`}>
            <button
              type="button"
              onClick={() => goToScene('zep')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#7A1C18] px-3.5 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
            >
              {scenes.gordonHouse.nextLabel}
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <button type="button" onClick={() => goToScene('tapes')} className={backLinkClass}>
            <ArrowLeft size={13} aria-hidden="true" />
            Back to the tapes
          </button>
        </aside>
      );
    }

    if (scene === 'zep') {
      return (
        <aside id="bathroom-tape-player" aria-label={scenes.zep.title} className="tape-notes">
          <h3 className="font-cinzel text-xl leading-tight font-bold tracking-wide sm:text-2xl">
            {scenes.zep.title}
          </h3>
          <p className={`mt-2 font-mono text-xs font-semibold tracking-[0.12em] uppercase ${accent}`}>
            {scenes.zep.name} &middot; {endingRevealed ? scenes.zep.roleAfterReveal : scenes.zep.roleBeforeReveal}
          </p>
          <p className={`mt-3 font-serif text-base leading-relaxed ${bodyText}`}>
            {scenes.zep.text}
          </p>
          <div className={`mt-4 border-t pt-3 ${divider}`}>
            <button type="button" onClick={() => goToScene('tapes')} className={`inline-flex cursor-pointer items-center gap-1.5 text-xs font-mono tracking-wider uppercase opacity-80 hover:opacity-100 ${accent}`}>
              <ArrowLeft size={13} aria-hidden="true" />
              Back to the tapes
            </button>
          </div>
        </aside>
      );
    }

    if (scene === 'zep-tape') {
      return (
        <aside id="bathroom-tape-player" aria-label={scenes.ending.zepTapeTitle} className="tape-notes">
          <h3 className="font-cinzel text-xl leading-tight font-bold tracking-wide sm:text-2xl">
            {scenes.ending.zepTapeTitle}
          </h3>
          <figure className={`mt-3 overflow-hidden rounded-sm border ${divider}`}>
            <img
              src={scenes.zep.image}
              alt="Zep Hindle in a hospital corridor"
              className="block aspect-[2/1] w-full object-cover object-left-top"
            />
            <figcaption className={`px-3 py-2 font-mono text-xs tracking-wide ${isLight ? 'bg-[#F3EFDC] text-[#7A1C18]' : 'bg-black/45 text-[#e9c389]'}`}>
              <span className="font-semibold">{scenes.zep.name}</span> — {scenes.zep.roleAfterReveal}
            </figcaption>
          </figure>
          <p className={`mt-3 font-serif text-base leading-relaxed ${bodyText}`}>
            {scenes.ending.zepTapeText}
          </p>
          <button
            type="button"
            onClick={() => goToScene('ending-bathroom')}
            className={actionButtonClass}
          >
            Continue
            <ArrowRight size={14} aria-hidden="true" />
          </button>
          <div>
            <button type="button" onClick={() => goToScene('tapes')} className={backLinkClass}>
              <ArrowLeft size={13} aria-hidden="true" />
              Back to the tapes
            </button>
          </div>
        </aside>
      );
    }

    if (scene === 'ending-bathroom') {
      return (
        <aside id="bathroom-tape-player" aria-label="The Bathroom Reveal" className="tape-notes">
          <p className="font-serif text-lg leading-relaxed font-semibold sm:text-xl">
            {scenes.ending.johnRevealText}
          </p>
          <div className={`mt-4 border-t pt-4 ${divider}`}>
            <h3 className={`font-cinzel text-base font-bold tracking-wide sm:text-lg ${accent}`}>
              {scenes.ending.beforeFirstTapeTitle}
            </h3>
            <p className={`mt-2 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
              {scenes.ending.beforeFirstTapeText}
            </p>
          </div>
          <button type="button" onClick={() => goToScene('tapes')} className={backLinkClass}>
            <ArrowLeft size={13} aria-hidden="true" />
            Back to the tapes
          </button>
        </aside>
      );
    }

    return (
      <aside id="bathroom-tape-player" aria-label={selected.title}>
        <div aria-live="polite">
          <div key={selected.key} className="tape-notes">
            <h3 className="font-cinzel text-xl leading-tight font-bold tracking-wide sm:text-2xl">
              {selected.title}
            </h3>
            <p className={`mt-2 font-mono text-xs font-semibold tracking-[0.12em] uppercase ${accent}`}>
              {selected.subtitle}
            </p>
            <p className={`mt-3 font-serif text-base leading-relaxed ${bodyText}`}>
              {selected.summary}
            </p>
          </div>
        </div>
        <div className={`mt-4 border-t pt-3 ${divider} ${accent}`}>
          <div
            role="slider"
            tabIndex={0}
            aria-label={`${selected.title} audio timeline`}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            onClick={handleWaveformClick}
            onKeyDown={handleWaveformKeyDown}
            className="tape-waveform flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-[2px] rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            {selected.waveform.map((height, index) => (
              <span
                key={`${selected.key}-${index}`}
                ref={(el) => {
                  barsRef.current[index] = el;
                }}
                className="tape-waveform-bar min-w-0 flex-1 rounded-full bg-current"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tracking-wider opacity-75">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => goToScene(selected.actionScene)}
          className={`mt-4 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current ${accent}`}
        >
          {selected.actionLabel} <span aria-hidden="true">&rarr;</span>
        </button>
        {audioError && <p role="status" className="mt-2 text-sm">Audio playback is unavailable.</p>}
      </aside>
    );
  };

  const renderStage = () => {
    if (isGordonHouse) {
      const zoomed = scene === 'open-door';
      return (
        <div className="relative h-full w-full overflow-hidden bg-black">
          <img
            src={scenes.gordonHouse.surveillanceImage}
            alt="Surveillance desk with a red digital clock and a CRT monitor showing the Gordon house porch"
            className={`h-full w-full object-cover select-none transition-all duration-700 ease-in-out motion-reduce:transition-none origin-[62%_45%] ${
              zoomed ? 'scale-[3.4] opacity-0' : 'scale-100 opacity-100'
            }`}
          />
          <img
            src={scenes.gordonHouse.openDoorImage}
            alt="Wooden porch at night with the front door standing ajar"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover select-none transition-all duration-700 ease-in-out motion-reduce:transition-none origin-[62%_45%] ${
              zoomed ? 'scale-100 opacity-100' : 'scale-[0.26] opacity-0'
            }`}
          />
          {!zoomed && (
            <button
              type="button"
              onClick={() => goToScene('open-door')}
              aria-label="Inspect the CRT monitor showing the Gordon house porch"
              className="group absolute top-[26%] left-[50.5%] h-[39%] w-[22.5%] cursor-pointer rounded-sm border border-transparent transition-colors hover:border-[#e9c389]/70 hover:bg-amber-100/[0.06] focus-visible:border-[#e9c389] focus-visible:outline-none"
            >
              <span className="pointer-events-none absolute right-2 bottom-2 rounded-xs bg-black/75 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-[#e9c389] uppercase opacity-80 transition-opacity group-hover:opacity-100">
                Inspect CRT
              </span>
            </button>
          )}
        </div>
      );
    }

    if (scene === 'zep') {
      return (
        <div className="relative h-full w-full bg-black">
          <img
            src={scenes.zep.image}
            alt="Zep Hindle standing in a hospital corridor"
            className="h-full w-full object-cover select-none"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pt-10 pb-4 sm:px-6 sm:pb-5">
            <p className="font-cinzel text-lg font-bold tracking-wide text-[#f2eadc] sm:text-xl">
              {scenes.zep.name}
            </p>
            <p className="mt-0.5 font-mono text-xs tracking-[0.12em] text-[#e9c389] uppercase">
              {endingRevealed ? scenes.zep.roleAfterReveal : scenes.zep.roleBeforeReveal}
            </p>
          </div>
        </div>
      );
    }

    if (scene === 'ending-bathroom') {
      return (
        <div className="relative h-full w-full bg-black">
          <img
            src={scenes.ending.bathroomImage}
            alt="The abandoned bathroom where Adam and Dr. Lawrence Gordon were chained"
            className="h-full w-full object-cover select-none"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        </div>
      );
    }

    if (scene === 'zep-tape') {
      return (
        <button
          type="button"
          onClick={() => goToScene('ending-bathroom')}
          aria-label="Cut to the bathroom reveal"
          className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e9c389]"
        >
          <img
            src={tapes[0].image}
            alt="Cassette tapes resting on the bathroom ledge"
            width="1593"
            height="987"
            className="block h-full w-full object-cover select-none transition-transform duration-500 group-hover:scale-[1.015]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-end bg-gradient-to-t from-black/80 via-black/30 to-transparent px-5 pt-10 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-black/75 px-3 py-1.5 font-mono text-xs tracking-wider text-[#e9c389] uppercase">
              Cut to the bathroom <ArrowRight size={13} aria-hidden="true" />
            </span>
          </div>
        </button>
      );
    }

    return (
      <>
        <img
          src={tapes[0].image}
          alt="Two cassette tapes on a ledge in the bathroom"
          width="1593"
          height="987"
          className="block h-auto w-full select-none"
        />
        <img
          src={tapes[1].image}
          alt=""
          aria-hidden="true"
          width="1594"
          height="987"
          className={`pointer-events-none absolute inset-0 h-full w-full select-none transition-opacity duration-500 ${
            selected.key === 'gordon' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {tapes.map((tape) => (
          <button
            key={tape.key}
            type="button"
            aria-label={tape.title}
            aria-pressed={selected === tape}
            aria-controls="bathroom-tape-player"
            onClick={() => selectTape(tape)}
            className={`absolute top-[60%] h-[24%] w-[22%] cursor-pointer rounded-sm hover:bg-amber-100/[0.04] focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:outline-none ${tape.position}`}
          />
        ))}
        <div className={`pointer-events-none absolute top-[84%] flex w-[22%] justify-center ${selected.position}`}>
          <button
            type="button"
            onClick={togglePlayback}
            className="pointer-events-auto inline-flex min-h-8 items-center gap-1 rounded-sm bg-[#171612] px-1.5 text-xs font-semibold text-[#f8f3e9] hover:bg-[#302b24] hover:underline focus-visible:outline focus-visible:outline-white"
          >
            {playing ? <Square size={10} aria-hidden="true" /> : <Play size={10} aria-hidden="true" />}
            {playing ? 'Stop' : 'Play me'}
          </button>
        </div>
      </>
    );
  };

  return (
    <EvidenceScene
      title="The Bathroom Case"
      introduction={scene === 'tapes' ? SAW_I_CASE.introduction : null}
      isLight={isLight}
      backButtonRef={backButtonRef}
      onBack={() => {
        stopPlayback();
        setPlaying(false);
        onSceneChange?.('tapes');
        onBack();
      }}
      panel={renderPanel()}
    >
      {renderStage()}
    </EvidenceScene>
  );
}
