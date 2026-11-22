import React from 'react';
import { Link } from 'react-router-dom';
import { SAW_MOVIES } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { ArrowUp, Film, Users, Image as ImageIcon, Home } from 'lucide-react';

/**
 * SAW Universe Wiki — Kapsamlı Footer Bileşeni
 * - Açık mod (#FAF6E8 / #F3EFDC / #B5B398 / #211D19 / #782E28) ve Koyu mod uyumlu.
 * - ENG / TR çift dil destekli.
 * - 10 Filmin tamamına (SAW I – VII, JIGSAW, SAW X, SPIRAL) ve ana bölümlere hızlı erişim sağlar.
 */
export default function Footer() {
  const { theme } = useTheme();
  const { lang, t } = useLanguage();
  const isLight = theme === 'light';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      className={`relative z-10 mt-16 border-t-2 border-[#782E28] transition-colors duration-300 ${
        isLight
          ? 'bg-[#FAF6E8]/95 text-[#211D19] shadow-[0_-4px_20px_rgba(33,29,25,0.05)]'
          : 'bg-[#030703]/95 text-[#eae2d3] shadow-[0_-6px_25px_rgba(0,0,0,0.85)]'
      }`}
    >
      {/* Üst İnce Kan Kırmızısı Vurgu Çizgisi */}
      <div className="h-0.5 w-full bg-[#782E28]/40" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#B5B398]/60 dark:border-[#2e2720]">
          
          {/* 1. SÜTUN (4 birim): Marka, SAW Wordmark ve Jigsaw Alıntısı */}
          <div className="md:col-span-4 space-y-4">
            <Link
              to="/"
              onClick={scrollToTop}
              className="inline-flex items-center gap-3 group focus:outline-none"
            >
              <svg
                viewBox="0 0 112 34"
                className="h-9 w-auto block overflow-visible"
                role="img"
                aria-label="SAW"
              >
                <line
                  x1="0"
                  y1="30"
                  x2="110"
                  y2="30"
                  stroke="#782E28"
                  strokeWidth="1.4"
                  strokeOpacity="0.7"
                />
                <line
                  x1="35"
                  y1="1"
                  x2="35"
                  y2="34"
                  stroke="#782E28"
                  strokeWidth="1.4"
                  strokeOpacity="0.55"
                />
                <text
                  x="0"
                  y="27"
                  textAnchor="start"
                  fill={isLight ? '#211D19' : '#FAF6E8'}
                  className="font-cinzel font-black"
                  style={{
                    fontSize: '32px',
                    letterSpacing: '0.14em',
                  }}
                >
                  SAW
                </text>
              </svg>
              <span className="px-2 py-0.5 rounded bg-[#782E28] text-[#FAF6E8] font-mono-saw text-[10px] font-bold tracking-widest uppercase">
                WIKI ARCHIVE
              </span>
            </Link>

            <p
              className={`text-xs sm:text-sm leading-relaxed max-w-sm ${
                isLight ? 'text-[#211D19]/80' : 'text-[#c8bba6]'
              }`}
            >
              {lang === 'tr'
                ? 'John Kramer’ın (Jigsaw) sınavlarını, 10 filmlik kronolojiyi, kurbanları ve sahne arşivini inceleyen interaktif Saw ansiklopedisi.'
                : 'An interactive encyclopedia dedicated to the SAW universe, exploring John Kramer’s tests, the 10-film chronology, victims, and visual archives.'}
            </p>

            <div
              className={`p-3 rounded border-l-4 border-[#782E28] font-mono-saw text-xs italic ${
                isLight
                  ? 'bg-[#F3EFDC] text-[#211D19]/90'
                  : 'bg-[#1a1714] text-[#DDC9AE]'
              }`}
            >
              &ldquo;Most people are so ungrateful to be alive. But not you. Not anymore.&rdquo;
              <div className="not-italic font-bold text-[10px] text-[#782E28] uppercase tracking-widest mt-1">
                — John Kramer / Jigsaw
              </div>
            </div>
          </div>

          {/* 2. SÜTUN (3 birim): Hızlı Menü / Ana Bölümler */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-cinzel text-sm font-black tracking-wider uppercase text-[#782E28]">
              {lang === 'tr' ? 'Arşiv Bölümleri' : 'Archive Sections'}
            </h3>
            <ul className="space-y-2 text-xs font-mono-saw font-bold">
              <li>
                <Link
                  to="/"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-2 hover:text-[#782E28] transition-colors"
                >
                  <Home className="w-3.5 h-3.5 text-[#782E28]" />
                  <span>{t('home')}</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/movies/saw-i"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-2 hover:text-[#782E28] transition-colors"
                >
                  <Film className="w-3.5 h-3.5 text-[#782E28]" />
                  <span>{lang === 'tr' ? 'SAW I (2004) — Başlangıç' : 'SAW I (2004) — The Beginning'}</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/characters"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-2 hover:text-[#782E28] transition-colors"
                >
                  <Users className="w-3.5 h-3.5 text-[#782E28]" />
                  <span>{lang === 'tr' ? '? Kurbanlar & Karakterler' : '? Victims & Characters'}</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/gallery"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-2 hover:text-[#782E28] transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#782E28]" />
                  <span>{lang === 'tr' ? '♦ Görsel & Sahne Galerisi' : '♦ Visual & Scene Gallery'}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. SÜTUN (5 birim): 10 Filmin Tamamı (2x5 Grid) */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-cinzel text-sm font-black tracking-wider uppercase text-[#782E28]">
                {lang === 'tr' ? '10 Film Kronolojisi (I – X)' : '10-Film Chronology (I – X)'}
              </h3>
              <span className="font-mono-saw text-[10px] text-[#782E28] font-bold uppercase">
                2004 – 2023
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SAW_MOVIES.map((movie) => (
                <Link
                  key={movie.slug}
                  to={`/movies/${movie.slug}`}
                  onClick={scrollToTop}
                  className={`px-2.5 py-2 rounded border text-center font-cinzel text-xs font-bold tracking-wider uppercase transition-all ${
                    isLight
                      ? 'bg-[#F3EFDC] text-[#211D19] border-[#B5B398] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28]'
                      : 'bg-[#1a1714] text-[#eae2d3] border-[#3a3128] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28]'
                  }`}
                >
                  {movie.navLabel}
                </Link>
              ))}
            </div>

            <p
              className={`font-mono-saw text-[11px] pt-1 ${
                isLight ? 'text-[#211D19]/70' : 'text-[#8c7e6a]'
              }`}
            >
              {lang === 'tr'
                ? 'Her film sayfası o filme özel resmi logoyu, oyuncu kadrosunu ve film karelerini içerir.'
                : 'Each chapter page features its dedicated official logo, cast roster, and film stills.'}
            </p>
          </div>
        </div>

        {/* Alt Telif & Yukarı Çık Barı */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-saw">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-bold tracking-widest uppercase text-[#782E28]">
              SAW UNIVERSE WIKI
            </span>
            <span className={isLight ? 'text-[#211D19]/70' : 'text-[#8c7e6a]'}>
              &bull; &ldquo;Live or Die. Make Your Choice.&rdquo; &bull; SE 3355 Midterm Project
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold uppercase tracking-wider transition-all cursor-pointer ${
              isLight
                ? 'bg-[#F3EFDC] text-[#211D19] border-[#B5B398] hover:bg-[#782E28] hover:text-[#FAF6E8] hover:border-[#782E28]'
                : 'bg-[#1a1714] text-[#eae2d3] border-[#3a3128] hover:bg-[#782E28] hover:text-[#FAF6E8]'
            }`}
          >
            <span>{lang === 'tr' ? 'Yukarı Çık' : 'Back to Top'}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
