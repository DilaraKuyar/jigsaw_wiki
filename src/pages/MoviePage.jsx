import React, { useEffect, useLayoutEffect, useState, useCallback, useRef } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import {
  getMovieConfigBySlug,
  fetchMovieFullData,
  getTmdbImageUrl,
  SAW_MOVIES,
  resolveActorProfilePath,
  isActorBlackAndWhite,
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import FilmHero from '../components/FilmHero';
import Saw2Hero from '../components/Saw2Hero';
import Saw4Hero from '../components/Saw4Hero';
import SawIBathroomCase from '../components/SawIBathroomCase';
import SawICaseNarrative from '../components/SawICaseNarrative';
import SawIICaseNarrative from '../components/SawIICaseNarrative';
import SawIIICaseNarrative from '../components/SawIIICaseNarrative';
import SawIVCaseNarrative from '../components/SawIVCaseNarrative';
import SawVCaseNarrative from '../components/SawVCaseNarrative';
import SawVICaseNarrative from '../components/SawVICaseNarrative';
import SawVIICaseNarrative from '../components/SawVIICaseNarrative';
import JigsawCaseNarrative from '../components/JigsawCaseNarrative';
import SawXCaseNarrative from '../components/SawXCaseNarrative';
import SpiralCaseNarrative from '../components/SpiralCaseNarrative';
import FilmCaseNarrative from '../components/FilmCaseNarrative';
import { SAW_I_CASE } from '../data/sawICase';
import { getCharacterRoute } from '../data/characterDossiers';
import { FILM_HEROES } from '../data/filmHeroes';
import { FilmCaseEvents } from '../data/characterDossiers';
import { useLanguage } from '../context/LanguageContext';
import {
  Calendar,
  Clock,
  Star,
  Film,
  Users,
  Image as ImageIcon,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';

const FLICKER_AUDIO_VOLUME = 0.68; // %20 azaltılmış ses seviyesi (0.85 -> 0.68)
const BATHROOM_HALF_TRANSITION_MS = 400;

function playBathroomDescent() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const audio = new AudioContext();

  audio.resume().then(() => {
    const start = audio.currentTime;
    const scrape = audio.createBufferSource();
    scrape.buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.65), audio.sampleRate);
    const samples = scrape.buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    const metal = audio.createBiquadFilter();
    metal.type = 'bandpass';
    metal.Q.value = 5;
    metal.frequency.setValueAtTime(1600, start);
    metal.frequency.exponentialRampToValueAtTime(700, start + 0.65);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.095, start + 0.1);
    gain.gain.linearRampToValueAtTime(0, start + 0.65);
    scrape.connect(metal).connect(gain).connect(audio.destination);
    scrape.start();

    const click = audio.createOscillator();
    const clickGain = audio.createGain();
    const landing = start + 0.77;
    click.type = 'triangle';
    click.frequency.setValueAtTime(920, landing);
    click.frequency.exponentialRampToValueAtTime(100, landing + 0.025);
    clickGain.gain.setValueAtTime(0.1, landing);
    clickGain.gain.exponentialRampToValueAtTime(0.001, landing + 0.035);
    click.connect(clickGain).connect(audio.destination);
    click.onended = () => audio.close().catch(() => { });
    click.start(landing);
    click.stop(landing + 0.04);
  }).catch(() => audio.close().catch(() => { }));
}

export default function MoviePage() {
  const { slug } = useParams();
  const { hash } = useLocation();
  const movieConfig = getMovieConfigBySlug(slug);
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';
  const isSaw1 = slug === 'saw-i';
  const isSaw2 = slug === 'saw-ii';
  const isSaw3 = slug === 'saw-iii';
  const isSaw4 = slug === 'saw-iv';
  const isSaw5 = slug === 'saw-v';
  const isSaw6 = slug === 'saw-vi';
  const isSaw7 = slug === 'saw-vii';
  const isJigsaw = slug === 'jigsaw';
  const isSpiral = slug === 'spiral';
  const isSawX = slug === 'saw-x';
  // SAW I dışındaki filmlerin hero sahnesi (data/filmHeroes.js)
  const hero = FILM_HEROES[slug];
  // Tam genişlikli, filmle bağlantılı özel hero sahnesi olan sayfalar
  const hasHero = isSaw1 || isSaw2 || isSaw4 || Boolean(hero);

  const caseFileRef = useRef(null);
  const castSectionRef = useRef(null);
  const bathroomButtonRef = useRef(null);
  const backToFilmRef = useRef(null);
  const bathroomHeroRef = useRef(null);
  const bathroomSceneRef = useRef(null);
  const [bathroomOpen, setBathroomOpen] = useState(false);
  const [bathroomTransition, setBathroomTransition] = useState('idle');
  const [saw6Transition, setSaw6Transition] = useState('idle');
  const [sawXPeelState, setSawXPeelState] = useState('idle');
  const sawXPeelTimerRef = useRef(null);
  const [caseScene, setCaseScene] = useState('tapes');
  const [activeStory, setActiveStory] = useState('amanda');
  const [endingRevealed, setEndingRevealed] = useState(false);
  const flickerAudioRef = useRef(null);
  const flickerLightsRef = useRef(null);
  const isFlickerMutedRef = useRef(false);
  const [isFlickerMuted, setIsFlickerMuted] = useState(false);
  const [movieData, setMovieData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [castSearch, setCastSearch] = useState('');
  const [visibleCastCount, setVisibleCastCount] = useState(6);
  const [activeTab, setActiveTab] = useState('OVERVIEW');

  const loadMovie = useCallback(async () => {
    if (!movieConfig) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMovieFullData(movieConfig.tmdbId, tmdbLang);
      setMovieData(data);
    } catch (err) {
      setMovieData(null);
      setError(err.message || t('errorLoad'));
    } finally {
      setLoading(false);
    }
  }, [movieConfig, tmdbLang, t]);

  useEffect(() => {
    if (!movieConfig) return;
    document.title = `${movieConfig.title} — SAW WIKI`;
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    loadMovie();
  }, [movieConfig, loadMovie]);

  useEffect(() => {
    const audio = flickerAudioRef.current;
    const lights = flickerLightsRef.current;
    if (!isSaw1 || isLight || bathroomOpen || !audio || !lights) return;

    audio.volume = FLICKER_AUDIO_VOLUME;
    audio.muted = isFlickerMutedRef.current;
    audio.currentTime = 0;

    const animations = lights.getAnimations({ subtree: true }).filter(
      (animation) => ['sawBathroomFlicker', 'sawLampGlowFlicker'].includes(animation.animationName)
    );
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame;

    function syncLights() {
      for (const animation of animations) {
        animation.currentTime = audio.currentTime * 1000;
      }
      frame = requestAnimationFrame(syncLights);
    }

    function retryPlayback() {
      if (audio.paused) audio.play().catch(() => { });
    }

    function startSync() {
      window.removeEventListener('pointerdown', retryPlayback);
      window.removeEventListener('keydown', retryPlayback);
      if (!animations.length || reducedMotion.matches || frame !== undefined) return;
      for (const animation of animations) animation.pause();
      syncLights();
    }

    audio.addEventListener('playing', startSync);
    window.addEventListener('pointerdown', retryPlayback);
    window.addEventListener('keydown', retryPlayback);
    retryPlayback();

    return () => {
      audio.removeEventListener('playing', startSync);
      window.removeEventListener('pointerdown', retryPlayback);
      window.removeEventListener('keydown', retryPlayback);
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
        for (const animation of animations) animation.play();
      }
      audio.pause();
    };
  }, [isSaw1, isLight, bathroomOpen]);

  useEffect(() => {
    setEndingRevealed(false);
    setSaw6Transition('idle');
    setSawXPeelState('idle');
    setVisibleCastCount(6);
    if (sawXPeelTimerRef.current) {
      window.clearTimeout(sawXPeelTimerRef.current);
      sawXPeelTimerRef.current = null;
    }
    if (!isSaw1) {
      setBathroomOpen(false);
      setBathroomTransition('idle');
      setCaseScene('tapes');
      setActiveStory('amanda');
    }
    return () => {
      if (sawXPeelTimerRef.current) {
        window.clearTimeout(sawXPeelTimerRef.current);
        sawXPeelTimerRef.current = null;
      }
    };
  }, [slug, isSaw1]);

  useEffect(() => {
    if (!isSaw1 || !['#bathroom-case', '#case-survivor', '#case-bathroom', '#outside-the-bathroom'].includes(hash)) return;
    if (hash === '#case-survivor') setActiveStory('amanda');
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [isSaw1, hash]);

  useLayoutEffect(() => {
    if (!isSaw1 || bathroomTransition === 'idle') return;

    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : BATHROOM_HALF_TRANSITION_MS;
    if (bathroomTransition === 'revealing') {
      const destination = bathroomOpen ? bathroomSceneRef.current : bathroomHeroRef.current;
      destination?.scrollIntoView({ behavior: 'instant', block: 'start' });
      const url = bathroomOpen ? '#bathroom-case' : window.location.pathname + window.location.search;
      window.history.replaceState(window.history.state, '', url);
    }
    const timer = window.setTimeout(() => {
      if (bathroomTransition === 'covering') {
        setBathroomOpen((open) => !open);
        setBathroomTransition('revealing');
      } else {
        const button = bathroomOpen ? backToFilmRef.current : bathroomButtonRef.current;
        button?.focus({ preventScroll: true });
        setBathroomTransition('idle');
      }
    }, duration);

    return () => window.clearTimeout(timer);
  }, [bathroomOpen, bathroomTransition, isSaw1]);

  const toggleFlickerMute = () => {
    const nextMuted = !isFlickerMuted;
    isFlickerMutedRef.current = nextMuted;
    setIsFlickerMuted(nextMuted);
    const audio = flickerAudioRef.current;
    if (!audio) return;
    audio.muted = nextMuted;
    if (!nextMuted) {
      audio.volume = FLICKER_AUDIO_VOLUME;
      audio.play().catch(() => { });
    }
  };

  const scrollToCaseFile = () => {
    if (isSaw7) {
      document.getElementById('saw7-bobby')?.scrollIntoView({
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
        block: 'start',
      });
      return;
    }
    if (isSawX) {
      if (sawXPeelState !== 'idle') return;
      const target = document.getElementById('sawx-abandoned-stage');
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        target?.scrollIntoView({ behavior: 'instant', block: 'start' });
        return;
      }
      // Mount fixed Hero overlay first, then instantaneously scroll underneath it to the operating room
      // so as the fixed hero peels away from the right, the user is seamlessly already scrolled down
      // while the real top Hero stays completely intact when scrolling back up.
      setSawXPeelState('peeling');
      window.requestAnimationFrame(() => {
        target?.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      sawXPeelTimerRef.current = window.setTimeout(() => {
        setSawXPeelState('idle');
        sawXPeelTimerRef.current = null;
      }, 940);
      return;
    }
    if (isSaw6) {
      if (saw6Transition !== 'idle') return;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        document.getElementById('saw6-carousel')?.scrollIntoView({ behavior: 'instant', block: 'start' });
        return;
      }
      setSaw6Transition('covering');
      window.setTimeout(() => {
        document.getElementById('saw6-carousel')?.scrollIntoView({ behavior: 'instant', block: 'start' });
        setSaw6Transition('revealing');
        window.setTimeout(() => {
          setSaw6Transition('idle');
        }, 500);
      }, 440);
      return;
    }
    if (caseFileRef.current) {
      caseFileRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openCastSection = (characterQuery = null) => {
    setActiveTab('OVERVIEW');
    setCastSearch('');
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (characterQuery) {
          const query = characterQuery.toLowerCase();
          const card = castSectionRef.current?.querySelector(`[data-cast-search*="${query}"]`);
          if (card) {
            card.scrollIntoView({ behavior, block: 'center' });
            card.focus?.({ preventScroll: true });
            return;
          }
        }
        castSectionRef.current?.scrollIntoView({ behavior, block: 'start' });
      });
    });
  };

  const switchBathroomScene = () => {
    if (bathroomTransition !== 'idle') return;
    if (!bathroomOpen && !isFlickerMuted && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      playBathroomDescent();
    }
    setBathroomTransition('covering');
  };

  const scrollToBathroomScene = (nextScene = 'tapes') => {
    setCaseScene(nextScene);
    setBathroomOpen(true);
    bathroomSceneRef.current?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  if (!movieConfig) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        <div
          className={`p-8 rounded-lg border text-center space-y-4 ${isLight
            ? 'bg-[#FAF6E8] border-[#782E28] text-[#211D19]'
            : 'bg-[#091209] border-[#782E28] text-[#eae2d3]'
            }`}
        >
          <h1 className="font-cinzel text-2xl font-bold">{t('movieNotFound')}</h1>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded bg-[#782E28] text-[#FAF6E8] font-mono-saw text-xs uppercase"
          >
            {t('backToHome')}
          </Link>
        </div>
      </div>
    );
  }

  const currentIndex = SAW_MOVIES.findIndex((m) => m.slug === movieConfig.slug);
  const prevMovie = currentIndex > 0 ? SAW_MOVIES[currentIndex - 1] : null;
  const nextMovie =
    currentIndex < SAW_MOVIES.length - 1 ? SAW_MOVIES[currentIndex + 1] : null;

  const backdropUrl = movieData?.backdrop_path
    ? getTmdbImageUrl(movieData.backdrop_path, 'w1280')
    : null;
  const posterUrl = movieData?.poster_path
    ? getTmdbImageUrl(movieData.poster_path, 'w500')
    : null;

  const castRole = (person) => isSaw1 && person.name === 'Tobin Bell'
    ? endingRevealed ? 'John Kramer / Jigsaw' : 'John Kramer'
    : person.character || t('unknownRole');
  const getSaw1CastRank = (person) => {
    const actorName = (person.name || '').toLowerCase();
    const characterName = (person.character || '').toLowerCase();
    const index = SAW_I_CASE.castOrder.findIndex(
      ({ actors, characters }) =>
        actors.some((actor) => actorName === actor) ||
        characters.some((character) => characterName.includes(character))
    );
    return index === -1 ? SAW_I_CASE.castOrder.length : index;
  };
  const castWithPhotos = (movieData?.credits?.cast || [])
    .filter((person) => Boolean(resolveActorProfilePath(person, person.name)))
    .sort((a, b) => (isSaw1 ? getSaw1CastRank(a) - getSaw1CastRank(b) : 0));
  const castList = castWithPhotos.filter(
    (person) =>
      person.name.toLowerCase().includes(castSearch.toLowerCase()) ||
      (isSaw1 ? castRole(person) : person.character || '').toLowerCase().includes(castSearch.toLowerCase())
  );

  const backdrops = (movieData?.images?.backdrops || []).slice(0, 12);
  const posters = (movieData?.images?.posters || []).slice(0, 10);
  const directors = (movieData?.credits?.crew || [])
    .filter((c) => c.job === 'Director')
    .map((c) => c.name);

  return (
    <div className={hasHero ? `movie-page w-full ${isLight ? 'movie-page-light' : isSaw6 ? 'movie-page-rust' : ''}` : 'space-y-8'}>
      {/* =====================================================================
          SAW I (2004) ÖZEL BANYO SAHNESİ HERO BÖLÜMÜ
          - Arka planda saw1.png yer alır.
          - Işık yanıp kapandıkça saw1_light_flickering.mp3 elektrik cızırtısı sesi senkron oynar.
         ===================================================================== */}
      {isSaw1 && (
        <div
          ref={bathroomHeroRef}
          className={`saw-i-hero relative isolate scroll-mt-16 ${!bathroomOpen && bathroomTransition === 'covering' ? 'bathroom-camera-descending' : ''
            }`}
        >
          <section
            className={`relative w-full overflow-hidden ${isLight ? 'bg-transparent' : 'bg-[#020502]'
              }`}
          >
            {/* Işık yanıp kapandıkça oynayan saw1_light_flickering.mp3 ses/medya öğesi */}
            <audio
              ref={flickerAudioRef}
              src="/media/saw1/audio/light-flickering.mp3"
              preload="auto"
              loop
              className="hidden"
            />

            {/* Üst devam geçişi (yalnızca koyu modda) */}
            {!isLight && (
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-0 h-20 z-20 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to bottom, #020502 0%, rgba(2, 5, 2, 0.45) 55%, transparent 100%)',
                }}
              />
            )}

            {/* Ana Görsel Konteyneri */}
            <div className="relative w-full min-h-[540px] sm:min-h-[640px] lg:min-h-[740px]">
              {/* Elektrik Gidip Gelme (Flicker) Efektli saw1.png Katmanı */}
              <div
                ref={flickerLightsRef}
                data-bathroom-camera-image=""
                className={`absolute inset-0 z-0 overflow-hidden ${isLight ? 'bg-transparent' : 'bg-[#020502]'
                  }`}
                style={
                  isLight
                    ? {
                      WebkitMaskImage:
                        'linear-gradient(to bottom, black 0%, black 60%, rgba(0,0,0,0.8) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)',
                      maskImage:
                        'linear-gradient(to bottom, black 0%, black 60%, rgba(0,0,0,0.8) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)',
                    }
                    : undefined
                }
              >
                <img
                  src={isLight ? '/backgrounds/light/saw1.png' : '/backgrounds/dark/saw1.png'}
                  alt="SAW I Bathroom Scene"
                  className={`w-full h-full object-cover object-[70%_center] sm:object-center select-none ${isLight ? '' : 'animate-saw-flicker'
                    }`}
                />

                {/* Sağ üstteki lambadan lavaboya ve fayanslara vuran sıcak elektrik ışığı halesi (yalnızca koyu modda) */}
                {!isLight && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none animate-saw-lamp-glow mix-blend-screen"
                    style={{
                      background:
                        'radial-gradient(38% 55% at 89% 18%, rgba(255, 214, 138, 0.34) 0%, rgba(210, 158, 78, 0.12) 45%, transparent 80%)',
                    }}
                  />
                )}

                {/* Sol tarafı koyu banyo siyah-yeşiliyle tamamlayan yumuşak geçiş (yalnızca koyu modda) */}
                {!isLight && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.92) 32%, rgba(4, 10, 5, 0.35) 56%, transparent 78%)',
                    }}
                  />
                )}
              </div>

              {/* Sol metin ve banyo dosyası düğmesi */}
              <div className="bathroom-camera-copy movie-hero-copy relative z-30">
                <div className="max-w-xl space-y-3 lg:space-y-4">
                  <div className="inline-block">
                    <h1
                      className={`movie-hero-title font-cinzel ${isLight
                        ? 'text-[#211D19] drop-shadow-[0_2px_10px_rgba(243,239,220,0.75)]'
                        : 'text-[#F3EFE6] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]'
                        }`}
                    >
                      SAW I
                    </h1>
                    <div
                      className="h-[3px] w-full mt-3 rounded-full"
                      style={{
                        background:
                          'linear-gradient(90deg, #8b1e18 0%, #782E28 75%, transparent 100%)',
                      }}
                    />
                  </div>

                  <div
                    className={`font-cinzel text-lg sm:text-xl tracking-wide font-normal ${isLight ? 'text-[#423930] font-semibold' : 'text-[#dfd9cc]'
                      }`}
                  >
                    2004 &middot; {movieData?.runtime || 103} {t('minShort')}
                  </div>

                  <p
                    className={`font-serif text-base sm:text-xl leading-relaxed max-w-lg ${isLight
                      ? 'text-[#26211d] drop-shadow-[0_1px_6px_rgba(243,239,220,0.85)]'
                      : 'text-[#e2ddd0]/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]'
                      }`}
                  >
                    <strong>{SAW_I_CASE.hero}</strong>
                  </p>

                  <div className="pt-3 flex flex-wrap items-center gap-3">
                    <a
                      href="#bathroom-case"
                      ref={bathroomButtonRef}
                      onClick={(event) => {
                        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                        event.preventDefault();
                        if (bathroomOpen) {
                          bathroomSceneRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
                        } else {
                          switchBathroomScene();
                        }
                      }}
                      className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-lg bg-[#7A1C18] hover:bg-[#92221d] text-[#F5EFE6] font-serif text-base sm:text-lg font-medium tracking-wide shadow-[0_6px_25px_rgba(0,0,0,0.45)] transition-all duration-200 cursor-pointer"
                    >
                      <span>Open case file</span>
                      <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                    </a>

                    {/* Işık Cızırtısı Sesi Aç / Kapat Amblemi (yalnızca koyu modda) */}
                    {!isLight && (
                      <button
                        type="button"
                        onClick={toggleFlickerMute}
                        title={isFlickerMuted ? 'Unmute light flicker sound' : 'Mute light flicker sound'}
                        aria-label={isFlickerMuted ? 'Unmute light flicker sound' : 'Mute light flicker sound'}
                        className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-black/70 hover:bg-[#7A1C18] text-[#F5EFE6] border border-[#F5EFE6]/25 hover:border-[#F5EFE6]/60 shadow-[0_6px_25px_rgba(0,0,0,0.8)] transition-all duration-200 cursor-pointer"
                      >
                        {isFlickerMuted ? (
                          <VolumeX className="w-5 h-5 text-[#DDC9AE]" />
                        ) : (
                          <Volume2 className="w-5 h-5 text-[#F5EFE6]" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </section>
          <div id="bathroom-case" ref={bathroomSceneRef} className="relative min-h-[max(520px,calc(100svh-4rem))] scroll-mt-20">
            <SawIBathroomCase
              isLight={isLight}
              backButtonRef={backToFilmRef}
              onBack={() => {
                if (bathroomOpen) switchBathroomScene();
                else bathroomHeroRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
              }}
              scene={caseScene}
              onSceneChange={setCaseScene}
              endingRevealed={endingRevealed}
            />
          </div>
          <div
            aria-hidden="true"
            className={`fixed inset-0 z-40 bg-black transition-opacity ease-in-out motion-reduce:transition-none ${bathroomTransition === 'covering' ? 'opacity-100 delay-[240ms] duration-[150ms]' : 'opacity-0 duration-[400ms]'
              } ${bathroomTransition === 'idle' ? 'pointer-events-none' : ''}`}
          />
        </div>
      )}

      {/* =====================================================================
          SAW II (2005) ÖZEL İNTERAKTİF FİŞ + TÜPLÜ TV + BILLY VİDEO SAHNESİ
         ===================================================================== */}
      {isSaw2 && (
        <Saw2Hero
          movieData={movieData}
          hero={hero}
          t={t}
          isLight={isLight}
          onOpenCaseFile={scrollToCaseFile}
        />
      )}

      {/* =====================================================================
          SAW IV (2007) ÖZEL İNTERAKTİF MORG + OTOPSİ KASETİ SAHNESİ
         ===================================================================== */}
      {isSaw4 && (
        <Saw4Hero
          movieData={movieData}
          hero={hero}
          t={t}
          isLight={isLight}
          onOpenCaseFile={scrollToCaseFile}
        />
      )}

      {/* =====================================================================
          DİĞER FİLMLER (SAW III – SAW X) — konuyla bağlantılı TMDB karesiyle hero
         ===================================================================== */}
      {hero && !isSaw1 && !isSaw2 && !isSaw4 && isSawX && (
        <>
          {/* Real intact X-ray Hero at the top of the page (stays untouched when scrolling back up) */}
          <FilmHero
            title={movieConfig.title}
            hero={hero}
            movieData={movieData}
            t={t}
            isLight={isLight}
            onOpenCaseFile={scrollToCaseFile}
            fullViewport
          />

          {/* Seamless right-side slide-peel overlay that peels away while the page is already scrolled below */}
          {sawXPeelState === 'peeling' && (
            <div
              aria-hidden="true"
              className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-hidden pointer-events-none [perspective:1600px]"
            >
              <div className="sawx-hero-peeling relative h-full w-full overflow-hidden">
                <FilmHero
                  title={movieConfig.title}
                  hero={hero}
                  movieData={movieData}
                  t={t}
                  isLight={isLight}
                  onOpenCaseFile={() => { }}
                  fullViewport
                />
                <div className="sawx-peel-sheen pointer-events-none absolute -inset-1/2 z-30 bg-gradient-to-bl from-black/65 via-[#f6dfb0]/45 to-transparent" />
              </div>
            </div>
          )}

          {/* Abandoned operating room section sitting strictly below the fold under the intact Hero */}
          <section
            id="sawx-abandoned-stage"
            aria-label="Abandoned clinic operating room"
            className="relative w-full min-h-[max(540px,calc(100svh-4rem))] scroll-mt-16 overflow-hidden bg-[#040704]"
          >
            <img
              src="/media/sawx/scenes/abandoned-clinic.png"
              alt="Abandoned operating room inside Cecilia's clinic with surgical lamp"
              className="absolute inset-0 h-full w-full object-cover select-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/75 via-black/30 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 z-30 mx-auto max-w-[1440px] px-4 pb-6 sm:px-6 sm:pb-7">
              <p className="font-mono-saw text-xs font-semibold tracking-[0.2em] text-[#e9c389] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                Abandoned Clinic &middot; Mexico City
              </p>
              <h2 id="sawx-cure-title" className="mt-1 font-cinzel text-2xl font-bold text-[#FAF6E8] drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)] sm:text-4xl">
                The Cure That Never Was
              </h2>
            </div>
          </section>
        </>
      )}

      {hero && !isSaw1 && !isSaw2 && !isSaw4 && !isSawX && (
        <>
          <FilmHero
            title={movieConfig.title}
            hero={hero}
            movieData={movieData}
            t={t}
            isLight={isLight}
            onOpenCaseFile={scrollToCaseFile}
            zooming={isSaw6 && saw6Transition === 'covering'}
          />
          {isSaw6 && (
            <div
              aria-hidden="true"
              className={`fixed inset-0 z-40 bg-[#120402] transition-opacity ease-in-out motion-reduce:transition-none ${saw6Transition === 'covering'
                ? 'opacity-100 delay-[260ms] duration-[170ms]'
                : 'opacity-0 duration-[380ms]'
                } ${saw6Transition === 'idle' ? 'pointer-events-none' : ''}`}
            />
          )}
        </>
      )}

      {/* =====================================================================
          VAKA DOSYASI / DETAYLAR, OYUNCULAR VE SAHNELER BÖLÜMÜ
         ===================================================================== */}
      <div
        ref={caseFileRef}
        className={hasHero ? `movie-details w-full px-4 sm:px-6 ${isSawX ? 'pt-0 pb-12' : 'py-12'}` : ''}
      >
        <div className={hasHero ? 'max-w-[1440px] mx-auto space-y-8' : 'space-y-8'}>
          {isSaw1 ? (
            <SawICaseNarrative
              isLight={isLight}
              activeStory={activeStory}
              setActiveStory={setActiveStory}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
              onReturnToBathroom={() => scrollToBathroomScene('tapes')}
            />
          ) : isSaw2 ? (
            <SawIICaseNarrative
              isLight={isLight}
              backdrops={movieData?.images?.backdrops || []}
              cast={movieData?.credits?.cast || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : isSaw3 ? (
            <SawIIICaseNarrative
              isLight={isLight}
              cast={movieData?.credits?.cast || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : isSaw4 ? (
            <SawIVCaseNarrative
              isLight={isLight}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : isSaw5 ? (
            <SawVCaseNarrative
              isLight={isLight}
              backdrops={movieData?.images?.backdrops || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : isSaw6 ? (
            <SawVICaseNarrative
              isLight={isLight}
              backdrops={movieData?.images?.backdrops || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
              revealingFromHero={saw6Transition === 'revealing'}
            />
          ) : isSaw7 ? (
            <SawVIICaseNarrative
              isLight={isLight}
              backdrops={movieData?.images?.backdrops || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : isJigsaw ? (
            <JigsawCaseNarrative
              isLight={isLight}
              backdrops={movieData?.images?.backdrops || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : isSpiral ? (
            <SpiralCaseNarrative
              isLight={isLight}
              backdrops={movieData?.images?.backdrops || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : isSawX ? (
            <SawXCaseNarrative
              isLight={isLight}
              backdrops={movieData?.images?.backdrops || []}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          ) : (
            <FilmCaseNarrative
              slug={movieConfig.slug}
              isLight={isLight}
              endingRevealed={endingRevealed}
              setEndingRevealed={setEndingRevealed}
            />
          )}
          {/* TOP HEADER & PREV/NEXT FILM NAVIGATION */}
          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${isLight ? 'border-[#B5B398]' : 'border-[#1b2a1b]'
              }`}
          >
            <div className="flex items-center gap-3">
              <h2
                className={`font-cinzel text-2xl sm:text-4xl font-black tracking-wider ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                  }`}
              >
                {movieConfig.title}
              </h2>
              <span
                className={`hidden sm:inline-block font-mono-saw text-xs px-2.5 py-0.5 rounded border ${isLight
                  ? 'bg-[#FAF6E8] border-[#B5B398] text-[#782E28]'
                  : 'bg-[#0c160c] border-[#253825] text-[#b8c4b2]'
                  }`}
              >
                {movieConfig.fullTitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/locations?film=${movieConfig.slug}`}
                className={`inline-flex items-center rounded border px-3 py-1.5 font-cinzel text-xs font-bold tracking-wider hover:border-[#782E28] ${isLight ? 'border-[#B5B398] bg-[#FAF6E8] text-[#782E28]' : 'border-[#253825] bg-[#0c160c] text-[#f2eadc]'}`}
              >
                Film locations
              </Link>
              {prevMovie && (
                <Link
                  to={`/movies/${prevMovie.slug}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-cinzel text-xs font-bold tracking-wider transition-all ${isLight
                    ? 'bg-[#FAF6E8] text-[#211D19] border-[#B5B398] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28]'
                    : 'bg-[#0c160c] text-[#d6dfd2] border-[#253825] hover:bg-[#782E28] hover:text-[#FAF6E8]'
                    }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{prevMovie.navLabel}</span>
                </Link>
              )}
              {nextMovie && (
                <Link
                  to={`/movies/${nextMovie.slug}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-cinzel text-xs font-bold tracking-wider transition-all ${isLight
                    ? 'bg-[#FAF6E8] text-[#211D19] border-[#B5B398] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28]'
                    : 'bg-[#0c160c] text-[#d6dfd2] border-[#253825] hover:bg-[#782E28] hover:text-[#FAF6E8]'
                    }`}
                >
                  <span>{nextMovie.navLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* VISIBLE ERROR BANNER WITH RETRY BUTTON */}
          {error && (
            <div className="p-4 rounded bg-[#782E28] border border-[#211D19] text-[#FAF6E8] flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={loadMovie}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#FAF6E8] text-[#211D19] font-mono-saw text-xs font-bold uppercase hover:bg-[#F3EFDC] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* MAIN FILM SHOWCASE CARD */}
          {isSaw1 && <h2 className={`font-cinzel text-xl font-bold sm:text-2xl ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'}`}>Film Details</h2>}
          <section
            className={`relative rounded-xl overflow-hidden border-2 transition-colors ${isLight
              ? 'bg-[#FAF6E8] border-[#782E28] shadow-[0_8px_30px_rgba(33,29,25,0.08)]'
              : 'bg-[#0a130a]/90 border-[#243824] shadow-[0_12px_40px_rgba(0,0,0,0.85)]'
              }`}
          >
            {backdropUrl && (
              <div
                className={`absolute inset-0 pointer-events-none ${isLight ? 'opacity-[0.07]' : 'opacity-15'
                  }`}
              >
                <img src={backdropUrl} alt="" className="w-full h-full object-cover" />
              </div>
            )}

            <div className={`relative z-10 grid ${isSaw1 ? 'grid-cols-[minmax(72px,24%)_minmax(0,1fr)] items-start gap-3 p-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6 sm:p-5' : 'grid-cols-1 items-center gap-6 p-6 sm:p-8 md:grid-cols-12'}`}>
              {/* Left: Film Poster */}
              <div className={`flex justify-center ${isSaw1 ? 'min-w-0' : 'md:col-span-4 lg:col-span-3'}`}>
                {loading ? (
                  <div
                    className={`${isSaw1 ? 'w-full' : 'w-56'} aspect-[2/3] rounded-lg animate-pulse border ${isLight
                      ? 'bg-[#DDC9AE]/40 border-[#B5B398]'
                      : 'bg-[#122012] border-[#253825]'
                      }`}
                  />
                ) : posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={movieConfig.title}
                    className={`${isSaw1 ? 'w-full' : 'w-56 sm:w-64'} rounded-lg border-2 border-[#782E28] shadow-[0_8px_24px_rgba(0,0,0,0.5)] object-cover`}
                  />
                ) : (
                  <div
                    className={`${isSaw1 ? 'w-full p-1' : 'w-56 p-4'} aspect-[2/3] rounded-lg border-2 border-[#782E28] flex items-center justify-center text-center font-mono-saw text-xs ${isLight ? 'bg-[#F3EFDC] text-[#211D19]/70' : 'bg-[#0e190e] text-[#b8c4b2]'
                      }`}
                  >
                    {t('noImage')}
                  </div>
                )}
              </div>

              {/* Right: Film Details */}
              <div className={isSaw1 ? 'min-w-0 space-y-3' : 'md:col-span-8 lg:col-span-9 space-y-5'}>
                {!isSaw1 && <div>
                  <h3
                    className={`font-cinzel text-3xl sm:text-5xl font-black tracking-wider ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                      }`}
                  >
                    {movieConfig.title}
                  </h3>
                  <p
                    className={`font-mono-saw text-xs sm:text-sm italic mt-1.5 ${isLight ? 'text-[#211D19]/80' : 'text-[#a8b8a2]'
                      }`}
                  >
                    &ldquo;{movieData?.tagline || movieConfig.tagline}&rdquo;
                  </p>
                </div>}

                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono-saw">
                  {(directors.length > 0 || isSaw1) && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
                        ? 'bg-[#F3EFDC] border-[#782E28] text-[#211D19]'
                        : 'bg-[#0f1c0f] border-[#782E28] text-[#f2eadc]'
                        }`}
                    >
                      <Film className="w-3.5 h-3.5 text-[#782E28]" />
                      Director: {directors.join(', ') || SAW_I_CASE.details.director}
                    </span>
                  )}
                  {(movieData?.release_date || isSaw1) && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19]'
                        : 'bg-[#0f1c0f] border-[#243824] text-[#dce5d8]'
                        }`}
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#782E28]" />
                      {t('releaseDate')}: {movieData?.release_date || SAW_I_CASE.details.year}
                    </span>
                  )}
                  {(movieData?.runtime || isSaw1) ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19]'
                        : 'bg-[#0f1c0f] border-[#243824] text-[#dce5d8]'
                        }`}
                    >
                      <Clock className="w-3.5 h-3.5 text-[#782E28]" />
                      {t('runtime')}: {movieData?.runtime || SAW_I_CASE.details.runtime} {t('minShort')}
                    </span>
                  ) : null}
                  {movieData?.vote_average ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
                        ? 'bg-[#F3EFDC] border-[#782E28] text-[#782E28]'
                        : 'bg-[#0f1c0f] border-[#782E28] text-[#e5c39b]'
                        }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-[#782E28] text-[#782E28]" />
                      {t('rating')}: {movieData.vote_average.toFixed(1)} / 10 (
                      {movieData.vote_count} {t('votes')})
                    </span>
                  ) : null}
                </div>

                {/* Synopsis */}
                <div
                  className={`p-4 rounded-lg border space-y-2 ${isLight
                    ? 'bg-[#F3EFDC] border-[#B5B398]'
                    : 'bg-[#060d06]/90 border-[#1f311f]'
                    }`}
                >
                  <h4 className="font-cinzel text-sm font-bold text-[#9e352d] uppercase tracking-wider">
                    {t('synopsisTitle')}
                  </h4>
                  {loading && !isSaw1 ? (
                    <div className="space-y-2">
                      <div className="h-3 bg-[#1b2a1b] rounded w-full animate-pulse" />
                      <div className="h-3 bg-[#1b2a1b] rounded w-5/6 animate-pulse" />
                    </div>
                  ) : (
                    <p
                      className={`text-sm leading-relaxed ${isLight ? 'text-[#211D19]' : 'text-[#d5dfd2]'
                        }`}
                    >
                      {isSaw1 ? SAW_I_CASE.synopsis : movieData?.overview || error || movieConfig.tagline}
                    </p>
                  )}
                </div>

                {/* Budget & Box Office Subcards */}
                {movieData && (
                  <div className={`grid gap-3 pt-1 ${isSaw1 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'}`}>
                    <div
                      className={`p-3 rounded border ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398]'
                        : 'bg-[#0e190e] border-[#213321]'
                        }`}
                    >
                      <div className="font-mono-saw text-[10px] text-[#a83830] font-bold uppercase">
                        {t('budget')}
                      </div>
                      <div
                        className={`font-cinzel font-bold text-sm mt-0.5 ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                          }`}
                      >
                        {movieData.budget
                          ? `$${movieData.budget.toLocaleString()}`
                          : t('unknown')}
                      </div>
                    </div>
                    <div
                      className={`p-3 rounded border ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398]'
                        : 'bg-[#0e190e] border-[#213321]'
                        }`}
                    >
                      <div className="font-mono-saw text-[10px] text-[#a83830] font-bold uppercase">
                        {t('boxOffice')}
                      </div>
                      <div className="font-cinzel font-bold text-sm text-[#c89d66] mt-0.5">
                        {movieData.revenue
                          ? `$${movieData.revenue.toLocaleString()}`
                          : t('unknown')}
                      </div>
                    </div>
                    <div
                      className={`p-3 rounded border ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398]'
                        : 'bg-[#0e190e] border-[#213321]'
                        }`}
                    >
                      <div className="font-mono-saw text-[10px] text-[#a83830] font-bold uppercase">
                        {t('originalTitle')}
                      </div>
                      <div
                        className={`font-cinzel font-bold text-sm mt-0.5 truncate ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                          }`}
                      >
                        {movieData.original_title}
                      </div>
                    </div>
                    <div
                      className={`p-3 rounded border ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398]'
                        : 'bg-[#0e190e] border-[#213321]'
                        }`}
                    >
                      <div className="font-mono-saw text-[10px] text-[#a83830] font-bold uppercase">
                        {t('archiveImages')}
                      </div>
                      <div
                        className={`font-cinzel font-bold text-sm mt-0.5 ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                          }`}
                      >
                        {(movieData.images?.backdrops?.length || 0) +
                          (movieData.images?.posters?.length || 0)}{' '}
                        {t('frames')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* KEY CASE EVENTS & REVEALS (Linked from John Kramer & Amanda Young Dossiers) */}
          {!isSaw1 && <FilmCaseEvents slug={movieConfig.slug} isLight={isLight} isSaw6={isSaw6} />}

          {/* SUBTABS: CAST & CHARACTERS / SCENES & POSTERS */}
          <div
            className={`flex items-center gap-2 border-b pb-3 ${isLight ? 'border-[#B5B398]' : 'border-[#1f311f]'
              }`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('OVERVIEW')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded font-cinzel text-xs sm:text-sm font-bold tracking-wider uppercase border cursor-pointer transition-all ${activeTab === 'OVERVIEW'
                ? 'bg-[#782E28] text-[#FAF6E8] border-[#FAF6E8]/40 shadow-sm'
                : isLight
                  ? 'bg-[#FAF6E8] text-[#211D19] border-[#B5B398] hover:border-[#782E28] hover:text-[#782E28]'
                  : 'bg-[#0c160c] text-[#b8c4b2] border-[#243824] hover:border-[#782E28]'
                }`}
            >
              <Users className="w-4 h-4" />
              <span>
                {t('tabCast')} ({castWithPhotos.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('GALLERY')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded font-cinzel text-xs sm:text-sm font-bold tracking-wider uppercase border cursor-pointer transition-all ${activeTab === 'GALLERY'
                ? 'bg-[#782E28] text-[#FAF6E8] border-[#FAF6E8]/40 shadow-sm'
                : isLight
                  ? 'bg-[#FAF6E8] text-[#211D19] border-[#B5B398] hover:border-[#782E28] hover:text-[#782E28]'
                  : 'bg-[#0c160c] text-[#b8c4b2] border-[#243824] hover:border-[#782E28]'
                }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>
                {t('tabGallery')} ({backdrops.length + posters.length})
              </span>
            </button>
          </div>

          {activeTab === 'OVERVIEW' ? (
            <section ref={castSectionRef} id="cast-and-characters" className="scroll-mt-24 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3
                  className={`font-cinzel text-xl font-bold ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                    }`}
                >
                  {movieConfig.title} — {t('castSectionTitle')}
                </h3>
                <input
                  type="text"
                  value={castSearch}
                  onChange={(e) => setCastSearch(e.target.value)}
                  placeholder={t('filterCastPlaceholder')}
                  className={`px-3.5 py-2 rounded border text-xs focus:outline-none w-full sm:w-72 ${isLight
                    ? 'bg-[#FAF6E8] border-[#B5B398] text-[#211D19] placeholder-[#211D19]/50 focus:border-[#782E28]'
                    : 'bg-[#0c160c] border-[#253825] text-[#f2eadc] placeholder-[#6c7d68] focus:border-[#782E28]'
                    }`}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {(castSearch.trim() ? castList : castList.slice(0, visibleCastCount)).map((person) => (
                  <Link
                    key={`${person.id}-${person.cast_id || person.credit_id}`}
                    to={getCharacterRoute(person)}
                    data-cast-search={`${(person.name || '').toLowerCase()} ${(person.character || '').toLowerCase()}`}
                    className={`group rounded-lg overflow-hidden border transition-all flex flex-col shadow-sm ${isLight
                      ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28] hover:shadow-[0_6px_18px_rgba(120,46,40,0.18)]'
                      : 'bg-[#0b140b] border-[#213321] hover:border-[#782E28]'
                      }`}
                  >
                    <div
                      className={`aspect-[2/3] overflow-hidden ${isLight ? 'bg-[#DDC9AE]/40' : 'bg-[#060c06]'
                        }`}
                    >
                      <img
                        src={getTmdbImageUrl(resolveActorProfilePath(person, person.name), 'w300')}
                        alt={person.name}
                        loading="lazy"
                        className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${isActorBlackAndWhite(person.name) ? 'grayscale contrast-115' : ''
                          }`}
                      />
                    </div>
                    <div className="p-3 space-y-0.5">
                      <div
                        className={`font-cinzel font-bold text-xs truncate transition-colors ${isLight
                          ? 'text-[#211D19] group-hover:text-[#782E28]'
                          : 'text-[#f2eadc] group-hover:text-[#d9534f]'
                          }`}
                      >
                        {isSaw1 ? castRole(person) : person.name}
                      </div>
                      <div
                        className={`font-mono-saw text-[11px] truncate ${isLight ? 'text-[#782E28]' : 'text-[#9ab095]'
                          }`}
                      >
                        {isSaw1 ? person.name : person.character || t('unknownRole')}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {!castSearch.trim() && castList.length > visibleCastCount && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCastCount((prev) => prev + 12)}
                    className={`cursor-pointer rounded border px-5 py-2 font-cinzel text-xs font-bold tracking-wider uppercase transition-colors ${
                      isLight
                        ? 'border-[#782E28] bg-[#FAF6E8] text-[#782E28] hover:bg-[#782E28] hover:text-[#FAF6E8]'
                        : 'border-[#782E28] bg-[#0c160c] text-[#f2eadc] hover:bg-[#782E28] hover:text-[#FAF6E8]'
                    }`}
                  >
                    Show more cast ({castList.length - visibleCastCount} more)
                  </button>
                </div>
              )}
            </section>
          ) : (
            <section className="space-y-8">
              <div className="space-y-3">
                <h3
                  className={`font-cinzel text-lg font-bold flex items-center gap-2 ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                    }`}
                >
                  <Film className="w-4 h-4 text-[#782E28]" />
                  <span>{t('movieScenesTitle')} ({backdrops.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {backdrops.map((img, i) => (
                    <a
                      key={img.file_path || i}
                      href={getTmdbImageUrl(img.file_path, 'original')}
                      target="_blank"
                      rel="noreferrer"
                      className={`group rounded-lg overflow-hidden border p-1.5 transition-all ${isLight
                        ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28]'
                        : 'bg-[#0b140b] border-[#213321] hover:border-[#782E28]'
                        }`}
                    >
                      <img
                        src={getTmdbImageUrl(img.file_path, 'w500')}
                        alt={`${movieConfig.title} ${t('sceneAlt')} ${i + 1}`}
                        loading="lazy"
                        className="w-full aspect-video object-cover rounded group-hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                  ))}
                </div>
              </div>

              {posters.length > 0 && (
                <div className="space-y-3">
                  <h3
                    className={`font-cinzel text-lg font-bold flex items-center gap-2 ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                      }`}
                  >
                    <ImageIcon className="w-4 h-4 text-[#782E28]" />
                    <span>Official Posters ({posters.length})</span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {posters.map((img, i) => (
                      <a
                        key={img.file_path || i}
                        href={getTmdbImageUrl(img.file_path, 'original')}
                        target="_blank"
                        rel="noreferrer"
                        className={`group rounded-lg overflow-hidden border p-1.5 transition-all ${isLight
                          ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28]'
                          : 'bg-[#0b140b] border-[#213321] hover:border-[#782E28]'
                          }`}
                      >
                        <img
                          src={getTmdbImageUrl(img.file_path, 'w500')}
                          alt={`${movieConfig.title} Poster ${i + 1}`}
                          loading="lazy"
                          className="w-full aspect-[2/3] object-cover rounded group-hover:scale-105 transition-transform duration-300"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
