import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SAW_I_CASE } from '../data/sawICase';
import ImageCompareSlider from './ImageCompareSlider';

export default function SawICaseNarrative({
  isLight,
  activeStory,
  setActiveStory,
  endingRevealed,
  setEndingRevealed,
  onReturnToBathroom,
}) {
  const stories = SAW_I_CASE.outside;
  const story = stories.find(({ id }) => id === activeStory) || stories[0];
  const { amanda } = SAW_I_CASE.scenes;
  const { reveal } = SAW_I_CASE;
  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const imageFrame = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';

  function handleTabKey(event, index) {
    const indices = {
      ArrowRight: (index + 1) % stories.length,
      ArrowLeft: (index + stories.length - 1) % stories.length,
      Home: 0,
      End: stories.length - 1,
    };
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    const next = stories[indices[event.key]].id;
    setActiveStory(next);
    document.getElementById(`saw-i-tab-${next}`)?.focus();
  }

  return (
    <>
      <section
        id="saw-i-story-overview"
        aria-labelledby="saw-i-story-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="saw-i-story-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Story
        </h2>
        <div className="space-y-4">
          {SAW_I_CASE.story.map((paragraph, index) => (
            <p key={index} className="text-sm leading-relaxed sm:text-base">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section
        id="outside-the-bathroom"
        aria-labelledby="outside-the-bathroom-title"
        className={`relative scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <span id="case-survivor" className="absolute top-0 scroll-mt-20" />
        <h2 id="outside-the-bathroom-title" tabIndex={-1} className="font-cinzel text-xl font-bold sm:text-2xl">
          Outside the Bathroom
        </h2>
        <div
          role="tablist"
          aria-labelledby="outside-the-bathroom-title"
          className={`flex flex-wrap gap-x-4 border-b ${isLight ? 'border-[#B5B398]' : 'border-[#243824]'}`}
        >
          {stories.map(({ id, title }, index) => (
            <button
              key={id}
              id={`saw-i-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={id === activeStory}
              aria-controls="saw-i-story"
              tabIndex={id === activeStory ? 0 : -1}
              onClick={() => setActiveStory(id)}
              onKeyDown={(event) => handleTabKey(event, index)}
              className={`cursor-pointer border-b-2 px-1 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${id === activeStory ? 'border-[#9e352d]' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
            >
              {title}
            </button>
          ))}
        </div>

        <div id="saw-i-story" role="tabpanel" aria-labelledby={`saw-i-tab-${activeStory}`} tabIndex={0}>
          {activeStory === 'family' && (
            <div className="tape-notes grid gap-6 md:grid-cols-2 md:items-center">
              <div className="space-y-4">
                {story.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-sm leading-relaxed sm:text-base">
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className={`overflow-hidden rounded-sm border bg-black ${imageFrame}`}>
                <img
                  src={story.image}
                  alt={story.imageAlt}
                  className="block aspect-[2/1] w-full object-cover select-none"
                />
              </div>
            </div>
          )}

          {activeStory === 'amanda' && (
            <div className="tape-notes grid gap-6 md:grid-cols-2 md:items-center">
              <div className={`overflow-hidden rounded-sm border bg-black ${imageFrame}`}>
                <ImageCompareSlider
                  beforeSrc={amanda.trapImage}
                  beforeAlt="Amanda Young wearing the reverse bear trap"
                  beforeLabel="The Trap"
                  beforeClassName="object-center scale-[1.24] -translate-x-[2.5%] -translate-y-[11%]"
                  afterSrc={story.image}
                  afterAlt={story.imageAlt}
                  afterLabel="Testimony"
                  afterClassName="object-left"
                  initialPosition={50}
                />
              </div>
              <div className="space-y-4">
                {story.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-sm leading-relaxed sm:text-base">
                    {paragraph}
                  </p>
                ))}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onReturnToBathroom}
                    className={`inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current ${accent}`}
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    {amanda.returnLabel}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeStory === 'tapp' && (
            <div className="tape-notes space-y-4 text-left">
              {story.paragraphs.map((paragraph, index) => (
                <p key={index} className="text-sm leading-relaxed sm:text-base">
                  {paragraph}
                </p>
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        id="case-bathroom"
        aria-labelledby="bathroom-reveal-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="bathroom-reveal-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Bathroom Reveal
        </h2>
        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="bathroom-ending"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>
        <div id="bathroom-ending" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="tape-notes space-y-5 pt-2">
              <div className="space-y-4">
                {reveal.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-sm leading-relaxed sm:text-base">
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className={`overflow-hidden rounded-sm border bg-black ${imageFrame}`}>
                <img
                  src={reveal.image}
                  alt={reveal.imageAlt}
                  className="block aspect-[2/1] max-h-[480px] w-full object-cover select-none"
                />
              </div>
              <p className="text-sm leading-relaxed font-medium sm:text-base">
                {reveal.closing}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
