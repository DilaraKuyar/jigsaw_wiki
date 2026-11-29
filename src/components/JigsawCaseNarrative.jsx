import React, { useState } from 'react';

const API_STILLS = {
  barn: '/sbwDWST4QshgWWbxuIC2yGOzno3.jpg',
  investigation: '/impqsz0nLXMd3bXBfqUaWCtsAzs.jpg',
  eleanor: '/d2zWRsF7ftVZjezR8sgGQ1Wm2Cf.jpg',
};

function resolveProxyStill(backdrops, filePath) {
  const match = (backdrops || []).find((item) => item.file_path === filePath);
  return `https://image.tmdb.org/t/p/w1280${match?.file_path || filePath}`;
}

export default function JigsawCaseNarrative({
  isLight,
  backdrops = [],
  endingRevealed,
  setEndingRevealed,
}) {
  const [selectedCase, setSelectedCase] = useState('barn');
  const [timelinesRevealed, setTimelinesRevealed] = useState(false);

  const barnUrl = resolveProxyStill(backdrops, API_STILLS.barn);
  const investigationUrl = resolveProxyStill(backdrops, API_STILLS.investigation);
  const eleanorUrl = resolveProxyStill(backdrops, API_STILLS.eleanor);

  const endingBarnPath =
    backdrops?.[20]?.file_path || backdrops?.[10]?.file_path || API_STILLS.barn;
  const endingBarnUrl = `https://image.tmdb.org/t/p/w1280${endingBarnPath}`;

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const cardSurface = isLight
    ? 'bg-[#F3EFDC]/75 text-[#211D19]'
    : 'bg-[#060c06]/85 text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const mutedText = isLight ? 'text-[#5b5044]' : 'text-[#b5ab99]';

  const cases = [
    {
      id: 'barn',
      title: 'The Barn',
      image: barnUrl,
      alt: 'Five strangers chained inside a barn with buckets over their heads',
      text: 'Five strangers wake up chained inside a barn. A recording tells them that each of them has done something they’ve kept hidden.',
      timeline: 'Ten years earlier',
    },
    {
      id: 'investigation',
      title: 'The Investigation',
      image: investigationUrl,
      alt: 'Detectives Halloran and Hunt on a rooftop investigating a new series of deaths',
      text: 'Detectives Halloran and Hunt are investigating a new series of deaths. The evidence keeps pointing to John Kramer, even though he’s been dead for a decade.',
      timeline: 'Present day',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 2. TWO CASES, ONE BARN */}
      <section
        id="jigsaw-two-cases"
        aria-labelledby="jigsaw-two-cases-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-5 sm:p-7 ${surface}`}
      >
        <h2 id="jigsaw-two-cases-title" className="font-cinzel text-xl font-bold sm:text-3xl">
          Two Cases, One Barn
        </h2>

        {/* Two case files: side-by-side on desktop, stacked on mobile */}
        <div className="grid gap-5 md:grid-cols-2">
          {cases.map((item) => {
            const isSelected = selectedCase === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCase(item.id)}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-md border text-left transition-all duration-300 ${cardSurface} ${
                  isSelected
                    ? isLight
                      ? 'border-[#7A1C18] ring-1 ring-[#7A1C18]/45 shadow-[0_0_26px_rgba(122,28,24,0.22)]'
                      : 'border-[#c85a4b] ring-1 ring-[#e9c389]/35 shadow-[0_0_30px_rgba(205,82,64,0.32),0_0_12px_rgba(233,195,137,0.16)]'
                    : `${divider} opacity-75 hover:border-[#782E28]/70 hover:opacity-95`
                }`}
              >
                <div className={`relative aspect-[16/10] w-full overflow-hidden border-b bg-black ${divider}`}>
                  <img
                    src={item.image}
                    alt={item.alt}
                    className={`block h-full w-full object-cover object-top select-none transition-all duration-300 ${
                      isSelected ? 'brightness-108' : 'brightness-85 group-hover:brightness-95'
                    }`}
                  />
                  {isSelected && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-transparent"
                    />
                  )}
                  {timelinesRevealed && (
                    <span className="absolute top-3 right-3 rounded-xs border border-[#e9c389]/60 bg-black/85 px-2.5 py-1 font-mono-saw text-[11px] font-bold tracking-wider text-[#e9c389] uppercase">
                      {item.timeline}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between space-y-2.5 p-4 sm:p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-cinzel text-lg font-bold sm:text-xl">{item.title}</h3>
                      <span
                        className={`h-2 w-2 rounded-full transition-opacity ${
                          isSelected ? 'bg-[#c93b32] opacity-100' : 'bg-[#6e6457] opacity-40'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                      {item.text}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Compare the timelines · Spoiler */}
        <div className={`space-y-4 border-t pt-5 ${divider}`}>
          <button
            type="button"
            aria-expanded={timelinesRevealed}
            aria-controls="jigsaw-timelines-panel"
            onClick={() => setTimelinesRevealed((open) => !open)}
            className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
          >
            {timelinesRevealed
              ? 'Hide timeline comparison'
              : 'Compare the timelines · Spoiler'}
          </button>

          <div id="jigsaw-timelines-panel" hidden={!timelinesRevealed}>
            {timelinesRevealed && (
              <div className={`space-y-3 rounded-sm border p-4 sm:p-5 ${cardSurface} ${divider}`}>
                <div className="flex flex-wrap gap-x-6 gap-y-1.5 font-mono-saw text-xs font-bold tracking-wider uppercase">
                  <span className={accent}>The Barn → Ten years earlier</span>
                  <span className={accent}>The Investigation → Present day</span>
                </div>
                <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                  The game we’ve been watching happened ten years earlier. The bodies the police are finding belong to a new case. Someone has recreated what happened in the barn.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. THE STORY — Halloran follows Eleanor & Logan to the barn */}
      <section
        id="film-story"
        aria-labelledby="jigsaw-story-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-5 sm:p-7 ${surface}`}
      >
        <h2 id="jigsaw-story-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Story
        </h2>

        <div className={eleanorUrl ? 'grid gap-6 md:grid-cols-2 md:items-center lg:gap-8' : ''}>
          <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
            The investigation takes a turn when another body is found in John Kramer’s grave. Eleanor Bonneville has spent years studying the old Jigsaw cases, and what she knows helps her identify the barn. She goes there with Logan Nelson. Halloran follows them, believing the answer to the new murders is inside.
          </p>

          {eleanorUrl && (
            <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
              <img
                src={eleanorUrl}
                alt="Eleanor Bonneville illuminated in blue light"
                loading="lazy"
                className="block aspect-[16/10] w-full object-cover object-top select-none"
              />
            </div>
          )}
        </div>
      </section>

      {/* 4. THE ENDING — THE FIFTH PERSON (closed by default) */}
      <section
        id="case-ending"
        aria-labelledby="jigsaw-ending-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-5 sm:p-7 ${surface}`}
      >
        <div className="space-y-1">
          <p className={`font-mono-saw text-[11px] font-semibold tracking-[0.18em] uppercase ${accent}`}>
            The Ending
          </p>
          <h2 id="jigsaw-ending-title" className="font-cinzel text-xl font-bold sm:text-3xl">
            The Fifth Person
          </h2>
        </div>

        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="jigsaw-ending-content"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>

        <div id="jigsaw-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="space-y-6 pt-2">
              <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
                <img
                  src={endingBarnUrl}
                  alt="Wide view of the barn game showing all five chained participants"
                  loading="lazy"
                  className="block aspect-[16/9] max-h-[520px] w-full object-cover select-none"
                />
              </div>

              <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                <p>
                  Logan was the man who didn’t wake up in time during the first game. John stopped the test and saved him. Years later, Logan recreated the barn game using people Halloran had let walk free. One of those men had gone on to kill Logan’s wife.
                </p>
                <p>
                  When Halloran finally reaches the barn, Logan makes him confess to protecting criminals for his own gain. By then, Halloran has walked into a game designed around the very cases he thought were behind him.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
