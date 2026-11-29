import React from 'react';
import { Link } from 'react-router-dom';

// Verified TMDB file_paths for Spiral (tmdbId: 602734), served via our /api/tmdb-image proxy
const API_STILLS = {
  investigation: '/dv8J8qNSY9Iri7fKEGH7agbGKyr.jpg',
  jigsawsShadow: '/g15PR8eQV9DehSWlagvdnJZqoRq.jpg',
  ending: '/bR7drSqyLjUY1TCx3miDmCjsDQX.jpg',
};

function resolveProxyStill(backdrops, filePath) {
  const match = (backdrops || []).find((item) => item.file_path === filePath);
  return `https://image.tmdb.org/t/p/w1280${match?.file_path || filePath}`;
}

export default function SpiralCaseNarrative({
  isLight,
  backdrops = [],
  endingRevealed,
  setEndingRevealed,
}) {
  const investigationUrl = resolveProxyStill(backdrops, API_STILLS.investigation);
  const jigsawsShadowUrl = resolveProxyStill(backdrops, API_STILLS.jigsawsShadow);
  const endingUrl = resolveProxyStill(backdrops, API_STILLS.ending);

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const inlineCharClass = isLight
    ? 'italic font-medium text-[#9a6700] underline decoration-[#9a6700]/45 underline-offset-3 transition-colors hover:text-[#7A1C18] hover:decoration-[#7A1C18]'
    : 'italic font-medium text-[#f0c75e] underline decoration-[#f0c75e]/45 underline-offset-3 transition-colors hover:text-[#ffe08a] hover:decoration-[#ffe08a]';

  return (
    <div className="space-y-8">
      {/* 1. THE INVESTIGATION */}
      <section
        id="spiral-investigation"
        aria-labelledby="spiral-investigation-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2
          id="spiral-investigation-title"
          className="font-cinzel text-xl font-bold tracking-wide sm:text-2xl"
        >
          The Investigation
        </h2>

        <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
          <p>
            Years ago,{' '}
            <Link to="/characters/zeke-banks" className={inlineCharClass}>
              Zeke Banks
            </Link>{' '}
            reported his own partner for killing a witness. The other officers never let him forget it.
          </p>
          <p>
            Now one of their own has turned up dead, and Zeke is assigned the case with a rookie, William Schenk. As the killer sends new clues to the precinct, Zeke has to look into the very people he’s expected to trust.
          </p>
        </div>

        <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
          <img
            src={investigationUrl}
            alt="Detective Zeke Banks walking in front of police crime scene tape"
            loading="lazy"
            className="block aspect-[16/9] max-h-[480px] w-full object-cover select-none"
          />
        </div>
      </section>

      {/* 2. JIGSAW'S SHADOW — Text on left, photo on right on desktop */}
      <section
        id="spiral-jigsaws-shadow"
        aria-labelledby="spiral-shadow-title"
        className={`scroll-mt-20 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.35fr)_minmax(240px,1fr)] md:items-start">
          <div className="space-y-4">
            <h2
              id="spiral-shadow-title"
              className="font-cinzel text-xl font-bold tracking-wide sm:text-2xl"
            >
              Jigsaw’s Shadow
            </h2>
            <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
              <p>
                Chris Rock pitched Lionsgate a different way to tell a Saw story. Spiral follows a detective through his own department, where every new clue brings an old police case back into view.
              </p>
              <p>
                <Link to="/characters/john-kramer" className={inlineCharClass}>
                  John Kramer
                </Link>{' '}
                is already dead when{' '}
                <Link to="/characters/zeke-banks" className={inlineCharClass}>
                  Zeke
                </Link>{' '}
                opens the case. By then, his crimes are familiar enough for someone else to imitate. What gives this case its own identity is the choice of victims: the killer is going after officers, and the reasons are buried in the precinct’s own history.
              </p>
            </div>
          </div>

          <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={jigsawsShadowUrl}
              alt="John Kramer’s portrait displayed among old Jigsaw case photographs"
              loading="lazy"
              className="block aspect-[4/3] w-full object-cover select-none"
            />
          </div>
        </div>
      </section>

      {/* 3. THE ENDING — closed by default */}
      <section
        id="case-ending"
        aria-labelledby="spiral-ending-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2
          id="spiral-ending-title"
          className="font-cinzel text-xl font-bold tracking-wide sm:text-2xl"
        >
          The Ending
        </h2>

        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="spiral-ending-content"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>

        <div id="spiral-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="space-y-5 pt-2 transition-opacity duration-300">
              <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
                <img
                  src={endingUrl}
                  alt="Final confrontation inside the warehouse in Spiral"
                  loading="lazy"
                  className="block aspect-[16/9] max-h-[480px] w-full object-cover select-none"
                />
              </div>

              <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                <p>
                  William Schenk faked his death. His real name is William Emmerson, and the witness{' '}
                  <Link to="/characters/zeke-banks" className={inlineCharClass}>
                    Zeke’s
                  </Link>{' '}
                  former partner killed was his father. William thinks Zeke might understand why he came after the department. Zeke was the one cop who spoke up.
                </p>
                <p>
                  When William forces Zeke to choose, Zeke tries to save his father. The SWAT team arrives, mistakes Marcus for the shooter, and kills him. William slips away.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
