import React from 'react';
import { SAW_I_CASE } from '../data/sawICase';

export default function SawICaseNarrative({ isLight, activeStory, setActiveStory, endingRevealed, setEndingRevealed }) {
  const stories = SAW_I_CASE.outside;
  const story = stories.find(({ id }) => id === activeStory);
  const surface = isLight ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]' : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';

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
      <section id="outside-the-bathroom" aria-labelledby="outside-the-bathroom-title" className={`relative scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}>
        <span id="case-survivor" className="absolute top-0 scroll-mt-20" />
        <h2 id="outside-the-bathroom-title" tabIndex={-1} className="font-cinzel text-xl font-bold sm:text-2xl">Outside the Bathroom</h2>
        <div role="tablist" aria-labelledby="outside-the-bathroom-title" className={`flex flex-wrap gap-x-4 border-b ${isLight ? 'border-[#B5B398]' : 'border-[#243824]'}`}>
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
              className={`cursor-pointer border-b-2 px-1 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${id === activeStory ? 'border-[#9e352d]' : 'border-transparent opacity-75 hover:opacity-100'}`}
            >
              {title}
            </button>
          ))}
        </div>
        <div id="saw-i-story" role="tabpanel" aria-labelledby={`saw-i-tab-${activeStory}`} tabIndex={0}>
          <p className="max-w-prose text-sm leading-relaxed sm:text-base">{story.text}</p>
        </div>
      </section>

      <section id="case-bathroom" aria-labelledby="bathroom-reveal-title" className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}>
        <h2 id="bathroom-reveal-title" className="font-cinzel text-xl font-bold sm:text-2xl">The Bathroom Reveal</h2>
        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="bathroom-ending"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>
        <div id="bathroom-ending" hidden={!endingRevealed}>
          {endingRevealed && (
            <ol className="list-decimal space-y-3 pl-5">
              {SAW_I_CASE.reveal.map(({ title, text }) => (
                <li key={title} className="max-w-prose text-sm leading-relaxed sm:text-base"><strong>{title}</strong> {text}</li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
