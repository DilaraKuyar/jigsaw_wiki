import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllSawMovies, getTmdbImageUrl, SAW_MOVIES } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export default function GalleryPage() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === 'light';

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState('ALL');

  useEffect(() => {
    document.title = t('galleryPageTitle');
  }, [t]);

  useEffect(() => {
    let isMounted = true;
    async function loadGallery() {
      setLoading(true);
      const data = await fetchAllSawMovies();
      if (isMounted) {
        setMovies(data);
        setLoading(false);
      }
    }
    loadGallery();
    return () => {
      isMounted = false;
    };
  }, []);

  const displayedMovies =
    selectedSlug === 'ALL'
      ? movies
      : movies.filter((m) => m.slug === selectedSlug);

  return (
    <div className="space-y-8">
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 ${
          isLight ? 'border-[#B5B398]' : 'border-[#383028]'
        }`}
      >
        <div>
          <span className="font-mono-saw text-xs text-[#782E28] uppercase tracking-widest font-bold">
            {t('galleryBadge')}
          </span>
          <h1
            className={`font-cinzel text-2xl sm:text-4xl font-black tracking-wider ${
              isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
            }`}
          >
            {t('galleryHeading')}
          </h1>
        </div>

        <select
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className={`px-4 py-2 rounded border text-xs font-cinzel font-bold focus:outline-none ${
            isLight
              ? 'bg-[#FAF6E8] border-[#782E28] text-[#211D19]'
              : 'bg-[#161310] border-[#782E28] text-[#f2eadc]'
          }`}
        >
          <option value="ALL">{t('allTenFilms')}</option>
          {SAW_MOVIES.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.title}
            </option>
          ))}
        </select>
      </div>

      {/* Film Scene Stills */}
      {loading ? (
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
      ) : (
        <div className="space-y-8">
          {displayedMovies.map((m) => {
            const backdrops = (m.apiData?.images?.backdrops || []).slice(0, 8);
            return (
              <div key={m.slug} className="space-y-3">
                <div
                  className={`flex items-center justify-between border-b pb-1.5 ${
                    isLight ? 'border-[#B5B398]' : 'border-[#2e2720]'
                  }`}
                >
                  <h3
                    className={`font-cinzel text-lg font-bold ${
                      isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                    }`}
                  >
                    {m.title} — {t('sceneStills')}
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
                      className={`rounded overflow-hidden border p-1 transition-all ${
                        isLight
                          ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28]'
                          : 'bg-[#14120f] border-[#383028] hover:border-[#782E28]'
                      }`}
                    >
                      <img
                        src={getTmdbImageUrl(b.file_path, 'w500')}
                        alt={`${m.title} ${t('sceneAlt')}`}
                        loading="lazy"
                        className="w-full aspect-video object-cover rounded hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
