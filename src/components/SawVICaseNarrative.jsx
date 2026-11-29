import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { FILM_CASES } from '../data/filmCases';

const CAROUSEL_TURN_AUDIO = '/media/saw6/audio/carousel-turn.mp3';

// Verified TMDB file_paths for Saw VI (tmdbId: 22804), served strictly via our /api/tmdb-image proxy
const API_STILLS = {
  rules: '/hemDRQivSHcQLyFCf3usG0Q2Lhq.jpg',
  choice: '/mXtmBzeLvOqwnnLe11CCnBwqwV5.jpg',
  hoffmanEnding: '/gJxt0FpsYEAOBYvD8HnmZzdVMYY.jpg',
};

function resolveProxyStillUrl(backdrops, filePath) {
  const match = (backdrops || []).find((item) => item.file_path === filePath);
  const resolved = match?.file_path || filePath;
  return `https://image.tmdb.org/t/p/w1280${resolved}`;
}

const CAROUSEL_STEPS = [
  {
    id: 'rules',
    label: 'The Rules',
    image: '/media/saw6/scenes/carousel-1.png',
    alt: 'Left-side view of the rusted shotgun carousel under an amber pendant lamp',
    stillPath: API_STILLS.rules,
    stillAlt: 'William Easton facing his employees on the shotgun carousel',
    paragraphs: [
      'By the time William reaches the carousel, he has already been forced to make decisions about people he works with. Here, six members of his team are waiting. They know William and call out to him as the platform turns. He has a chance to save two of them. Every time he uses one of those chances, he has fewer options for the people who come next.',
      'At the insurance company, William’s team looked for reasons to deny claims. In this room, they have to make their own cases directly to him. Their pleas turn a decision he used to make from behind a desk into something he has to face in person.',
    ],
  },
  {
    id: 'choice',
    label: 'William’s Choice',
    image: '/media/saw6/scenes/carousel-2.png',
    alt: 'Front-facing view of the rusted carousel platform directly between the rails',
    stillPath: API_STILLS.choice,
    stillAlt: 'The shotgun carousel turning as William weighs which employees to save',
    paragraphs: [
      'As the carousel turns, the employees take turns telling William why they should live. They talk about the people waiting for them at home and try to make him see what will happen if he lets them die. William has worked with these people, but their lives outside the office are suddenly what he has to weigh.',
      'He saves two people and moves on. The test has let him decide the fate of everyone on the platform, which is what makes the room after it so different. William reaches the end of his route still expecting another set of instructions meant for him.',
    ],
  },
  {
    id: 'decision',
    label: 'The Final Decision',
    image: '/media/saw6/scenes/carousel-3.png',
    alt: 'Low right-side angle looking across the rusted shotgun carousel',
    paragraphs: [
      'William arrives at the last enclosure expecting to make one more choice. On the other side are people who have been watching him go through the tests. One of them knows him as family. The others know him through an insurance decision he made before he ever entered the zoo.',
      'For the first time since the game began, William has to ask someone else to spare him.',
    ],
    showEndingCta: true,
  },
];

export default function SawVICaseNarrative({
  isLight,
  backdrops = [],
  endingRevealed,
  setEndingRevealed,
  revealingFromHero = false,
}) {
  const caseData = FILM_CASES['saw-vi'];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transition, setTransition] = useState(null);
  const timerRef = useRef(null);
  const keyRef = useRef(0);
  const turnAudioRef = useRef(null);
  const endingRef = useRef(null);

  useEffect(() => {
    CAROUSEL_STEPS.forEach((step) => {
      const img = new Image();
      img.src = step.image;
    });
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (turnAudioRef.current) {
        turnAudioRef.current.pause();
      }
    };
  }, []);

  function playTurnSound() {
    const audio = turnAudioRef.current;
    if (!audio) return;
    try {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } catch {
      // ignore playback restriction
    }
  }

  function goToStep(targetIndex) {
    if (targetIndex === currentIndex && !transition) return;

    const fromIndex = transition ? transition.to : currentIndex;
    if (targetIndex === fromIndex) return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    playTurnSound();

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setTransition(null);
      setCurrentIndex(targetIndex);
      return;
    }

    const isForward =
      targetIndex > fromIndex || (fromIndex === CAROUSEL_STEPS.length - 1 && targetIndex === 0);
    const involvesLowAngle =
      (fromIndex === 1 && targetIndex === 2) || (fromIndex === 2 && targetIndex === 1);

    keyRef.current += 1;
    setTransition({
      from: fromIndex,
      to: targetIndex,
      dir: isForward ? 'fwd' : 'bwd',
      dip: involvesLowAngle,
      key: keyRef.current,
    });

    timerRef.current = window.setTimeout(() => {
      setCurrentIndex(targetIndex);
      setTransition(null);
      timerRef.current = null;
    }, 610);
  }

  function handleTurnCarousel() {
    const active = transition ? transition.to : currentIndex;
    const next = (active + 1) % CAROUSEL_STEPS.length;
    goToStep(next);
  }

  function handleSeeWhoDecides() {
    setEndingRevealed(true);
    window.requestAnimationFrame(() => {
      endingRef.current?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
    });
  }

  function handleTabKeyDown(event, index) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = (index + 1) % CAROUSEL_STEPS.length;
      goToStep(next);
      document.getElementById(`saw6-carousel-tab-${next}`)?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = (index - 1 + CAROUSEL_STEPS.length) % CAROUSEL_STEPS.length;
      goToStep(prev);
      document.getElementById(`saw6-carousel-tab-${prev}`)?.focus();
    }
  }

  const activeIndex = transition ? transition.to : currentIndex;
  const activeStep = CAROUSEL_STEPS[activeIndex];
  const activeStillUrl = activeStep.stillPath
    ? resolveProxyStillUrl(backdrops, activeStep.stillPath)
    : null;
  const hoffmanEndingUrl = resolveProxyStillUrl(backdrops, API_STILLS.hoffmanEnding);

  const leaveClass = transition
    ? transition.dir === 'fwd'
      ? transition.dip
        ? 'saw6-leave-fwd-dip'
        : 'saw6-leave-fwd'
      : transition.dip
        ? 'saw6-leave-bwd-rise'
        : 'saw6-leave-bwd'
    : '';

  const enterClass = transition
    ? transition.dir === 'fwd'
      ? transition.dip
        ? 'saw6-enter-fwd-dip'
        : 'saw6-enter-fwd'
      : transition.dip
        ? 'saw6-enter-bwd-rise'
        : 'saw6-enter-bwd'
    : '';

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#4a1b14]/70 bg-[#170705] text-[#f2eadc]';
  const storySurface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#4a1b14]/60 bg-[#140604] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#5a2219]/60';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const bodyText = isLight ? 'text-[#423930]' : 'text-[#e6d9c0]';
  const inlineCharClass = isLight
    ? 'italic font-medium text-[#9a6700] underline decoration-[#9a6700]/45 underline-offset-3 transition-colors hover:text-[#7A1C18] hover:decoration-[#7A1C18]'
    : 'italic font-medium text-[#f0c75e] underline decoration-[#f0c75e]/45 underline-offset-3 transition-colors hover:text-[#ffe08a] hover:decoration-[#ffe08a]';

  return (
    <div className="space-y-8">
      {/* Inline SVG horizontal-only motion blur filter for the 180ms transition overlap */}
      <svg className="sr-only" aria-hidden="true" width="0" height="0">
        <defs>
          <filter id="saw6-hblur" x="-10%" y="0%" width="120%" height="100%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.2 0" />
          </filter>
        </defs>
      </svg>

      <audio ref={turnAudioRef} src={CAROUSEL_TURN_AUDIO} preload="none" className="hidden" />

      {/* 1. The Carousel — Stationary header + 3-angle 600ms camera move */}
      <section
        id="saw6-carousel"
        aria-labelledby="saw6-carousel-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-7 ${surface}`}
      >
        <h2
          id="saw6-carousel-title"
          className="font-cinzel text-2xl font-bold tracking-wide sm:text-4xl"
        >
          The Carousel
        </h2>

        {/* Wide 2.5:1 stage — stationary frame, moving camera angles */}
        <div
          className={`relative aspect-[1983/793] w-full overflow-hidden rounded-xs bg-black ${
            isLight ? 'ring-1 ring-[#7A1C18]/30 shadow-md' : 'ring-1 ring-[#7a2a1e]/40'
          }`}
        >
          {transition ? (
            <>
              <img
                key={`leave-${transition.key}`}
                src={CAROUSEL_STEPS[transition.from].image}
                alt=""
                aria-hidden="true"
                className={`absolute inset-0 block h-full w-full object-cover select-none will-change-transform ${leaveClass}`}
              />
              <img
                key={`enter-${transition.key}`}
                src={CAROUSEL_STEPS[transition.to].image}
                alt={CAROUSEL_STEPS[transition.to].alt}
                className={`absolute inset-0 block h-full w-full object-cover select-none will-change-transform ${enterClass}`}
              />
            </>
          ) : (
            <img
              src={CAROUSEL_STEPS[currentIndex].image}
              alt={CAROUSEL_STEPS[currentIndex].alt}
              className={`block h-full w-full object-cover select-none ${
                revealingFromHero && currentIndex === 0 ? 'animate-saw6-carousel-reveal' : ''
              }`}
            />
          )}

          {/* Subtle bottom vignette for crisp stationary HUD legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
          />

          {/* Stationary bottom-left caption & bottom-right Turn button */}
          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-end justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#e6d9c0]/85 uppercase sm:text-xs">
              SIX EMPLOYEES &middot; TWO CAN SURVIVE
            </span>

            <button
              type="button"
              onClick={handleTurnCarousel}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[#f2eadc]/65 bg-black/75 px-3.5 py-2 font-serif text-xs font-medium tracking-wide text-[#f8f2e4] transition-colors hover:border-[#f8f2e4] hover:bg-[#7A1C18]/85 sm:px-4 sm:text-sm"
            >
              <span>Turn the carousel</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Stationary 3-step tab bar */}
        <div
          role="tablist"
          aria-label="The Carousel steps"
          className={`grid grid-cols-3 border-b ${divider}`}
        >
          {CAROUSEL_STEPS.map((step, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={step.id}
                id={`saw6-carousel-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="saw6-carousel-reading"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => goToStep(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`cursor-pointer border-b-2 px-2 py-3 text-center font-serif text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base ${
                  isSelected
                    ? 'border-[#9e352d] opacity-100'
                    : 'border-transparent opacity-65 hover:opacity-95'
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </div>

        {/* Editorial reading area below the tabs with API-fetched stills */}
        <div
          id="saw6-carousel-reading"
          role="tabpanel"
          aria-labelledby={`saw6-carousel-tab-${activeIndex}`}
          key={activeStep.id}
          className={`tape-notes pt-2 ${
            activeStillUrl
              ? 'grid gap-6 md:grid-cols-[minmax(0,1.25fr)_minmax(260px,1fr)] md:items-start'
              : 'space-y-4'
          }`}
        >
          <div className="space-y-4">
            <h3 className="font-cinzel text-xl font-bold tracking-wide sm:text-2xl">
              {activeStep.label}
            </h3>
            <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
              {activeStep.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            {activeStep.showEndingCta && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleSeeWhoDecides}
                  className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
                >
                  <span>See who decides</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {activeStillUrl && (
            <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
              <img
                src={activeStillUrl}
                alt={activeStep.stillAlt}
                loading="lazy"
                className="block aspect-[16/9] w-full object-cover select-none"
              />
            </div>
          )}
        </div>
      </section>

      {/* 2. The Story — always visible */}
      <section
        id="film-story"
        aria-labelledby="film-story-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${storySurface}`}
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

      {/* 3. The Ending — The Abbott Family & Jill's Last Envelope */}
      <section
        id="case-ending"
        ref={endingRef}
        aria-labelledby="film-ending-title"
        className={`scroll-mt-20 space-y-5 rounded-lg border p-4 sm:p-6 ${storySurface}`}
      >
        <h2 id="film-ending-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Ending
        </h2>
        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="saw6-ending-content"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>

        <div id="saw6-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="tape-notes space-y-8 pt-2">
              {/* Sub-section 1: The Abbott Family */}
              <div className="space-y-3">
                <h3 className={`font-cinzel text-lg font-bold tracking-wide sm:text-xl ${accent}`}>
                  The Abbott Family
                </h3>
                <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                  <p>
                    William finds his sister Pamela in one enclosure. Across from them are Tara and Brent Abbott, the widow and son of Harold Abbott. Harold died after William denied his coverage. The recording gives Tara the choice of what happens to William. She has the chance to make him answer for that decision, but she hesitates. Brent pulls the lever himself.
                  </p>
                  <p>
                    The carousel gave William six people to consider and two chances to intervene. In the final room, he can only watch while a family affected by one of his decisions makes its own.
                  </p>
                </div>
              </div>

              {/* Sub-section 2: Jill's Last Envelope + Hoffman still from API */}
              <div className={`grid gap-6 border-t pt-6 md:grid-cols-[minmax(0,1.2fr)_minmax(260px,1fr)] md:items-start ${divider}`}>
                <div className="space-y-4">
                  <h3 className={`font-cinzel text-lg font-bold tracking-wide sm:text-xl ${accent}`}>
                    Jill’s Last Envelope
                  </h3>
                  <div className={`space-y-4 font-serif text-sm leading-relaxed sm:text-base ${bodyText}`}>
                    <p>
                      While William’s game is underway, Erickson and Perez find evidence that undermines{' '}
                      <Link to="/characters/mark-hoffman" className={inlineCharClass}>
                        Hoffman’s
                      </Link>{' '}
                      attempt to frame Strahm. When they identify Hoffman’s voice on a recording, he kills them. He returns expecting to stay in control of the game, but{' '}
                      <Link to="/characters/jill-tuck" className={inlineCharClass}>
                        Jill
                      </Link>{' '}
                      has kept one of{' '}
                      <Link to="/characters/john-kramer" className={inlineCharClass}>
                        John’s
                      </Link>{' '}
                      envelopes for herself.
                    </p>
                    <p>
                      The sixth envelope contains Hoffman’s photograph. Jill restrains him and leaves him in a modified version of the device{' '}
                      <Link to="/characters/amanda-young" className={inlineCharClass}>
                        Amanda
                      </Link>{' '}
                      survived. Hoffman breaks free and gets out alive. Saw VII picks up with Jill knowing he escaped.
                    </p>
                  </div>
                  <div className="pt-1">
                    <Link
                      to="/movies/saw-vii"
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current ${accent}`}
                    >
                      <span>Continue to Saw VII</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
                  <img
                    src={hoffmanEndingUrl}
                    alt="Detective Mark Hoffman restrained in the modified reverse bear trap"
                    loading="lazy"
                    className="block aspect-[16/9] w-full object-cover select-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
