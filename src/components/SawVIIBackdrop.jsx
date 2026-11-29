import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const BILLY_JUMPSCARE_URL = 'https://image.tmdb.org/t/p/w1280/dr46plQD6sDp1Y9JHUvLPnKr58.jpg';

const segmentsByDigit = [
  'abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg',
  'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg',
];

const segmentShapes = {
  a: 'polygon(22% 0, 78% 0, 90% 7%, 76% 14%, 24% 14%, 10% 7%)',
  b: 'polygon(91% 9%, 100% 15%, 100% 40%, 91% 47%, 78% 40%, 78% 16%)',
  c: 'polygon(91% 53%, 100% 60%, 100% 85%, 91% 91%, 78% 84%, 78% 60%)',
  d: 'polygon(24% 86%, 76% 86%, 90% 93%, 78% 100%, 22% 100%, 10% 93%)',
  e: 'polygon(9% 53%, 22% 60%, 22% 84%, 9% 91%, 0 85%, 0 60%)',
  f: 'polygon(9% 9%, 22% 16%, 22% 40%, 9% 47%, 0 40%, 0 15%)',
  g: 'polygon(24% 43%, 76% 43%, 90% 50%, 76% 57%, 24% 57%, 10% 50%)',
};

const displayGlow = 'drop-shadow(0 0 0.035em #ff3929) drop-shadow(0 0 0.10em #ff180d)';
const durationSeconds = 60;

function playCountdownBeep(audio) {
  if (audio?.state !== 'running') return;

  const start = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = 'triangle';
  tone.frequency.value = 880;
  volume.gain.setValueAtTime(0.001, start);
  volume.gain.linearRampToValueAtTime(0.075, start + 0.008);
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.085);
  tone.connect(volume);
  volume.connect(audio.destination);
  tone.start(start);
  tone.stop(start + 0.09);
}

function playJumpscareSting(audio) {
  if (audio?.state !== 'running') return;
  const start = audio.currentTime;

  const osc1 = audio.createOscillator();
  const osc2 = audio.createOscillator();
  const gain = audio.createGain();

  osc1.type = 'sawtooth';
  osc2.type = 'square';
  osc1.frequency.setValueAtTime(118, start);
  osc1.frequency.exponentialRampToValueAtTime(52, start + 0.55);
  osc2.frequency.setValueAtTime(640, start);
  osc2.frequency.exponentialRampToValueAtTime(190, start + 0.45);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(0.22, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audio.destination);

  osc1.start(start);
  osc2.start(start);
  osc1.stop(start + 0.68);
  osc2.stop(start + 0.68);
}

export default function SawVIIBackdrop({ src, alt }) {
  const [seconds, setSeconds] = useState(durationSeconds);
  const [showBoo, setShowBoo] = useState(false);

  // Preload Billy still so it flashes instantaneously at 00:00
  useEffect(() => {
    const img = new Image();
    img.src = BILLY_JUMPSCARE_URL;
  }, []);

  useEffect(() => {
    let audio;
    let previous = durationSeconds;
    let hideBooTimer = null;

    const unlockSound = () => {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audio ??= new AudioContext();
      if (audio.state !== 'running') audio.resume().catch(() => { });
    };

    window.addEventListener('click', unlockSound);
    window.addEventListener('keydown', unlockSound);
    if (navigator.userActivation?.isActive) unlockSound();

    const endsAt = performance.now() + durationSeconds * 1000;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - performance.now()) / 1000));
      if (remaining !== previous) {
        previous = remaining;
        setSeconds(remaining);
        if (remaining > 0) {
          playCountdownBeep(audio);
        }
      }
      if (remaining === 0) {
        window.clearInterval(interval);
        playJumpscareSting(audio);
        setShowBoo(true);
        hideBooTimer = window.setTimeout(() => {
          setShowBoo(false);
        }, 1250);
      }
    }, 100);

    // Leaving the Saw VII page unmounts this component and immediately stops the countdown & scare
    return () => {
      window.clearInterval(interval);
      if (hideBooTimer) window.clearTimeout(hideBooTimer);
      window.removeEventListener('click', unlockSound);
      window.removeEventListener('keydown', unlockSound);
      audio?.close().catch(() => { });
    };
  }, []);

  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const remainder = String(seconds % 60).padStart(2, '0');
  const time = `${minutes}:${remainder}`;

  return (
    <>
      <div className="absolute inset-0 [container-type:size]">
        <div className="absolute top-0 left-1/2 w-[max(100%,900px)] -translate-x-[69.1%] [container-type:inline-size] lg:top-1/2 lg:w-[max(100%,240.3cqh)] lg:-translate-x-1/2 lg:-translate-y-1/2">
          <img src={src} alt={alt} width="1944" height="809" className="block h-auto w-full select-none" />
          {seconds < durationSeconds && (
            <div key={seconds} aria-hidden="true" className="saw-vii-frame-off pointer-events-none absolute inset-0">
              <img src={src} alt="" width="1944" height="809" className="block h-auto w-full grayscale brightness-[0.27]" />
            </div>
          )}
          <span
            role="timer"
            aria-label={`${time} remaining`}
            className="pointer-events-none absolute left-[69.1%] top-[28.4%] -translate-x-1/2 -translate-y-1/2 text-[4.6cqw]"
          >
            <span aria-hidden="true" className="flex items-center gap-[0.12em] [transform:skewX(-7deg)]" style={{ filter: displayGlow }}>
              {[...time].map((character, index) =>
                character === ':' ? (
                  <span key={index} className="flex h-[0.44em] w-[0.12em] flex-col justify-between">
                    <span className="aspect-square bg-[#ff634f]" />
                    <span className="aspect-square bg-[#ff634f]" />
                  </span>
                ) : (
                  <span key={index} className="relative h-[1em] w-[0.68em]">
                    {[...segmentsByDigit[character]].map((segment) => (
                      <span key={segment} className="absolute inset-0 bg-[#ff634f]" style={{ clipPath: segmentShapes[segment] }} />
                    ))}
                  </span>
                )
              )}
            </span>
          </span>
        </div>
      </div>

      {/* 00:00 Billy Jumpscare Overlay (only fires if still on Saw VII) */}
      {showBoo &&
        createPortal(
          <div
            aria-live="assertive"
            className="fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden bg-black pointer-events-none"
          >
            <img
              src={BILLY_JUMPSCARE_URL}
              alt="Billy the puppet"
              className="sawx-pig-lunge h-full w-full object-cover select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, transparent 28%, rgba(90, 6, 6, 0.5) 75%, rgba(0, 0, 0, 0.94) 100%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-[14%] flex justify-center">
              <span className="font-cinzel text-6xl font-black tracking-[0.22em] text-[#FAF6E8] uppercase drop-shadow-[0_0_28px_rgba(220,24,24,0.95)] sm:text-8xl">
                BOO!
              </span>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
