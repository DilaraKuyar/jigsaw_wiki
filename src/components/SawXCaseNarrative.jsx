import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';

// Verified TMDB file_paths for Saw X (tmdbId: 951491), served via our /api/tmdb-image proxy
const API_STILLS = {
  clinic: '/vWvoOxCBfZDn8afBAe0NYq9roSZ.jpg',
  pigMask: '/4iSSEzpjYESBra6fU0LYCCbreIO.jpg',
  amandaRedLight: '/1p9mWYgRoWV2TQKknR07KXrok6a.jpg',
};

const LOCAL_SCENES = {
  abandonedClinic: '/media/sawx/scenes/abandoned-clinic.jpg',
};

function resolveProxyStill(backdrops, filePath) {
  const match = (backdrops || []).find((item) => item.file_path === filePath);
  return `https://image.tmdb.org/t/p/w1280${match?.file_path || filePath}`;
}

export default function SawXCaseNarrative({
  isLight,
  backdrops = [],
  endingRevealed,
  setEndingRevealed,
}) {
  // Mask reveal sequence: 'idle' | 'lunging' | 'settled' | 'amanda'
  const [maskStage, setMaskStage] = useState('idle');
  const timersRef = useRef([]);

  const clinicUrl = resolveProxyStill(backdrops, API_STILLS.clinic);
  const pigMaskUrl = resolveProxyStill(backdrops, API_STILLS.pigMask);
  const amandaRedUrl = resolveProxyStill(backdrops, API_STILLS.amandaRedLight);

  function clearMaskTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  useEffect(() => {
    [LOCAL_SCENES.abandonedClinic, clinicUrl, pigMaskUrl, amandaRedUrl].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    return () => clearMaskTimers();
  }, [clinicUrl, pigMaskUrl, amandaRedUrl]);

  function handleReturnToClinic() {
    clearMaskTimers();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setMaskStage('settled');
      return;
    }

    // 1) 1-second fullscreen pig-mask lunge toward the viewer, then settle back into the stage
    setMaskStage('lunging');
    const t1 = window.setTimeout(() => {
      setMaskStage('settled');
    }, 1050);

    timersRef.current = [t1];
  }

  function handleRevealAmanda() {
    clearMaskTimers();
    setMaskStage('amanda');
  }

  function scrollToStory() {
    document.getElementById('film-story')?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const mutedText = isLight ? 'text-[#5b5044]' : 'text-[#b5ab99]';

  const isMaskSequence = maskStage !== 'idle';

  return (
    <div className="space-y-8">
      {/* 2. THE CURE THAT NEVER WAS — Directly attached beneath the abandoned operating room visual */}
      <section
        id="sawx-cure"
        aria-labelledby="sawx-cure-title"
        className={`scroll-mt-20 space-y-6 rounded-b-lg border border-t-0 p-5 sm:p-8 ${surface}`}
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Narrative copy (left on desktop) */}
          <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base lg:col-span-7 ${bodyText}`}>
            <p>
              John Kramer is told he has only months to live. At a cancer support group, he meets Henry Kessler, who later tells him that an experimental treatment saved his life. Henry puts him in touch with Cecilia Pederson. John travels to Mexico because, for the first time since his diagnosis, someone has offered him a reason to believe he might have more time.
            </p>
            <p>
              At the clinic, John meets the people who will supposedly perform his surgery. He also befriends Carlos, the caretaker’s son. When John wakes up with his head bandaged, Cecilia tells him the operation worked. He takes her at her word. When he comes back, it’s to thank her.
            </p>
            <p>
              By then, the clinic is empty. Looking through the abandoned rooms, John finds a recording that shows how the operation was staged. He takes off the bandage and checks his scalp. There’s no incision. For a few days, John had been making plans for a future he thought he’d gotten back. Now he knows exactly what Cecilia sold him.
            </p>
          </div>

          {/* John & Cecilia at the clinic (right on desktop) */}
          <figure className="space-y-2.5 lg:col-span-5">
            <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
              <img
                src={clinicUrl}
                alt="John Kramer and Cecilia Pederson standing together outside the clinic in Mexico"
                className="block aspect-[4/3] w-full object-cover object-top select-none"
              />
            </div>
            <figcaption className={`font-serif text-xs italic sm:text-sm ${mutedText}`}>
              John Kramer and Cecilia Pederson at the clinic outside Mexico City.
            </figcaption>
          </figure>
        </div>

        {/* 3. RETURN TO THE CLINIC — Fullscreen 1s pig-mask lunge -> settled stage + horror button -> Amanda */}
        <div className={`space-y-5 border-t pt-6 ${divider}`}>
          {maskStage === 'lunging' && (
            <div
              aria-hidden="true"
              className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black pointer-events-none"
            >
              <img
                src={pigMaskUrl}
                alt=""
                className="sawx-pig-lunge h-full w-full object-cover select-none"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at center, transparent 32%, rgba(60, 4, 4, 0.45) 75%, rgba(0, 0, 0, 0.92) 100%)',
                }}
              />
            </div>
          )}

          {!isMaskSequence ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className={`font-serif text-sm sm:text-base ${mutedText}`}>
                Once John uncovers the fraud, he does not leave Mexico alone.
              </p>
              <button
                type="button"
                onClick={handleReturnToClinic}
                className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#7A1C18] px-4 py-2.5 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
              >
                <span>Return to the Clinic</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div
                className={`relative aspect-[1942/809] w-full overflow-hidden rounded-sm border bg-black ${divider}`}
              >
                {/* Settled pig-masked figure staring out of the dark */}
                <img
                  src={pigMaskUrl}
                  alt="Figure in a pig mask staring directly into the camera in darkness"
                  className={`absolute inset-0 block h-full w-full object-cover select-none transition-opacity duration-300 ${
                    maskStage === 'settled' ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                />

                {/* Clean cut to Amanda lifting the mask in red light */}
                <img
                  src={amandaRedUrl}
                  alt="Amanda Young lifting the pig mask in red light"
                  className={`absolute inset-0 block h-full w-full object-cover object-top select-none transition-opacity duration-300 ${
                    maskStage === 'amanda' ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                />
              </div>

              {maskStage === 'settled' && (
                <div className="flex flex-col items-center justify-center gap-3 py-2 text-center">
                  <p className={`font-serif text-sm italic sm:text-base ${mutedText}`}>
                    Someone else has stepped back into the shadows beside John.
                  </p>
                  <button
                    type="button"
                    onClick={handleRevealAmanda}
                    className="group relative inline-flex cursor-pointer items-center gap-2.5 rounded-sm border border-[#9e261f] bg-[#160505] px-6 py-3 font-cinzel text-sm font-bold tracking-[0.2em] text-[#f5e6d8] uppercase shadow-[0_0_26px_rgba(140,24,18,0.45)] transition-all duration-300 hover:border-[#d6453a] hover:bg-[#7A1C18] hover:shadow-[0_0_34px_rgba(180,32,24,0.65)]"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#d6362c] animate-pulse" aria-hidden="true" />
                    <span>Who is that?</span>
                  </button>
                </div>
              )}

              {maskStage === 'amanda' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-cinzel text-xl font-bold sm:text-2xl">Amanda Returns</h3>
                    <Link
                      to="/characters/amanda-young"
                      className={`font-mono-saw text-xs font-semibold tracking-wider uppercase underline underline-offset-4 transition-colors hover:opacity-80 ${accent}`}
                    >
                      Open Amanda Young dossier →
                    </Link>
                  </div>
                  <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                    The clinic gave John a reason to believe he would live. Once he discovers the fraud, he returns with{' '}
                    <Link
                      to="/characters/amanda-young"
                      className={`font-semibold underline underline-offset-4 ${accent}`}
                    >
                      Amanda Young
                    </Link>
                    . The people who ran the clinic are brought back to the rooms where they once played doctors.
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={scrollToStory}
                      className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
                    >
                      <span>Continue to The Story</span>
                      <ArrowDown size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 4. THE STORY */}
      <section
        id="film-story"
        aria-labelledby="sawx-story-title"
        className={`scroll-mt-20 space-y-6 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="sawx-story-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Story
        </h2>

        {/* Chapter 1: Inside the Clinic */}
        <div className="space-y-2.5">
          <h3 className={`font-cinzel text-lg font-bold sm:text-xl ${accent}`}>
            Inside the Clinic
          </h3>
          <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
            The same rooms where Cecilia’s team offered patients a cure are now where John puts them through his tests. Amanda helps him, but she has a soft spot for Gabriela. She recognizes something of herself in her, and that makes it harder to stand back and watch.
          </p>
        </div>

        {/* Chapter 2: An Unexpected Visitor */}
        <div className={`space-y-2.5 border-t pt-6 ${divider}`}>
          <h3 className={`font-cinzel text-lg font-bold sm:text-xl ${accent}`}>
            An Unexpected Visitor
          </h3>
          <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
            Parker Sears shows up asking for his money back. John remembers him as another patient at the clinic, so his anger makes sense. But Parker’s arrival gives Cecilia a chance to take control, and Carlos, who had befriended John before the operation, gets pulled into the confrontation.
          </p>
        </div>
      </section>

      {/* 5. THE ENDING — closed by default */}
      <section
        id="case-ending"
        aria-labelledby="sawx-ending-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="sawx-ending-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Ending
        </h2>
        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="sawx-ending-content"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>
        <div id="sawx-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="pt-2 transition-opacity duration-300">
              <p className={`font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                Parker and Cecilia are working together. They try to turn John’s game against him, pulling Carlos into it. John protects Carlos until Cecilia and Parker leave them to retrieve the money. That choice triggers the final test, and the two are forced to turn on each other. John, Amanda, and Carlos walk out of the clinic.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
