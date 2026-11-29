import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const API_STILLS = {
  bobbyInterview: '/j5BYzdHDeLpowfEfUe3V2mxoQOs.jpg',
  billyMonitor: '/4UZFmtYiPCn8SyqfyRCWXcr9JtJ.jpg',
  hoffmanCloseup: '/cg6hq3dnBaetlejySk2OCQYHKH0.jpg',
  bathroomReturn: '/jRnn0wFvCFruLh7W5KwnzppJHSs.jpg',
};

function resolveProxyStill(backdrops, filePath) {
  const match = (backdrops || []).find((item) => item.file_path === filePath);
  return `https://image.tmdb.org/t/p/w1280${match?.file_path || filePath}`;
}

export default function SawVIICaseNarrative({
  isLight,
  backdrops = [],
  endingRevealed,
  setEndingRevealed,
}) {
  const bobbyInterviewUrl = resolveProxyStill(backdrops, API_STILLS.bobbyInterview);
  const billyMonitorUrl = resolveProxyStill(backdrops, API_STILLS.billyMonitor);
  const hoffmanCloseupUrl = resolveProxyStill(backdrops, API_STILLS.hoffmanCloseup);
  const bathroomReturnUrl = resolveProxyStill(backdrops, API_STILLS.bathroomReturn);

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const mutedText = isLight ? 'text-[#5b5044]' : 'text-[#b5ab99]';

  return (
    <div className="space-y-8">
      {/* 1. Public Display Lead */}
      <section
        aria-label="Public display opening"
        className={`rounded-lg border px-5 py-4 sm:px-6 sm:py-5 ${surface}`}
      >
        <p className={`font-serif text-sm leading-relaxed sm:text-base ${mutedText}`}>
          A crowd gathers outside a glass storefront. Inside, three people wake up in a Jigsaw game. The people on the street can see everything. All they can do is watch.
        </p>
      </section>

      {/* 2. The Survivor Who Lied — Image left, text right (Open case file scrolls directly here) */}
      <section
        id="saw7-bobby"
        aria-labelledby="saw7-bobby-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-5 sm:p-7 ${surface}`}
      >
        <h2 id="saw7-bobby-title" className="font-cinzel text-xl font-bold sm:text-3xl">
          The Survivor Who Lied
        </h2>

        <div className="grid gap-6 md:grid-cols-2 md:items-center lg:gap-8">
          {/* Left: Bobby & pink-jacket host interview still */}
          <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={bobbyInterviewUrl}
              alt="Bobby Dagen seated across from a television host in a pink jacket during an interview"
              className="block aspect-[16/10] w-full object-cover object-top select-none"
            />
          </div>

          {/* Right: Narrative text */}
          <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
            <p>
              Bobby Dagen tells audiences that he survived one of Jigsaw’s games. He turns that story into a book and a career, then sits down with people who really did survive. His wife, Joyce, has every reason to believe him. She’s heard the same story everyone else has.
            </p>
            <p>
              Bobby knows how to tell it. He knows where to pause and which details people will remember. He’s had plenty of practice. The game he describes never happened.
            </p>
          </div>
        </div>
      </section>

      {/* 3. One Hour to Find Joyce — Text left, Billy on monitor / Bobby right */}
      <section
        id="saw7-joyce"
        aria-labelledby="saw7-joyce-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-5 sm:p-7 ${surface}`}
      >
        <h2 id="saw7-joyce-title" className="font-cinzel text-xl font-bold sm:text-3xl">
          One Hour to Find Joyce
        </h2>

        <div className="grid gap-6 md:grid-cols-2 md:items-center lg:gap-8">
          {/* Left: Narrative text */}
          <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
            <p>
              When Bobby wakes up in an abandoned psychiatric hospital, he’s given an hour to reach Joyce. To get to her, he has to get past the rooms holding Nina, his publicist, Suzanne, his lawyer, and Cale, his best friend. They all knew his story was made up.
            </p>
            <p>
              Joyce is the one person in the game who believed him. She watches Bobby make his way through the building, still trusting that the man who said he survived Jigsaw once can do it again.
            </p>
          </div>

          {/* Right: Billy on monitor facing Bobby */}
          <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={billyMonitorUrl}
              alt="Billy the puppet appearing on a television monitor in front of Bobby Dagen"
              loading="lazy"
              className="block aspect-[16/10] w-full object-cover select-none"
            />
          </div>
        </div>
      </section>

      {/* 4. Jill Goes to the Police — Full-width card matching other sections, image left & text right */}
      <section
        id="saw7-jill"
        aria-labelledby="saw7-jill-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-5 sm:p-7 ${surface}`}
      >
        <h2 id="saw7-jill-title" className="font-cinzel text-xl font-bold sm:text-3xl">
          Jill Goes to the Police
        </h2>

        <div className="grid gap-6 md:grid-cols-2 md:items-center lg:gap-8">
          <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={hoffmanCloseupUrl}
              alt="Close-up of Mark Hoffman with stitched facial wounds after escaping Jill's trap"
              loading="lazy"
              className="block aspect-[16/10] w-full object-cover object-top select-none"
            />
          </div>
          <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
            Jill Tuck saw Hoffman escape. She goes to Internal Affairs detective Matt Gibson and offers to tell him what she knows if he can keep her safe. While Gibson follows the trail to Bobby’s game, Hoffman is already looking for a way into the police station. He knows where Jill has gone for protection.
          </p>
        </div>
      </section>

      {/* 5. The Ending — Back to the Bathroom (closed by default) */}
      <section
        id="case-ending"
        aria-labelledby="saw7-ending-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-5 sm:p-7 ${surface}`}
      >
        <div className="space-y-1">
          <p className={`font-mono-saw text-[11px] font-semibold tracking-[0.18em] uppercase ${accent}`}>
            The Ending
          </p>
          <h2 id="saw7-ending-title" className="font-cinzel text-xl font-bold sm:text-3xl">
            Back to the Bathroom
          </h2>
        </div>

        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="saw7-ending-content"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>

        <div id="saw7-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="space-y-6 pt-2">
              <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                Bobby reaches Joyce and finally has to attempt the test he spent years claiming he had survived. He fails, and Joyce dies. At the police station, Hoffman reaches Jill before anyone can protect her.
              </p>

              {/* Wide bathroom return still */}
              <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
                <img
                  src={bathroomReturnUrl}
                  alt="Return to the industrial bathroom from the first film"
                  loading="lazy"
                  className="block aspect-[16/9] max-h-[520px] w-full object-cover select-none"
                />
              </div>

              <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                Hoffman prepares to leave town, but three masked figures stop him. One of them is Dr. Lawrence Gordon. John had asked Gordon to act if anything happened to Jill. Gordon takes Hoffman to the bathroom where his own game began, chains him inside, and throws away the hacksaw that once gave him a way out. Then he closes the door.
              </p>

              <div className={`border-t pt-4 ${divider}`}>
                <Link
                  to="/movies/saw-i"
                  className={`group inline-flex items-center gap-2 font-cinzel text-sm font-bold tracking-wider uppercase transition-colors hover:opacity-80 sm:text-base ${accent}`}
                >
                  <span>Revisit Saw I</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
