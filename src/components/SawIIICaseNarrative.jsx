import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FILM_CASES } from '../data/filmCases';

const PANORAMAS = {
  jeff: '/media/saw3/scenes/two-tests-freezer-lit.png',
  lynn: '/media/saw3/scenes/two-tests-room-lit.png',
};

export default function SawIIICaseNarrative({
  isLight,
  endingRevealed,
  setEndingRevealed,
}) {
  const caseData = FILM_CASES['saw-iii'];
  const [selected, setSelected] = useState('jeff');

  // Preload both panoramic frames so the 300ms crossfade never flashes an empty frame
  useEffect(() => {
    const img1 = new Image();
    img1.src = PANORAMAS.jeff;
    const img2 = new Image();
    img2.src = PANORAMAS.lynn;
  }, []);

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const pageText = isLight ? 'text-[#211D19]' : 'text-[#f2eadc]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const inlineCharClass = isLight
    ? 'italic font-medium text-[#9a6700] underline decoration-[#9a6700]/45 underline-offset-3 transition-colors hover:text-[#7A1C18] hover:decoration-[#7A1C18]'
    : 'italic font-medium text-[#f0c75e] underline decoration-[#f0c75e]/45 underline-offset-3 transition-colors hover:text-[#ffe08a] hover:decoration-[#ffe08a]';

  const CharLink = ({ to, children }) => (
    <Link to={to} className={inlineCharClass}>
      {children}
    </Link>
  );

  function handleTabKeyDown(event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next = selected === 'jeff' ? 'lynn' : 'jeff';
      setSelected(next);
      document.getElementById(`saw3-room-tab-${next}`)?.focus();
    }
  }

  return (
    <div className="space-y-10">
      {/* 1. Two Tests, One Heartbeat — Stacked panoramic crossfade + open page-ground text */}
      <section
        id="saw3-two-tests"
        aria-labelledby="saw3-two-tests-title"
        className={`scroll-mt-20 space-y-6 ${pageText}`}
      >
        <h2
          id="saw3-two-tests-title"
          className="font-cinzel text-xl font-bold sm:text-2xl"
        >
          Two Tests, One Heartbeat
        </h2>

        {/* Wide panoramic crossfade stage */}
        <div
          className={`relative aspect-[2100/749] w-full overflow-hidden rounded-sm bg-black ${
            isLight ? 'ring-1 ring-[#7A1C18]/30 shadow-md' : 'ring-1 ring-[#a78753]/25'
          }`}
        >
          {/* Base panorama: Freezer lit (Jeff's Route) */}
          <img
            src={PANORAMAS.jeff}
            alt="Cold freezer on the left illuminated in icy blue, dim infirmary on the right"
            width="2098"
            height="749"
            decoding="sync"
            className="block h-full w-full object-cover select-none"
          />

          {/* Overlay panorama: Infirmary lit (Lynn's Room) — 300ms crossfade */}
          <img
            src={PANORAMAS.lynn}
            alt="Dimmed freezer on the left, warm amber-lit treatment room on the right"
            width="2100"
            height="749"
            decoding="sync"
            className={`pointer-events-none absolute inset-0 block h-full w-full object-cover select-none transition-opacity duration-300 ease-in-out motion-reduce:transition-none ${
              selected === 'lynn' ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Dim right infirmary when Jeff's Route is active so it stays only faintly visible */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ease-in-out motion-reduce:transition-none ${
              selected === 'jeff' ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background:
                'linear-gradient(90deg, transparent 42%, rgba(3, 6, 5, 0.62) 56%, rgba(3, 6, 5, 0.8) 100%)',
            }}
          />

          {/* Clickable left/right room hit zones */}
          <div
            role="tablist"
            aria-label="Choose room in Two Tests, One Heartbeat"
            className="absolute inset-0 grid grid-cols-2"
          >
            <button
              id="saw3-room-tab-jeff"
              type="button"
              role="tab"
              aria-selected={selected === 'jeff'}
              aria-controls="saw3-room-narrative"
              tabIndex={selected === 'jeff' ? 0 : -1}
              onClick={() => setSelected('jeff')}
              onKeyDown={handleTabKeyDown}
              className="group relative flex cursor-pointer items-end justify-start p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F5EFE0] sm:p-6"
            >
              <span
                className={`font-serif text-base tracking-wide text-[#F5EFE0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] transition-opacity duration-300 sm:text-xl ${
                  selected === 'jeff'
                    ? 'border-b border-[#F5EFE0] pb-1 opacity-100'
                    : 'border-b border-transparent pb-1 opacity-70 group-hover:opacity-95'
                }`}
              >
                Jeff’s Route
              </span>
            </button>

            <button
              id="saw3-room-tab-lynn"
              type="button"
              role="tab"
              aria-selected={selected === 'lynn'}
              aria-controls="saw3-room-narrative"
              tabIndex={selected === 'lynn' ? 0 : -1}
              onClick={() => setSelected('lynn')}
              onKeyDown={handleTabKeyDown}
              className="group relative flex cursor-pointer items-end justify-end p-4 text-right focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F5EFE0] sm:p-6"
            >
              <span
                className={`font-serif text-base tracking-wide text-[#F5EFE0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] transition-opacity duration-300 sm:text-xl ${
                  selected === 'lynn'
                    ? 'border-b border-[#F5EFE0] pb-1 opacity-100'
                    : 'border-b border-transparent pb-1 opacity-70 group-hover:opacity-95'
                }`}
              >
                Lynn’s Room
              </span>
            </button>
          </div>
        </div>

        {/* Open narrative directly on page background: left heading, right 2 paragraphs */}
        <div
          id="saw3-room-narrative"
          role="tabpanel"
          aria-labelledby={`saw3-room-tab-${selected}`}
          key={selected}
          className="tape-notes grid gap-5 md:grid-cols-[minmax(190px,260px)_minmax(0,1fr)] md:items-start md:gap-10"
        >
          <div>
            <h3 className="font-cinzel text-xl font-bold tracking-wide sm:text-2xl">
              {selected === 'jeff' ? 'The Freezer' : 'John’s Room'}
            </h3>
          </div>

          <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
            {selected === 'jeff' ? (
              <>
                <p>
                  <CharLink to="/characters/jeff-denlon">Jeff</CharLink> enters the freezer and finds Danica, the witness who saw the crash that killed his son and never testified. For years, he has thought about what he would say if he ever saw her again. Now she is standing in front of him, asking him to help her.
                </p>
                <p>
                  Jeff hesitates before going for the key. When he finally decides to act, Danica has already spent too long in the cold. The next rooms will bring him face to face with the judge and the driver, but the freezer is where he first has to decide what to do with the anger he has carried since Dylan’s death.
                </p>
              </>
            ) : (
              <>
                <p>
                  <CharLink to="/characters/amanda-young">Amanda</CharLink> brings{' '}
                  <CharLink to="/characters/lynn-denlon">Dr. Lynn Denlon</CharLink> into a makeshift treatment room at the Gideon Meatpacking Plant.{' '}
                  <CharLink to="/characters/john-kramer">John Kramer</CharLink> is barely holding on, and Lynn is told to keep him alive until another test is over. Her collar is linked to his heartbeat, so her own life depends on keeping him stable.
                </p>
                <p>
                  As John deteriorates, Lynn has to operate with what she can find in the room. She can watch his condition on the monitor, but she has no way to see what is happening elsewhere in the building or how much longer she has to keep him alive. For Lynn, every minute the other test continues is another minute John has to survive.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. The Story — always visible */}
      <section
        id="film-story"
        aria-labelledby="film-story-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="film-story-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Story
        </h2>
        <div className="space-y-4">
          {caseData.story.map((paragraph, index) => (
            <p key={index} className="text-sm leading-relaxed sm:text-base">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      {/* 3. Reveal the ending — closed by default */}
      <section
        id="case-ending"
        aria-labelledby="film-ending-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="film-ending-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Ending
        </h2>
        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="saw3-ending-content"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>
        <div id="saw3-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="tape-notes space-y-4 pt-2">
              {caseData.ending.map((paragraph, index) => (
                <p key={index} className="text-sm leading-relaxed sm:text-base">
                  {paragraph}
                </p>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
