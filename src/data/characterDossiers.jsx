import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const DOSSIER_FILMS = {
  'saw-i': 'Saw I',
  'saw-ii': 'Saw II',
  'saw-iii': 'Saw III',
  'saw-iv': 'Saw IV',
  'saw-v': 'Saw V',
  'saw-vi': 'Saw VI',
  'saw-x': 'Saw X',
};

export const DOSSIER_CASES = {
  bathroom: {
    film: 'saw-i',
    title: 'The bathroom reveal',
    text: 'The tape Adam finds on Zep reveals that Zep was following instructions of his own. The man lying between Adam and Gordon then stands up. John had been in the room from the beginning.',
  },
  survivor: {
    film: 'saw-i',
    title: 'Amanda’s testimony',
    text: 'Amanda tells the police how she survived the Reverse Bear Trap. She credits the experience with changing her life. Her interview is the first account the audience hears directly from a survivor.',
  },
  monitors: {
    film: 'saw-ii',
    title: 'The footage and the safe',
    text: 'Eric sees Daniel inside the house on a monitor and assumes the feed is live. The footage was recorded earlier. Daniel is found in a safe at the police operation site, where John had told Eric to wait.',
  },
  daniel: {
    film: 'saw-ii',
    title: 'Why Amanda is in the house',
    text: 'Amanda appears to be a captive again, but John placed her in the house to keep Daniel alive. She is put in danger when Xavier forces her into a test. Later, she confronts Eric in the bathroom and locks him inside.',
  },
  adam: {
    film: 'saw-iii',
    title: 'Who came back for Adam',
    text: 'The flashbacks reveal that Amanda abducted Adam for the bathroom game. After John shut him inside, Amanda returned and killed him in what she believed was an act of mercy.',
  },
  gideon: {
    film: 'saw-iii',
    title: 'John and Amanda’s final test',
    text: 'John wants Amanda to let Lynn leave alive. Amanda shoots Lynn. Jeff shoots Amanda and then kills John. Lynn dies when John’s death triggers the device attached to her.',
    related: 'letter',
  },
  autopsy: {
    film: 'saw-iv',
    title: 'The autopsy recording',
    text: 'At John’s autopsy, the pathologists find a cassette inside his body. The recording tells Hoffman that the games will continue after John’s death.',
    related: 'hoffman',
  },
  hoffman: {
    film: 'saw-v',
    title: 'How John recruited Hoffman',
    text: 'Hoffman disguises the murder of his sister’s killer as a Jigsaw game. John recognizes the imitation and pressures Hoffman into working with him.',
  },
  easton: {
    film: 'saw-vi',
    title: 'William Easton’s decision',
    text: 'Before the games, insurance executive William Easton denied coverage for John’s experimental treatment. His own test forces him to decide whose lives to save.',
  },
  letter: {
    film: 'saw-vi',
    title: 'What Hoffman wrote to Amanda',
    text: 'Hoffman knew Amanda had encouraged Cecil to rob Jill’s clinic on the night Jill lost Gideon. He threatened to tell John unless Amanda killed Lynn. Saw III shows Amanda reading the letter. Saw VI reveals its contents.',
    related: 'gideon',
  },
  mexico: {
    film: 'saw-x',
    title: 'The clinic in Mexico',
    text: 'Between Saw I and Saw II, John travels to Mexico for an experimental treatment. Cecilia Pederson’s team stages the operation. John discovers the fraud and asks Amanda to help him confront the people behind it.',
  },
  gabriela: {
    film: 'saw-x',
    title: 'Amanda and Gabriela',
    text: 'Amanda recognizes her own struggle with addiction in Gabriela and asks John to delay her test. Gabriela survives, but Cecilia kills her before Amanda can take her to a hospital.',
  },
};

export const CHARACTER_DOSSIERS = {
  'tobin bell': {
    id: 'john-kramer',
    name: 'John Kramer',
    role: 'Jigsaw',
    identity: [
      ['Full name', 'John Kramer'],
      ['Alias', 'Jigsaw'],
      ['Occupation', 'Civil engineer and architect'],
      ['Age', '52 (Saw Wiki)'],
      ['Portrayed by', 'Tobin Bell'],
    ],
    cues: ['cassette-tapes', 'saw-i-bathroom', 'saw-ii-safe', 'saw-x-clinic', 'saw-iv-autopsy'],
    report: [
      {
        heading: 'Before Jigsaw',
        body: [
          'John worked as a civil engineer. His wife, Jill Tuck, lost their unborn son after a robbery at her clinic. Dr. Lawrence Gordon diagnosed John with cancer, and William Easton refused to cover an experimental treatment. John came to believe that facing death made him value life. He began imposing that belief on other people.',
        ],
        links: ['easton'],
      },
      {
        heading: 'Saw I',
        body: [
          'Adam and Dr. Gordon wake up chained in a bathroom. ',
          { cue: 'cassette-tapes', text: 'Cassette tapes' },
          ' tell them what they must do. Zep appears to be running the game until his own tape reveals that he is following orders. Then ',
          { cue: 'saw-i-bathroom', text: 'the man on the floor stands up' },
          '. John had been in the room since the game began.',
        ],
        links: ['bathroom'],
      },
      {
        heading: 'Saw II',
        body: [
          'John tells Detective Eric Matthews to stay and talk if he wants to see his son. Eric leaves to search a house he has only seen on a monitor. ',
          { cue: 'saw-ii-safe', text: 'Daniel was already in a safe' },
          ' at the police operation site. The footage Eric had been watching was recorded earlier.',
        ],
        links: ['monitors'],
      },
      {
        heading: 'Saw X',
        body: [
          'Between the first two films, John travels to Mexico for what he believes is a chance to treat his cancer. When he discovers ',
          { cue: 'saw-x-clinic', text: 'the operation was staged' },
          ', he brings Amanda in to confront Cecilia Pederson’s team. Cecilia pulls a local boy named Carlos into the game, and John tries to protect him.',
        ],
        links: ['mexico'],
      },
      {
        heading: 'Saw III–V · What John left behind',
        body: [
          'Jeff Denlon kills John at the Gideon Meatpacking Plant. In Saw IV, an autopsy turns up ',
          { cue: 'saw-iv-autopsy', text: 'a cassette inside his body' },
          ' with a message for Hoffman. Saw V explains how Hoffman entered the picture. He had already disguised a revenge killing as a Jigsaw crime when John recruited him.',
        ],
        links: ['gideon', 'autopsy', 'hoffman'],
        spoiler: true,
      },
    ],
  },
  'shawnee smith': {
    id: 'amanda-young',
    name: 'Amanda Young',
    role: 'Survivor and apprentice',
    identity: [
      ['Full name', 'Amanda Young'],
      ['Role', 'First Apprentice'],
      ['Test survived', 'Reverse Bear Trap'],
      ['Films', 'Saw I – III · VI · X'],
      ['Portrayed by', 'Shawnee Smith'],
    ],
    cues: ['reverse-bear-trap', 'amanda-adam', 'amanda-daniel', 'amanda-lynn', 'hoffman-letter'],
    report: [
      {
        heading: 'Saw I',
        body: [
          'Detective Eric Matthews framed Amanda on a drug charge. When the police interview her in Saw, they know her as the woman who survived the ',
          { cue: 'reverse-bear-trap', text: 'Reverse Bear Trap' },
          '. She tells them the experience helped her. A later flashback reveals that she went on to work with John and ',
          { cue: 'amanda-adam', text: 'abducted Adam' },
          ' for the bathroom game. She returned after John left him there and killed him, believing she was ending his suffering.',
        ],
        links: ['survivor', 'adam'],
      },
      {
        heading: 'Saw II',
        body: [
          'Amanda appears to be a captive again. Xavier forces her into a test, putting her in real danger. The reason she is in the house only becomes clear at the end. John asked her to ',
          { cue: 'amanda-daniel', text: 'keep Daniel alive' },
          '. Daniel is Eric’s son. When Eric reaches the bathroom looking for him, Amanda locks him inside.',
        ],
        links: ['daniel'],
      },
      {
        heading: 'Saw X',
        body: [
          'In Mexico, Amanda recognizes her own struggle with addiction in Gabriela. She asks John to delay Gabriela’s test. Gabriela survives, but Cecilia kills her before Amanda can take her to a hospital.',
        ],
        links: ['gabriela'],
      },
      {
        heading: 'Saw III and Saw VI · The letter',
        body: [
          'By Saw III, Amanda rigs games so that following the rules can still end in death. John’s final test asks her to ',
          { cue: 'amanda-lynn', text: 'let Lynn leave alive' },
          '. She reads ',
          { cue: 'hoffman-letter', text: 'Hoffman’s letter' },
          ' before shooting Lynn. Lynn’s husband Jeff then shoots Amanda. Saw VI reveals why she was under pressure. Hoffman threatened to tell John that Amanda had encouraged Cecil to rob Jill’s clinic unless she killed Lynn.',
        ],
        links: ['gideon', 'letter'],
        spoiler: true,
      },
    ],
  },
};

export function CaseLink({ caseId, isLight = false, children }) {
  const entry = DOSSIER_CASES[caseId];
  if (!entry) return null;
  const { film, title } = entry;
  const color = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#782E28] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28]'
    : 'border-stone-600 bg-[#1a1612] text-amber-100 hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28]';

  return (
    <Link
      to={`/movies/${film}#case-${caseId}`}
      aria-label={`Open ${DOSSIER_FILMS[film]} — ${title}`}
      className={`inline-flex min-h-9 items-center rounded border px-3 py-1.5 font-mono-saw text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${color}`}
    >
      {children ?? (
        <>
          {DOSSIER_FILMS[film]} · {title}
        </>
      )}{' '}
      <span className="ml-1.5" aria-hidden="true">
        ↗
      </span>
    </Link>
  );
}

export function FilmCaseEvents({ slug, isLight = false, isSaw6 = false }) {
  const { hash } = useLocation();
  const sectionRef = useRef(null);
  const events = Object.entries(DOSSIER_CASES).filter(([, event]) => event.film === slug);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (!target || !sectionRef.current?.contains(target)) return;

    const frame = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, slug]);

  if (!events.length) return null;

  return (
    <section ref={sectionRef} aria-label="Case events" className="space-y-4">
      <h3
        className={`font-cinzel text-xl font-bold ${
          isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
        }`}
      >
        KEY CASE FILES &amp; REVEALS
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {events.map(([id, event]) => {
          const isTargeted = hash === `#case-${id}`;
          return (
            <article
              key={id}
              id={`case-${id}`}
              tabIndex={-1}
              className={`scroll-mt-36 space-y-3 rounded-lg border-2 p-5 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${
                isTargeted
                  ? isLight
                    ? 'border-[#782E28] bg-[#FAF6E8] ring-2 ring-[#782E28]/40 shadow-lg'
                    : 'border-amber-500 bg-[#1a140b] ring-2 ring-amber-500/40 shadow-[0_0_25px_rgba(245,158,11,0.2)]'
                  : isLight
                    ? 'border-[#B5B398] bg-[#FAF6E8]'
                    : isSaw6
                      ? 'border-[#5c1b07] bg-[#240801]/90'
                      : 'border-[#243824] bg-[#0a130a]/90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4
                  className={`font-cinzel text-base sm:text-lg font-bold ${
                    isLight ? 'text-[#782E28]' : 'text-amber-200'
                  }`}
                >
                  {event.title}
                </h4>
                <span className="px-2 py-0.5 rounded bg-[#782E28] text-[#FAF6E8] font-mono-saw text-[10px] font-bold uppercase">
                  {DOSSIER_FILMS[event.film]}
                </span>
              </div>
              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isLight ? 'text-[#211D19]' : 'text-[#d5dfd2]'
                }`}
              >
                {event.text}
              </p>
              {event.related && (
                <div className="pt-1">
                  <CaseLink caseId={event.related} isLight={isLight} />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
