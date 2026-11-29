import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllSawMovies, getTmdbImageUrl, SAW_MOVIES } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import CaseBoard from '../components/CaseBoard';
import SafeImage from '../components/SafeImage';
import { Star, Calendar, Clock, ArrowRight, AlertTriangle } from 'lucide-react';

export default function Home() {
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    document.title = t('homePageTitle');
  }, [t]);

  useEffect(() => {
    let isMounted = true;

    async function loadMovies() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchAllSawMovies(tmdbLang);
        if (isMounted) {
          setMovies(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || t('errorLoad'));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadMovies();
    return () => {
      isMounted = false;
    };
  }, [tmdbLang, retryTick]);

  const filteredMovies = movies.length ? movies : SAW_MOVIES;

  return (
    <div className="space-y-10">
      {/* DEDEKTİF PANOSU: John Kramer merkezde, karakterler kırmızı iplerle bağlı */}
      <CaseBoard movies={movies} loading={loading} error={error} />

      {/* ERROR STATE */}
      {error && (
        <div
          role="alert"
          className="p-4 rounded bg-[#782E28] border border-[#211D19] text-[#FAF6E8] flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>Couldn’t load the data: {error}</span>
          </div>
          <button
            type="button"
            onClick={() => setRetryTick((n) => n + 1)}
            className="cursor-pointer rounded border border-[#FAF6E8]/60 bg-black/25 px-3.5 py-1.5 font-mono-saw text-xs font-bold uppercase tracking-wider text-[#FAF6E8] transition-colors hover:bg-black/45"
          >
            Retry
          </button>
        </div>
      )}

      {/* 10 FILM CARDS GRID */}
      <section className="space-y-4">
        <div
          className={`flex items-center justify-between border-b pb-2 ${
            isLight ? 'border-[#B5B398]' : 'border-[#383028]'
          }`}
        >
          <h2
            className={`font-cinzel text-xl sm:text-2xl font-bold tracking-wider ${
              isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
            }`}
          >
            {t('collectionTitle')} ({filteredMovies.length})
          </h2>
          <span className="font-mono-saw text-xs text-[#782E28] font-bold">
            {t('collectionHint')}
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            <p role="status" className="font-mono-saw text-xs font-bold tracking-wider text-[#782E28] uppercase">
              Loading…
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className={`h-[380px] rounded-lg border animate-pulse p-4 flex flex-col justify-between ${
                  isLight ? 'bg-[#FAF6E8] border-[#B5B398]' : 'bg-[#1a1714] border-[#332c24]'
                }`}
              >
                <div className="h-44 bg-[#DDC9AE]/50 rounded" />
                <div className="space-y-2">
                  <div className="h-5 bg-[#DDC9AE]/60 rounded w-2/3" />
                  <div className="h-3 bg-[#DDC9AE]/50 rounded w-full" />
                  <div className="h-3 bg-[#DDC9AE]/50 rounded w-4/5" />
                </div>
              </div>
            ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {filteredMovies.map((movie) => {
              const api = movie.apiData;
              const posterUrl = api?.poster_path
                ? getTmdbImageUrl(api.poster_path, 'w500')
                : null;
              const releaseYear = api?.release_date
                ? api.release_date.slice(0, 4)
                : '';

              return (
                <Link
                  key={movie.slug}
                  to={`/movies/${movie.slug}`}
                  className={`group flex flex-col rounded-lg overflow-hidden border transition-all duration-300 hover:-translate-y-1 ${
                    isLight
                      ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28] shadow-[0_4px_16px_rgba(33,29,25,0.08)] hover:shadow-[0_8px_24px_rgba(120,46,40,0.2)]'
                      : 'bg-[#181512] border-[#3d342b] hover:border-[#782E28]'
                  }`}
                >
                  {/* Poster Image */}
                  <div className="relative aspect-[2/3] w-full bg-[#DDC9AE]/30 overflow-hidden">
                    <SafeImage
                      src={posterUrl}
                      alt={movie.title}
                      isLight={isLight}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackClassName="w-full h-full"
                    />

                    {/* Top Badge */}
                    <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-[#782E28] border border-[#FAF6E8]/40 font-cinzel font-black text-xs text-[#FAF6E8] tracking-wider shadow">
                      {movie.title}
                    </div>

                    {api?.vote_average && (
                      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded bg-[#FAF6E8]/95 border border-[#782E28] font-mono-saw font-bold text-xs text-[#211D19]">
                        <Star className="w-3 h-3 fill-[#782E28] text-[#782E28]" />
                        <span>{api.vote_average.toFixed(1)}</span>
                      </div>
                    )}

                    {/* Bottom Logo Preview Bar (only if movie has a logo) */}
                    {movie.resolvedLogoUrl && (
                      <div className="absolute bottom-0 inset-x-0 h-14 bg-gradient-to-t from-[#FAF6E8] via-[#FAF6E8]/95 to-transparent flex items-center justify-center px-3 pt-2">
                        <img
                          src={movie.resolvedLogoUrl}
                          alt={`${movie.title} Logo`}
                          className="max-h-9 max-w-[140px] object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#782E28] font-mono-saw font-bold">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {releaseYear || '—'}
                        </span>
                        {api?.runtime && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {api.runtime} {t('minShort')}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-cinzel font-bold text-base transition-colors ${
                          isLight
                            ? 'text-[#211D19] group-hover:text-[#782E28]'
                            : 'text-[#f2eadc] group-hover:text-[#ef4444]'
                        }`}
                      >
                        {movie.title}
                      </h3>

                      <p
                        className={`text-xs line-clamp-2 leading-relaxed ${
                          isLight ? 'text-[#211D19]/80' : 'text-[#b5a793]'
                        }`}
                      >
                        {api?.overview || movie.tagline}
                      </p>
                    </div>

                    <div
                      className={`pt-2 border-t flex items-center justify-between text-xs font-mono-saw font-bold ${
                        isLight
                          ? 'border-[#B5B398]/60 text-[#782E28]'
                          : 'border-[#2c251f] text-[#d6c7b2]'
                      }`}
                    >
                      <span>{t('openFile')}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#782E28] group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
