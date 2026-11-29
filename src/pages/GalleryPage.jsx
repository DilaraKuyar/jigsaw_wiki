import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchAllSawMovies, getTmdbImageUrl, SAW_MOVIES } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import SafeImage from '../components/SafeImage';
import { AlertTriangle } from 'lucide-react';

export default function GalleryPage() {
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';
  const [searchParams, setSearchParams] = useSearchParams();

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const sectionParam = searchParams.get('section'); // 'posters' | 'stills' | null
  const filmParam = searchParams.get('film'); // 'saw-i' .. 'saw-x' | null

  useEffect(() => {
    document.title = t('galleryPageTitle');
  }, [t]);

  useEffect(() => {
    let isMounted = true;
    async function loadGallery() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAllSawMovies(tmdbLang);
        if (!isMounted) return;
        if (data.every((m) => !m.apiData)) {
          throw new Error(data[0]?.error || t('errorLoad'));
        }
        setMovies(data);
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
    loadGallery();
    return () => {
      isMounted = false;
    };
  }, [tmdbLang, t, retryTick]);

  // Jump directly to the chosen Posters / Film Stills section & film anchor once loaded
  useEffect(() => {
    if (loading || movies.length === 0) return;
    if (!sectionParam && !filmParam) return;

    const targetId =
      sectionParam && filmParam
        ? `${sectionParam}-${filmParam}`
        : sectionParam === 'posters'
          ? 'gallery-posters'
          : sectionParam === 'stills'
            ? 'gallery-stills'
            : filmParam
              ? `posters-${filmParam}`
              : null;

    if (!targetId) return;

    const frame = window.requestAnimationFrame(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({
          behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
          block: 'start',
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [loading, movies.length, sectionParam, filmParam]);

  const jumpTo = (section, film = null) => {
    const next = {};
    if (section) next.section = section;
    if (film) next.film = film;
    setSearchParams(next);
  };

  const divider = isLight ? 'border-[#B5B398]' : 'border-[#383028]';
  const headingColor = isLight ? 'text-[#211D19]' : 'text-[#f2eadc]';
  const cardSurface = isLight
    ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28]'
    : 'bg-[#14120f] border-[#383028] hover:border-[#782E28]';

  return (
    <div className="space-y-10">
      {/* Header + Quick Section & Film Jump Bar */}
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 ${divider}`}
      >
        <div>
          <h1
            className={`font-cinzel text-2xl sm:text-4xl font-black tracking-wider ${headingColor}`}
          >
            {t('galleryHeading')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => jumpTo('posters', filmParam)}
            className={`cursor-pointer rounded border px-3.5 py-2 font-cinzel text-xs font-bold tracking-wider uppercase transition-colors ${
              sectionParam === 'posters'
                ? 'bg-[#782E28] border-[#782E28] text-[#FAF6E8]'
                : isLight
                  ? 'bg-[#FAF6E8] border-[#B5B398] text-[#211D19] hover:border-[#782E28]'
                  : 'bg-[#161310] border-[#383028] text-[#eae2d3] hover:border-[#782E28]'
            }`}
          >
            Posters
          </button>
          <button
            type="button"
            onClick={() => jumpTo('stills', filmParam)}
            className={`cursor-pointer rounded border px-3.5 py-2 font-cinzel text-xs font-bold tracking-wider uppercase transition-colors ${
              sectionParam === 'stills'
                ? 'bg-[#782E28] border-[#782E28] text-[#FAF6E8]'
                : isLight
                  ? 'bg-[#FAF6E8] border-[#B5B398] text-[#211D19] hover:border-[#782E28]'
                  : 'bg-[#161310] border-[#383028] text-[#eae2d3] hover:border-[#782E28]'
            }`}
          >
            Film Stills
          </button>

          <select
            aria-label="Jump to film"
            value={filmParam || ''}
            onChange={(e) => {
              const slug = e.target.value;
              if (!slug) {
                setSearchParams(sectionParam ? { section: sectionParam } : {});
              } else {
                jumpTo(sectionParam || 'posters', slug);
              }
            }}
            className={`px-3.5 py-2 rounded border text-xs font-cinzel font-bold focus:outline-none ${
              isLight
                ? 'bg-[#FAF6E8] border-[#782E28] text-[#211D19]'
                : 'bg-[#161310] border-[#782E28] text-[#f2eadc]'
            }`}
          >
            <option value="">Jump to film...</option>
            {SAW_MOVIES.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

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

      {loading ? (
        <div className="space-y-3">
          <p role="status" className="font-mono-saw text-xs font-bold tracking-wider text-[#782E28] uppercase">
            Loading…
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`aspect-video rounded border animate-pulse ${
                  isLight ? 'bg-[#FAF6E8] border-[#B5B398]' : 'bg-[#1a1714] border-[#332c24]'
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-14">
          {/* =================================================================
              SECTION 1: POSTERS (Grouped by SAW I – SAW X)
             ================================================================= */}
          <section id="gallery-posters" className="scroll-mt-24 space-y-8">
            <div className={`border-b pb-2 ${divider}`}>
              <p className="font-mono-saw text-[11px] font-bold tracking-[0.2em] text-[#782E28] uppercase">
                Section 01
              </p>
              <h2 className={`font-cinzel text-2xl sm:text-3xl font-black tracking-wider ${headingColor}`}>
                Posters
              </h2>
            </div>

            {movies.map((m) => {
              const posters = (m.apiData?.images?.posters || []).slice(0, 6);
              if (!posters.length) return null;
              const isHighlighted = sectionParam === 'posters' && filmParam === m.slug;
              return (
                <div
                  key={`posters-${m.slug}`}
                  id={`posters-${m.slug}`}
                  className={`scroll-mt-24 space-y-3 rounded-md transition-all ${
                    isHighlighted ? 'ring-1 ring-[#782E28]/60 p-3 -mx-3' : ''
                  }`}
                >
                  <div className={`flex items-center justify-between border-b pb-1.5 ${divider}`}>
                    <h3 className={`font-cinzel text-lg font-bold ${headingColor}`}>
                      {m.title} — Posters
                    </h3>
                    <Link
                      to={`/movies/${m.slug}`}
                      className="font-mono-saw text-xs font-bold text-[#782E28] hover:underline"
                    >
                      {m.title} {t('goToPage')}
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                    {posters.map((p, idx) => (
                      <a
                        key={p.file_path || idx}
                        href={getTmdbImageUrl(p.file_path, 'original')}
                        target="_blank"
                        rel="noreferrer"
                        className={`rounded overflow-hidden border p-1 transition-all ${cardSurface}`}
                      >
                        <SafeImage
                          src={getTmdbImageUrl(p.file_path, 'w500')}
                          alt={`${m.title} poster`}
                          isLight={isLight}
                          loading="lazy"
                          className="w-full aspect-[2/3] object-cover rounded hover:scale-105 transition-transform duration-300"
                          fallbackClassName="w-full aspect-[2/3] rounded"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>

          {/* =================================================================
              SECTION 2: FILM STILLS (Grouped by SAW I – SAW X)
             ================================================================= */}
          <section id="gallery-stills" className="scroll-mt-24 space-y-8">
            <div className={`border-b pb-2 ${divider}`}>
              <p className="font-mono-saw text-[11px] font-bold tracking-[0.2em] text-[#782E28] uppercase">
                Section 02
              </p>
              <h2 className={`font-cinzel text-2xl sm:text-3xl font-black tracking-wider ${headingColor}`}>
                Film Stills
              </h2>
            </div>

            {movies.map((m) => {
              const backdrops = (m.apiData?.images?.backdrops || []).slice(0, 8);
              if (!backdrops.length) return null;
              const isHighlighted = sectionParam === 'stills' && filmParam === m.slug;
              return (
                <div
                  key={`stills-${m.slug}`}
                  id={`stills-${m.slug}`}
                  className={`scroll-mt-24 space-y-3 rounded-md transition-all ${
                    isHighlighted ? 'ring-1 ring-[#782E28]/60 p-3 -mx-3' : ''
                  }`}
                >
                  <div className={`flex items-center justify-between border-b pb-1.5 ${divider}`}>
                    <h3 className={`font-cinzel text-lg font-bold ${headingColor}`}>
                      {m.title} — Film Stills
                    </h3>
                    <Link
                      to={`/movies/${m.slug}`}
                      className="font-mono-saw text-xs font-bold text-[#782E28] hover:underline"
                    >
                      {m.title} {t('goToPage')}
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {backdrops.map((b, idx) => (
                      <a
                        key={b.file_path || idx}
                        href={getTmdbImageUrl(b.file_path, 'original')}
                        target="_blank"
                        rel="noreferrer"
                        className={`rounded overflow-hidden border p-1 transition-all ${cardSurface}`}
                      >
                        <SafeImage
                          src={getTmdbImageUrl(b.file_path, 'w500')}
                          alt={`${m.title} ${t('sceneAlt')}`}
                          isLight={isLight}
                          loading="lazy"
                          className="w-full aspect-video object-cover rounded hover:scale-105 transition-transform duration-300"
                          fallbackClassName="w-full aspect-video rounded"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
