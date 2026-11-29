import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const DOSSIER_FILMS = {
  'saw-i': 'Saw I',
  'saw-ii': 'Saw II',
  'saw-iii': 'Saw III',
  'saw-iv': 'Saw IV',
  'saw-v': 'Saw V',
  'saw-vi': 'Saw VI',
  'saw-vii': 'Saw 3D',
  'jigsaw': 'Jigsaw',
  'saw-x': 'Saw X',
  'spiral': 'Spiral',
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

/**
 * Clickable inline film reference rendered in italic with a distinct accent color.
 */
export function FilmLink({ slug, children }) {
  return (
    <Link
      to={`/movies/${slug}`}
      title={`Go to ${DOSSIER_FILMS[slug] || children} page`}
      className="italic font-semibold text-[#782A25] dark:text-[#D68F83] hover:underline underline-offset-4 transition-colors duration-150"
    >
      {children}
    </Link>
  );
}

/**
 * Parses markdown-style inline formatting:
 * - [[Label|film-slug]] -> <FilmLink slug="film-slug">Label</FilmLink>
 * - **bold** -> <strong>bold</strong>
 * - *italic* -> <em>italic</em>
 */
export function renderRichText(text, isLight = false) {
  if (!text) return null;
  const pattern = /(\[\[[^[\]]+\|[^[\]]+\]\]|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(pattern);

  return parts.map((token, idx) => {
    if (!token) return null;

    if (token.startsWith('[[') && token.endsWith(']]')) {
      const inner = token.slice(2, -2);
      const [label, slug] = inner.split('|');
      return (
        <FilmLink key={idx} slug={slug} isLight={isLight}>
          {label}
        </FilmLink>
      );
    }

    if (token.startsWith('**') && token.endsWith('**')) {
      const content = token.slice(2, -2);
      return (
        <strong
          key={idx}
          className="font-bold text-[#211D19] dark:text-[#EFE7D8]"
        >
          {renderRichText(content, isLight)}
        </strong>
      );
    }

    if (token.startsWith('*') && token.endsWith('*')) {
      const content = token.slice(1, -1);
      return (
        <em
          key={idx}
          className="italic text-[#211D19] dark:text-[#EFE7D8]"
        >
          {renderRichText(content, isLight)}
        </em>
      );
    }

    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export const MAIN_DOSSIER_LINKS = [
  { actorKey: 'tobin bell', slug: 'john-kramer', lookupMovieId: 176, code: '01', name: 'John Kramer', tag: 'Jigsaw' },
  { actorKey: 'shawnee smith', slug: 'amanda-young', lookupMovieId: 176, code: '02', name: 'Amanda Young', tag: 'First Apprentice' },
  { actorKey: 'cary elwes', slug: 'lawrence-gordon', lookupMovieId: 176, code: '03', name: 'Dr. Lawrence Gordon', tag: 'Secret Apprentice' },
  { actorKey: 'costas mandylor', slug: 'mark-hoffman', lookupMovieId: 663, code: '04', name: 'Mark Hoffman', tag: 'Successor' },
  { actorKey: 'betsy russell', slug: 'jill-tuck', lookupMovieId: 663, code: '05', name: 'Jill Tuck', tag: 'Executor' },
  { actorKey: 'donnie wahlberg', slug: 'eric-matthews', lookupMovieId: 215, code: '06', name: 'Eric Matthews', tag: 'Detective' },
  { actorKey: 'erik knudsen', slug: 'daniel-matthews', lookupMovieId: 215, code: '07', name: 'Daniel Matthews', tag: 'The Nerve Gas House' },
  { actorKey: 'chris rock', slug: 'zeke-banks', lookupMovieId: 602734, code: '08', name: 'Zeke Banks', tag: 'Spiral Detective' },
];

export const CHARACTER_DOSSIERS = {
  'tobin bell': {
    id: 'john-kramer',
    lookupMovieId: 176,
    actorName: 'Tobin Bell',
    defaultProfilePath: '/wyyfG5Pml4G1Y3Aw873LIe32wsl.jpg',
    fileNumber: 'FILE № 01',
    status: 'DECEASED',
    name: 'John Kramer',
    titleDisplay: 'John Kramer',
    subtitleDisplay: 'Jigsaw',
    role: 'The Jigsaw Killer',
    quote: 'Those who don\'t appreciate life do not deserve life.',
    identity: [
      ['Also known as', 'Jigsaw, The Jigsaw Killer'],
      ['Occupation', 'Civil engineer, founder of the Urban Renewal Group'],
      ['Spouse', 'Jill Tuck (divorced)'],
      ['Apprentices', 'Amanda Young, Mark Hoffman, Logan Nelson, Dr. Lawrence Gordon'],
      ['Death', 'Throat slashed by Jeff Denlon at the Gideon Meatpacking Plant'],
      ['Portrayed by', 'Tobin Bell'],
      [
        'Appears in',
        '[[Saw|saw-i]], [[Saw II|saw-ii]], [[Saw III|saw-iii]], [[Saw IV|saw-iv]], [[Saw V|saw-v]], [[Saw VI|saw-vi]], [[Saw 3D|saw-vii]], [[Jigsaw|jigsaw]], [[Saw X|saw-x]]',
      ],
    ],
    sections: [
      {
        id: 'before-jigsaw',
        part: 'PART I',
        heading: 'Before Jigsaw',
        paragraphs: [
          'John was a successful civil engineer. With his friend and lawyer **Art Blank**, he founded the **Urban Renewal Group**, an organization that built homes for people in need under the motto *"Four walls build a home."* His first building was the **Gideon Meatpacking Plant**, which would later become the center of his story.',
          'He encouraged his wife, **Jill Tuck**, to open the **Homeward Bound Clinic**, a recovery center for drug addicts. When Jill became pregnant, John planned everything carefully. He wanted their son to be born in the Chinese **Year of the Pig**, and he named him after his first building: **Gideon**. [[Saw IV|saw-iv]] shows him handcrafting a crib and a wooden ventriloquist puppet for his unborn son. That puppet would later become **Billy**, the face of Jigsaw.',
        ],
      },
      {
        id: 'loss-of-gideon',
        part: 'PART I',
        heading: 'The Loss of Gideon',
        sublabel: 'HOMEWARD BOUND CLINIC',
        paragraphs: [
          'When Jill was seven months pregnant, a clinic patient named **Cecil Adams** robbed the clinic to steal methadone. As he fled, he slammed a door into Jill\'s stomach, and she lost the baby. [[Saw VI|saw-vi]] reveals something John never knew: the person who pushed Cecil into the robbery was his girlfriend, **Amanda Young**.',
          'As [[Saw IV|saw-iv]] shows, Gideon\'s death sent John into a deep depression. He withdrew from his work and from his wife, and eventually he and Jill divorced.',
        ],
      },
      {
        id: 'diagnosis-and-suicide',
        part: 'PART II',
        heading: 'Diagnosis and Suicide Attempt',
        paragraphs: [
          'Soon after, oncologist **Dr. Lawrence Gordon** diagnosed John with **colon cancer** and an **inoperable frontal lobe tumor**. [[Jigsaw|jigsaw]] later reveals that a resident doctor, **Logan Nelson**, had mixed up John\'s X-rays with another patient\'s at an earlier visit. Because of that mistake, the diagnosis came too late and the cancer could no longer be treated.',
          'His last hope was an experimental gene therapy being developed in Norway. In [[Saw VI|saw-vi]], we learn that his insurance company, **Umbrella Health**, and its executive **William Easton** refused to cover it, citing his age and his low chance of recovery.',
          '[[Saw II|saw-ii]] shows what came next. In despair, John tried to kill himself by driving his car off a cliff, but he survived. As he crawled out of the wreck, he pulled a jagged piece of metal out of his own body. In that moment he realized he had only learned to value life once death was right in front of him. He decided to spend the time he had left **testing other people\'s will to live** by putting them in that same position.',
        ],
      },
      {
        id: 'philosophy',
        part: 'PART III',
        heading: 'His Philosophy: "I Am Not a Murderer"',
        paragraphs: [
          'John never saw himself as a killer. To him, murder was distasteful. He believed he was only offering people a **choice**. Every game had a way out, and if someone died, that was their own decision.',
        ],
        bullets: [
          '**The puzzle piece:** He cut a jigsaw-shaped piece of skin from those who failed his games. It stood for the missing piece in them, the survival instinct. This is why the press called him "Jigsaw."',
          '**His targets:** Addicts and suicidal people who took their lives for granted, as well as liars, frauds and corrupt officials who harmed others.',
          '**His rules:** A game must never come from anger or revenge, and everyone has to follow the rules, including his apprentices.',
          '**The Darwin comparison:** He explained his beliefs through the idea of survival of the fittest.',
        ],
        afterParagraphs: [
          'He was also clearly a hypocrite. He had no problem forcing victims to kill each other, as when he ordered Dr. Gordon to kill Adam. Some of his games were also **personal**: Cecil, William Easton and the con artists in [[Saw X|saw-x]] had all directly harmed John himself.',
        ],
      },
      {
        id: 'early-games-apprentices',
        part: 'PART IV',
        heading: 'Early Games and Apprentices',
        paragraphs: [
          '**The first victim, Cecil:** In [[Saw IV|saw-iv]], we see John abduct Cecil at a Year of the Pig festival while wearing a pig mask. He strapped Cecil to a chair facing a row of knives, and the only way to break free was to press his face into the blades. Cecil got loose but died after lunging at John and falling into razor wire. When Jill read about Cecil\'s death in the newspaper, she went to John\'s workshop and discovered the truth.',
          '**The barn game and Logan:** [[Jigsaw|jigsaw]] takes us back to one of John\'s first large games, held in a closed-down pig farm that belonged to Jill\'s family. One of the victims was Logan, the man who had mixed up John\'s X-rays. When John saw that Logan was about to die because of an "error" in the game, he saved him, stitched up his wounds himself and made him his first apprentice.',
          '**Mark Hoffman:** [[Saw V|saw-v]] explains how Detective Hoffman, who was working the Jigsaw case, killed his sister\'s murderer **Seth Baxter** and made it look like a Jigsaw killing. John found out, abducted Hoffman and gave him a choice: be exposed or become his apprentice. Hoffman chose the second.',
          '**Amanda Young:** In the original [[Saw|saw-i]], John tests Amanda with the infamous **Reverse Bear Trap**. After she survived, he waited for her at home and made her his apprentice. [[Saw VI|saw-vi]] shows him presenting her to Jill as a "lost soul" he had saved, never knowing that Amanda was the one who talked Cecil into the robbery.',
          '**Dr. Lawrence Gordon:** [[Saw 3D|saw-vii]] reveals that after Gordon cut off his foot and escaped the bathroom, John found him, treated him and fitted him with a prosthetic. Gordon became his most secret apprentice and spent the following years performing surgeries for the traps.',
        ],
      },
      {
        id: 'bathroom-game',
        part: 'PART V',
        heading: 'The Bathroom Game',
        paragraphs: [
          'Jigsaw\'s most famous game, seen in the original [[Saw|saw-i]], chained photographer **Adam Stanheight** and **Dr. Gordon** in a filthy underground bathroom. Gordon had until six o\'clock to kill Adam, or his wife and daughter would die. In the middle of the room lay what looked like the body of a man who had shot himself in the head.',
          'That "body" was John himself. Using a drug that slowed his heart rate, he lay perfectly still and watched the entire game. After Gordon cut off his foot and escaped, John stood up, left Adam in the dark and spoke his legendary line: **"Game Over."**',
          'Earlier in the same film, Detectives **Tapp** and **Sing** raided John\'s hideout. John slashed Tapp\'s throat as he escaped, and Sing was killed by a shotgun trap.',
        ],
      },
      {
        id: 'mexico-scam',
        part: 'PART VI',
        heading: 'Mexico: Jigsaw Gets Scammed',
        paragraphs: [
          '[[Saw X|saw-x]] is set between the first two films. At a support group, John heard about **Cecilia Pederson**\'s experimental cancer treatment in Mexico. He handed over his savings and underwent surgery, only to discover that it was a complete fraud. The surgery was fake, and the "doctors" were a gang that preyed on terminally ill patients.',
          'This time John built a game around the people who had conned **him**, with Amanda and Hoffman helping. Partway through, Cecilia turned the tables and trapped John and Amanda. But John had planned for that too, and in the end it was Cecilia who ended up in the trap. [[Saw X|saw-x]] shows John at his most human and vulnerable.',
        ],
      },
      {
        id: 'nerve-gas-house',
        part: 'PART VII',
        heading: 'The Nerve Gas House and Eric Matthews',
        paragraphs: [
          'In [[Saw II|saw-ii]], John\'s next major target is **Eric Matthews**, a corrupt detective who planted evidence to put innocent people in prison. John locked seven of the people Eric had framed inside a house slowly filling with deadly nerve gas. Eric\'s son **Daniel** was also inside, along with **Amanda**, who posed as a victim to watch the game from within.',
          'When the police raided John\'s steel mill hideout, he surrendered calmly. He gave Eric one rule: sit and talk with him for two hours. Eric, who believed he was watching his son live on the monitors, broke down, beat John and forced him to lead him to the house. That was exactly John\'s plan. The footage was prerecorded, and Daniel was safe the whole time inside a safe in the same building. At the house, Amanda was waiting for Eric.',
        ],
      },
      {
        id: 'final-game-death',
        part: 'PART VIII',
        heading: 'The Final Game and His Death',
        paragraphs: [
          'In [[Saw III|saw-iii]], the cancer has left John bedridden at the Gideon Meatpacking Plant, where he prepares his final games. He had learned that Amanda was building traps that gave her victims no chance at all, so he decided to **test her one last time**.',
          'The game centered on **Jeff Denlon**, a man consumed by revenge after a drunk driver killed his son. Jeff\'s wife, **Dr. Lynn Denlon**, was fitted with an explosive collar linked to John\'s heart monitor: if John died, Lynn would die too. Lynn performed brain surgery on him right there in the plant, cutting open his skull. Amanda had no idea that she was the one really being tested, to see whether she would follow the rules and let Lynn go.',
          'Amanda refused to free Lynn and shot her, and Jeff shot Amanda. As Amanda died, John said "Game Over." Then he gave Jeff his final test: forgive or kill. Jeff said "I forgive you" and slashed John\'s throat with a power saw. John died, the collar went off and Lynn died with him. A final tape revealed that Jeff\'s daughter was still trapped somewhere.',
          '[[Saw IV|saw-iv]] opens with John\'s autopsy, where a **wax-covered tape** is found in his stomach. On it, John warns that the games will continue after his death and that Hoffman will be tested too.',
        ],
      },
      {
        id: 'legacy',
        part: 'PART IX',
        heading: 'After Death: The Legacy',
        paragraphs: [
          'John had planned games that would continue for years after he was gone.',
        ],
        bullets: [
          'In [[Saw IV|saw-iv]] and [[Saw V|saw-v]], **Hoffman** takes over the games but increasingly ignores John\'s rule of always giving victims a chance.',
          'In [[Saw VI|saw-vi]], **Jill** inherits a **black box** from John through his lawyer. Inside are William Easton\'s game and instructions to test Hoffman.',
          '[[Saw 3D|saw-vii]] reveals that John left a video asking Dr. Gordon to protect Jill after his death. Gordon ends the saga where it began by chaining Hoffman in the bathroom.',
          'In [[Jigsaw|jigsaw]], set ten years later, **Logan Nelson** digs up John\'s grave and swaps his body with another man\'s, creating the illusion that Jigsaw has returned.',
          'In [[Spiral|spiral]], the Jigsaw legend inspires a **copycat** who targets corrupt police officers.',
        ],
        afterParagraphs: [
          'For all the horror he caused, John was kind to those who survived. He treated Gordon and Logan, saw Amanda almost as a daughter, and tried to protect Jill even after his death. That contradiction is what makes him the most complex figure in the Saw series: a teacher of life lessons and a serial killer at the same time.',
        ],
      },
    ],
    trivia: [
      'Tobin Bell is the only actor to film new scenes for **every** Saw movie.',
      'John\'s car is a 1977 **Oldsmobile Ninety-Eight**.',
      'The **pig mask** is a nod to the Year of the Pig, when Gideon was supposed to be born.',
      'According to director Darren Lynn Bousman, John began questioning his methods near the end of his life. He realized he would be remembered as a killer, not as someone who changed lives.',
    ],
  },

  'shawnee smith': {
    id: 'amanda-young',
    lookupMovieId: 176,
    actorName: 'Shawnee Smith',
    defaultProfilePath: '/o3Hq4Wjsn3vZaZE9jDPOlIt56X3.jpg',
    fileNumber: 'FILE № 02',
    status: 'DECEASED',
    name: 'Amanda Young',
    titleDisplay: 'Amanda Young',
    subtitleDisplay: 'The First Apprentice',
    role: 'Jigsaw\'s First Apprentice & Survivor',
    quote: 'I found myself a father... a leader... a teacher.',
    identity: [
      ['Nickname', 'Mandy'],
      ['Role', 'Jigsaw\'s first apprentice, the first person to win one of his games'],
      ['Signature trap', 'The Reverse Bear Trap'],
      ['Connections', 'John Kramer, Cecil Adams, Mark Hoffman, Eric Matthews'],
      ['Death', 'Shot in the throat by Jeff Denlon at the Gideon Meatpacking Plant'],
      ['Portrayed by', 'Shawnee Smith'],
      [
        'Appears in',
        '[[Saw|saw-i]], [[Saw II|saw-ii]], [[Saw III|saw-iii]], [[Saw IV|saw-iv]], [[Saw V|saw-v]], [[Saw VI|saw-vi]], [[Saw 3D|saw-vii]], [[Saw X|saw-x]]',
      ],
    ],
    sections: [
      {
        id: 'background',
        part: 'PART I',
        heading: 'Background',
        paragraphs: [
          'Very little is known about Amanda\'s childhood. According to a deleted scene, her abusive father used to lock her in a dark closet for hours.',
          'As an adult, she was arrested on a drug charge by the corrupt detective **Eric Matthews**. Amanda was innocent, but Eric planted the evidence. [[Saw II|saw-ii]] reveals that she wasn\'t an addict before prison. **Her heroin addiction started behind bars.**',
        ],
      },
      {
        id: 'gideons-death',
        part: 'PART I',
        heading: 'Her Secret Role in Gideon\'s Death',
        sublabel: 'HOMEWARD BOUND CLINIC',
        paragraphs: [
          'After her release, Amanda became a patient at **Jill Tuck**\'s **Homeward Bound Clinic**. There she met **Cecil Adams**, and the two started dating. Jill did everything she could to help her, but eventually gave up and called her a "lost soul."',
          '[[Saw VI|saw-vi]] shows what happened one night when Amanda was in severe withdrawal. She convinced Cecil to rob the clinic for methadone. Cecil wanted to back out at the last moment, but Amanda pushed him into it. During the robbery, Cecil slammed a door into the stomach of a seven-months-pregnant Jill, and she lost her baby, **Gideon**. Amanda watched from her hiding spot and ran.',
          'This secret shaped Amanda\'s whole story. She was part of the event that destroyed John\'s life, and **John never found out.**',
        ],
      },
      {
        id: 'reverse-bear-trap',
        part: 'PART II',
        heading: 'The Reverse Bear Trap',
        paragraphs: [
          'In the original [[Saw|saw-i]], Jigsaw abducts Amanda and straps a mechanical device hooked into her jaws to her head: the infamous **Reverse Bear Trap**. A puppet on a TV screen tells her she has 60 seconds. The key is inside the stomach of her apparently dead cellmate, **Donnie Greco**.',
          'Donnie wasn\'t actually dead, only drugged. Amanda grabbed a knife, cut him open, dug the key out of his stomach and unlocked the trap with seconds to spare. That made her the **first person to win a Jigsaw game by playing by the rules**.',
          'Later in the film, we see her give a statement to the police. When Detective Tapp asks whether she is grateful to Jigsaw, she says through tears, **"He helped me."**',
        ],
      },
      {
        id: 'becoming-apprentice',
        part: 'PART III',
        heading: 'Becoming an Apprentice',
        paragraphs: [
          '[[Saw III|saw-iii]] shows what happened after her police statement. When she got home, John was waiting inside: *"Don\'t be afraid. Your life has just begun."*',
          'Her fragile state of mind, and the fact that for the first time someone seemed to truly care about her, quickly bound Amanda to John. Through a kind of baptism ceremony, she adopted his beliefs. In [[Saw VI|saw-vi]], John brings her to Jill and presents her as a "lost soul" he has saved. Amanda had beaten her addiction, but she began harming herself to cope with her pain.',
          '**The bathroom game:** In the original [[Saw|saw-i]], her first task is to abduct photographer **Adam Stanheight** in a pig mask and chain him in the bathroom. [[Saw III|saw-iii]] reveals what happened next. After the game, Adam\'s ghost haunted her nightmares, so she secretly went back to the bathroom and smothered him with a plastic bag as an act of "mercy." It only deepened her guilt and her self-harm.',
          '**Mexico:** In [[Saw X|saw-x]], Amanda helps John after he is conned by a fake cancer treatment in Mexico, and they build the game together. We also see her feel sorry for some of the victims and start to question John\'s methods.',
        ],
      },
      {
        id: 'nerve-gas-house',
        part: 'PART IV',
        heading: 'The Nerve Gas House',
        paragraphs: [
          'Amanda\'s biggest role comes in [[Saw II|saw-ii]], in the game John designed to test Eric Matthews. She was locked in a house with the people Eric had framed, and everyone assumed she was just another victim. In reality she was watching the game from inside and protecting Eric\'s son, **Daniel**.',
          'The game put her through hell. Xavier threw her into a pit filled with thousands of used syringes. Laura died in her arms. Eventually she and Daniel fled to the same bathroom where it all began.',
          'They were the only two left alive. At that point Amanda dropped the act: she knocked Daniel out, took him to John and waited in the bathroom for Eric. After chaining him up, she revealed the truth on a recorded tape: **she would be John\'s successor, and Eric was her first test subject.** As she shut the door, she said the line: **"Game Over."**',
          'But instead of triumph came a breakdown. [[Saw III|saw-iii]] shows that Eric broke his own foot to escape the chain and attacked her in the tunnels. Amanda left him for dead. [[Saw IV|saw-iv]] later reveals that Hoffman found Eric and held him captive.',
        ],
      },
      {
        id: 'downfall',
        part: 'PART V',
        heading: 'The Downfall: Breaking the Rules',
        paragraphs: [
          'With their identities exposed, John and Amanda had to go into hiding. Cut off from the world, Amanda\'s dependence on John turned into obsession. At the same time, she stopped believing that people could really change.',
          'In [[Saw III|saw-iii]], with John too sick to work, Amanda starts building the games herself, but she designs them so that there is **no way out**:',
        ],
        bullets: [
          '**Troy:** He was chained up in a classroom. Even if he tore himself free, the door had been welded shut, and the bomb went off anyway.',
          '**Detective Allison Kerry:** She pulled the key out of a jar of acid and unlocked her trap, but the lock had been made useless. Amanda watched as the trap tore her ribcage apart.',
        ],
        afterParagraphs: [
          'John found out. He realized the successor he had chosen had become dangerous, and he decided to **test her one last time**.',
        ],
      },
      {
        id: 'rivalry-hoffman',
        part: 'PART VI',
        heading: 'The Rivalry with Hoffman',
        paragraphs: [
          'Amanda was jealous of anyone who shared John\'s attention, and she and **Mark Hoffman** couldn\'t stand each other. In a scene from [[Saw VI|saw-vi]], Hoffman mocks the scars on her arms, saying he has always valued his life. Amanda fires back: "Get used to me, because you\'re not getting rid of me."',
          'Hoffman knew something about Amanda that no one else did: her role in the robbery that led to Gideon\'s death. He would use it to blackmail her.',
        ],
      },
      {
        id: 'final-game-death',
        part: 'PART VII',
        heading: 'The Final Game and Her Death',
        paragraphs: [
          'In [[Saw III|saw-iii]], Amanda\'s job in John\'s last game is to abduct **Dr. Lynn Denlon** and lock an explosive collar around her neck. Lynn is told she will go free as long as John stays alive. What Amanda didn\'t know was that John\'s instructions to Lynn were also meant for **her**. Amanda was the one being tested.',
          'Over the course of the game, Amanda lost control. During the surgery, a delirious John mistook Lynn for Jill and told her he loved her, and Amanda attacked Lynn out of jealousy. She cut herself again.',
          'Then she opened the letter John told her he had left for her. [[Saw VI|saw-vi]] reveals that it was actually from **Hoffman**. He knew about the robbery and threatened to tell John everything unless she killed Lynn. In revenge, Amanda went to Jeff\'s daughter **Corbett** and warned her not to trust the person who would rescue her, hoping to expose Hoffman.',
          'In the final scene, John ordered her to free Lynn. Amanda refused. John told her he knew about Eric Matthews and about the victims she had given no chance, and that he forgave her. Amanda screamed that he was a murderer too and that nobody ever changes. Then Lynn\'s husband **Jeff** appeared at the door. As Lynn ran toward him, Amanda shot her in the back, and Jeff shot Amanda in the throat.',
          'As she lay dying, John told her the truth: she was the one who had been tested all along, to see whether she could save a life. Amanda died heartbroken, and John ended her test with the familiar words: **"Game Over."**',
        ],
      },
      {
        id: 'personality',
        part: 'PART VIII',
        heading: 'Personality',
        paragraphs: [
          'Amanda is often seen as the most tragic character in the series. Before Jigsaw, she would do anything to feed her addiction and didn\'t care about herself. After her game, she beat her addiction, changed how she looked and saw John as both a teacher and a father.',
          'But she never really believed in his philosophy. She didn\'t believe people could change. She only believed in John. That is why her jealousy, impulsiveness and cycle of self-harm slowly turned her into a killer. Critics often call her a symbol of **Stockholm syndrome**.',
        ],
      },
    ],
    trivia: [
      'Shawnee Smith insisted that Amanda\'s self-harm scene be included in the film. The script had only hinted at it.',
      'Chronologically, Amanda is the first apprentice to use the line "Game Over."',
      '[[Jigsaw|jigsaw]] is the only main film she doesn\'t appear in.',
      'Whether she was the "first survivor" is debated, since Logan Nelson survived a game before her. Amanda is the first person to survive by **winning** her game.',
      'She appears in the video game Dead by Daylight as the killer **"The Pig."**',
      'She shares a last name with Timothy Young, but they aren\'t related.',
    ],
  },

  'cary elwes': {
    id: 'lawrence-gordon',
    lookupMovieId: 176,
    actorName: 'Cary Elwes',
    defaultProfilePath: '/9UszBdQJ9PmyBydIeIBxlStozhW.jpg',
    fileNumber: 'FILE № 03',
    status: 'SURVIVOR // EXECUTOR',
    name: 'Dr. Lawrence Gordon',
    titleDisplay: 'Dr. Lawrence Gordon',
    subtitleDisplay: 'The Secret Accomplice',
    role: 'Survivor & Jigsaw\'s Secret Apprentice',
    quote: 'Smoking is only poisonous when it ends in bloodshed.',
    identity: [
      ['Occupation', 'Oncologist at Angel of Mercy Hospital'],
      ['Role', 'Survivor of the bathroom game, Jigsaw\'s secret apprentice'],
      ['Family', 'Alison Gordon (wife), Diana Gordon (daughter)'],
      ['Connections', 'John Kramer, Adam Stanheight, Zep Hindle, Mark Hoffman, Jill Tuck'],
      ['Signature moment', 'Sawing off his own foot to escape'],
      ['Portrayed by', 'Cary Elwes'],
      ['Appears in', '[[Saw|saw-i]], [[Saw 3D|saw-vii]]'],
    ],
    sections: [
      {
        id: 'before-the-game',
        part: 'PART I',
        heading: 'Before the Game',
        paragraphs: [
          'Lawrence Gordon was a successful oncologist at **Angel of Mercy Hospital**. He lived with his wife, **Alison**, and their young daughter, **Diana**. His marriage was cold, however, and he was secretly having an affair with one of his medical students, **Carla**.',
          'At work he was known for being detached. In the original [[Saw|saw-i]], we see him lead students through a hospital round and refer to one of his cancer patients only as "the patient," until the orderly **Zep Hindle** interrupts to remind him the man is a person. That patient was **John Kramer**. Gordon was the doctor who had told John he had an inoperable brain tumor.',
        ],
      },
      {
        id: 'the-penlight',
        part: 'PART I',
        heading: 'The Penlight',
        sublabel: 'INITIAL SUSPECT',
        paragraphs: [
          'John saw Gordon as someone who delivered death sentences every day without valuing life himself. Gordon\'s penlight ended up at the scene of one of Jigsaw\'s murders. In the original [[Saw|saw-i]], Detectives **Tapp** and **Sing** bring him in for questioning, and though he has an alibi, he becomes a suspect. [[Saw V|saw-v]] later reveals that John gave the penlight to Hoffman, who planted it.',
          'After Sing\'s death, Tapp became obsessed with proving Gordon was Jigsaw and hired photographer **Adam Stanheight** to spy on him.',
        ],
      },
      {
        id: 'bathroom-game',
        part: 'PART II',
        heading: 'The Bathroom Game',
        paragraphs: [
          'The original [[Saw|saw-i]] opens with Gordon waking up chained by the ankle to a pipe in a filthy underground bathroom. Across the room is Adam, chained the same way. Between them lies a man in a pool of blood, holding a gun and a tape recorder.',
          'Gordon\'s tape gave him a horrible task: kill Adam by six o\'clock, or his wife and daughter would die and he would be left to rot. Meanwhile, Zep, who had been poisoned by Jigsaw and forced to play his own part, was holding Alison and Diana hostage at gunpoint in their home.',
          'The two men searched the room for clues. They found hacksaws too weak to cut through the chains, and Gordon realized the saws were meant for their feet. As the game went on, their secrets came out: Adam\'s spying, Gordon\'s affair and the fact that Tapp was watching them both.',
        ],
      },
      {
        id: 'game-over',
        part: 'PART III',
        heading: '"Game Over"',
        paragraphs: [
          'When the clock passed six, Gordon heard gunshots and his family screaming over the phone. Desperate, he used the hacksaw to cut off his own foot. He then took the revolver from the "dead" man and shot Adam with the single bullet he\'d been given.',
          'Zep entered to kill Gordon for failing, but Adam had only been hit in the shoulder and beat Zep to death. Gordon promised to get help and crawled out of the room.',
          'Then came the twist: the body in the middle of the floor stood up. It was John Kramer, who had been watching the whole time. He left Adam chained in the dark with the words **"Game Over."** Alison and Diana survived.',
        ],
      },
      {
        id: 'saved-by-jigsaw',
        part: 'PART IV',
        heading: 'Saved by Jigsaw',
        paragraphs: [
          '[[Saw 3D|saw-vii]] reveals what happened to Gordon after he crawled out of the bathroom. In the tunnels, he pressed his bleeding stump against a scalding steam pipe to cauterize it and passed out from the pain.',
          'John found him by following his blood trail. As he dragged Gordon away, Gordon briefly woke up and saw his former patient smiling at him and congratulating him for surviving. John treated his wound and fitted him with a prosthetic foot. Grateful and changed, Gordon agreed to become his most secret apprentice.',
        ],
      },
      {
        id: 'secret-apprentice',
        part: 'PART V',
        heading: 'The Secret Apprentice',
        paragraphs: [
          'For years, no one knew Gordon was working with Jigsaw, not even the other apprentices. [[Saw 3D|saw-vii]] reveals that his medical skills made many of John\'s traps possible:',
        ],
        bullets: [
          'He surgically placed the key behind **Michael Marks**\' eye for the Death Mask trap seen in [[Saw II|saw-ii]].',
          'He stitched shut **Art Blank**\'s mouth and **Trevor**\'s eyes for their game in [[Saw IV|saw-iv]].',
          'He suggested that John use **Dr. Lynn Denlon**, his former colleague, in the final game in [[Saw III|saw-iii]], because of her surgical skills.',
        ],
        afterParagraphs: [
          'Before his death, John left Gordon a video in a black box with one last request: watch over **Jill Tuck** and act if anything happened to her.',
        ],
      },
      {
        id: 'ending-the-saga',
        part: 'PART VI',
        heading: 'Ending the Saga',
        paragraphs: [
          'In [[Saw 3D|saw-vii]], Gordon shows up at a Jigsaw survivors\' support group led by **Bobby Dagen**. He tells the others that he was able to move on with his life.',
          'After Hoffman kills Jill at the police station, Gordon carries out John\'s final wish. As Hoffman tries to escape, three figures in pig masks attack him, and one of them is Gordon. They drag Hoffman back to the bathroom where Gordon\'s own game took place, chain him to the same pipe and throw the hacksaw out of reach. Gordon shuts the door with the words **"Game Over,"** closing the saga where it began.',
        ],
      },
      {
        id: 'personality',
        part: 'PART VII',
        heading: 'Personality',
        paragraphs: [
          'In the original [[Saw|saw-i]], Gordon is cold, rational and emotionally distant from his patients and his family. Under pressure, that calm control breaks down and turns into desperation, ending in the most extreme act of the series.',
          'Surviving the bathroom changed him. He learned to value his life the way John wanted, but he also came to believe in John completely. His loyalty is quiet and unshaken. Unlike Amanda and Hoffman, he never broke John\'s rules, which is why John trusted him with the final move against Hoffman.',
        ],
      },
    ],
    trivia: [
      'Gordon is one of the original [[Saw|saw-i]]\'s two main characters, along with Adam.',
      'Many fans assumed for years that Gordon died in the tunnels, until [[Saw 3D|saw-vii]] brought him back.',
      'His return in [[Saw 3D|saw-vii]] was kept secret until the film\'s release.',
      'He is the only person from the bathroom game who walked away alive.',
    ],
  },

  'costas mandylor': {
    id: 'mark-hoffman',
    tmdbId: null,
    actorName: 'Costas Mandylor',
    defaultProfilePath: '/yPkQdbhCj2EJM0cjDtkuJTlFp86.jpg',
    fileNumber: 'FILE № 04',
    status: 'CHAINED IN BATHROOM',
    name: 'Mark Hoffman',
    titleDisplay: 'Mark Hoffman',
    subtitleDisplay: 'The Successor',
    role: 'Detective & Jigsaw\'s Successor',
    quote: 'I\'ve always valued my life.',
    identity: [
      ['Occupation', 'Detective, Metropolitan Police Department'],
      ['Role', 'Jigsaw\'s apprentice and successor'],
      ['Family', 'Angelina Acomb (sister)'],
      ['Connections', 'John Kramer, Amanda Young, Jill Tuck, Peter Strahm, Lawrence Gordon'],
      ['Fate', 'Chained in the bathroom by Dr. Gordon and left to die'],
      ['Portrayed by', 'Costas Mandylor'],
      [
        'Appears in',
        '[[Saw III|saw-iii]], [[Saw IV|saw-iv]], [[Saw V|saw-v]], [[Saw VI|saw-vi]], [[Saw 3D|saw-vii]]',
      ],
    ],
    sections: [
      {
        id: 'before-jigsaw',
        part: 'PART I',
        heading: 'Before Jigsaw',
        paragraphs: [
          'Mark Hoffman was a respected detective in the Metropolitan Police Department, known for his dedication to his job. His only family was his younger sister, **Angelina Acomb**, and he was deeply protective of her.',
          '[[Saw V|saw-v]] shows the tragedy that changed him. Angelina was murdered by her boyfriend, **Seth Baxter**, during a domestic dispute. Hoffman broke down at the crime scene. Over the following years he sank into depression and drinking, and slowly lost his ability to feel for others.',
        ],
      },
      {
        id: 'the-pendulum',
        part: 'PART I',
        heading: 'The Pendulum: A Copycat Murder',
        sublabel: 'SETH BAXTER CASE',
        paragraphs: [
          'Seth was sentenced to life in prison, but five years later he walked free on a technicality. Hoffman decided to deliver his own justice. As [[Saw V|saw-v]] reveals, he abducted Seth and strapped him beneath a giant swinging **pendulum blade**. Seth had to crush his own hands to escape, but the trap was rigged so that even if he did, the blade would kill him.',
          'To cover his tracks, Hoffman cut a puzzle piece from Seth\'s body and made it look like a Jigsaw murder. It was the perfect plan, except that the real Jigsaw was watching.',
        ],
      },
      {
        id: 'recruited-by-john',
        part: 'PART II',
        heading: 'Recruited by John Kramer',
        paragraphs: [
          'Soon after, Hoffman found an anonymous note in his office: **"I know who you are."** In [[Saw V|saw-v]], we see John Kramer corner him in an elevator, drug him and wake him up strapped to a chair with a shotgun in front of him.',
          'John was furious. He called the pendulum murder a distasteful imitation, because Seth had never had a chance. He pulled the trigger, but the gun was empty. Then he gave Hoffman a choice: be exposed as a murderer or become his apprentice. Hoffman chose the second.',
          'From then on he was John\'s man inside the police. He helped with early tests like Paul Leahy\'s and planted Dr. Gordon\'s penlight at a crime scene to steer suspicion away from John. In [[Saw II|saw-ii]], he helps build the Nerve Gas House trap. [[Saw IV|saw-iv]] later reveals that he took the injured **Eric Matthews** prisoner after Amanda left him for dead in the tunnels, and held him captive for months.',
        ],
      },
      {
        id: 'rivalry-with-amanda',
        part: 'PART III',
        heading: 'Rivalry with Amanda',
        paragraphs: [
          'Hoffman and **Amanda Young** competed for John\'s trust and despised each other. [[Saw VI|saw-vi]] shows one of their clashes in the Gideon Meatpacking Plant: when Amanda asks when he will be tested, Hoffman points to the self-harm scars on her arms and says he has always valued his life, unlike her.',
          'John also had doubts about him. In the same scene, he scolds Hoffman for tossing an unconscious Timothy Young out of a wheelbarrow and asks whether he enjoys the brutality.',
          'Hoffman knew Amanda\'s darkest secret: her role in the robbery that led to Gideon\'s death. [[Saw VI|saw-vi]] reveals that he used it in a letter to blackmail her during the final game in [[Saw III|saw-iii]], ordering her to kill Lynn Denlon or he would tell John everything. That letter pushed Amanda over the edge.',
        ],
      },
      {
        id: 'taking-over-games',
        part: 'PART IV',
        heading: 'Taking Over the Games',
        paragraphs: [
          'After John\'s death, Hoffman became the new Jigsaw. In [[Saw IV|saw-iv]], he designs **Officer Daniel Rigg**\'s test and even poses as a victim chained beside Eric Matthews to stay hidden. At the end of the film he reveals himself and leaves Rigg to die.',
          'In [[Saw V|saw-v]], FBI agent **Peter Strahm** is the only one who suspects him. Strahm survives a water-filled box trap and starts digging into Hoffman\'s past. Hoffman frames Strahm as Jigsaw\'s accomplice. In the final confrontation, he tricks Strahm into ignoring the instructions, and Strahm is crushed between two closing walls. The same film shows the "Fatal Five" game John left for Hoffman to carry out.',
          'In [[Saw VI|saw-vi]], he runs the game John planned for insurance executive **William Easton**. Meanwhile, the investigation closes in on him. To stay hidden, he kills Agent **Lindsey Perez**, Agent **Dan Erickson** and a lab technician, then sets the lab on fire.',
        ],
      },
      {
        id: 'jills-betrayal',
        part: 'PART V',
        heading: 'Jill\'s Betrayal',
        paragraphs: [
          'John had planned one more test, and it was for Hoffman himself. In [[Saw VI|saw-vi]], **Jill Tuck** follows John\'s instructions, knocks Hoffman out and locks the **Reverse Bear Trap** onto his head, the same trap that once tested Amanda.',
          'Hoffman survived by wedging the trap between the bars of a cell door and tearing it open, but his face was ripped open in the process. He came out of it scarred and hungry for revenge.',
        ],
      },
      {
        id: 'revenge-and-downfall',
        part: 'PART VI',
        heading: 'Revenge and Downfall',
        paragraphs: [
          'In [[Saw 3D|saw-vii]], a desperate Jill goes to the police and offers to testify against Hoffman in exchange for protection. Hoffman answers by storming the police station, killing officers one after another, including Detective Matt Gibson. He reaches Jill, straps her into the original Reverse Bear Trap and kills her.',
          'But John had planned for this too. Just as Hoffman is about to escape, he is attacked by three figures in pig masks, led by **Dr. Lawrence Gordon**, John\'s secret apprentice. Gordon drags him back to the filthy bathroom where it all began, chains him by the ankle to the same pipe, throws the saw out of reach and closes the door with the words **"Game Over."**',
        ],
      },
      {
        id: 'personality',
        part: 'PART VII',
        heading: 'Personality',
        paragraphs: [
          'Hoffman started out as an honorable detective, but his sister\'s murder and the years that followed turned him cold and apathetic. Unlike John, he never believed in the philosophy behind the games. For him, the traps were a tool for revenge and self-protection, not a way to save people.',
          'He was highly intelligent, a skilled trap builder and a master at manipulating investigations from the inside. But he was also vengeful, impulsive and unable to accept consequences. His biggest mistake was believing he was smarter than John, who had already planned his downfall.',
        ],
      },
    ],
    trivia: [
      'He is named after Saw producer **Gregg Hoffman**.',
      'He is linked to at least 53 deaths in the series, more than 20 of them by his own hand.',
      'Unlike John and Amanda, Hoffman never wore the black Jigsaw robes in his games.',
      'Fans still debate whether Hoffman was the pig-masked figure who abducted Dr. Gordon in the original [[Saw|saw-i]].',
      'His death is never shown on screen, so a return is technically possible.',
    ],
  },

  'betsy russell': {
    id: 'jill-tuck',
    tmdbId: null,
    actorName: 'Betsy Russell',
    defaultProfilePath: '/kXXYUAwC1HGTzIyyHEdw7WeXnuL.jpg',
    fileNumber: 'FILE № 05',
    status: 'DECEASED',
    name: 'Jill Tuck',
    titleDisplay: 'Jill Tuck',
    subtitleDisplay: 'The Executor',
    role: 'John Kramer\'s Ex-Wife & Executor',
    quote: 'I\'m only carrying out John\'s final request.',
    identity: [
      ['Occupation', 'Doctor at the Homeward Bound Clinic'],
      ['Role', 'John Kramer\'s ex-wife and the one entrusted with Hoffman\'s test'],
      ['Family', 'John Kramer (ex-husband), Gideon Kramer (unborn son)'],
      [
        'Connections',
        'Amanda Young, Cecil Adams, Mark Hoffman, Pamela Jenkins, Matt Gibson, Dr. Lawrence Gordon',
      ],
      ['Death', 'Killed by Mark Hoffman with the original Reverse Bear Trap at the police station'],
      ['Portrayed by', 'Betsy Russell'],
      [
        'Appears in',
        '[[Saw III|saw-iii]], [[Saw IV|saw-iv]], [[Saw V|saw-v]], [[Saw VI|saw-vi]], [[Saw 3D|saw-vii]]',
      ],
    ],
    sections: [
      {
        id: 'before-jigsaw',
        part: 'PART I',
        heading: 'Before Jigsaw',
        paragraphs: [
          'Jill was a doctor who ran the **Homeward Bound Clinic**, where she helped people recover from drug addiction. **John Kramer**, a civil engineer and her husband, supported her work. The clinic\'s motto was **"Cherish your life."** John would later use those same words to justify his games.',
          'Jill kept working at the clinic while pregnant with their first child. John wanted their son to be born in the Chinese **Year of the Pig** and named him **Gideon**, after the first building his company had taken on. In [[Saw IV|saw-iv]], he shows Jill the crib and wooden puppet he made for their son.',
        ],
      },
      {
        id: 'loss-of-gideon',
        part: 'PART I',
        heading: 'The Loss of Gideon',
        sublabel: 'HOMEWARD BOUND CLINIC',
        paragraphs: [
          'One night, **Cecil Adams**, one of Jill\'s patients, came back to the clinic to steal methadone. As he fled, the door struck Jill in the stomach. John found her and took her to the hospital, but their baby died. Jill told him she had only wanted to help the people at her clinic. John\'s response, that they had to save themselves, foreshadowed what he would come to believe as Jigsaw.',
          'John withdrew from Jill and his work. She brought his business partner **Art Blank** to the workshop in the hope that he could reach him. John sent Art away, and Jill reminded him that she had lost Gideon too. Their marriage eventually ended.',
        ],
      },
      {
        id: 'discovering-john',
        part: 'PART II',
        heading: 'Discovering What John Had Become',
        paragraphs: [
          'After reading about Cecil\'s death in the newspaper, Jill went to John\'s workshop. She found photographs of Cecil and confronted John. He admitted that he had put Cecil through a test. Jill went there suspecting that John had been involved and left knowing how far he had gone.',
          '**Amanda\'s return:** [[Saw VI|saw-vi]] shows John bringing **Amanda Young**, a former patient, back to the clinic after she survived the Reverse Bear Trap. Amanda said John had helped her overcome her addiction. John held her up as proof that his games could change people. Jill\'s own approach was based on treatment and the understanding that recovery takes time.',
          'Neither of them knew at that point that **Amanda had talked Cecil into robbing the clinic**. Jill would learn about her involvement years later from a letter Hoffman had written.',
        ],
      },
      {
        id: 'investigation-last-visit',
        part: 'PART III',
        heading: 'The Investigation and the Last Visit',
        paragraphs: [
          'Once the police identified John as Jigsaw, they searched Jill\'s home. They found the wooden puppet and a red tricycle that resembled the props used in the games. **Mark Hoffman** questioned her about them. Jill asked for her lawyer, Art Blank. Hoffman was already working with John.',
          'In [[Saw IV|saw-iv]], FBI agents **Peter Strahm** and **Lindsey Perez** question Jill after photographs of her turn up at a crime scene linked to **Daniel Rigg**. Under pressure from Strahm, she describes the robbery, the end of her marriage and what she found in John\'s workshop. When Strahm connects Gideon\'s name to the **Gideon Meatpacking Plant**, Jill gives him the address.',
          '**The key:** A flashback in [[Saw VI|saw-vi]] shows Jill visiting John at the plant on the day he dies. She begs him to stop the games. John tells her he has arranged a way out for her and gives her a key. She finds out what it opens only after his death.',
        ],
      },
      {
        id: 'the-black-box',
        part: 'PART IV',
        heading: 'The Black Box',
        paragraphs: [
          'In [[Saw V|saw-v]], John\'s executor, **Bernie Feldman**, summons Jill to his office. He plays a video John recorded for her before he died. In it, John says he still loves her and blames himself for failing to act on his worries about the clinic. Feldman then gives her a **black box**. Jill opens it with the key she wears around her neck and leaves without showing Feldman what\'s inside.',
          '[[Saw VI|saw-vi]] and [[Saw 3D|saw-vii]] reveal what John left her:',
        ],
        bullets: [
          '**Five envelopes** concerning the game centered on **William Easton**, the insurance executive who denied coverage for John\'s experimental treatment. Jill hands these to Hoffman.',
          '**A sixth envelope** with **Hoffman\'s photograph**, along with a modified **Reverse Bear Trap**. Jill keeps these for the test John assigned to her personally.',
          '**An envelope for Dr. Lawrence Gordon.** Jill delivers it to his office at the hospital. [[Saw 3D|saw-vii]] reveals the message John left inside.',
        ],
      },
      {
        id: 'pamelas-letter-hoffmans-test',
        part: 'PART V',
        heading: 'Pamela\'s Letter and Hoffman\'s Test',
        paragraphs: [
          '**Pamela Jenkins**, a reporter investigating the Jigsaw murders, visits Jill and leaves her a copy of a letter found at the scene of John\'s death. Hoffman had written it to Amanda. It reveals that he knew Amanda had been with Cecil on the night of the robbery. He threatened to tell John unless Amanda killed **Dr. Lynn Denlon**.',
          'The letter changes what Jill knows about two losses. Amanda helped set in motion the robbery that cost Jill her son, and Hoffman used that secret to interfere with John\'s final game.',
          'At the end of [[Saw VI|saw-vi]], while William\'s game comes to a close, Jill ambushes Hoffman in the observation room. She shows him that **his was the sixth envelope** and puts him in the modified Reverse Bear Trap. She leaves him without a key. Hoffman escapes with a severe injury to his cheek, and Jill becomes his next target.',
        ],
      },
      {
        id: 'protective-custody-death',
        part: 'PART VI',
        heading: 'Protective Custody and Her Death',
        paragraphs: [
          'In [[Saw 3D|saw-vii]], Jill goes to **Matt Gibson**, an Internal Affairs detective. She names Hoffman as Jigsaw\'s accomplice and offers to testify against him in exchange for immunity and police protection. The film shows a nightmare about Hoffman killing her before the real attack takes place.',
          'The police put Jill in protective custody. Hoffman gets inside the station while Gibson and his team are following the investigation elsewhere. He corners Jill and kills her with the **original Reverse Bear Trap**, the same device Amanda survived in the first film. The version Jill used against him in [[Saw VI|saw-vi]] was a later model.',
        ],
      },
      {
        id: 'gordons-promise',
        part: 'PART VII',
        heading: 'Gordon\'s Promise to John',
        paragraphs: [
          'The final flashback in [[Saw 3D|saw-vii]] reveals why Jill\'s delivery mattered. In the recording she left at Gordon\'s office, John asked him to **watch over Jill and act on his behalf if anything happened to her**.',
          'After Jill\'s murder, **Dr. Gordon** and two masked accomplices capture Hoffman. Gordon takes him to the bathroom from the original [[Saw|saw-i]], chains him inside and throws away the saw he once used to escape. Jill never sees the result of her last delivery. It is what brings Hoffman\'s story back to the room where Gordon\'s began.',
        ],
      },
      {
        id: 'personality',
        part: 'PART VIII',
        heading: 'Personality',
        paragraphs: [
          'Jill is compassionate and committed to her patients. After Gideon\'s death, she becomes more guarded, especially with the police and the press. Her visits to John show how much she still cares about him, even as she begs him to stop.',
          'The black box forces Jill to act on that loyalty. Hoffman\'s letter gives her a personal reason to go through with his test. By leaving him without a way out, she makes a choice that clashes with both her work at the clinic and John\'s stated rules for the games.',
        ],
      },
    ],
    trivia: [
      'Jill\'s first film appearance is a brief flashback in [[Saw III|saw-iii]], during John\'s surgery.',
      'Her surname comes from **Corbett Tuck**, the wife of Saw co-creator Leigh Whannell.',
      'In the animated adaptation of **Saw: Rebirth**, Jill is voiced by **Whitney Anderson**.',
      'Jill is mentioned in [[Jigsaw|jigsaw]] in connection with the pig farm that once belonged to her family.',
    ],
  },

  'donnie wahlberg': {
    id: 'eric-matthews',
    tmdbId: null,
    lookupMovieId: 215,
    actorName: 'Donnie Wahlberg',
    fileNumber: 'FILE № 06',
    status: 'DECEASED',
    name: 'Eric Matthews',
    titleDisplay: 'Eric Matthews',
    subtitleDisplay: 'Detective',
    role: 'Homicide Detective & Target of the Nerve Gas House',
    quote: 'All you have to do is sit here and talk to me — and listen.',
    identity: [
      ['Occupation', 'Homicide Detective'],
      ['Family', 'Daniel Matthews (son)'],
      ['Colleagues', 'Allison Kerry, Daniel Rigg, Mark Hoffman'],
      ['Portrayed by', 'Donnie Wahlberg'],
    ],
    lead: 'Eric Matthews is a veteran detective whose willingness to plant evidence put innocent people behind bars — including Amanda Young and several prisoners later locked inside the Nerve Gas House. In Saw II, John Kramer forces Eric to choose between patience and rage while watching his son on a bank of monitors.',
    sections: [
      {
        heading: 'The Raid at the Steel Plant',
        paragraphs: [
          'After a message left at Michael Marks’s crime scene calls him out by name, Eric joins Allison Kerry and Daniel Rigg in a raid on an abandoned steel plant in [[Saw II|saw-ii]]. Instead of a fugitive, they find John Kramer waiting calmly beside a row of monitors showing eight people trapped in a locked house — among them Eric’s teenage son, Daniel.',
          'John offers Eric a simple deal: sit at the table and talk with him until the timer runs out, and he will see Daniel in a safe place. Kerry urges Eric to keep John talking while the tech team traces the signal, turning the entire investigation into a test of Eric’s self-control.',
        ],
      },
      {
        heading: 'Breaking the Rules',
        paragraphs: [
          'As Eric watches Xavier hunt the other prisoners and sees them discover that Daniel is his son, his restraint collapses. He assaults John and forces him to lead him to the house before the timer expires.',
          'By the time Eric reaches the bathroom beneath the house, the truth comes out: the footage was recorded earlier, Daniel was safe inside a locked safe back at the factory, and Amanda ambushes Eric and chains him to a pipe.',
        ],
      },
      {
        heading: 'Aftermath in Saw III & Saw IV',
        paragraphs: [
          'In [[Saw III|saw-iii]], Eric breaks his own foot to slip out of the shackle and confronts Amanda in the corridor, only to be beaten and captured again by Mark Hoffman.',
          'Kept alive for months as part of Daniel Rigg’s test in [[Saw IV|saw-iv]], Eric is suspended on an ice block in the Gideon Meatpacking Plant. When Rigg bursts through the final door before the ninety-minute timer expires, two massive ice blocks swing shut and kill Eric.',
        ],
      },
    ],
    trivia: [
      'Eric’s son Daniel is the only person from the Nerve Gas House whose survival is secured before the police raid even begins.',
      'Eric appears across [[Saw II|saw-ii]], [[Saw III|saw-iii]], and [[Saw IV|saw-iv]], bridging the Amanda and Hoffman eras of the series.',
    ],
  },

  'erik knudsen': {
    id: 'daniel-matthews',
    tmdbId: null,
    lookupMovieId: 215,
    actorName: 'Erik Knudsen',
    fileNumber: 'FILE № 07',
    status: 'SURVIVOR',
    name: 'Daniel Matthews',
    titleDisplay: 'Daniel Matthews',
    subtitleDisplay: 'The Nerve Gas House',
    role: 'Eric Matthews’s Son & Survivor of the Nerve Gas House',
    quote: 'You’re in a safe place.',
    identity: [
      ['Family', 'Eric Matthews (father)'],
      ['Location', 'Nerve Gas House & Abandoned Steel Plant'],
      ['Status', 'Survived'],
      ['Portrayed by', 'Erik Knudsen'],
    ],
    lead: 'Daniel Matthews is the teenage son of Detective Eric Matthews. Arrested for shoplifting shortly before the events of Saw II, he wakes up locked inside a nerve-gas-filled house alongside seven people his father helped send to prison.',
    sections: [
      {
        heading: 'Inside the Nerve Gas House',
        paragraphs: [
          'In [[Saw II|saw-ii]], Daniel wakes up in the house with Amanda Young and six strangers who have all been breathing a slow-acting nerve agent. When Xavier throws Amanda into the needle pit to retrieve a key, Daniel stays by her side and helps her out.',
          'Once a photograph exposes Daniel as Eric Matthews’s son, the dynamic in the house shifts immediately. Several prisoners blame Eric for framing them, turning Daniel into Xavier’s prime target as the group fractures.',
        ],
      },
      {
        heading: 'Escape Through the Bathroom',
        paragraphs: [
          'Amanda leads Daniel through a hidden passage beneath the house into the dilapidated bathroom from [[Saw I|saw-i]]. When Xavier follows them inside, Daniel plays dead long enough to grab a hacksaw and kill Xavier in self-defense.',
          'Before the police ever raid John Kramer’s hideout, Amanda moves Daniel to the steel plant and places him inside a timed safe with an oxygen mask. When the countdown ends, the safe opens — proving John kept his word that Daniel was in a safe place.',
        ],
      },
    ],
    trivia: [
      'John’s promise to Eric that Daniel is “in a safe place” is a literal double meaning referring to the locked safe in the same room.',
      'Daniel is one of the youngest survivors of a Jigsaw game in the franchise.',
    ],
  },

  'angus macfadyen': {
    id: 'jeff-denlon',
    lookupMovieId: 214,
    actorName: 'Angus Macfadyen',
    fileNumber: 'FILE № 08',
    status: 'DECEASED',
    name: 'Jeff Denlon',
    titleDisplay: 'Jeff Denlon',
    subtitleDisplay: 'The Gideon Meatpacking Plant',
    role: 'Subject of Jigsaw’s Forgiveness Test',
    quote: 'I forgive you.',
    identity: [
      ['Family', 'Lynn Denlon (wife), Dylan Denlon (son, deceased), Corbett Denlon (daughter)'],
      ['Location', 'Gideon Meatpacking Plant'],
      ['Portrayed by', 'Angus Macfadyen'],
    ],
    lead: 'Jeff Denlon is a grieving father consumed by vengeance after a drunk driver killed his young son Dylan. In Saw III, John Kramer forces Jeff through a series of rooms inside the Gideon Meatpacking Plant to confront the witness, the judge, and the driver tied to the case.',
    sections: [
      {
        heading: 'The Freezer and the Route',
        paragraphs: [
          'Waking up inside a wooden crate in [[Saw III|saw-iii]], Jeff is sent through the plant to decide whether to save or abandon the people he blames for his son’s death. In the freezer room, he hesitates long enough that Danica Scott freezes before he retrieves the key.',
          'In the rooms that follow, Jeff burns his son’s belongings to save Judge Halden, then struggles to rescue Timothy Young, the driver responsible for the crash, from the Rack.',
        ],
      },
      {
        heading: 'The Final Room',
        paragraphs: [
          'When Jeff reaches John Kramer’s bedside, he finds his wife Lynn Denlon held at gunpoint by Amanda Young. After Amanda shoots Lynn, Jeff shoots Amanda and then kills John — unknowingly triggering the collar linked to John’s heartbeat.',
          'In [[Saw IV|saw-iv]], FBI Agent Peter Strahm enters the same room moments later and shoots Jeff in self-defense when Jeff raises his gun demanding to know where his daughter Corbett is.',
        ],
      },
    ],
    trivia: [
      'Jeff’s route through the Gideon Meatpacking Plant runs concurrently with Detective Daniel Rigg’s test in [[Saw IV|saw-iv]].',
      'He is known among fans for his hesitation during the tests, which directly seals the fates of Danica and Timothy.',
    ],
  },

  'bahar soomekh': {
    id: 'lynn-denlon',
    lookupMovieId: 214,
    actorName: 'Bahar Soomekh',
    fileNumber: 'FILE № 09',
    status: 'DECEASED',
    name: 'Dr. Lynn Denlon',
    titleDisplay: 'Dr. Lynn Denlon',
    subtitleDisplay: 'Surgeon',
    role: 'Emergency Room Surgeon Tested at Gideon',
    quote: 'Keep him alive until the other game is over.',
    identity: [
      ['Occupation', 'Surgeon'],
      ['Family', 'Jeff Denlon (husband), Dylan Denlon (son, deceased), Corbett Denlon (daughter)'],
      ['Location', 'Gideon Meatpacking Plant'],
      ['Portrayed by', 'Bahar Soomekh'],
    ],
    lead: 'Dr. Lynn Denlon is a skilled surgeon whose marriage fell apart after the death of her son Dylan. In Saw III, Amanda Young abducts Lynn from her hospital and fits her with a shotgun collar wired to John Kramer’s heart monitor.',
    sections: [
      {
        heading: 'John’s Room',
        paragraphs: [
          'Brought to the Gideon Meatpacking Plant in [[Saw III|saw-iii]], Lynn is ordered to keep a dying John Kramer alive until another test elsewhere in the building finishes. With no surgical team and only improvised tools, she performs an emergency craniotomy to relieve pressure on John’s brain.',
          'While Lynn stabilizes John, Amanda grows increasingly jealous and hostile toward her — unaware that Lynn’s survival is actually John’s final test of Amanda herself.',
        ],
      },
      {
        heading: 'One Heartbeat',
        paragraphs: [
          'Although John tells Amanda that Lynn has passed her test and must be freed, Amanda refuses and shoots Lynn just as Jeff enters the room.',
          'When Jeff kills John moments later, the heart monitor flatlines, detonating the collar around Lynn’s neck.',
        ],
      },
    ],
    trivia: [
      'Lynn and Jeff’s marriage is kept hidden throughout most of [[Saw III|saw-iii]] until the climax in John’s room.',
    ],
  },

  'chris rock': {
    id: 'zeke-banks',
    lookupMovieId: 602734,
    actorName: 'Chris Rock',
    fileNumber: 'FILE № 10',
    status: 'SURVIVOR',
    name: 'Zeke Banks',
    titleDisplay: 'Detective Zeke Banks',
    subtitleDisplay: 'Metro Police Department',
    role: 'Homicide Detective Investigating the Spiral Copycat',
    quote: 'You don’t play games with dirty cops.',
    identity: [
      ['Occupation', 'Homicide Detective'],
      ['Family', 'Marcus Banks (father, former police chief)'],
      ['Partner', 'William Schenk / William Emmerson'],
      ['Portrayed by', 'Chris Rock'],
    ],
    lead: 'Detective Ezekiel “Zeke” Banks is an outcast inside his own precinct after reporting his former partner Peter Dunleavy for murdering an innocent witness. In Spiral: From the Book of Saw, a Jigsaw copycat targets corrupt officers across the department and forces Zeke to confront what was buried under his father’s badge.',
    sections: [
      {
        heading: 'The Outcast Detective',
        paragraphs: [
          'Twelve years before the events of [[Spiral|spiral]], Zeke broke the department’s unspoken code of silence by turning in his corrupt partner, Peter Dunleavy. Ever since, fellow officers have refused to back him up or trust him.',
          'When Detective Marv Bozwick is murdered in a subway tunnel in a trap echoing [[Saw I|saw-i]], Captain Angie Garza pairs Zeke with idealistic rookie William Schenk to investigate the killings.',
        ],
      },
      {
        heading: 'Following the Spiral',
        paragraphs: [
          'As packages containing spiral markings and pieces of evidence arrive at the precinct, Zeke realizes the killer is systematically targeting officers tied to the department’s past under Article 8 — a policy that flourished when his father, Marcus Banks, was police chief.',
          'Even after finding what appears to be Schenk’s body in a butcher shop, Zeke continues the trail to a warehouse where he finds Dunleavy trapped and discovers the truth behind the entire case.',
        ],
      },
      {
        heading: 'The Final Choice',
        paragraphs: [
          'In the warehouse, Schenk reveals that he faked his death and that his real name is William Emmerson — the son of the witness Dunleavy murdered years earlier. William offers Zeke a partnership to purge the corrupt precinct, suspending Marcus Banks in a trap that forces Zeke to choose between stopping William or saving his father.',
          'Zeke uses his last bullet to free Marcus, only for an arriving SWAT team to be tricked into shooting Marcus while William escapes behind closing elevator doors.',
        ],
      },
    ],
    trivia: [
      'Chris Rock originally pitched the concept for [[Spiral|spiral]] to Lionsgate as a police-procedural entry set in the Saw universe.',
      'Zeke is the first protagonist in the franchise who never crosses paths with John Kramer in person.',
    ],
  },
};

export function resolveCharacterDossier(id, personName = '') {
  const strId = String(id || '').toLowerCase();
  const bySlug = Object.values(CHARACTER_DOSSIERS).find((d) => d.id === strId);
  if (bySlug) return bySlug;

  const norm = personName
    .toLowerCase()
    .replace(/ø/g, 'o')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z ]/g, '')
    .trim();

  return CHARACTER_DOSSIERS[norm] || null;
}

export function getCharacterRoute(person) {
  if (!person) return '/characters';
  const dossier = resolveCharacterDossier('', person.name || '');
  if (dossier) return `/characters/${dossier.id}`;
  return person.id ? `/characters/${person.id}` : '/characters';
}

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
