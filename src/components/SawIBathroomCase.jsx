import React, { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import EvidenceScene from './EvidenceScene';
import { SAW_I_CASE } from '../data/sawICase';

const { tapes } = SAW_I_CASE;

const waveform = [12, 28, 18, 39, 51, 24, 67, 42, 82, 54, 31, 65, 90, 48, 32, 57, 77, 100, 59, 30, 48, 72, 46, 26, 61, 37, 50, 23, 32, 15, 23, 10];

export default function SawIBathroomCase({ isLight, backButtonRef, onBack, onRelatedStory }) {
  const [selected, setSelected] = useState(tapes[1]);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const speechRef = useRef(null);
  const audioRef = useRef(null);
  const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  function stopPlayback() {
    const audio = audioRef.current;
    audioRef.current = null;
    audio?.pause();
    if (speechRef.current) {
      speechRef.current = null;
      window.speechSynthesis.cancel();
    }
  }

  useEffect(() => stopPlayback, []);

  function selectTape(tape) {
    if (selected === tape) return;
    stopPlayback();
    setPlaying(false);
    setAudioError(false);
    setSelected(tape);
  }

  async function togglePlayback() {
    if (playing) {
      stopPlayback();
      setPlaying(false);
      return;
    }

    const audio = new Audio(selected.audio);
    audioRef.current = audio;
    setAudioError(false);
    setPlaying(true);
    audio.onended = () => {
      if (audioRef.current !== audio) return;
      audioRef.current = null;
      setPlaying(false);
    };
    try {
      await audio.play();
      return;
    } catch (error) {
      if (audioRef.current !== audio) return;
      audioRef.current = null;
      if (!speechAvailable || error.name !== 'NotSupportedError') {
        setPlaying(false);
        setAudioError(true);
        return;
      }
    }

    const speech = new SpeechSynthesisUtterance(selected.summary);
    speech.lang = 'en-US';
    speech.rate = 0.88;
    speech.pitch = 0.85;
    speech.onend = () => {
      if (speechRef.current !== speech) return;
      speechRef.current = null;
      setPlaying(false);
    };
    speech.onerror = () => {
      if (speechRef.current !== speech) return;
      speechRef.current = null;
      setPlaying(false);
      setAudioError(true);
    };
    speechRef.current = speech;
    window.speechSynthesis.speak(speech);
  }

  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';

  return (
    <EvidenceScene
      title="The Bathroom Case"
      introduction={SAW_I_CASE.introduction}
      isLight={isLight}
      backButtonRef={backButtonRef}
      onBack={() => {
        stopPlayback();
        setPlaying(false);
        onBack();
      }}
      panel={
        <aside
          id="bathroom-tape-player"
          aria-label={selected.title}
        >
          <div aria-live="polite">
            <div key={selected.key} className="tape-notes">
              <h3 className="font-cinzel text-xl leading-tight font-bold tracking-wide sm:text-2xl">
                {selected.title}
              </h3>
              <p className={`mt-2 font-mono text-xs font-semibold tracking-[0.12em] uppercase ${accent}`}>
                {selected.subtitle}
              </p>
              <p className={`mt-3 font-serif text-base leading-relaxed ${isLight ? 'text-[#423930]' : 'text-[#e6d9c0]'}`}>
                {selected.summary}
              </p>
            </div>
          </div>
          <div className={`mt-4 border-t pt-3 ${isLight ? 'border-[#7A1C18]/20' : 'border-[#a78753]/30'} ${accent}`}>
            <div aria-hidden="true" className={`tape-waveform flex h-8 min-w-0 flex-1 items-center gap-[2px] ${playing ? 'tape-waveform-playing' : ''}`}>
              {waveform.map((height, index) => (
                <span key={index} className="min-w-0 flex-1 rounded-full bg-current" style={{ height: `${height}%`, animationDelay: `${index * -37}ms` }} />
              ))}
            </div>
          </div>
          <a
            href="#outside-the-bathroom"
            onClick={(event) => onRelatedStory(event, selected.relatedTab)}
            className={`mt-4 inline-block text-sm font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current ${accent}`}
          >
            {selected.relatedLabel} <span aria-hidden="true">&rarr;</span>
          </a>
          {audioError && <p role="status" className="mt-2 text-sm">Audio playback is unavailable.</p>}
        </aside>
      }
    >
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
    </EvidenceScene>
  );
}
