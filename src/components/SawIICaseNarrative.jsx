import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { FILM_CASES } from '../data/filmCases';
import { getTmdbImageUrl, resolveActorProfilePath } from '../services/tmdb';

// Verified TMDB file_path still for John Kramer across the table from Eric's POV (Saw II, tmdbId: 215)
const JOHN_SMILING_FILE_PATH = '/q86H0AbUwg16pPt8Fz1mMXfXAn2.jpg';

const LOCAL_SCENES = {
  insideHouse: '/media/saw2/scenes/inside-house.png',
  amandaSitting: '/media/saw2/scenes/amanda-sitting.png',
  danielSafe: '/media/saw2/scenes/daniel-safe.png',
  ericTape: '/media/saw2/scenes/eric-tape.png',
  ericTapeAudio: '/media/saw2/audio/eric-saw2-final-tape.mp4',
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function resolveGalleryStill(backdrops, filePath) {
  const match = (backdrops || []).find((item) => item.file_path === filePath);
  return getTmdbImageUrl(match?.file_path || filePath, 'w1280');
}

function findCastId(cast, keyword) {
  const lower = keyword.toLowerCase();
  const match = (cast || []).find(
    (person) =>
      (person.character || '').toLowerCase().includes(lower) ||
      (person.name || '').toLowerCase().includes(lower)
  );
  return match?.id || null;
}

export default function SawIICaseNarrative({
  isLight,
  backdrops = [],
  cast = [],
  endingRevealed,
  setEndingRevealed,
}) {
  const caseData = FILM_CASES['saw-ii'];
  const [endingTab, setEndingTab] = useState('eric'); // 'eric' | 'daniel'
  const [tapePlaying, setTapePlaying] = useState(false);
  const [tapeCurrentTime, setTapeCurrentTime] = useState(0);
  const [tapeDuration, setTapeDuration] = useState(120.5);
  const [tapeError, setTapeError] = useState(false);
  const tapeAudioRef = useRef(null);

  const johnSmilingUrl = resolveGalleryStill(backdrops, JOHN_SMILING_FILE_PATH);
  const xavierId = findCastId(cast, 'xavier');
  const kerryId = findCastId(cast, 'kerry');

  const ericPerson = (cast || []).find(
    (person) =>
      (person.name || '').toLowerCase() === 'donnie wahlberg' ||
      (person.character || '').toLowerCase().includes('eric matthews')
  );
  const ericProfilePath = ericPerson
    ? resolveActorProfilePath(ericPerson, ericPerson.name)
    : null;
  const ericCloseupUrl = ericProfilePath
    ? getTmdbImageUrl(ericProfilePath, 'w780')
    : (isLight ? '/backgrounds/light/saw2_plugged.png' : '/backgrounds/dark/saw2_plugged.png');

  useEffect(() => {
    if (!endingRevealed) {
      setEndingTab('eric');
      const audio = tapeAudioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setTapePlaying(false);
      setTapeCurrentTime(0);
      setTapeError(false);
    }
  }, [endingRevealed]);

  useEffect(() => {
    return () => {
      const audio = tapeAudioRef.current;
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  async function toggleEricTape() {
    const audio = tapeAudioRef.current;
    if (!audio) return;
    if (tapePlaying) {
      audio.pause();
      setTapePlaying(false);
      return;
    }
    setTapeError(false);
    try {
      await audio.play();
      setTapePlaying(true);
    } catch {
      setTapePlaying(false);
      setTapeError(true);
    }
  }

  function handleTapeSeek(event) {
    const audio = tapeAudioRef.current;
    if (!audio || !tapeDuration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * tapeDuration;
    setTapeCurrentTime(audio.currentTime);
  }

  function handleEndingTabKeyDown(event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next = endingTab === 'eric' ? 'daniel' : 'eric';
      setEndingTab(next);
      document.getElementById(`saw2-ending-tab-${next}`)?.focus();
    }
  }

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const inlineCharClass = isLight
    ? 'italic font-medium text-[#9a6700] underline decoration-[#9a6700]/45 underline-offset-3 transition-colors hover:text-[#7A1C18] hover:decoration-[#7A1C18]'
    : 'italic font-medium text-[#f0c75e] underline decoration-[#f0c75e]/45 underline-offset-3 transition-colors hover:text-[#ffe08a] hover:decoration-[#ffe08a]';
  const keyPhraseClass = isLight
    ? 'border-b-2 border-[#7A1C18]/80 bg-[#7A1C18]/10 px-0.5 font-medium text-[#211D19]'
    : 'bg-transparent border-b-2 border-[#b53d34] pb-[1px] font-medium text-[#faf3e4]';

  const CharLink = ({ to, children }) =>
    to ? (
      <Link to={to} className={inlineCharClass}>
        {children}
      </Link>
    ) : (
      <span className="italic font-medium text-[#f0c75e]">{children}</span>
    );

  const KeyPhrase = ({ children }) => (
    <mark className={`rounded-xs ${keyPhraseClass}`}>{children}</mark>
  );

  const xavierRoute = xavierId ? `/characters/${xavierId}` : '/characters';
  const kerryRoute = kerryId ? `/characters/${kerryId}` : '/characters';

  return (
    <div className="space-y-8">
      {/* 1. INSIDE THE HOUSE */}
      <section
        id="saw2-inside-the-house"
        aria-labelledby="saw2-house-title"
        className={`scroll-mt-20 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={LOCAL_SCENES.insideHouse}
              alt="Prisoners gathered around the needle pit inside the locked house"
              className="block aspect-[16/9] w-full object-cover select-none"
            />
          </div>

          <div className="space-y-4">
            <h2
              id="saw2-house-title"
              className="font-cinzel text-xl font-bold sm:text-2xl"
            >
              Inside the House
            </h2>
            <p className="text-sm leading-relaxed sm:text-base">
              Eight people wake up in a locked house and learn that they have been breathing a nerve agent. Antidotes are hidden in different rooms, and one is locked in the safe where they first woke up. The recording gives them a clue about the combination, but it takes{' '}
              <CharLink to={xavierRoute}>Xavier</CharLink> time to realize that the colored numbers are on the backs of their necks. By then, the search for an antidote has already started to pull the group apart.
            </p>
            <p className="text-sm leading-relaxed sm:text-base">
              The scene shown here takes place in a room where Xavier is supposed to retrieve a key. He throws{' '}
              <CharLink to="/characters/amanda-young">Amanda</CharLink> into the pit and makes her search in his place. She finds the key, but Xavier fails to open the door before time runs out.{' '}
              <CharLink to="/characters/daniel-matthews">Daniel</CharLink> stays beside Amanda as she gets out. The scene shows{' '}
              <KeyPhrase>how differently the two men respond to the same person in danger</KeyPhrase>.
            </p>
            <p className="text-sm leading-relaxed sm:text-base">
              Later, a photograph reveals that Daniel is the son of{' '}
              <CharLink to="/characters/eric-matthews">Detective Eric Matthews</CharLink>. Eric’s police work had put several people in the house behind bars, so learning Daniel’s name changes how they see him. Amanda comes back for Daniel even as Xavier begins hunting the others for their numbers.
            </p>
          </div>
        </div>
      </section>

      {/* 2. AMANDA RETURNS */}
      <section
        id="saw2-amanda-returns"
        aria-labelledby="saw2-amanda-title"
        className={`scroll-mt-20 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={LOCAL_SCENES.amandaSitting}
              alt="Amanda Young sitting inside the locked house"
              className="block aspect-[16/9] w-full object-cover select-none"
            />
          </div>

          <div className="space-y-4">
            <h2
              id="saw2-amanda-title"
              className="font-cinzel text-xl font-bold sm:text-2xl"
            >
              Amanda Returns
            </h2>
            <p className="text-sm leading-relaxed sm:text-base">
              In Saw I, <CharLink to="/characters/amanda-young">Amanda Young</CharLink> tells detectives what happened when she woke up in one of{' '}
              <CharLink to="/characters/john-kramer">Jigsaw’s</CharLink> games. She describes the experience as something she survived and says she believes Jigsaw helped her. When she appears again in Saw II,{' '}
              <CharLink to="/characters/eric-matthews">Eric</CharLink> sees a familiar face on the monitors. Amanda is the one person in the house he knows has already made it out of a game alive.
            </p>
            <p className="text-sm leading-relaxed sm:text-base">
              Inside the house, that experience gives Amanda no control over what the others do.{' '}
              <CharLink to={xavierRoute}>Xavier</CharLink> forces her to take his place in the pit, and the group begins to turn on{' '}
              <CharLink to="/characters/daniel-matthews">Daniel</CharLink> when they learn who his father is. Amanda comes back for him.{' '}
              <KeyPhrase>From Eric’s position at the monitors, that looks like one prisoner helping another</KeyPhrase>. He has no way to ask Amanda what she knows or why she is there.
            </p>
          </div>
        </div>
      </section>

      {/* 3. ERIC'S DEAL */}
      <section
        id="saw2-erics-deal"
        aria-labelledby="saw2-deal-title"
        className={`scroll-mt-20 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          <figure className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
            <img
              src={johnSmilingUrl}
              alt="John Kramer sitting across the table from Eric Matthews's perspective"
              className="block aspect-[16/9] w-full object-cover select-none"
            />
            <figcaption
              className={`border-t px-3.5 py-2 font-mono text-xs tracking-wider ${isLight
                ? 'border-[#B5B398] bg-[#F3EFDC] text-[#7A1C18]'
                : 'border-[#243824] bg-[#060c06] text-[#f0c75e]'
                }`}
            >
              John Kramer, from Eric’s perspective
            </figcaption>
          </figure>

          <div className="space-y-4">
            <h2
              id="saw2-deal-title"
              className="font-cinzel text-xl font-bold sm:text-2xl"
            >
              Eric’s Deal
            </h2>
            <p className="text-sm leading-relaxed sm:text-base">
              <CharLink to="/characters/eric-matthews">Eric Matthews</CharLink> arrives at the steel plant with a police team expecting to take{' '}
              <CharLink to="/characters/john-kramer">John Kramer</CharLink> into custody. Then he sees{' '}
              <CharLink to="/characters/daniel-matthews">Daniel</CharLink> on one of the monitors. John asks Eric to put aside the interrogation and sit with him until the timer runs out. He tells Eric that he will see his son again if he stays.{' '}
              <CharLink to={kerryRoute}>Kerry</CharLink> wants Eric to keep John talking while the team traces the signal, so for a while the police investigation depends on Eric remaining at the table.
            </p>
            <p className="text-sm leading-relaxed sm:text-base">
              Then the footage shows <CharLink to={xavierRoute}>Xavier</CharLink> pursuing the other prisoners. Eric knows that several of them have a reason to hate him, and he has just watched them discover that Daniel is his son. From where he is sitting,{' '}
              <KeyPhrase>every minute he spends listening feels like another minute Daniel has to survive alone</KeyPhrase>. Eric finally forces John to take him to the house. He leaves before the timer can run out.
            </p>
          </div>
        </div>
      </section>

      {/* 4. The Story — always visible */}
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

      {/* 5. Reveal the ending — closed by default */}
      <section
        id="case-ending"
        aria-labelledby="film-ending-title"
        className={`scroll-mt-20 space-y-4 rounded-lg border p-4 sm:p-6 ${surface}`}
      >
        <h2 id="film-ending-title" className="font-cinzel text-xl font-bold sm:text-2xl">
          The Ending
        </h2>
        <button
          type="button"
          aria-expanded={endingRevealed}
          aria-controls="saw2-ending-content"
          onClick={() => setEndingRevealed((open) => !open)}
          className="cursor-pointer rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
        >
          {endingRevealed ? 'Hide the ending' : 'Reveal the ending'}
        </button>

        <div id="saw2-ending-content" hidden={!endingRevealed}>
          {endingRevealed && (
            <div className="space-y-8 pt-2">
              {/* Ending Tabs: Eric's Search & Daniel at the Factory */}
              <div className="grid gap-6 md:grid-cols-2 md:items-start">
                <div className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
                  {endingTab === 'eric' ? (
                    <img
                      key="ending-eric-img"
                      src={ericCloseupUrl}
                      alt="Close-up portrait of Detective Eric Matthews"
                      className="tape-notes block aspect-[4/3] w-full object-cover object-top select-none"
                    />
                  ) : (
                    <img
                      key="ending-daniel-img"
                      src={LOCAL_SCENES.danielSafe}
                      alt="Daniel Matthews inside the safe at the factory wearing an oxygen mask"
                      className="tape-notes block aspect-[4/3] w-full object-cover select-none"
                    />
                  )}
                </div>

                <div className="space-y-4">
                  <div
                    role="tablist"
                    aria-label="Saw II ending perspectives"
                    className={`flex flex-wrap gap-x-5 border-b ${divider}`}
                  >
                    <button
                      id="saw2-ending-tab-eric"
                      type="button"
                      role="tab"
                      aria-selected={endingTab === 'eric'}
                      aria-controls="saw2-ending-tabpanel"
                      tabIndex={endingTab === 'eric' ? 0 : -1}
                      onClick={() => setEndingTab('eric')}
                      onKeyDown={handleEndingTabKeyDown}
                      className={`cursor-pointer border-b-2 px-1 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${endingTab === 'eric'
                        ? 'border-[#9e352d]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                    >
                      Eric’s Search
                    </button>
                    <button
                      id="saw2-ending-tab-daniel"
                      type="button"
                      role="tab"
                      aria-selected={endingTab === 'daniel'}
                      aria-controls="saw2-ending-tabpanel"
                      tabIndex={endingTab === 'daniel' ? 0 : -1}
                      onClick={() => setEndingTab('daniel')}
                      onKeyDown={handleEndingTabKeyDown}
                      className={`cursor-pointer border-b-2 px-1 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${endingTab === 'daniel'
                        ? 'border-[#9e352d]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                    >
                      Daniel at the Factory
                    </button>
                  </div>

                  <div
                    id="saw2-ending-tabpanel"
                    role="tabpanel"
                    aria-labelledby={`saw2-ending-tab-${endingTab}`}
                    key={endingTab}
                    className="tape-notes space-y-4"
                  >
                    {endingTab === 'eric' ? (
                      <>
                        <h3 className="font-cinzel text-lg font-bold sm:text-xl">
                          Eric’s Search
                        </h3>
                        <p className="text-sm leading-relaxed sm:text-base">
                          <CharLink to="/characters/eric-matthews">Eric</CharLink> arrives at the steel plant expecting to question{' '}
                          <CharLink to="/characters/john-kramer">John Kramer</CharLink>. Then he sees{' '}
                          <CharLink to="/characters/daniel-matthews">Daniel</CharLink> on one of the monitors, trapped in a house with people who have reasons to hate him. John asks Eric to stay and talk until the timer runs out. Eric agrees to wait while{' '}
                          <CharLink to={kerryRoute}>Kerry’s</CharLink> team traces the signal, but every time the screen cuts back to the house, he sees another reason to leave.
                        </p>
                        <p className="text-sm leading-relaxed sm:text-base">
                          When <CharLink to={xavierRoute}>Xavier</CharLink> starts hunting the other prisoners for the numbers to the safe, Eric decides the police won’t get there in time. He forces John to take him to the house himself. He leaves the factory believing he is following Daniel’s movements as they happen. By the time the police trace the signal, Eric is already on his way.
                        </p>
                        <p className="text-sm leading-relaxed sm:text-base">
                          <KeyPhrase>The police discover that the house game was recorded before the raid</KeyPhrase>. The danger Eric saw on the monitors had already passed for Daniel. The images told Eric what his son had gone through, but they never told him where Daniel was while he watched.
                        </p>
                        <div className="pt-1">
                          <Link
                            to="/characters/eric-matthews"
                            className={`inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current ${isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]'
                              }`}
                          >
                            Explore Eric Matthews
                            <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="font-cinzel text-lg font-bold sm:text-xl">
                          Daniel at the Factory
                        </h3>
                        <p className="text-sm leading-relaxed sm:text-base">
                          While <CharLink to="/characters/eric-matthews">Eric</CharLink> searches the house, the timer at the steel plant reaches zero. A safe opens in the same room where he had been talking with{' '}
                          <CharLink to="/characters/john-kramer">John</CharLink>. Inside is{' '}
                          <CharLink to="/characters/daniel-matthews">Daniel</CharLink>, alive and breathing through an oxygen mask. The film finally shows where Daniel was while his father watched the monitors and tried to work out how to reach him.
                        </p>
                        <p className="text-sm leading-relaxed sm:text-base">
                          John had told Eric that Daniel would be in a safe place if he stayed. Eric heard that as a promise about what would happen later.{' '}
                          <KeyPhrase>The opening of the safe reveals how literally John meant it</KeyPhrase>. The countdown in the factory marked the moment when Daniel would be found. Eric left before he could see it reach zero.
                        </p>
                        <p className="text-sm leading-relaxed sm:text-base">
                          Daniel’s rescue and Eric’s search end in two different places. The police find Daniel at the factory. Eric reaches the house still expecting to find him there. He never gets to see the safe open or learn that Daniel made it out.
                        </p>
                        <div className="pt-1">
                          <Link
                            to="/characters/daniel-matthews"
                            className={`inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current ${isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]'
                              }`}
                          >
                            Explore Daniel Matthews
                            <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Full-width: The Tape Left for Eric */}
              <div className={`border-t pt-6 ${divider}`}>
                <audio
                  ref={tapeAudioRef}
                  src={LOCAL_SCENES.ericTapeAudio}
                  preload="none"
                  onLoadedMetadata={(event) => {
                    if (Number.isFinite(event.currentTarget.duration)) {
                      setTapeDuration(event.currentTarget.duration);
                    }
                  }}
                  onTimeUpdate={(event) => {
                    setTapeCurrentTime(event.currentTarget.currentTime);
                  }}
                  onEnded={() => {
                    setTapePlaying(false);
                    setTapeCurrentTime(0);
                  }}
                  onError={() => {
                    setTapePlaying(false);
                    setTapeError(true);
                  }}
                />

                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  {/* Text & audio controls (second on mobile, left on desktop) */}
                  <div className="order-2 space-y-4 md:order-1">
                    <h3 className="font-cinzel text-xl font-bold sm:text-2xl">
                      The Tape Left for Eric
                    </h3>
                    <p className="text-sm leading-relaxed sm:text-base">
                      <CharLink to="/characters/eric-matthews">Eric</CharLink> reaches the end of his search without finding{' '}
                      <CharLink to="/characters/daniel-matthews">Daniel</CharLink>. He is ambushed and wakes up chained to a pipe. A recorder has been left within reach. He has spent the film watching screens for any sign of his son, and now the only thing he can do is press play and listen.
                    </p>
                    <p className="text-sm leading-relaxed sm:text-base">
                      By this point, Daniel has already been found. Eric still has no idea. The tape gives him a different answer from the one he came looking for. It explains why he has been brought there and makes clear that{' '}
                      <KeyPhrase>the search he thought he was leading was part of a test arranged for him</KeyPhrase>.
                    </p>

                    <div className="space-y-3 pt-1">
                      <button
                        type="button"
                        onClick={toggleEricTape}
                        className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#7A1C18] px-4 py-2 text-sm font-semibold text-[#FAF6E8] transition-colors hover:bg-[#92221d]"
                      >
                        {tapePlaying ? (
                          <>
                            <Pause size={14} aria-hidden="true" />
                            Pause the tape
                          </>
                        ) : (
                          <>
                            <Play size={14} aria-hidden="true" />
                            Play the tape
                          </>
                        )}
                      </button>

                      {(tapePlaying || tapeCurrentTime > 0) && (
                        <div className="space-y-1.5">
                          <div
                            role="slider"
                            tabIndex={0}
                            aria-label="Eric’s tape audio progress"
                            aria-valuemin={0}
                            aria-valuemax={Math.round(tapeDuration)}
                            aria-valuenow={Math.round(tapeCurrentTime)}
                            onClick={handleTapeSeek}
                            onKeyDown={(event) => {
                              const audio = tapeAudioRef.current;
                              if (!audio) return;
                              if (event.key === 'ArrowRight') {
                                event.preventDefault();
                                audio.currentTime = Math.min(tapeDuration, audio.currentTime + 5);
                                setTapeCurrentTime(audio.currentTime);
                              } else if (event.key === 'ArrowLeft') {
                                event.preventDefault();
                                audio.currentTime = Math.max(0, audio.currentTime - 5);
                                setTapeCurrentTime(audio.currentTime);
                              }
                            }}
                            className={`h-2 w-full cursor-pointer overflow-hidden rounded-full ${isLight ? 'bg-[#B5B398]/50' : 'bg-[#243824]'
                              }`}
                          >
                            <div
                              className="h-full rounded-full bg-[#9e352d] transition-[width] duration-150"
                              style={{
                                width: `${tapeDuration > 0 ? Math.min(100, (tapeCurrentTime / tapeDuration) * 100) : 0}%`,
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between font-mono text-xs opacity-75">
                            <span>{formatTime(tapeCurrentTime)}</span>
                            <span>{formatTime(tapeDuration)}</span>
                          </div>
                        </div>
                      )}

                      {tapeError && (
                        <p role="status" className="text-xs opacity-80">
                          Audio playback is unavailable.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Horizontal FOR ERIC cassette (first on mobile, right on desktop) */}
                  <div className="order-1 flex justify-center md:order-2">
                    <button
                      type="button"
                      onClick={toggleEricTape}
                      aria-label={tapePlaying ? 'Pause the FOR ERIC cassette tape' : 'Play the FOR ERIC cassette tape'}
                      className="animate-saw2-cassette-in group w-full max-w-md cursor-pointer rounded-sm p-2 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9c389]"
                    >
                      <img
                        src={LOCAL_SCENES.ericTape}
                        alt="Horizontal cassette tape labeled FOR ERIC"
                        className="block h-auto w-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)] select-none"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
