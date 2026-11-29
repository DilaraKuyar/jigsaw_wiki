import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DoorClosed, DoorOpen, Pause, Play } from 'lucide-react';
import { FILM_CASES } from '../data/filmCases';

const DOOR_IMAGES = {
  closed: '/media/saw4/scenes/last-door-closed.jpg',
  open: '/media/saw4/scenes/last-door-open.jpg',
};

const HOFFMAN_TAPE_AUDIO = '/media/saw4/audio/autopsy-tape.mp3';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Brief metallic rusted steel-door creak via Web Audio API.
 */
function playSteelDoorCreak() {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.22, now + 0.08);
    master.gain.exponentialRampToValueAtTime(0.14, now + 0.35);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    master.connect(ctx.destination);

    // Metallic groan oscillator
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(215, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.68);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(620, now);
    bandpass.frequency.linearRampToValueAtTime(1150, now + 0.3);
    bandpass.frequency.linearRampToValueAtTime(480, now + 0.68);
    bandpass.Q.value = 6.5;

    // Hinge rattle LFO
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 18;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 14;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(bandpass);
    bandpass.connect(master);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.75);
    lfo.stop(now + 0.75);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore audio context restrictions
  }
}

export default function SawIVCaseNarrative({
  isLight,
  endingRevealed,
  setEndingRevealed,
}) {
  const caseData = FILM_CASES['saw-iv'];
  const [hoffmanTapeOpen, setHoffmanTapeOpen] = useState(false);
  const [tapeLifted, setTapeLifted] = useState(false);
  const [tapePlaying, setTapePlaying] = useState(false);
  const [tapeCurrentTime, setTapeCurrentTime] = useState(0);
  const [tapeDuration, setTapeDuration] = useState(23.85);
  const [tapeError, setTapeError] = useState(false);
  const audioRef = useRef(null);

  // Preload open door image so opening transition is instantaneous
  useEffect(() => {
    const img = new Image();
    img.src = DOOR_IMAGES.open;
  }, []);

  useEffect(() => {
    if (!endingRevealed) {
      setHoffmanTapeOpen(false);
      setTapeLifted(false);
      setTapePlaying(false);
      setTapeCurrentTime(0);
      setTapeError(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }
  }, [endingRevealed]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  function handleToggleDoor() {
    if (endingRevealed) {
      setEndingRevealed(false);
      return;
    }
    playSteelDoorCreak();
    setEndingRevealed(true);
  }

  async function handlePlayHoffmanTape() {
    if (!hoffmanTapeOpen) {
      setHoffmanTapeOpen(true);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setTapeLifted(true);
        });
      });
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (tapePlaying) {
      audio.pause();
      setTapePlaying(false);
      return;
    }

    setTapeError(false);
    try {
      await audio.play();
      setTapePlaying(true);
    } catch {
      setTapePlaying(false);
      setTapeError(true);
    }
  }

  function handleTapeSeek(event) {
    const audio = audioRef.current;
    if (!audio || !tapeDuration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * tapeDuration;
    setTapeCurrentTime(audio.currentTime);
  }

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const subPanel = isLight
    ? 'border-[#B5B398]/80 bg-[#F3EFDC]/75'
    : 'border-[#243824] bg-[#060c06]/85';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const inlineCharClass = isLight
    ? 'italic font-medium text-[#9a6700] underline decoration-[#9a6700]/45 underline-offset-3 transition-colors hover:text-[#7A1C18] hover:decoration-[#7A1C18]'
    : 'italic font-medium text-[#f0c75e] underline decoration-[#f0c75e]/45 underline-offset-3 transition-colors hover:text-[#ffe08a] hover:decoration-[#ffe08a]';

  return (
    <div className="space-y-8">
      {/* 2. MIDDLE ACT — The Story + Jill's Interview converging at Gideon */}
      <section
        id="the-story"
        aria-labelledby="saw4-story-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="saw4-story-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Story
        </h2>

        <div className="space-y-4 text-sm leading-relaxed sm:text-base">
          <p>{caseData.story[0]}</p>
          <p>{caseData.story[1]}</p>
        </div>

        {/* Jill's Interview interlude */}
        <aside className={`rounded-sm border-l-2 border-l-[#9e352d] border p-4 sm:p-5 ${subPanel}`}>
          <p className={`font-mono text-xs font-semibold tracking-[0.14em] uppercase ${accent}`}>
            Jill’s Interview
          </p>
          <p className="mt-2 text-sm leading-relaxed sm:text-base">
            FBI agent Peter Strahm follows a separate lead through{' '}
            <Link to="/characters/jill-tuck" className={inlineCharClass}>
              Jill Tuck
            </Link>
            ,{' '}
            <Link to="/characters/john-kramer" className={inlineCharClass}>
              John’s
            </Link>{' '}
            former wife. She tells him about their unborn son Gideon and the robbery at her clinic that preceded the miscarriage. Her account leads Strahm to the Gideon Meatpacking Plant. Rigg reaches the same building and sees{' '}
            <Link to="/characters/eric-matthews" className={inlineCharClass}>
              Eric
            </Link>{' '}
            alive on the other side of a door.
          </p>
        </aside>
      </section>

      {/* 3. FINAL ACT — The Last Door -> Creaking open -> Play Hoffman's Tape */}
      <section
        id="case-ending"
        aria-labelledby="saw4-last-door-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="saw4-last-door-title" className="font-cinzel text-xl font-bold sm:text-2xl">
            The Last Door
          </h2>
          <button
            type="button"
            aria-expanded={endingRevealed}
            aria-controls="saw4-ending-content"
            onClick={handleToggleDoor}
            className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
          >
            {endingRevealed ? (
              <>
                <DoorClosed size={15} aria-hidden="true" />
                Close the door
              </>
            ) : (
              <>
                <DoorOpen size={15} aria-hidden="true" />
                Open the last door
              </>
            )}
          </button>
        </div>

        {/* Wide steel door stage (00:01) */}
        <div
          className={`relative aspect-[1944/809] w-full overflow-hidden rounded-sm border bg-black ${divider}`}
        >
          <img
            src={DOOR_IMAGES.closed}
            alt="Rusted blue steel door closed with 00:01 glowing on the red digital timer"
            width="1942"
            height="809"
            className="block h-full w-full object-cover select-none"
          />
          <img
            src={DOOR_IMAGES.open}
            alt="Rusted blue steel door swung open revealing warm amber light inside while 00:01 glows on the timer"
            width="1944"
            height="809"
            className={`pointer-events-none absolute inset-0 block h-full w-full object-cover select-none transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
              endingRevealed ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Hidden audio element for Hoffman's autopsy tape (preload="none" for performance) */}
        <audio
          ref={audioRef}
          src={HOFFMAN_TAPE_AUDIO}
          preload="none"
          onLoadedMetadata={(event) => {
            if (Number.isFinite(event.currentTarget.duration)) {
              setTapeDuration(event.currentTarget.duration);
            }
          }}
          onTimeUpdate={(event) => {
            setTapeCurrentTime(event.currentTarget.currentTime);
          }}
          onEnded={() => {
            setTapePlaying(false);
            setTapeCurrentTime(0);
          }}
          onError={() => {
            setTapePlaying(false);
            setTapeError(true);
          }}
        />

        <div id="saw4-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="tape-notes space-y-6 pt-1">
              {/* Consequence of Rigg entering 1 second early */}
              <p className="text-sm leading-relaxed sm:text-base">
                {caseData.ending[0]}
              </p>

              {/* Play Hoffman's Tape trigger */}
              {!hoffmanTapeOpen && (
                <div>
                  <button
                    type="button"
                    onClick={handlePlayHoffmanTape}
                    className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#7A1C18] px-4 py-2.5 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
                  >
                    <Play size={14} aria-hidden="true" />
                    Play Hoffman’s Tape
                  </button>
                </div>
              )}

              {/* Autopsy table returns in the ending — upright black mini cassette rises and plays */}
              {hoffmanTapeOpen && (
                <div className={`tape-notes grid gap-6 border-t pt-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center ${divider}`}>
                  <div className={`relative aspect-[2/1] w-full overflow-hidden rounded-sm border bg-[#020502] ${divider}`}>
                    <img
                      src={
                        isLight
                          ? '/backgrounds/light/saw4_empty-tray.jpg'
                          : '/backgrounds/dark/saw4_empty-tray.jpg'
                      }
                      alt="Morgue autopsy table with stainless steel tray"
                      className="block h-full w-full object-fill select-none"
                    />
                    <button
                      type="button"
                      onClick={handlePlayHoffmanTape}
                      aria-label={tapePlaying ? 'Pause Hoffman’s autopsy tape' : 'Play Hoffman’s autopsy tape'}
                      style={{
                        left: tapeLifted ? '71.5%' : '78.4%',
                        top: tapeLifted ? '22%' : '48.6%',
                        width: tapeLifted ? '17.5%' : '5.8%',
                        transform: tapeLifted ? 'rotate(-3deg)' : 'rotate(2deg)',
                        transitionProperty: 'left, top, width, transform',
                        transitionDuration: '480ms',
                        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                      className="absolute z-20 block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9c389]"
                    >
                      <img
                        src={tapeLifted ? '/media/saw4/mini-cassette.jpg' : '/media/saw4/cassette-tape.png'}
                        alt="Black mini cassette rising upright above the autopsy tray"
                        className="block h-auto w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)] select-none"
                      />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <p
                      className={`font-serif text-base font-semibold leading-relaxed sm:text-lg ${
                        isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]'
                      }`}
                    >
                      The autopsy we saw at the beginning takes place after Rigg’s game.
                    </p>
                    <p className="text-sm leading-relaxed sm:text-base">
                      {caseData.ending[1]}
                    </p>

                    <div className="space-y-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handlePlayHoffmanTape}
                        className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
                      >
                        {tapePlaying ? (
                          <>
                            <Pause size={14} aria-hidden="true" />
                            Pause Hoffman’s Tape
                          </>
                        ) : (
                          <>
                            <Play size={14} aria-hidden="true" />
                            Play Hoffman’s Tape
                          </>
                        )}
                      </button>

                      <div className="space-y-1.5">
                        <div
                          role="slider"
                          tabIndex={0}
                          aria-label="Hoffman’s autopsy tape progress"
                          aria-valuemin={0}
                          aria-valuemax={Math.round(tapeDuration)}
                          aria-valuenow={Math.round(tapeCurrentTime)}
                          onClick={handleTapeSeek}
                          className={`h-2 w-full cursor-pointer overflow-hidden rounded-full ${
                            isLight ? 'bg-[#B5B398]/50' : 'bg-[#243824]'
                          }`}
                        >
                          <div
                            className="h-full rounded-full bg-[#9e352d] transition-[width] duration-150"
                            style={{
                              width: `${tapeDuration > 0 ? Math.min(100, (tapeCurrentTime / tapeDuration) * 100) : 0}%`,
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between font-mono text-xs opacity-75">
                          <span>{formatTime(tapeCurrentTime)}</span>
                          <span>{formatTime(tapeDuration)}</span>
                        </div>
                      </div>

                      {tapeError && (
                        <p role="status" className="text-xs opacity-80">
                          Audio playback is unavailable.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
