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
import TrimmedLogo from './TrimmedLogo';
import { Sun, Moon, ChevronDown, Film } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === 'light';

  const [apiLogoUrl, setApiLogoUrl] = useState(null);
  const [filmsOpen, setFilmsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentMovieSlug = pathParts[0] === 'movies' && pathParts[1] ? pathParts[1] : null;
  const activeMovieConfig = currentMovieSlug ? getMovieConfigBySlug(currentMovieSlug) : null;

  useEffect(() => {
    setFilmsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setFilmsOpen(false);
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
          setApiLogoUrl(getTmdbImageUrl(matched.file_path, 'original'));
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
        <div className="flex items-center justify-between gap-4">
          {/* LEFT SECTION: LOGO + MAIN NAVIGATION */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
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

            <Link
              to="/"
              className={`font-cinzel text-sm sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 ${
                isHome
                  ? isLight
                    ? 'text-[#782A25] border-[#782A25]'
                    : 'text-[#FAF6E8] border-[#782A25]'
                  : isLight
                    ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                    : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
              }`}
            >
              {t('home')}
            </Link>

            <Link
              to="/characters"
              title={t('victimsTitle')}
              className={`font-cinzel text-sm sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 ${
                isCharacters
                  ? isLight
                    ? 'text-[#782A25] border-[#782A25]'
                    : 'text-[#FAF6E8] border-[#782A25]'
                  : isLight
                    ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                    : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
              }`}
            >
              Characters
            </Link>

            <Link
              to="/gallery"
              title={t('galleryTitle')}
              className={`font-cinzel text-sm sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 ${
                isGallery
                  ? isLight
                    ? 'text-[#782A25] border-[#782A25]'
                    : 'text-[#FAF6E8] border-[#782A25]'
                  : isLight
                    ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                    : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
              }`}
            >
              Gallery
            </Link>
            <Link
              to="/locations"
              aria-current={isLocations ? 'page' : undefined}
              className={`font-cinzel text-sm sm:text-base font-bold tracking-wider py-1 transition-colors border-b-2 ${
                isLocations
                  ? isLight
                    ? 'text-[#782A25] border-[#782A25]'
                    : 'text-[#FAF6E8] border-[#782A25]'
                  : isLight
                    ? 'text-[#211D19] border-transparent hover:text-[#782A25]'
                    : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8]'
              }`}
            >
              Locations
            </Link>
          </div>

          {/* RIGHT SECTION: SINGLE "FILMS" DROPDOWN + THEME TOGGLE */}
          <div className="flex items-center gap-3">
            {/* Films Dropdown Menu */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setFilmsOpen((prev) => !prev)}
                aria-expanded={filmsOpen}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 border font-cinzel text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors cursor-pointer ${
                  activeMovieConfig
                    ? 'bg-[#782A25] text-[#F1EBDD] border-[#782A25]'
                    : isLight
                      ? 'bg-transparent text-[#211D19] border-[#211D19]/30 hover:border-[#782A25] hover:text-[#782A25]'
                      : 'bg-[#15120f] text-[#eae2d3] border-[#463c32] hover:border-[#782A25]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>{activeMovieConfig ? activeMovieConfig.navLabel : 'Films'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    filmsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {filmsOpen && (
                <div
                  className={`absolute right-0 mt-2 w-56 border shadow-xl py-1.5 z-50 ${
                    isLight
                      ? 'bg-[#F1EBDD] border-[#211D19]/30 text-[#211D19]'
                      : 'bg-[#120f0d] border-[#383028] text-[#eae2d3]'
                  }`}
                >
                  {SAW_MOVIES.map((movie) => {
                    const isActive = currentMovieSlug === movie.slug;
                    return (
                      <Link
                        key={movie.slug}
                        to={`/movies/${movie.slug}`}
                        className={`flex items-center justify-between px-4 py-2 text-xs font-cinzel font-bold tracking-wider transition-colors ${
                          isActive
                            ? 'bg-[#782A25] text-[#F1EBDD]'
                            : isLight
                              ? 'hover:bg-[#211D19]/5 text-[#211D19]'
                              : 'hover:bg-[#1f1a15] text-[#d6c7b2]'
                        }`}
                      >
                        <span>{movie.navLabel}</span>
                        <span className="font-mono-saw text-[10px] opacity-65">
                          {movie.fullTitle.match(/\(\d{4}\)/)?.[0] || ''}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isLight ? t('switchToDark') : t('switchToLight')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono-saw text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                isLight
                  ? 'bg-transparent border-[#211D19]/30 text-[#211D19] hover:border-[#782A25] hover:text-[#782A25]'
                  : 'bg-[#15120f] border-[#463c32] text-[#FAF6E8] hover:border-[#782A25]'
              }`}
            >
              {isLight ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#782A25]" />
                  <span className="hidden sm:inline">{t('lightMode')}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#DDC9AE]" />
                  <span className="hidden sm:inline">{t('darkMode')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
