import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, LightbulbOff } from 'lucide-react';
import { getTmdbImageUrl } from '../services/tmdb';

const STRAHM_SURVIVES_TMDB_PATH = '/auBk43lQMI9K750HGH2bS5r0ALd.jpg';
const JOHN_HOFFMAN_TMDB_PATH = '/14a3dzfyPqTefSkCQEqipicMlsY.jpg';

const LOCAL_SCENES = {
  glassBoxDark: '/media/saw5/scenes/glass-box-dark.png',
  glassBoxLit: '/media/saw5/scenes/glass-box-lit.png',
  jillBoxClosed: '/media/saw5/scenes/jill-wooden-box-closed.png',
  jillBoxOpen: '/media/saw5/scenes/jill-wooden-box.png',
};

/**
 * Brief crisp electric switch click + fluorescent ballast snap via Web Audio API.
 */
function playFluorescentSwitchClick() {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1) Mechanical wall-switch snap
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'square';
    click.frequency.setValueAtTime(920, now);
    click.frequency.exponentialRampToValueAtTime(140, now + 0.028);
    clickGain.gain.setValueAtTime(0.28, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.035);

    // 2) Short cold fluorescent starter buzz (140ms)
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    filter.Q.value = 1.8;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.14, now + 0.02);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now + 0.02);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 350);
  } catch {
    // Ignore audio context restrictions
  }
}

export default function SawVCaseNarrative({
  isLight,
  backdrops = [],
  endingRevealed,
  setEndingRevealed,
}) {
  const [endingTextVisible, setEndingTextVisible] = useState(false);
  const [boxPeeking, setBoxPeeking] = useState(false);
  const [hoffmanTab, setHoffmanTab] = useState('note'); // 'note' | 'origin'

  // Preload lit Glass Box and open Jill Box frames so transitions never flash blank
  useEffect(() => {
    const img1 = new Image();
    img1.src = LOCAL_SCENES.glassBoxLit;
    const img2 = new Image();
    img2.src = LOCAL_SCENES.jillBoxOpen;
  }, []);

  // Show ending text 500ms after the fluorescent light turns on
  useEffect(() => {
    if (!endingRevealed) {
      setEndingTextVisible(false);
      return undefined;
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setEndingTextVisible(true);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setEndingTextVisible(true);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [endingRevealed]);

  const strahmMatch = (backdrops || []).find(
    (item) => item.file_path === STRAHM_SURVIVES_TMDB_PATH
  );
  const strahmCubeUrl = getTmdbImageUrl(
    strahmMatch?.file_path || STRAHM_SURVIVES_TMDB_PATH,
    'w1280'
  );

  const johnHoffmanMatch = (backdrops || []).find(
    (item) => item.file_path === JOHN_HOFFMAN_TMDB_PATH
  );
  const johnHoffmanUrl = getTmdbImageUrl(
    johnHoffmanMatch?.file_path || JOHN_HOFFMAN_TMDB_PATH,
    'w1280'
  );

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const inlineCharClass = isLight
    ? 'italic font-medium text-[#9a6700] underline decoration-[#9a6700]/45 underline-offset-3 transition-colors hover:text-[#7A1C18] hover:decoration-[#7A1C18]'
    : 'italic font-medium text-[#f0c75e] underline decoration-[#f0c75e]/45 underline-offset-3 transition-colors hover:text-[#ffe08a] hover:decoration-[#ffe08a]';

  function handleToggleLight() {
    if (endingRevealed) {
      setEndingRevealed(false);
      return;
    }
    playFluorescentSwitchClick();
    setEndingRevealed(true);
  }

  return (
    <div className="space-y-8">
      {/* 1. Strahm Survives */}
      <section
        id="saw5-strahm-survives"
        aria-labelledby="saw5-strahm-title"
        className={`scroll-mt-20 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={strahmCubeUrl}
              alt="Agent Peter Strahm with his head sealed inside the water glass box"
              className="block aspect-[16/9] w-full object-cover select-none"
            />
          </div>
          <div className="space-y-3">
            <h2 id="saw5-strahm-title" className="font-cinzel text-xl font-bold sm:text-2xl">
              Strahm Survives
            </h2>
            <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
              Strahm wakes up with his head sealed inside a glass box. He survives and leaves Gideon alive.{' '}
              <Link to="/characters/mark-hoffman" className={inlineCharClass}>
                Hoffman
              </Link>{' '}
              is credited with rescuing Corbett, but Strahm still wants to know how Hoffman got out.
            </p>
          </div>
        </div>
      </section>

      {/* 2 & 3 Combined Tabbed Card: I Know Who You Are (default) & How John Found Hoffman */}
      <section
        id="saw5-hoffman-file"
        aria-label="Hoffman Investigation Files"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div
          role="tablist"
          aria-label="Choose investigation chapter"
          className={`flex flex-wrap gap-x-6 border-b ${divider}`}
        >
          <button
            id="saw5-tab-note"
            type="button"
            role="tab"
            aria-selected={hoffmanTab === 'note'}
            aria-controls="saw5-hoffman-panel"
            tabIndex={hoffmanTab === 'note' ? 0 : -1}
            onClick={() => setHoffmanTab('note')}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                setHoffmanTab('origin');
                document.getElementById('saw5-tab-origin')?.focus();
              }
            }}
            className={`cursor-pointer border-b-2 px-1 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${
              hoffmanTab === 'note'
                ? 'border-[#9e352d]'
                : 'border-transparent opacity-70 hover:opacity-100'
            }`}
          >
            I Know Who You Are
          </button>

          <button
            id="saw5-tab-origin"
            type="button"
            role="tab"
            aria-selected={hoffmanTab === 'origin'}
            aria-controls="saw5-hoffman-panel"
            tabIndex={hoffmanTab === 'origin' ? 0 : -1}
            onClick={() => setHoffmanTab('origin')}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                setHoffmanTab('note');
                document.getElementById('saw5-tab-note')?.focus();
              }
            }}
            className={`cursor-pointer border-b-2 px-1 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${
              hoffmanTab === 'origin'
                ? 'border-[#9e352d]'
                : 'border-transparent opacity-70 hover:opacity-100'
            }`}
          >
            How John Found Hoffman
          </button>
        </div>

        <div
          id="saw5-hoffman-panel"
          role="tabpanel"
          aria-labelledby={hoffmanTab === 'note' ? 'saw5-tab-note' : 'saw5-tab-origin'}
          key={hoffmanTab}
          className="tape-notes"
        >
          {hoffmanTab === 'note' ? (
            <div className="grid gap-6 md:grid-cols-2 md:items-start">
              {/* Left: Handwritten note */}
              <div
                className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-sm border p-6 ${
                  isLight
                    ? 'border-[#B5B398] bg-[#EFE6CE] shadow-inner'
                    : 'border-[#243824] bg-[#060906]'
                }`}
              >
                <div
                  className={`relative w-full max-w-sm -rotate-1 rounded-xs border px-6 py-7 text-center shadow-[0_12px_28px_rgba(0,0,0,0.45)] ${
                    isLight
                      ? 'border-[#c4b494] bg-[#faf4e4] text-[#261e17]'
                      : 'border-[#3a3328] bg-[#191611] text-[#ece2ce]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-current opacity-10"
                  />
                  <p className="font-serif text-xl italic tracking-[0.08em] sm:text-2xl">
                    I Know Who You Are
                  </p>
                  <p className={`mt-3 font-mono text-[10px] tracking-[0.2em] uppercase opacity-60 ${accent}`}>
                    Unsigned &middot; Left on Hoffman’s Desk
                  </p>
                </div>
              </div>

              {/* Right: Text */}
              <div className="space-y-4">
                <h2 className="font-cinzel text-xl font-bold sm:text-2xl">
                  I Know Who You Are
                </h2>
                <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                  <Link to="/characters/mark-hoffman" className={inlineCharClass}>
                    Detective Mark Hoffman
                  </Link>{' '}
                  is credited with rescuing Corbett Denlon from the Gideon plant. To the department, he’s the detective who brought a child out alive as the{' '}
                  <Link to="/characters/john-kramer" className={inlineCharClass}>
                    Jigsaw
                  </Link>{' '}
                  case was coming to a close. Then he finds an unsigned note in his office. It says someone knows who he is. There’s no name attached and no explanation of what the sender knows.
                </p>
                <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                  Peter Strahm comes out of Gideon with questions of his own. He survived an attack inside the building, and Hoffman’s account leaves him wondering how the detective got out. Once he’s taken off the case, Strahm goes back through the old files on his own. One death stands out. Seth Baxter did what the recording told him to do, and the device killed him anyway.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 md:items-start">
              {/* Left: Text */}
              <div className="space-y-4">
                <h2 className="font-cinzel text-xl font-bold sm:text-2xl">
                  How John Found Hoffman
                </h2>
                <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                  Years before Strahm opens the file, Seth Baxter kills{' '}
                  <Link to="/characters/mark-hoffman" className={inlineCharClass}>
                    Hoffman’s
                  </Link>{' '}
                  sister. After Baxter is released from prison, Hoffman takes revenge and makes his death look like one of Jigsaw’s games. He leaves Baxter a recording with instructions that appear to offer a way out. Baxter follows them, but Hoffman has already decided how the test will end.
                </p>
                <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                  <Link to="/characters/john-kramer" className={inlineCharClass}>
                    John Kramer
                  </Link>{' '}
                  recognizes the imitation and confronts Hoffman. He knows why Hoffman chose Baxter and can expose what he did. John uses that knowledge to force him into helping with later games. The flashback gives Strahm’s investigation its missing piece. Hoffman knows so much about the cases because he helped set them up, even as his colleagues trusted him to investigate them.
                </p>
              </div>

              {/* Right: John & Hoffman image (/14a3dzfyPqTefSkCQEqipicMlsY.jpg) */}
              <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
                <img
                  src={johnHoffmanUrl}
                  alt="John Kramer and Mark Hoffman in the same room"
                  className="block aspect-[16/9] w-full object-cover select-none"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* The Five — placed right after John and Hoffman so Brit & Mallick's realization precedes the finale */}
      <section
        id="saw5-the-five"
        aria-labelledby="saw5-five-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="saw5-five-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Five
        </h2>
        <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
          <p>
            A second investigation unfolds inside a series of rooms. Ashley, Brit, Charles, Luba and Mallick are told they have something in common and receive the same instruction: do the opposite of what comes naturally. Their first impulse is to compete for keys and places to hide. Every time the group leaves someone behind, the next room becomes harder for the people who are left.
          </p>
          <p>
            By the final room only Brit and Mallick are still alive. Looking back across the tests they survived, they realize that all five were connected to the same fatal building fire — and that every key, shelter and mechanism had been built so all five could have survived if they had worked together from the start.
          </p>
        </div>
      </section>

      {/* 4. What John Left Jill — Theme-adaptive ink engraving with box-opening light animation */}
      <section
        id="saw5-jill-box"
        aria-labelledby="saw5-jill-box-title"
        className={`scroll-mt-20 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <button
            type="button"
            onClick={() => setBoxPeeking((open) => !open)}
            aria-pressed={boxPeeking}
            aria-label={boxPeeking ? 'Close Jill’s wooden box lid' : 'Open Jill’s wooden box lid'}
            className={`group relative overflow-hidden rounded-sm border bg-black text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${divider}`}
          >
            {/* Subtle warm light spilling upward from inside the box when opened */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-400 motion-reduce:transition-none ${
                boxPeeking ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse 52% 45% at 54% 74%, rgba(242, 184, 92, 0.36) 0%, rgba(214, 130, 52, 0.12) 55%, transparent 100%)',
                mixBlendMode: 'screen',
              }}
            />

            <div className="relative aspect-[1324/1188] w-full">
              {/* Closed wooden box (default) */}
              <img
                src={LOCAL_SCENES.jillBoxClosed}
                alt="Engraving of Jill Tuck holding John Kramer's closed wooden box"
                width="1324"
                height="1188"
                className="block h-full w-full object-cover select-none"
              />
              {/* Open wooden box — 360ms crossfade on exact same pixel framing */}
              <img
                src={LOCAL_SCENES.jillBoxOpen}
                alt="Engraving of Jill Tuck lifting the lid of John Kramer's wooden box"
                width="1324"
                height="1188"
                className={`pointer-events-none absolute inset-0 block h-full w-full object-cover select-none transition-opacity duration-350 ease-in-out motion-reduce:transition-none ${
                  boxPeeking ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            <span className="pointer-events-none absolute right-3 bottom-3 z-20 rounded-xs bg-black/80 px-2.5 py-1 font-mono text-[10px] tracking-widest text-[#e9c389] uppercase">
              {boxPeeking ? 'Close the box' : 'Open the box'}
            </span>
          </button>

          <div className="space-y-3">
            <h2 id="saw5-jill-box-title" className="font-cinzel text-xl font-bold sm:text-2xl">
              What John Left Jill
            </h2>
            <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
              <Link to="/characters/john-kramer" className={inlineCharClass}>
                John
              </Link>{' '}
              leaves{' '}
              <Link to="/characters/jill-tuck" className={inlineCharClass}>
                Jill
              </Link>{' '}
              a box in his will. She opens it, but the film keeps its contents from us. The box returns in{' '}
              <Link to="/movies/saw-vi" className={inlineCharClass}>
                Saw VI
              </Link>
              , where we learn what John expected Jill to do.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL — The Glass Box (Dark -> 150ms fluorescent snap revealing Hoffman -> 500ms ending text) */}
      <section
        id="case-ending"
        aria-labelledby="saw5-glass-box-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="saw5-glass-box-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Glass Box
        </h2>

        <div
          className={`relative aspect-[1944/809] w-full overflow-hidden rounded-sm border bg-black ${divider}`}
        >
          {/* Dark frame: edge of the empty-looking glass box */}
          <img
            src={LOCAL_SCENES.glassBoxDark}
            alt="Dark room showing the edge of the glass box before the fluorescent light turns on"
            width="1944"
            height="809"
            className="block h-full w-full object-cover select-none"
          />

          {/* Lit frame: fluorescent snaps on in 150ms, Hoffman suddenly appears beneath the glass */}
          <img
            src={LOCAL_SCENES.glassBoxLit}
            alt="Cold fluorescent light turns on revealing Detective Mark Hoffman safely beneath the glass box"
            width="1942"
            height="809"
            className={`pointer-events-none absolute inset-0 block h-full w-full object-cover select-none transition-opacity duration-150 ease-linear motion-reduce:transition-none ${
              endingRevealed ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Bottom-left fluorescent switch button */}
          <button
            type="button"
            aria-expanded={endingRevealed}
            aria-controls="saw5-ending-content"
            onClick={handleToggleLight}
            className="absolute bottom-4 left-4 z-20 inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[#f2eadc]/55 bg-black/80 px-3.5 py-2 font-mono text-xs font-semibold tracking-wider text-[#f5efe0] transition-colors hover:border-[#f5efe0] hover:bg-[#7A1C18]/90 sm:bottom-5 sm:left-5 sm:text-sm"
          >
            {endingRevealed ? (
              <>
                <LightbulbOff size={14} aria-hidden="true" />
                <span>Turn off the light &middot; Hide ending</span>
              </>
            ) : (
              <>
                <Lightbulb size={14} aria-hidden="true" />
                <span>Turn on the light &middot; Spoilers</span>
              </>
            )}
          </button>
        </div>

        {/* Ending text fades in 500ms after the fluorescent snaps on */}
        <div id="saw5-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div
              className={`space-y-4 pt-1 font-serif text-sm leading-relaxed transition-opacity duration-300 motion-reduce:transition-none sm:text-base ${
                endingTextVisible ? 'opacity-100' : 'opacity-0'
              } ${bodyText}`}
            >
              <p>
                Strahm forces{' '}
                <Link to="/characters/mark-hoffman" className={inlineCharClass}>
                  Hoffman
                </Link>{' '}
                into the glass box, believing he has trapped him. As the walls begin to close, the box lowers Hoffman out of danger. Strahm is the one left in the room.
              </p>
              <p>
                Elsewhere, Erickson traces Strahm’s phone to the site of the other game. Hoffman planted it there. While Strahm was following the evidence against Hoffman, Hoffman was leaving evidence that would point back to him.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
