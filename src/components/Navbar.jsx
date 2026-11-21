import React, { useEffect, useState } from 'react';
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
import { Sun, Moon } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const isLight = theme === 'light';

  const [apiLogoUrl, setApiLogoUrl] = useState(null);

  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentMovieSlug = pathParts[0] === 'movies' && pathParts[1] ? pathParts[1] : null;
  const activeMovieConfig = currentMovieSlug ? getMovieConfigBySlug(currentMovieSlug) : null;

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

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur-md border-b-2 transition-colors duration-300 ${
        isLight
          ? 'bg-[#FAF6E8]/95 border-[#782E28] shadow-[0_4px_20px_rgba(33,29,25,0.07)]'
          : 'bg-[#141210]/95 border-[#782E28] shadow-[0_6px_30px_rgba(0,0,0,0.85)]'
      }`}
    >
      {/* Top thin dried-blood crimson (#782E28) bar */}
      <div className="h-1 w-full bg-[#782E28]" />

      {/* Zero left padding on desktop (lg:pl-0), a few pixels on mobile (px-3) so text isn't clipped */}
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-4 lg:pl-0 lg:pr-6 py-2.5">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          
          {/* LEFT SECTION: LOGO + HOME + (?) + RED DIAMOND (?) + THEME + ENG/TR SELECTOR */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-5 w-full lg:w-auto">
            
            {/* TOP-LEFT LOGO */}
            <Link
              to="/"
              title={t('homeTitle')}
              aria-label="SAW Home"
              className="inline-flex items-center justify-start pl-1.5 lg:pl-0 lg:ml-0 pr-2 py-0.5 select-none focus:outline-none transition-opacity duration-150 hover:opacity-90 shrink-0"
            >
              {!activeMovieConfig ? (
                <svg
                  viewBox="0 0 112 34"
                  className="h-10 sm:h-12 lg:h-14 w-auto block overflow-visible"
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
                    stroke={isLight ? '#782E28' : '#FAF6E8'}
                    strokeWidth="1.2"
                    strokeOpacity="0.55"
                  />
                  <line
                    x1="35"
                    y1="1"
                    x2="35"
                    y2="34"
                    stroke={isLight ? '#782E28' : '#FAF6E8'}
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
                <div className="h-10 sm:h-12 lg:h-14 w-28" aria-hidden="true">
                  <span className="sr-only">{t('spiralEmpty')}</span>
                </div>
              ) : (
                <TrimmedLogo
                  src={apiLogoUrl || activeMovieConfig.logoUrl}
                  alt={`${activeMovieConfig.title} Logo`}
                  className={`h-11 sm:h-13 lg:h-16 max-w-[210px] sm:max-w-[250px] lg:max-w-[290px] w-auto ${
                    isLight
                      ? 'drop-shadow-[0_1px_2px_rgba(33,29,25,0.18)]'
                      : 'drop-shadow-[0_1px_5px_rgba(250,246,232,0.28)]'
                  }`}
                />
              )}
            </Link>

            {/* "Home" / "Ana Sayfa" Link */}
            <Link
              to="/"
              className={`font-cinzel text-base sm:text-lg font-bold tracking-wider px-2 py-1 transition-all duration-200 border-b-2 ${
                isHome
                  ? isLight
                    ? 'text-[#782E28] border-[#782E28]'
                    : 'text-[#FAF6E8] border-[#782E28]'
                  : isLight
                    ? 'text-[#211D19] border-transparent hover:text-[#782E28] hover:border-[#782E28]'
                    : 'text-[#DDC9AE] border-transparent hover:text-[#FAF6E8] hover:border-[#782E28]'
              }`}
            >
              {t('home')}
            </Link>

            {/* Rounded Box [ ? ] -> Victims & Characters Archive */}
            <Link
              to="/characters"
              title={t('victimsTitle')}
              className={`group flex items-center justify-center gap-1.5 px-4 h-10 rounded-full border-2 font-mono-saw text-sm font-bold tracking-wider transition-all duration-200 ${
                isCharacters
                  ? 'bg-[#782E28] border-[#782E28] text-[#FAF6E8]'
                  : isLight
                    ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19] hover:border-[#782E28] hover:text-[#782E28]'
                    : 'bg-[#1c1915] border-[#463c32] text-[#FAF6E8] hover:border-[#782E28]'
              }`}
            >
              <span className={isCharacters ? 'text-[#FAF6E8] font-black text-base' : 'text-[#782E28] font-black text-base'}>
                ?
              </span>
              <span className="hidden sm:inline text-xs uppercase tracking-widest">
                {t('victims')}
              </span>
            </Link>

            {/* Red Diamond [ ♦ ? ] -> Visual Gallery */}
            <Link
              to="/gallery"
              title={t('galleryTitle')}
              className="group relative flex items-center justify-center w-11 h-11 mx-1 focus:outline-none"
            >
              <div
                className={`w-9 h-9 rotate-45 border-2 transition-all duration-300 flex items-center justify-center ${
                  isGallery
                    ? 'bg-[#782E28] border-[#211D19] scale-110 shadow-sm'
                    : 'bg-[#782E28] border-[#782E28] group-hover:border-[#211D19] group-hover:scale-105'
                }`}
              >
                <span className="-rotate-45 font-mono-saw font-black text-sm text-[#FAF6E8]">
                  ?
                </span>
              </div>
            </Link>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isLight ? t('switchToDark') : t('switchToLight')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-mono-saw text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                isLight
                  ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19] hover:border-[#782E28] hover:text-[#782E28]'
                  : 'bg-[#1c1915] border-[#463c32] text-[#FAF6E8] hover:border-[#782E28]'
              }`}
            >
              {isLight ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#782E28]" />
                  <span>{t('lightMode')}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#DDC9AE]" />
                  <span>{t('darkMode')}</span>
                </>
              )}
            </button>

            {/* ENG / TR Language Selector (Default: ENG) */}
            <div
              className={`inline-flex items-center rounded border p-0.5 font-mono-saw text-xs font-bold ${
                isLight
                  ? 'border-[#B5B398] bg-[#F3EFDC]'
                  : 'border-[#463c32] bg-[#1c1915]'
              }`}
              role="group"
              aria-label="Language Selector"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#782E28] text-[#FAF6E8]'
                    : isLight
                      ? 'text-[#211D19] hover:text-[#782E28]'
                      : 'text-[#DDC9AE] hover:text-[#FAF6E8]'
                }`}
              >
                ENG
              </button>
              <button
                type="button"
                onClick={() => setLang('tr')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  lang === 'tr'
                    ? 'bg-[#782E28] text-[#FAF6E8]'
                    : isLight
                      ? 'text-[#211D19] hover:text-[#782E28]'
                      : 'text-[#DDC9AE] hover:text-[#FAF6E8]'
                }`}
              >
                TR
              </button>
            </div>
          </div>

          {/* RIGHT SECTION: 10 FILM SELECTOR (2 ROWS x 5 COLUMNS) */}
          <nav
            aria-label="Saw Films Navigation"
            className="grid grid-cols-5 gap-1.5 sm:gap-2 w-full lg:w-auto max-w-[620px]"
          >
            {SAW_MOVIES.map((movie) => {
              const isActive = currentMovieSlug === movie.slug;
              return (
                <Link
                  key={movie.slug}
                  to={`/movies/${movie.slug}`}
                  className={`relative flex items-center justify-center px-2.5 sm:px-3.5 py-1.5 rounded text-center font-cinzel text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-200 border ${
                    isActive
                      ? 'bg-[#782E28] text-[#FAF6E8] border-[#211D19] shadow-sm scale-[1.04] z-10'
                      : isLight
                        ? 'bg-[#F3EFDC] text-[#211D19] border-[#B5B398] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28] hover:scale-[1.03]'
                        : 'bg-[#1c1915] text-[#c8bba6] border-[#463c32] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#DDC9AE]'
                  }`}
                >
                  {movie.navLabel}
                </Link>
              );
            })}
          </nav>

        </div>
      </div>
    </header>
  );
}
