import React, { useEffect, useRef, useState } from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { FILM_CASES } from '../data/filmCases';

function formatCountdown(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function FilmCaseNarrative({
  slug,
  isLight,
  endingRevealed,
  setEndingRevealed,
}) {
  const caseData = FILM_CASES[slug];
  const [activeTabId, setActiveTabId] = useState(caseData?.tabs?.[0]?.id || '');
  const [countdownSeconds, setCountdownSeconds] = useState(60);
  const [countdownRunning, setCountdownRunning] = useState(false);
  const endingRef = useRef(null);

  useEffect(() => {
    setActiveTabId(caseData?.tabs?.[0]?.id || '');
    setCountdownSeconds(60);
    setCountdownRunning(false);
  }, [slug, caseData]);

  useEffect(() => {
    if (!countdownRunning) return undefined;
    if (countdownSeconds <= 0) {
      setCountdownRunning(false);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          setCountdownRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdownRunning, countdownSeconds]);

  if (!caseData) return null;

  const tabs = caseData.tabs || [];
  const activeTab = tabs.find((tab) => tab.id === activeTabId) || tabs[0];
  const activeImage = activeTab?.image || caseData.image || null;
  const imageSrc = activeImage ? (isLight ? activeImage.light : activeImage.dark) : null;

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const subPanel = isLight
    ? 'border-[#B5B398]/80 bg-[#F3EFDC]/70'
    : 'border-[#243824] bg-[#060c06]/80';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';

  function handleTabKey(event, index) {
    const indices = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    const next = tabs[indices[event.key]].id;
    setActiveTabId(next);
    document.getElementById(`film-case-tab-${slug}-${next}`)?.focus();
  }

  function handleSpoilerTrigger() {
    setEndingRevealed(true);
    window.requestAnimationFrame(() => {
      endingRef.current?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  }

  return (
    <div className="space-y-8">
      {/* 1. Film-specific title & interactive case panel */}
      <section
        id="film-case-interaction"
        aria-labelledby="film-case-interaction-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2
          id="film-case-interaction-title"
          className="font-cinzel text-xl font-bold sm:text-2xl"
        >
          {caseData.sectionTitle}
        </h2>

        <div className={imageSrc ? 'grid gap-6 md:grid-cols-2 md:items-center' : 'space-y-4'}>
          {imageSrc && (
            <div
              className={`overflow-hidden rounded-sm border bg-black ${divider}`}
            >
              <img
                src={imageSrc}
                alt={activeImage.alt}
                className={`block aspect-[16/10] w-full select-none transition-opacity duration-200 ${
                  activeImage.contain ? 'object-contain p-4' : 'object-cover'
                }`}
              />
            </div>
          )}

          <div className="space-y-4">
            {/* Optional on-demand 01:00 -> 00:00 countdown (Saw VII) */}
            {caseData.countdown && (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-sm border px-4 py-3 ${subPanel}`}
              >
                <div className="flex items-center gap-2.5">
                  <Clock size={16} className="text-[#c93b32]" aria-hidden="true" />
                  <span
                    role="timer"
                    aria-live="off"
                    aria-label={`${formatCountdown(countdownSeconds)} remaining`}
                    className="font-mono text-2xl font-bold tracking-[0.14em] text-[#e0483e]"
                  >
                    {formatCountdown(countdownSeconds)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (countdownSeconds === 0) setCountdownSeconds(60);
                      setCountdownRunning((running) => !running);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#7A1C18] px-3 py-1.5 text-xs font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
                  >
                    {countdownRunning ? (
                      <>
                        <Pause size={12} aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play size={12} aria-hidden="true" />
                        {countdownSeconds === 60 || countdownSeconds === 0
                          ? 'Start countdown'
                          : 'Resume'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCountdownRunning(false);
                      setCountdownSeconds(60);
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      isLight
                        ? 'border-[#B5B398] text-[#211D19] hover:border-[#7A1C18]'
                        : 'border-[#243824] text-[#f2eadc] hover:border-[#e9c389]'
                    }`}
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>
            )}

            {/* Film interaction tabs */}
            <div
              role="tablist"
              aria-labelledby="film-case-interaction-title"
              className={`flex flex-wrap gap-x-4 border-b ${divider}`}
            >
              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  id={`film-case-tab-${slug}-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={tab.id === activeTab?.id}
                  aria-controls={`film-case-panel-${slug}`}
                  tabIndex={tab.id === activeTab?.id ? 0 : -1}
                  onClick={() => setActiveTabId(tab.id)}
                  onKeyDown={(event) => handleTabKey(event, index)}
                  className={`cursor-pointer border-b-2 px-1 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    tab.id === activeTab?.id
                      ? 'border-[#9e352d]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab && (
              <div
                id={`film-case-panel-${slug}`}
                role="tabpanel"
                aria-labelledby={`film-case-tab-${slug}-${activeTab.id}`}
                tabIndex={0}
                key={`${slug}-${activeTab.id}`}
                className={`tape-notes space-y-2 rounded-sm border p-4 ${subPanel}`}
              >
                {activeTab.dateTag && (
                  <p className={`font-mono text-xs font-semibold tracking-[0.12em] uppercase ${accent}`}>
                    {activeTab.dateTag}
                  </p>
                )}
                <p className="text-sm leading-relaxed sm:text-base">{activeTab.text}</p>
              </div>
            )}

            {/* Optional spoiler control wired to the same ending reveal */}
            {caseData.spoilerAction && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleSpoilerTrigger}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    isLight
                      ? 'border-[#7A1C18]/50 bg-[#7A1C18]/10 text-[#7A1C18] hover:bg-[#7A1C18] hover:text-[#FAF6E8]'
                      : 'border-[#9e352d] bg-[#7A1C18]/20 text-[#f2eadc] hover:bg-[#7A1C18]'
                  }`}
                >
                  <span>{caseData.spoilerAction.label}</span>
                  <span className="rounded-xs bg-[#7A1C18] px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-[#FAF6E8] uppercase">
                    Spoiler
                  </span>
                </button>
              </div>
            )}

            {/* Jigsaw timeline comparison rows — only visible once ending is revealed */}
            {caseData.timelineComparison && endingRevealed && (
              <div className={`tape-notes space-y-2.5 border-t pt-4 ${divider}`}>
                {caseData.timelineComparison.map((row) => (
                  <div
                    key={row.era}
                    className={`rounded-sm border px-3.5 py-2.5 ${subPanel}`}
                  >
                    <p className={`font-mono text-xs font-semibold tracking-wider uppercase ${accent}`}>
                      {row.era}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed">{row.summary}</p>
                  </div>
                ))}
              </div>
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
        ref={endingRef}
        aria-labelledby="film-ending-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="film-ending-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Ending
        </h2>
        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls={`film-ending-content-${slug}`}
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>
        <div id={`film-ending-content-${slug}`} hidden={!endingRevealed}>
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
