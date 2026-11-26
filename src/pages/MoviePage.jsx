import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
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

export default function MoviePage() {
  const { slug } = useParams();
  const movieConfig = getMovieConfigBySlug(slug);
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';
  const isSaw1 = slug === 'saw-i';
  const isSaw6 = slug === 'saw-vi';
  // SAW I dışındaki filmlerin hero sahnesi (data/filmHeroes.js)
  const hero = FILM_HEROES[slug];
  // Tam genişlikli, filmle bağlantılı özel hero sahnesi olan sayfalar
  const hasHero = isSaw1 || Boolean(hero);

  const caseFileRef = useRef(null);
  const flickerAudioRef = useRef(null);
  const isFlickerMutedRef = useRef(false);
  const [isFlickerMuted, setIsFlickerMuted] = useState(false);
  const [movieData, setMovieData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [castSearch, setCastSearch] = useState('');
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
    loadMovie();
  }, [movieConfig, loadMovie]);

  // SAW I sayfasındayken banyo ışığı yanıp kapandıkça saw1_light_flickering.mov sesini senkron oynat
  useEffect(() => {
    const audio = flickerAudioRef.current;
    if (!isSaw1 || !audio) return;

    audio.volume = FLICKER_AUDIO_VOLUME;
    audio.muted = isFlickerMutedRef.current;
    audio.currentTime = 0;

    let unlockCleanup = null;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        const unlock = () => {
          if (flickerAudioRef.current) {
            flickerAudioRef.current.muted = isFlickerMutedRef.current;
            flickerAudioRef.current.volume = FLICKER_AUDIO_VOLUME;
            flickerAudioRef.current.play().catch(() => { });
          }
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('keydown', unlock);
        };
        window.addEventListener('pointerdown', unlock, { once: true });
        window.addEventListener('keydown', unlock, { once: true });
        unlockCleanup = () => {
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('keydown', unlock);
        };
      });
    }

    return () => {
      if (unlockCleanup) unlockCleanup();
      audio.pause();
    };
  }, [isSaw1]);

  // CSS ışık yanıp kapanma döngüsü her yeniden başladığında (onAnimationIteration)
  // saw1_light_flickering.mov sesini de 0. saniyeden yeniden tetikle ki ışıkla birebir senkron kalsın
  const handleFlickerIteration = () => {
    const audio = flickerAudioRef.current;
    if (!audio || isFlickerMutedRef.current) return;
    audio.currentTime = 0;
    audio.play().catch(() => { });
  };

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
    if (caseFileRef.current) {
      caseFileRef.current.scrollIntoView({ behavior: 'smooth' });
    }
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

  const castList = (movieData?.credits?.cast || []).filter(
    (person) =>
      person.name.toLowerCase().includes(castSearch.toLowerCase()) ||
      (person.character || '').toLowerCase().includes(castSearch.toLowerCase())
  );

  const backdrops = (movieData?.images?.backdrops || []).slice(0, 12);
  const posters = (movieData?.images?.posters || []).slice(0, 10);
  const directors = (movieData?.credits?.crew || [])
    .filter((c) => c.job === 'Director')
    .map((c) => c.name);

  return (
    <div className={hasHero ? 'w-full' : 'space-y-8'}>
      {/* =====================================================================
          SAW I (2004) ÖZEL BANYO SAHNESİ HERO BÖLÜMÜ
          - Arka planda saw1.png yer alır.
          - Işık yanıp kapandıkça saw1_light_flickering.mov elektrik cızırtısı sesi senkron oynar.
         ===================================================================== */}
      {isSaw1 && (
        <section className="relative w-full overflow-hidden bg-[#020502] border-b border-[#162716]">
          {/* Işık yanıp kapandıkça oynayan saw1_light_flickering.mov ses/medya öğesi */}
          <audio
            ref={flickerAudioRef}
            src="/saw1_light_flickering.mov"
            preload="auto"
            className="hidden"
          />

          {/* Üst devam geçişi (Navbar ile saw1.png'yi pürüzsüz birleştirir) */}
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-20 z-20 pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, #020502 0%, rgba(2, 5, 2, 0.45) 55%, transparent 100%)',
            }}
          />

          {/* Ana Görsel Konteyneri */}
          <div className="relative w-full min-h-[540px] sm:min-h-[640px] lg:min-h-[740px] flex items-center">
            {/* Elektrik Gidip Gelme (Flicker) Efektli saw1.png Katmanı */}
            <div className="absolute inset-0 z-0 overflow-hidden bg-[#020502]">
              <img
                src="/saw1.png"
                alt="SAW I Bathroom Scene"
                onAnimationIteration={handleFlickerIteration}
                className="w-full h-full object-cover object-[70%_center] sm:object-center animate-saw-flicker select-none"
              />

              {/* Sağ üstteki lambadan lavaboya ve fayanslara vuran sıcak elektrik ışığı halesi */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw-lamp-glow mix-blend-screen"
                style={{
                  background:
                    'radial-gradient(38% 55% at 89% 18%, rgba(255, 214, 138, 0.34) 0%, rgba(210, 158, 78, 0.12) 45%, transparent 80%)',
                }}
              />

              {/* Sol tarafı koyu banyo siyah-yeşiliyle tamamlayan yumuşak geçiş */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.92) 32%, rgba(4, 10, 5, 0.35) 56%, transparent 78%)',
                }}
              />
            </div>

            {/* Sol Metin ve "Open case file ->" Bloğu */}
            <div className="relative z-30 max-w-[1440px] w-full mx-auto px-6 sm:px-12 lg:px-20 py-16">
              <div className="max-w-xl space-y-5">
                <div className="inline-block">
                  <h1 className="font-cinzel text-5xl sm:text-6xl lg:text-7xl font-black tracking-[0.06em] text-[#F3EFE6] leading-none drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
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

                <div className="font-cinzel text-lg sm:text-xl text-[#dfd9cc] tracking-wide font-normal">
                  2004 &middot; {movieData?.runtime || 103} {t('minShort')}
                </div>

                <p className="font-serif text-base sm:text-xl text-[#e2ddd0]/95 leading-relaxed max-w-lg drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                  Adam and Dr. Lawrence Gordon wake up chained in an abandoned bathroom.
                  <br />
                  Two cassette tapes hold their instructions.
                </p>

                <div className="pt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToCaseFile}
                    className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-lg bg-[#7A1C18] hover:bg-[#92221d] text-[#F5EFE6] font-serif text-base sm:text-lg font-medium tracking-wide shadow-[0_6px_25px_rgba(0,0,0,0.8)] transition-all duration-200 cursor-pointer"
                  >
                    <span>Open case file</span>
                    <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>

                  {/* Işık Cızırtısı Sesi Aç / Kapat Amblemi */}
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
                </div>
              </div>
            </div>
          </div>

          {/* Alt devam geçişi */}
          <div
            aria-hidden="true"
            className="h-20 w-full pointer-events-none -mt-20 relative z-20"
            style={{
              background:
                'linear-gradient(to bottom, transparent 0%, rgba(5, 11, 6, 0.75) 55%, #050b06 100%)',
            }}
          />
        </section>
      )}

      {/* =====================================================================
          DİĞER FİLMLER (SAW II – SPIRAL) — konuyla bağlantılı TMDB karesiyle hero
         ===================================================================== */}
      {hero && !isSaw1 && (
        <FilmHero
          title={movieConfig.title}
          hero={hero}
          movieData={movieData}
          t={t}
          onOpenCaseFile={scrollToCaseFile}
        />
      )}

      {/* =====================================================================
          VAKA DOSYASI / DETAYLAR, OYUNCULAR VE SAHNELER BÖLÜMÜ
         ===================================================================== */}
      <div
        ref={caseFileRef}
        className={
          hasHero
            ? isLight
              ? 'w-full py-12 px-4 sm:px-6'
              : isSaw6
                ? 'w-full bg-gradient-to-b from-[#370d01] via-[#2b0901] to-[#1a0500] py-12 px-4 sm:px-6'
                : 'w-full bg-gradient-to-b from-[#050b06] via-[#081209] to-[#030804] py-12 px-4 sm:px-6'
            : ''
        }
      >
        <div className={hasHero ? 'max-w-[1440px] mx-auto space-y-8' : 'space-y-8'}>
          {/* TOP HEADER & PREV/NEXT FILM NAVIGATION */}
          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${isLight ? 'border-[#B5B398]' : 'border-[#1b2a1b]'
              }`}
          >
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded bg-[#782E28] text-[#FAF6E8] font-mono-saw text-xs font-bold tracking-widest uppercase">
                {t('fileBadge')} #{String(movieConfig.order).padStart(2, '0')}
              </span>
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

            <div className="flex items-center gap-2">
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

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
              {/* Left: Film Poster */}
              <div className="md:col-span-4 lg:col-span-3 flex justify-center">
                {loading ? (
                  <div
                    className={`w-56 aspect-[2/3] rounded-lg animate-pulse border ${isLight
                      ? 'bg-[#DDC9AE]/40 border-[#B5B398]'
                      : 'bg-[#122012] border-[#253825]'
                      }`}
                  />
                ) : posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={movieConfig.title}
                    className="w-56 sm:w-64 rounded-lg border-2 border-[#782E28] shadow-[0_8px_24px_rgba(0,0,0,0.5)] object-cover"
                  />
                ) : (
                  <div
                    className={`w-56 aspect-[2/3] rounded-lg border-2 border-[#782E28] flex items-center justify-center p-4 text-center font-mono-saw text-xs ${isLight ? 'bg-[#F3EFDC] text-[#211D19]/70' : 'bg-[#0e190e] text-[#b8c4b2]'
                      }`}
                  >
                    {t('noImage')}
                  </div>
                )}
              </div>

              {/* Right: Film Details */}
              <div className="md:col-span-8 lg:col-span-9 space-y-5">
                <div>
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
                </div>

                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono-saw">
                  {directors.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${
                        isLight
                          ? 'bg-[#F3EFDC] border-[#782E28] text-[#211D19]'
                          : 'bg-[#0f1c0f] border-[#782E28] text-[#f2eadc]'
                      }`}
                    >
                      <Film className="w-3.5 h-3.5 text-[#782E28]" />
                      Director: {directors.join(', ')}
                    </span>
                  )}
                  {movieData?.release_date && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19]'
                        : 'bg-[#0f1c0f] border-[#243824] text-[#dce5d8]'
                        }`}
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#782E28]" />
                      {t('releaseDate')}: {movieData.release_date}
                    </span>
                  )}
                  {movieData?.runtime ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
                        ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19]'
                        : 'bg-[#0f1c0f] border-[#243824] text-[#dce5d8]'
                        }`}
                    >
                      <Clock className="w-3.5 h-3.5 text-[#782E28]" />
                      {t('runtime')}: {movieData.runtime} {t('minShort')}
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
                  {loading ? (
                    <div className="space-y-2">
                      <div className="h-3 bg-[#1b2a1b] rounded w-full animate-pulse" />
                      <div className="h-3 bg-[#1b2a1b] rounded w-5/6 animate-pulse" />
                    </div>
                  ) : (
                    <p
                      className={`text-sm leading-relaxed ${isLight ? 'text-[#211D19]' : 'text-[#d5dfd2]'
                        }`}
                    >
                      {movieData?.overview || error || movieConfig.tagline}
                    </p>
                  )}
                </div>

                {/* Budget & Box Office Subcards */}
                {movieData && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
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
          <FilmCaseEvents slug={movieConfig.slug} isLight={isLight} isSaw6={isSaw6} />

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
                {t('tabCast')} ({movieData?.credits?.cast?.length || 0})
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
            <section className="space-y-4">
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
                {castList.slice(0, 18).map((person) => (
                  <Link
                    key={`${person.id}-${person.cast_id || person.credit_id}`}
                    to={`/characters/${person.id}`}
                    className={`group rounded-lg overflow-hidden border transition-all flex flex-col shadow-sm ${isLight
                      ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28] hover:shadow-[0_6px_18px_rgba(120,46,40,0.18)]'
                      : 'bg-[#0b140b] border-[#213321] hover:border-[#782E28]'
                      }`}
                  >
                    <div
                      className={`aspect-[2/3] overflow-hidden ${isLight ? 'bg-[#DDC9AE]/40' : 'bg-[#060c06]'
                        }`}
                    >
                      {person.profile_path ? (
                        <img
                          src={getTmdbImageUrl(resolveActorProfilePath(person, person.name), 'w300')}
                          alt={person.name}
                          loading="lazy"
                          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                            isActorBlackAndWhite(person.name) ? 'grayscale contrast-115' : ''
                          }`}
                        />
                      ) : (
                        <div
                          className={`w-full h-full flex items-center justify-center font-mono-saw text-xs ${isLight ? 'text-[#211D19]/60' : 'text-[#5b6e58]'
                            }`}
                        >
                          {t('noPortrait')}
                        </div>
                      )}
                    </div>
                    <div className="p-3 space-y-0.5">
                      <div
                        className={`font-cinzel font-bold text-xs truncate transition-colors ${isLight
                          ? 'text-[#211D19] group-hover:text-[#782E28]'
                          : 'text-[#f2eadc] group-hover:text-[#d9534f]'
                          }`}
                      >
                        {person.name}
                      </div>
                      <div
                        className={`font-mono-saw text-[11px] truncate ${isLight ? 'text-[#782E28]' : 'text-[#9ab095]'
                          }`}
                      >
                        {person.character || t('unknownRole')}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : (
            <section className="space-y-8">
              <div className="space-y-3">
                <h3
                  className={`font-cinzel text-lg font-bold flex items-center gap-2 ${
                    isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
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
                      className={`group rounded-lg overflow-hidden border p-1.5 transition-all ${
                        isLight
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
                    className={`font-cinzel text-lg font-bold flex items-center gap-2 ${
                      isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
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
                        className={`group rounded-lg overflow-hidden border p-1.5 transition-all ${
                          isLight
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
