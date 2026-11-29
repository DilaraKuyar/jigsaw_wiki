import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchAllSawMovies,
  getTmdbImageUrl,
  resolveActorProfilePath,
  isActorBlackAndWhite,
  normalizeName,
} from '../services/tmdb';
import { CHARACTER_DOSSIERS, MAIN_DOSSIER_LINKS, getCharacterRoute } from '../data/characterDossiers';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Search, AlertTriangle, FileText, ArrowRight } from 'lucide-react';

export default function CharactersPage() {
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';

  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);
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
            const profilePath = resolveActorProfilePath(person, person.name);
            if (!profilePath) continue;
            if (!map.has(person.id)) {
              map.set(person.id, {
                id: person.id,
                name: person.name,
                character: person.character?.trim() || '',
                profile_path: profilePath,
                blackAndWhite: isActorBlackAndWhite(person.name),
                movies: [m.title],
              });
            } else {
              const existing = map.get(person.id);
              if (!existing.character && person.character?.trim()) {
                existing.character = person.character.trim();
              }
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
  }, [tmdbLang, t, retryTick]);

  const filtered = characters.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.character || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 ${isLight ? 'border-[#B5B398]' : 'border-[#383028]'
          }`}
      >
        <div>
          <h1
            className={`font-cinzel text-2xl sm:text-4xl font-black tracking-wider ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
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
            className={`w-full pl-10 pr-4 py-2 rounded border text-xs focus:outline-none ${isLight
              ? 'bg-[#FAF6E8] border-[#B5B398] text-[#211D19] placeholder-[#211D19]/50 focus:border-[#782E28]'
              : 'bg-[#161310] border-[#463c32] text-[#f2eadc] placeholder-[#756857] focus:border-[#782E28]'
              }`}
          />
        </div>
      </div>

      {/* FEATURED MAJOR CHARACTER DOSSIERS */}
      {!searchTerm && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              className={`font-cinzel text-sm sm:text-base font-bold uppercase tracking-widest flex items-center gap-2 ${isLight ? 'text-[#782E28]' : 'text-[#e5c39b]'
                }`}
            >
              <FileText className="w-4 h-4 text-[#782E28]" />
              <span>PRIMARY SUBJECT DOSSIERS ({MAIN_DOSSIER_LINKS.length})</span>
            </h2>
            <span
              className={`font-mono-saw text-[11px] ${isLight ? 'text-[#5a4e40]' : 'text-[#8c7e6a]'
                }`}
            >
              Complete Archive &amp; Case Files
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MAIN_DOSSIER_LINKS.map((item) => {
              const dossier = CHARACTER_DOSSIERS[item.actorKey];
              const matchedActor = characters.find(
                (c) => normalizeName(c.name) === item.actorKey
              );
              const profilePath =
                matchedActor?.profile_path || dossier?.defaultProfilePath;

              return (
                <Link
                  key={item.slug}
                  to={`/characters/${item.slug}`}
                  className={`group relative rounded-xl overflow-hidden border-2 p-4 flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1 ${isLight
                    ? 'bg-gradient-to-br from-[#FAF6E8] to-[#EFE7D1] border-[#782E28]/80 hover:border-[#782E28] shadow-[0_6px_20px_rgba(120,46,40,0.12)]'
                    : 'bg-gradient-to-br from-[#191512] to-[#110e0c] border-[#782E28]/70 hover:border-[#782E28] shadow-[0_10px_28px_rgba(0,0,0,0.65)]'
                    }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-16 h-20 rounded-lg overflow-hidden border border-[#782E28] shrink-0 bg-[#0d0b09]">
                      {profilePath && (
                        <img
                          src={getTmdbImageUrl(profilePath, 'w300')}
                          alt={dossier.name}
                          className="w-full h-full object-cover object-top grayscale contrast-115 group-hover:grayscale-0 transition-all duration-300"
                        />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3
                        className={`font-cinzel font-black text-sm sm:text-base truncate ${isLight ? 'text-[#211D19]' : 'text-[#f5efe6]'
                          }`}
                      >
                        {dossier.name}
                      </h3>
                      <p
                        className={`font-mono-saw text-[11px] font-bold truncate ${isLight ? 'text-[#782E28]' : 'text-[#d49a89]'
                          }`}
                      >
                        {item.tag} &middot; {dossier.actorName}
                      </p>
                    </div>
                  </div>

                  <p
                    className={`font-serif italic text-xs line-clamp-2 ${isLight ? 'text-[#423a32]' : 'text-[#bfb29f]'
                      }`}
                  >
                    &ldquo;{dossier.quote}&rdquo;
                  </p>

                  <div
                    className={`pt-2 border-t flex items-center justify-between font-mono-saw text-[11px] font-bold uppercase tracking-wider ${isLight
                      ? 'border-[#B5B398] text-[#782E28]'
                      : 'border-[#2d251e] text-[#e5c39b]'
                      }`}
                  >
                    <span>Open Full Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className={`aspect-[2/3] rounded-lg border animate-pulse ${isLight ? 'bg-[#FAF6E8] border-[#B5B398]' : 'bg-[#1a1714] border-[#332c24]'
                  }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filtered.slice(0, visibleCount).map((person) => {
              const hasDossier = Boolean(CHARACTER_DOSSIERS[normalizeName(person.name)]);
              return (
                <Link
                  key={person.id}
                  to={getCharacterRoute(person)}
                  className={`group rounded-lg overflow-hidden border transition-all flex flex-col justify-between shadow-sm ${hasDossier
                    ? isLight
                      ? 'bg-[#FAF6E8] border-[#782E28] ring-1 ring-[#782E28]/30 hover:shadow-[0_6px_18px_rgba(120,46,40,0.22)]'
                      : 'bg-[#181512] border-[#782E28]/80 hover:border-[#782E28]'
                    : isLight
                      ? 'bg-[#FAF6E8] border-[#B5B398] hover:border-[#782E28] hover:shadow-[0_6px_18px_rgba(120,46,40,0.18)]'
                      : 'bg-[#181512] border-[#383028] hover:border-[#782E28]'
                    }`}
                >
                  <div
                    className={`relative aspect-[2/3] overflow-hidden ${isLight ? 'bg-[#DDC9AE]/40' : 'bg-[#110f0d]'
                      }`}
                  >
                    {person.profile_path ? (
                      <img
                        src={getTmdbImageUrl(person.profile_path, 'w300')}
                        alt={person.name}
                        loading="lazy"
                        className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${person.blackAndWhite || hasDossier ? 'grayscale contrast-115' : ''
                          }`}
                      />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center text-xs font-mono-saw ${isLight ? 'text-[#211D19]/60' : 'text-[#6e6253]'
                          }`}
                      >
                        {t('noPortrait')}
                      </div>
                    )}
                    {hasDossier && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#211D19]/90 border border-[#782E28] text-[#FAF6E8] font-mono-saw text-[9px] font-bold uppercase tracking-wider shadow">
                        DOSSIER
                      </div>
                    )}
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#782E28] text-[#FAF6E8] font-mono-saw text-[10px] font-bold shadow">
                      {person.movies.length} {t('filmCount')}
                    </div>
                  </div>

                  <div className="p-3 space-y-1">
                    <div
                      className={`font-cinzel font-bold text-xs truncate ${isLight
                        ? 'text-[#211D19] group-hover:text-[#782E28]'
                        : 'text-[#f2eadc] group-hover:text-[#ef4444]'
                        }`}
                    >
                      {person.name}
                    </div>
                    <div
                      title={person.character || t('characterDefault')}
                      className={`font-mono-saw text-[11px] truncate ${person.character
                        ? `font-bold ${isLight ? 'text-[#782E28]' : 'text-[#b5a793]'}`
                        : `italic ${isLight ? 'text-[#5b5044]' : 'text-[#8c7e6a]'}`
                        }`}
                    >
                      {person.character || t('characterDefault')}
                    </div>
                    <div
                      className={`font-mono-saw text-[10px] truncate ${isLight ? 'text-[#211D19]/70' : 'text-[#756857]'
                        }`}
                    >
                      {person.movies.join(', ')}
                    </div>
                  </div>
                </Link>
              );
            })}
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
