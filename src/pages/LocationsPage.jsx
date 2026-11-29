import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { SAW_LOCATIONS } from '../data/sawLocations';
import { fetchMovieFullData, getMovieConfigBySlug, getTmdbImageUrl } from '../services/tmdb';

function TmdbLocationImage({ filmSlug, filePath, alt, size = 'w1280', className = '' }) {
  const [verifiedPath, setVerifiedPath] = useState(filePath);

  useEffect(() => {
    let active = true;
    setVerifiedPath(filePath);
    const movie = getMovieConfigBySlug(filmSlug);
    if (!movie?.tmdbId) return undefined;

    fetchMovieFullData(movie.tmdbId)
      .then((data) => {
        if (!active) return;
        const match = (data?.images?.backdrops || []).find(
          (item) => item.file_path === filePath
        );
        if (match?.file_path) {
          setVerifiedPath(match.file_path);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [filmSlug, filePath]);

  return (
    <img
      src={getTmdbImageUrl(verifiedPath, size)}
      alt={alt}
      loading="lazy"
      className={className}
    />
  );
}

export default function LocationsPage() {
  const { theme } = useTheme();
  const { slug } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const isLight = theme === 'light';

  const filmQuery = params.get('film') || '';

  const activeLocation = useMemo(() => {
    if (slug) {
      const bySlug = SAW_LOCATIONS.find((loc) => loc.slug === slug);
      if (bySlug) return bySlug;
    }
    if (filmQuery) {
      const byFilm = SAW_LOCATIONS.find((loc) =>
        loc.films.some((f) => f.slug === filmQuery)
      );
      if (byFilm) return byFilm;
    }
    return SAW_LOCATIONS[0];
  }, [slug, filmQuery]);

  const currentIndex = SAW_LOCATIONS.findIndex((loc) => loc.slug === activeLocation.slug);
  const prevLocation = currentIndex > 0 ? SAW_LOCATIONS[currentIndex - 1] : null;
  const nextLocation =
    currentIndex < SAW_LOCATIONS.length - 1 ? SAW_LOCATIONS[currentIndex + 1] : null;

  useEffect(() => {
    document.title = `${activeLocation.name} — Locations — SAW WIKI`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeLocation.slug, activeLocation.name]);

  const surface = isLight
    ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19]'
    : 'border-[#243824] bg-[#0b140b] text-[#f2eadc]';
  const divider = isLight ? 'border-[#B5B398]' : 'border-[#243824]';
  const accent = isLight ? 'text-[#7A1C18]' : 'text-[#e9c389]';
  const muted = isLight ? 'text-[#5b5145]' : 'text-[#a9b3a6]';

  function selectLocation(nextSlug) {
    navigate(`/locations/${nextSlug}`);
  }

  return (
    <div className="mx-auto max-w-[1220px] space-y-8 px-4 py-8 sm:px-6">
      {/* Top 3-Location Editorial Selector */}
      <nav
        aria-label="Saw locations"
        className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${divider}`}
      >
        <p className={`font-mono text-xs font-bold tracking-[0.18em] uppercase ${accent}`}>
          SAW WIKI / LOCATIONS
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {SAW_LOCATIONS.map((loc, idx) => {
            const isActive = loc.slug === activeLocation.slug;
            return (
              <button
                key={loc.slug}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => selectLocation(loc.slug)}
                className={`cursor-pointer rounded border px-3 py-1.5 font-cinzel text-xs font-bold tracking-wider transition-colors sm:text-sm ${
                  isActive
                    ? 'border-[#9e352d] bg-[#7A1C18] text-[#FAF6E8]'
                    : isLight
                      ? 'border-[#B5B398] bg-[#FAF6E8] text-[#211D19] hover:border-[#7A1C18]'
                      : 'border-[#243824] bg-[#0b140b] text-[#d8d0c0] hover:border-[#e9c389]'
                }`}
              >
                0{idx + 1}. {loc.name}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Location Header */}
      <header className="space-y-3">
        <h1 className="font-cinzel text-3xl font-bold tracking-wide sm:text-5xl">
          {activeLocation.name}
        </h1>
        <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs font-semibold tracking-[0.14em] uppercase ${muted}`}>
          {activeLocation.films.map((film, idx) => (
            <React.Fragment key={film.slug}>
              {idx > 0 && <span aria-hidden="true">/</span>}
              <Link
                to={`/movies/${film.slug}`}
                className={`transition-colors hover:underline ${accent}`}
              >
                {film.label}
              </Link>
            </React.Fragment>
          ))}
        </div>
      </header>

      {/* Wide Hero Image */}
      <figure className={`overflow-hidden rounded-sm border bg-black ${divider}`}>
        <TmdbLocationImage
          filmSlug={activeLocation.hero.film}
          filePath={activeLocation.hero.path}
          alt={activeLocation.hero.alt}
          size="w1280"
          className="block aspect-[16/9] max-h-[540px] w-full object-cover select-none"
        />
        <figcaption className={`border-t px-4 py-2.5 font-mono text-xs ${divider} ${surface}`}>
          {activeLocation.hero.caption}
        </figcaption>
      </figure>

      {/* Editorial Two-Column Dossier: Left 6 Chapters, Right 2 Supporting Stills */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,1fr)] lg:items-start">
        <div className="space-y-7">
          {activeLocation.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="font-cinzel text-lg font-bold tracking-wide sm:text-xl">
                {section.heading}
              </h2>
              <p className={`font-serif text-sm leading-relaxed sm:text-base ${isLight ? 'text-[#2b2520]' : 'text-[#e6d9c0]'}`}>
                {section.text}
              </p>
            </section>
          ))}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-24">
          {activeLocation.stills.map((still) => (
            <figure
              key={still.path}
              className={`overflow-hidden rounded-sm border bg-black ${divider}`}
            >
              <TmdbLocationImage
                filmSlug={still.film}
                filePath={still.path}
                alt={still.alt}
                size="w780"
                className="block aspect-[16/9] w-full object-cover select-none"
              />
              <figcaption className={`space-y-1 border-t p-3.5 ${divider} ${surface}`}>
                <p className={`font-mono text-xs font-bold tracking-wider uppercase ${accent}`}>
                  {still.title}
                </p>
                <p className={`font-serif text-xs leading-relaxed sm:text-sm ${muted}`}>
                  {still.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </aside>
      </div>

      {/* Footer Reference Bar */}
      <footer
        className={`flex flex-wrap items-center justify-between gap-4 border-t pt-6 font-mono text-xs ${divider} ${muted}`}
      >
        <span>Location reference &middot; {activeLocation.number}</span>
        <div className="flex items-center gap-3">
          {prevLocation && (
            <button
              type="button"
              onClick={() => selectLocation(prevLocation.slug)}
              className={`inline-flex cursor-pointer items-center gap-1.5 font-semibold hover:underline ${accent}`}
            >
              <ArrowLeft size={13} aria-hidden="true" />
              {prevLocation.name}
            </button>
          )}
          {nextLocation && (
            <button
              type="button"
              onClick={() => selectLocation(nextLocation.slug)}
              className={`inline-flex cursor-pointer items-center gap-1.5 font-semibold hover:underline ${accent}`}
            >
              {nextLocation.name}
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
