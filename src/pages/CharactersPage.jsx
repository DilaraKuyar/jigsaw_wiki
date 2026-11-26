import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchAllSawMovies,
  getTmdbImageUrl,
  resolveActorProfilePath,
  isActorBlackAndWhite,
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Search, AlertTriangle } from 'lucide-react';

export default function CharactersPage() {
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';

  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    document.title = t('charactersPageTitle');
  }, [t]);

  useEffect(() => {
    let isMounted = true;

    async function loadAllCharacters() {
      setLoading(true);
      setError(null);
      try {
        const movies = await fetchAllSawMovies(tmdbLang);
        if (!isMounted) return;

        if (movies.every((m) => !m.apiData)) {
          throw new Error(movies[0]?.error || t('errorLoad'));
        }

        const map = new Map();
        for (const m of movies) {
          const cast = m.apiData?.credits?.cast || [];
          for (const person of cast) {
            if (!map.has(person.id)) {
              map.set(person.id, {
                id: person.id,
                name: person.name,
                character: person.character,
                profile_path: resolveActorProfilePath(person, person.name),
                blackAndWhite: isActorBlackAndWhite(person.name),
                movies: [m.title],
              });
            } else {
              const existing = map.get(person.id);
              if (!existing.movies.includes(m.title)) {
                existing.movies.push(m.title);
              }
            }
          }
        }

        const sorted = Array.from(map.values()).sort(
          (a, b) => b.movies.length - a.movies.length
        );
        setCharacters(sorted);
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

    loadAllCharacters();
    return () => {
      isMounted = false;
    };
  }, [tmdbLang, t]);

  const filtered = characters.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.character || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 ${
          isLight ? 'border-[#B5B398]' : 'border-[#383028]'
        }`}
      >
        <div>
          <span className="font-mono-saw text-xs text-[#782E28] uppercase tracking-widest font-bold">
            {t('charactersArchiveBadge')}
          </span>
          <h1
            className={`font-cinzel text-2xl sm:text-4xl font-black tracking-wider ${
              isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
            }`}
          >
            {t('charactersHeading')} ({filtered.length})
          </h1>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#782E28] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('charactersSearchPlaceholder')}
            className={`w-full pl-10 pr-4 py-2 rounded border text-xs focus:outline-none ${
              isLight
                ? 'bg-[#FAF6E8] border-[#B5B398] text-[#211D19] placeholder-[#211D19]/50 focus:border-[#782E28]'
                : 'bg-[#161310] border-[#463c32] text-[#f2eadc] placeholder-[#756857] focus:border-[#782E28]'
            }`}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded bg-[#782E28] border border-[#211D19] text-[#FAF6E8] flex items-center gap-3 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className={`aspect-[2/3] rounded-lg border animate-pulse ${
                isLight ? 'bg-[#FAF6E8] border-[#B5B398]' : 'bg-[#1a1714] border-[#332c24]'
              }`}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filtered.slice(0, visibleCount).map((person) => (
              <Link
                key={person.id}
                to={`/characters/${person.id}`}
                className={`group rounded-lg overflow-hidden border transition-all flex flex-col justify-between shadow-sm ${
                  isLight
                    ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28] hover:shadow-[0_6px_18px_rgba(120,46,40,0.18)]'
                    : 'bg-[#181512] border-[#383028] hover:border-[#782E28]'
                }`}
              >
                <div
                  className={`relative aspect-[2/3] overflow-hidden ${
                    isLight ? 'bg-[#DDC9AE]/40' : 'bg-[#110f0d]'
                  }`}
                >
                  {person.profile_path ? (
                    <img
                      src={getTmdbImageUrl(person.profile_path, 'w300')}
                      alt={person.name}
                      loading="lazy"
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        person.blackAndWhite ? 'grayscale contrast-115' : ''
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center text-xs font-mono-saw ${
                        isLight ? 'text-[#211D19]/60' : 'text-[#6e6253]'
                      }`}
                    >
                      {t('noPortrait')}
                    </div>
                  )}
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#782E28] text-[#FAF6E8] font-mono-saw text-[10px] font-bold shadow">
                    {person.movies.length} {t('filmCount')}
                  </div>
                </div>

                <div className="p-3 space-y-1">
                  <div
                    className={`font-cinzel font-bold text-xs truncate ${
                      isLight
                        ? 'text-[#211D19] group-hover:text-[#782E28]'
                        : 'text-[#f2eadc] group-hover:text-[#ef4444]'
                    }`}
                  >
                    {person.name}
                  </div>
                  <div
                    className={`font-mono-saw text-[11px] truncate font-bold ${
                      isLight ? 'text-[#782E28]' : 'text-[#b5a793]'
                    }`}
                  >
                    {person.character || t('characterDefault')}
                  </div>
                  <div
                    className={`font-mono-saw text-[10px] truncate ${
                      isLight ? 'text-[#211D19]/70' : 'text-[#756857]'
                    }`}
                  >
                    {person.movies.join(', ')}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 24)}
                className="px-6 py-2.5 rounded bg-[#782E28] hover:bg-[#211D19] text-[#FAF6E8] border border-[#211D19] font-cinzel text-xs font-bold tracking-wider uppercase cursor-pointer transition-colors"
              >
                {t('loadMoreCharacters')} ({filtered.length - visibleCount} {t('remaining')})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
