import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  SAW_MOVIES,
  getMovieConfigBySlug,
  fetchMovieFullData,
  getTmdbImageUrl,
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useSoundtrack } from '../context/SoundtrackContext';
import { MAIN_DOSSIER_LINKS } from '../data/characterDossiers';
import { SAW_LOCATIONS } from '../data/sawLocations';
import { FILM_HEROES } from '../data/filmHeroes';
import TrimmedLogo from './TrimmedLogo';
import { Sun, Moon, ChevronDown, ChevronRight, Volume2, VolumeX } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { isMuted, isPlaying, toggleMute } = useSoundtrack();
  const isLight = theme === 'light';
  const soundActive = !isMuted && isPlaying;

  const [apiLogoUrl, setApiLogoUrl] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [gallerySubmenu, setGallerySubmenu] = useState(null);
  const navRef = useRef(null);

  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentMovieSlug = pathParts[0] === 'movies' && pathParts[1] ? pathParts[1] : null;
  const currentCharacterSlug = pathParts[0] === 'characters' && pathParts[1] ? pathParts[1] : null;
  const currentLocationSlug = pathParts[0] === 'locations' && pathParts[1] ? pathParts[1] : null;
  const activeMovieConfig = currentMovieSlug ? getMovieConfigBySlug(currentMovieSlug) : null;

  const prefetchFilm = (movie) => {
    if (!movie) return;
    fetchMovieFullData(movie.tmdbId).catch(() => {});
    const heroCfg = FILM_HEROES[movie.slug];
    const heroSrc = isLight
      ? heroCfg?.lightLocalImage || heroCfg?.localImage
      : heroCfg?.localImage;
    if (heroSrc) {
      const img = new Image();
      img.src = heroSrc;
    }
  };

  useEffect(() => {
    setOpenMenu(null);
    setGallerySubmenu(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
        setGallerySubmenu(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  useEffect(() => {
    let isMounted = true;

    async function loadLogoFromApi() {
      if (!activeMovieConfig) {
        setApiLogoUrl(null);
        return;
      }

      if (activeMovieConfig.slug === 'spiral' || !activeMovieConfig.preferredLogoPath) {
        setApiLogoUrl(null);
        return;
      }

      try {
        const data = await fetchMovieFullData(activeMovieConfig.tmdbId);
        if (!isMounted) return;
        const logos = data?.images?.logos || [];
        const matched = logos.find((l) => l.file_path === activeMovieConfig.preferredLogoPath);
        if (matched) {
          setApiLogoUrl(getTmdbImageUrl(matched.file_path, 'w300'));
        } else {
          setApiLogoUrl(activeMovieConfig.logoUrl);
        }
      } catch {
        if (isMounted) {
          setApiLogoUrl(activeMovieConfig.logoUrl);
        }
      }
    }

    loadLogoFromApi();
    return () => {
      isMounted = false;
    };
  }, [activeMovieConfig]);

  const isHome = location.pathname === '/';
  const isCharacters = location.pathname.startsWith('/characters');
  const isGallery = location.pathname.startsWith('/gallery');
  const isLocations = location.pathname.startsWith('/locations');

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur-md border-b transition-colors duration-300 ${
        isLight
          ? 'bg-[#F1EBDD]/95 border-[#211D19]/20'
          : 'bg-[#030703]/95 border-[#782A25]'
      }`}
    >
      <div className="h-1 w-full bg-[#782A25]" />

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          {/* LEFT SECTION: LOGO + MAIN NAVIGATION */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-6">
            <Link
              to="/"
              title={t('homeTitle')}
              aria-label="SAW Home"
              className="inline-flex items-center pr-2 py-0.5 select-none focus:outline-none transition-opacity duration-150 hover:opacity-90 shrink-0"
            >
              {!activeMovieConfig ? (
                <svg
                  viewBox="0 0 112 34"
                  className="h-9 sm:h-11 w-auto block overflow-visible"
                  role="img"
                  aria-label="SAW"
                >
                  <defs>
                    <filter id="saw-distressed-wordmark" x="0%" y="-5%" width="105%" height="110%">
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.18 0.35"
                        numOctaves="2"
                        seed="4"
                        result="noise"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale="1.5"
                        xChannelSelector="R"
                        yChannelSelector="G"
                      />
                    </filter>
                  </defs>

                  <line
                    x1="0"
                    y1="30"
                    x2="110"
                    y2="30"
                    stroke={isLight ? '#782A25' : '#FAF6E8'}
                    strokeWidth="1.2"
                    strokeOpacity="0.55"
                  />
                  <line
                    x1="35"
                    y1="1"
                    x2="35"
                    y2="34"
                    stroke={isLight ? '#782A25' : '#FAF6E8'}
                    strokeWidth="1.2"
                    strokeOpacity="0.45"
                  />

                  <text
                    x="-1"
                    y="28"
                    textAnchor="start"
                    fill={isLight ? '#211D19' : '#FAF6E8'}
                    filter="url(#saw-distressed-wordmark)"
                    className="font-cinzel font-black"
                    style={{
                      fontSize: '34px',
                      letterSpacing: '0.14em',
                    }}
                  >
                    SAW
                  </text>
                </svg>
              ) : activeMovieConfig.slug === 'spiral' ? (
                <div className="h-9 sm:h-11 w-24" aria-hidden="true">
                  <span className="sr-only">{t('spiralEmpty')}</span>
                </div>
              ) : (
                <TrimmedLogo
                  src={apiLogoUrl || activeMovieConfig.logoUrl}
                  alt={`${activeMovieConfig.title} Logo`}
                  className={`h-10 sm:h-12 max-w-[200px] sm:max-w-[240px] w-auto ${
                    isLight
                      ? 'drop-shadow-[0_1px_2px_rgba(33,29,25,0.18)]'
                      : 'drop-shadow-[0_1px_5px_rgba(250,246,232,0.28)]'
                  }`}
                />
              )}
            </Link>

            {/* Dropdown Navigation Group: Films ▾ · Characters ▾ · Locations ▾ · Gallery ▾ */}
            <div ref={navRef} className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-7">
              {/* Films Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((prev) => (prev === 'films' ? null : 'films'))}
                  aria-expanded={openMenu === 'films'}
                  className={`inline-flex items-center gap-1 font-cinzel text-xs sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 cursor-pointer ${
                    activeMovieConfig || openMenu === 'films'
                      ? isLight
                        ? 'text-[#782A25] border-[#782A25]'
                        : 'text-[#FAF6E8] border-[#782A25]'
                      : isLight
                        ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                        : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
                  }`}
                >
                  <span>{activeMovieConfig ? activeMovieConfig.navLabel : 'Films'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'films' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'films' && (
                  <div
                    className={`absolute left-0 mt-3 w-[min(86vw,16rem)] border shadow-2xl p-1.5 space-y-0.5 z-50 ${
                      isLight
                        ? 'bg-[#FAF6E8] border-[#211D19]/25 text-[#211D19]'
                        : 'bg-[#120f0d] border-[#383028] text-[#eae2d3]'
                    }`}
                  >
                    {SAW_MOVIES.map((movie, idx) => {
                      const isActive = currentMovieSlug === movie.slug;
                      const year = movie.fullTitle.match(/\(\d{4}\)/)?.[0] || '';
                      return (
                        <Link
                          key={movie.slug}
                          to={`/movies/${movie.slug}`}
                          onMouseEnter={() => prefetchFilm(movie)}
                          onFocus={() => prefetchFilm(movie)}
                          className={`group relative flex items-center justify-between rounded-xs border px-3 py-2 text-xs font-cinzel font-bold tracking-wider transition-all duration-250 ${
                            isActive
                              ? 'bg-[#782A25] text-[#FAF6E8] border-[#a8362e] shadow-[0_0_16px_rgba(122,28,24,0.45)]'
                              : isLight
                                ? 'border-transparent text-[#211D19] hover:border-[#782A25]/55 hover:bg-gradient-to-r hover:from-[#782A25]/12 hover:via-[#e9c389]/20 hover:to-transparent hover:text-[#782A25] hover:shadow-[0_0_14px_rgba(122,28,24,0.22)]'
                                : 'border-transparent text-[#d6c7b2] hover:border-[#c85a4b]/65 hover:bg-gradient-to-r hover:from-[#782A25]/35 hover:via-[#b83b32]/20 hover:to-transparent hover:text-[#FAF6E8] hover:shadow-[0_0_18px_rgba(205,68,54,0.42)]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="font-mono-saw text-[10px] opacity-60 group-hover:opacity-100">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="transition-all duration-200 group-hover:drop-shadow-[0_0_8px_rgba(233,195,137,0.55)]">
                              {movie.navLabel}
                            </span>
                          </span>
                          <span className="font-mono-saw text-[10px] opacity-65 group-hover:opacity-100">
                            {year}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Characters Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((prev) => (prev === 'characters' ? null : 'characters'))}
                  aria-expanded={openMenu === 'characters'}
                  className={`inline-flex items-center gap-1.5 font-cinzel text-sm sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 cursor-pointer ${
                    isCharacters || openMenu === 'characters'
                      ? isLight
                        ? 'text-[#782A25] border-[#782A25]'
                        : 'text-[#FAF6E8] border-[#782A25]'
                      : isLight
                        ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                        : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
                  }`}
                >
                  <span>Characters</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'characters' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'characters' && (
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 mt-3 w-[min(88vw,18rem)] border shadow-2xl p-1.5 space-y-0.5 z-50 ${
                      isLight
                        ? 'bg-[#FAF6E8] border-[#211D19]/25 text-[#211D19]'
                        : 'bg-[#120f0d] border-[#383028] text-[#eae2d3]'
                    }`}
                  >
                    <Link
                      to="/characters"
                      className={`group flex items-center justify-between rounded-xs border px-3 py-2 text-xs font-cinzel font-bold tracking-wider transition-all duration-250 ${
                        isCharacters && !currentCharacterSlug
                          ? 'bg-[#782A25] text-[#FAF6E8] border-[#a8362e] shadow-[0_0_16px_rgba(122,28,24,0.45)]'
                          : isLight
                            ? 'border-transparent text-[#782A25] hover:border-[#782A25]/55 hover:bg-gradient-to-r hover:from-[#782A25]/12 hover:via-[#e9c389]/20 hover:to-transparent hover:shadow-[0_0_14px_rgba(122,28,24,0.22)]'
                            : 'border-transparent text-[#e9c389] hover:border-[#c85a4b]/65 hover:bg-gradient-to-r hover:from-[#782A25]/35 hover:via-[#b83b32]/20 hover:to-transparent hover:text-[#FAF6E8] hover:shadow-[0_0_18px_rgba(205,68,54,0.42)]'
                      }`}
                    >
                      <span>All Characters</span>
                      <span className="font-mono-saw text-[10px] opacity-75">DIRECTORY &rarr;</span>
                    </Link>

                    <div
                      className={`my-1 border-t ${
                        isLight ? 'border-[#211D19]/15' : 'border-[#2b241d]'
                      }`}
                    />

                    {MAIN_DOSSIER_LINKS.map((item) => {
                      const isActive = currentCharacterSlug === item.slug;
                      return (
                        <Link
                          key={item.slug}
                          to={`/characters/${item.slug}`}
                          className={`group relative flex items-center justify-between gap-2 rounded-xs border px-3 py-2 text-xs font-cinzel font-bold tracking-wider transition-all duration-250 ${
                            isActive
                              ? 'bg-[#782A25] text-[#FAF6E8] border-[#a8362e] shadow-[0_0_16px_rgba(122,28,24,0.45)]'
                              : isLight
                                ? 'border-transparent text-[#211D19] hover:border-[#782A25]/55 hover:bg-gradient-to-r hover:from-[#782A25]/12 hover:via-[#e9c389]/20 hover:to-transparent hover:text-[#782A25] hover:shadow-[0_0_14px_rgba(122,28,24,0.22)]'
                                : 'border-transparent text-[#d6c7b2] hover:border-[#c85a4b]/65 hover:bg-gradient-to-r hover:from-[#782A25]/35 hover:via-[#b83b32]/20 hover:to-transparent hover:text-[#FAF6E8] hover:shadow-[0_0_18px_rgba(205,68,54,0.42)]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <span className="font-mono-saw text-[10px] opacity-60 group-hover:opacity-100">
                              {item.code}
                            </span>
                            <span className="truncate transition-all duration-200 group-hover:drop-shadow-[0_0_8px_rgba(233,195,137,0.55)]">
                              {item.name}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono-saw text-[9px] uppercase opacity-65 group-hover:opacity-100">
                            {item.tag}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Locations Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((prev) => (prev === 'locations' ? null : 'locations'))}
                  aria-expanded={openMenu === 'locations'}
                  className={`inline-flex items-center gap-1.5 font-cinzel text-sm sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 cursor-pointer ${
                    isLocations || openMenu === 'locations'
                      ? isLight
                        ? 'text-[#782A25] border-[#782A25]'
                        : 'text-[#FAF6E8] border-[#782A25]'
                      : isLight
                        ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                        : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
                  }`}
                >
                  <span>Locations</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'locations' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'locations' && (
                  <div
                    className={`absolute right-0 sm:left-0 sm:right-auto mt-3 w-[min(88vw,18rem)] border shadow-2xl p-1.5 space-y-0.5 z-50 ${
                      isLight
                        ? 'bg-[#FAF6E8] border-[#211D19]/25 text-[#211D19]'
                        : 'bg-[#120f0d] border-[#383028] text-[#eae2d3]'
                    }`}
                  >
                    <Link
                      to="/locations"
                      className={`group flex items-center justify-between rounded-xs border px-3 py-2 text-xs font-cinzel font-bold tracking-wider transition-all duration-250 ${
                        isLocations && !currentLocationSlug
                          ? 'bg-[#782A25] text-[#FAF6E8] border-[#a8362e] shadow-[0_0_16px_rgba(122,28,24,0.45)]'
                          : isLight
                            ? 'border-transparent text-[#782A25] hover:border-[#782A25]/55 hover:bg-gradient-to-r hover:from-[#782A25]/12 hover:via-[#e9c389]/20 hover:to-transparent hover:shadow-[0_0_14px_rgba(122,28,24,0.22)]'
                            : 'border-transparent text-[#e9c389] hover:border-[#c85a4b]/65 hover:bg-gradient-to-r hover:from-[#782A25]/35 hover:via-[#b83b32]/20 hover:to-transparent hover:text-[#FAF6E8] hover:shadow-[0_0_18px_rgba(205,68,54,0.42)]'
                      }`}
                    >
                      <span>All Locations</span>
                      <span className="font-mono-saw text-[10px] opacity-75">ARCHIVE &rarr;</span>
                    </Link>

                    <div
                      className={`my-1 border-t ${
                        isLight ? 'border-[#211D19]/15' : 'border-[#2b241d]'
                      }`}
                    />

                    {SAW_LOCATIONS.map((loc, idx) => {
                      const isActive = currentLocationSlug === loc.slug;
                      return (
                        <Link
                          key={loc.slug}
                          to={`/locations/${loc.slug}`}
                          className={`group relative flex items-center justify-between gap-2 rounded-xs border px-3 py-2 text-xs font-cinzel font-bold tracking-wider transition-all duration-250 ${
                            isActive
                              ? 'bg-[#782A25] text-[#FAF6E8] border-[#a8362e] shadow-[0_0_16px_rgba(122,28,24,0.45)]'
                              : isLight
                                ? 'border-transparent text-[#211D19] hover:border-[#782A25]/55 hover:bg-gradient-to-r hover:from-[#782A25]/12 hover:via-[#e9c389]/20 hover:to-transparent hover:text-[#782A25] hover:shadow-[0_0_14px_rgba(122,28,24,0.22)]'
                                : 'border-transparent text-[#d6c7b2] hover:border-[#c85a4b]/65 hover:bg-gradient-to-r hover:from-[#782A25]/35 hover:via-[#b83b32]/20 hover:to-transparent hover:text-[#FAF6E8] hover:shadow-[0_0_18px_rgba(205,68,54,0.42)]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <span className="font-mono-saw text-[10px] opacity-60 group-hover:opacity-100">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="truncate transition-all duration-200 group-hover:drop-shadow-[0_0_8px_rgba(233,195,137,0.55)]">
                              {loc.name}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Gallery Dropdown with right-side hover flyouts for Posters & Film Stills */}
              <div
                className="relative"
                onMouseLeave={() => setGallerySubmenu(null)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setGallerySubmenu(null);
                    setOpenMenu((prev) => (prev === 'gallery' ? null : 'gallery'));
                  }}
                  aria-expanded={openMenu === 'gallery'}
                  className={`inline-flex items-center gap-1.5 font-cinzel text-sm sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 cursor-pointer ${
                    isGallery || openMenu === 'gallery'
                      ? isLight
                        ? 'text-[#782A25] border-[#782A25]'
                        : 'text-[#FAF6E8] border-[#782A25]'
                      : isLight
                        ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                        : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
                  }`}
                >
                  <span>Gallery</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'gallery' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'gallery' && (
                  <div
                    className={`absolute right-0 sm:left-0 sm:right-auto mt-3 w-[min(86vw,14.5rem)] border shadow-2xl p-1.5 space-y-0.5 z-50 ${
                      isLight
                        ? 'bg-[#FAF6E8] border-[#211D19]/25 text-[#211D19]'
                        : 'bg-[#120f0d] border-[#383028] text-[#eae2d3]'
                    }`}
                  >
                    <Link
                      to="/gallery"
                      onMouseEnter={() => setGallerySubmenu(null)}
                      className={`group flex items-center justify-between rounded-xs border px-3 py-2 text-xs font-cinzel font-bold tracking-wider transition-all duration-250 ${
                        isLight
                          ? 'border-transparent text-[#782A25] hover:border-[#782A25]/55 hover:bg-gradient-to-r hover:from-[#782A25]/12 hover:via-[#e9c389]/20 hover:to-transparent hover:shadow-[0_0_14px_rgba(122,28,24,0.22)]'
                          : 'border-transparent text-[#e9c389] hover:border-[#c85a4b]/65 hover:bg-gradient-to-r hover:from-[#782A25]/35 hover:via-[#b83b32]/20 hover:to-transparent hover:text-[#FAF6E8] hover:shadow-[0_0_18px_rgba(205,68,54,0.42)]'
                      }`}
                    >
                      <span>All Gallery</span>
                      <span className="font-mono-saw text-[10px] opacity-75">ALL &rarr;</span>
                    </Link>

                    <div
                      className={`my-1 border-t ${
                        isLight ? 'border-[#211D19]/15' : 'border-[#2b241d]'
                      }`}
                    />

                    {[
                      { id: 'posters', label: 'Posters' },
                      { id: 'stills', label: 'Film Stills' },
                    ].map((cat) => {
                      const isSubOpen = gallerySubmenu === cat.id;
                      return (
                        <div
                          key={cat.id}
                          className="relative"
                          onMouseEnter={() => setGallerySubmenu(cat.id)}
                        >
                          <div className="flex items-center">
                            <Link
                              to={`/gallery?section=${cat.id}`}
                              className={`group flex flex-1 items-center justify-between rounded-xs border px-3 py-2 text-xs font-cinzel font-bold tracking-wider transition-all duration-250 ${
                                isSubOpen
                                  ? isLight
                                    ? 'border-[#782A25]/60 bg-[#782A25]/12 text-[#782A25] shadow-[0_0_14px_rgba(122,28,24,0.22)]'
                                    : 'border-[#c85a4b]/70 bg-[#782A25]/35 text-[#FAF6E8] shadow-[0_0_18px_rgba(205,68,54,0.42)]'
                                  : isLight
                                    ? 'border-transparent text-[#211D19] hover:border-[#782A25]/55 hover:text-[#782A25]'
                                    : 'border-transparent text-[#d6c7b2] hover:border-[#c85a4b]/65 hover:text-[#FAF6E8]'
                              }`}
                            >
                              <span>{cat.label}</span>
                              <ChevronRight className="w-3.5 h-3.5 opacity-75 hidden sm:block" />
                            </Link>
                            <button
                              type="button"
                              aria-label={`Toggle ${cat.label} films`}
                              aria-expanded={isSubOpen}
                              onClick={() =>
                                setGallerySubmenu((prev) => (prev === cat.id ? null : cat.id))
                              }
                              className="sm:hidden p-2 cursor-pointer opacity-75 hover:opacity-100"
                            >
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  isSubOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          </div>

                          {/* Desktop: right-side flyout; Mobile (<640px): stacked inline to prevent horizontal overflow */}
                          {isSubOpen && (
                            <div
                              className={`mt-1 sm:mt-0 sm:absolute sm:left-full sm:top-0 sm:ml-1 w-full sm:w-56 border shadow-xl p-1.5 space-y-0.5 z-50 sm:before:absolute sm:before:-left-2 sm:before:inset-y-0 sm:before:w-2 ${
                                isLight
                                  ? 'bg-[#FAF6E8] border-[#211D19]/25 text-[#211D19]'
                                  : 'bg-[#120f0d] border-[#383028] text-[#eae2d3]'
                              }`}
                            >
                              {SAW_MOVIES.map((movie, idx) => {
                                const year = movie.fullTitle.match(/\(\d{4}\)/)?.[0] || '';
                                return (
                                  <Link
                                    key={`${cat.id}-${movie.slug}`}
                                    to={`/gallery?section=${cat.id}&film=${movie.slug}`}
                                    className={`group flex items-center justify-between rounded-xs border px-3 py-1.5 text-xs font-cinzel font-bold tracking-wider transition-all duration-200 ${
                                      isLight
                                        ? 'border-transparent text-[#211D19] hover:border-[#782A25]/55 hover:bg-gradient-to-r hover:from-[#782A25]/12 hover:via-[#e9c389]/20 hover:to-transparent hover:text-[#782A25] hover:shadow-[0_0_12px_rgba(122,28,24,0.2)]'
                                        : 'border-transparent text-[#d6c7b2] hover:border-[#c85a4b]/65 hover:bg-gradient-to-r hover:from-[#782A25]/35 hover:via-[#b83b32]/20 hover:to-transparent hover:text-[#FAF6E8] hover:shadow-[0_0_16px_rgba(205,68,54,0.4)]'
                                    }`}
                                  >
                                    <span className="flex items-center gap-2">
                                      <span className="font-mono-saw text-[10px] opacity-60 group-hover:opacity-100">
                                        {String(idx + 1).padStart(2, '0')}
                                      </span>
                                      <span className="group-hover:drop-shadow-[0_0_8px_rgba(233,195,137,0.55)]">
                                        {movie.navLabel}
                                      </span>
                                    </span>
                                    <span className="font-mono-saw text-[10px] opacity-60 group-hover:opacity-100">
                                      {year}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT SECTION: SOUND ICON + THEME ICON */}
          <div className="flex items-center gap-2">
            {/* Soundtrack Mute / Unmute Icon */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={soundActive ? 'Mute soundtrack' : 'Unmute soundtrack'}
              aria-pressed={!soundActive}
              title={soundActive ? 'Mute soundtrack' : 'Unmute soundtrack'}
              className={`inline-flex h-9 w-9 items-center justify-center border transition-all cursor-pointer ${
                isLight
                  ? soundActive
                    ? 'bg-transparent border-[#782A25]/55 text-[#782A25] hover:border-[#782A25]'
                    : 'bg-transparent border-[#211D19]/30 text-[#211D19]/75 hover:border-[#782A25] hover:text-[#782A25]'
                  : soundActive
                    ? 'bg-[#15120f] border-[#782A25]/70 text-[#FAF6E8] hover:border-[#782A25]'
                    : 'bg-[#15120f] border-[#463c32] text-[#DDC9AE]/75 hover:border-[#782A25] hover:text-[#FAF6E8]'
              }`}
            >
              {soundActive ? (
                <Volume2 className="w-4 h-4 text-[#782A25]" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-75" />
              )}
            </button>

            {/* Light / Dark Mode Icon */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? t('switchToDark') : t('switchToLight')}
              title={isLight ? t('switchToDark') : t('switchToLight')}
              className={`inline-flex h-9 w-9 items-center justify-center border transition-all cursor-pointer ${
                isLight
                  ? 'bg-transparent border-[#211D19]/30 text-[#211D19] hover:border-[#782A25] hover:text-[#782A25]'
                  : 'bg-[#15120f] border-[#463c32] text-[#FAF6E8] hover:border-[#782A25]'
              }`}
            >
              {isLight ? (
                <Sun className="w-4 h-4 text-[#782A25]" />
              ) : (
                <Moon className="w-4 h-4 text-[#DDC9AE]" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
