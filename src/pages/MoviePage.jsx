import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getMovieConfigBySlug,
  fetchMovieFullData,
  getTmdbImageUrl,
  SAW_MOVIES,
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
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
} from 'lucide-react';

export default function MoviePage() {
  const { slug } = useParams();
  const movieConfig = getMovieConfigBySlug(slug);
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';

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

  if (!movieConfig) {
    return (
      <div
        className={`p-8 rounded-lg border text-center space-y-4 ${isLight
          ? 'bg-[#FAF6E8] border-[#782E28] text-[#211D19]'
          : 'bg-[#1a1613] border-[#782E28] text-[#eae2d3]'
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

  return (
    <div className="space-y-8">
      {/* TOP HEADER & PREV/NEXT FILM NAVIGATION */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${isLight ? 'border-[#B5B398]' : 'border-[#3a3128]'
          }`}
      >
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded bg-[#782E28] text-[#FAF6E8] font-mono-saw text-xs font-bold tracking-widest uppercase">
            {t('fileBadge')} #{String(movieConfig.order).padStart(2, '0')}
          </span>
          <h1
            className={`font-cinzel text-2xl sm:text-4xl font-black tracking-wider ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
              }`}
          >
            {movieConfig.title}
          </h1>
          <span
            className={`hidden sm:inline-block font-mono-saw text-xs px-2.5 py-0.5 rounded border ${isLight
              ? 'bg-[#FAF6E8] border-[#B5B398] text-[#782E28]'
              : 'bg-[#1b1814] border-[#463c32] text-[#c8bba6]'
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
                : 'bg-[#1b1814] text-[#d6c7b2] border-[#463c32] hover:bg-[#782E28] hover:text-[#FAF6E8]'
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
                : 'bg-[#1b1814] text-[#d6c7b2] border-[#463c32] hover:bg-[#782E28] hover:text-[#FAF6E8]'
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

      {/* MAIN FILM SHOWCASE CARD (#FAF6E8 Card background) */}
      <section
        className={`relative rounded-xl overflow-hidden border-2 transition-colors ${isLight
          ? 'bg-[#FAF6E8] border-[#782E28] shadow-[0_8px_30px_rgba(33,29,25,0.08)]'
          : 'bg-[#161310] border-[#782E28] shadow-[0_12px_40px_rgba(0,0,0,0.85)]'
          }`}
      >
        {backdropUrl && (
          <div className={`absolute inset-0 pointer-events-none ${isLight ? 'opacity-[0.07]' : 'opacity-25'}`}>
            <img
              src={backdropUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
          {/* Left: Film Poster */}
          <div className="md:col-span-4 lg:col-span-3 flex justify-center">
            {loading ? (
              <div
                className={`w-56 aspect-[2/3] rounded-lg animate-pulse border ${isLight ? 'bg-[#DDC9AE]/40 border-[#B5B398]' : 'bg-[#25201b] border-[#463c32]'
                  }`}
              />
            ) : posterUrl ? (
              <img
                src={posterUrl}
                alt={movieConfig.title}
                className="w-56 sm:w-64 rounded-lg border-2 border-[#782E28] shadow-[0_8px_24px_rgba(33,29,25,0.22)] object-cover"
              />
            ) : (
              <div
                className={`w-56 aspect-[2/3] rounded-lg border-2 border-[#782E28] flex items-center justify-center p-4 text-center font-mono-saw text-xs ${isLight ? 'bg-[#F3EFDC] text-[#211D19]/70' : 'bg-[#1b1713] text-[#c8bba6]'
                  }`}
              >
                {t('noImage')}
              </div>
            )}
          </div>

          {/* Right: Film Details (No TMDB ID or "API'den alındı" box!) */}
          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div>
              <h2
                className={`font-cinzel text-3xl sm:text-5xl font-black tracking-wider ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                  }`}
              >
                {movieConfig.title}
              </h2>
              <p
                className={`font-mono-saw text-xs sm:text-sm italic mt-1.5 ${isLight ? 'text-[#211D19]/80' : 'text-[#b8aa96]'
                  }`}
              >
                &ldquo;{movieData?.tagline || movieConfig.tagline}&rdquo;
              </p>
            </div>

            {/* Meta Badges */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-saw">
              {movieData?.release_date && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
                    ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19]'
                    : 'bg-[#1d1915] border-[#3d342b] text-[#dfd3c0]'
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
                    : 'bg-[#1d1915] border-[#3d342b] text-[#dfd3c0]'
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
                    : 'bg-[#1d1915] border-[#3d342b] text-[#e5c39b]'
                    }`}
                >
                  <Star className="w-3.5 h-3.5 fill-[#782E28] text-[#782E28]" />
                  {t('rating')}: {movieData.vote_average.toFixed(1)} / 10 ({movieData.vote_count}{' '}
                  {t('votes')})
                </span>
              ) : null}
            </div>

            {/* Synopsis */}
            <div
              className={`p-4 rounded-lg border space-y-2 ${isLight
                ? 'bg-[#F3EFDC] border-[#B5B398]'
                : 'bg-[#110f0d]/90 border-[#383028]'
                }`}
            >
              <h3 className="font-cinzel text-sm font-bold text-[#782E28] uppercase tracking-wider">
                {t('synopsisTitle')}
              </h3>
              {loading ? (
                <div className="space-y-2">
                  <div className="h-3 bg-[#DDC9AE] rounded w-full animate-pulse" />
                  <div className="h-3 bg-[#DDC9AE] rounded w-5/6 animate-pulse" />
                </div>
              ) : (
                <p
                  className={`text-sm leading-relaxed ${isLight ? 'text-[#211D19]' : 'text-[#d6c7b2]'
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
                    : 'bg-[#1b1713] border-[#332b22]'
                    }`}
                >
                  <div className="font-mono-saw text-[10px] text-[#782E28] font-bold uppercase">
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
                    : 'bg-[#1b1713] border-[#332b22]'
                    }`}
                >
                  <div className="font-mono-saw text-[10px] text-[#782E28] font-bold uppercase">
                    {t('boxOffice')}
                  </div>
                  <div className="font-cinzel font-bold text-sm text-[#782E28] mt-0.5">
                    {movieData.revenue
                      ? `$${movieData.revenue.toLocaleString()}`
                      : t('unknown')}
                  </div>
                </div>
                <div
                  className={`p-3 rounded border ${isLight
                    ? 'bg-[#F3EFDC] border-[#B5B398]'
                    : 'bg-[#1b1713] border-[#332b22]'
                    }`}
                >
                  <div className="font-mono-saw text-[10px] text-[#782E28] font-bold uppercase">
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
                    : 'bg-[#1b1713] border-[#332b22]'
                    }`}
                >
                  <div className="font-mono-saw text-[10px] text-[#782E28] font-bold uppercase">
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

      {/* SUBTABS: CAST & CHARACTERS / SCENES & POSTERS */}
      <div
        className={`flex items-center gap-2 border-b pb-3 ${isLight ? 'border-[#B5B398]' : 'border-[#383028]'
          }`}
      >
        <button
          type="button"
          onClick={() => setActiveTab('OVERVIEW')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded font-cinzel text-xs sm:text-sm font-bold tracking-wider uppercase border cursor-pointer transition-all ${activeTab === 'OVERVIEW'
            ? 'bg-[#782E28] text-[#FAF6E8] border-[#211D19] shadow-sm'
            : isLight
              ? 'bg-[#FAF6E8] text-[#211D19] border-[#B5B398] hover:border-[#782E28] hover:text-[#782E28]'
              : 'bg-[#181512] text-[#b8aa96] border-[#383028] hover:border-[#782E28]'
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
            ? 'bg-[#782E28] text-[#FAF6E8] border-[#211D19] shadow-sm'
            : isLight
              ? 'bg-[#FAF6E8] text-[#211D19] border-[#B5B398] hover:border-[#782E28] hover:text-[#782E28]'
              : 'bg-[#181512] text-[#b8aa96] border-[#383028] hover:border-[#782E28]'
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
                : 'bg-[#161310] border-[#463c32] text-[#f2eadc] placeholder-[#756857] focus:border-[#782E28]'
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
                  : 'bg-[#181512] border-[#383028] hover:border-[#782E28]'
                  }`}
              >
                <div
                  className={`aspect-[2/3] overflow-hidden ${isLight ? 'bg-[#DDC9AE]/40' : 'bg-[#110f0d]'
                    }`}
                >
                  {person.profile_path ? (
                    <img
                      src={getTmdbImageUrl(person.profile_path, 'w300')}
                      alt={person.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center font-mono-saw text-xs ${isLight ? 'text-[#211D19]/60' : 'text-[#6e6253]'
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
                      : 'text-[#f2eadc] group-hover:text-[#ef4444]'
                      }`}
                  >
                    {person.name}
                  </div>
                  <div
                    className={`font-mono-saw text-[11px] truncate ${isLight ? 'text-[#782E28]' : 'text-[#a89984]'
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
        <section className="space-y-6">
          <div className="space-y-3">
            <h3
              className={`font-cinzel text-lg font-bold flex items-center gap-2 ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                }`}
            >
              <Film className="w-4 h-4 text-[#782E28]" />
              <span>{t('movieScenesTitle')}</span>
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
                    : 'bg-[#14120f] border-[#383028] hover:border-[#782E28]'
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
        </section>
      )}
    </div>
  );
}
