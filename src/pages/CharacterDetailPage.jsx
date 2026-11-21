import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPersonDetail, getTmdbImageUrl, SAW_MOVIES } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { ArrowLeft, Calendar, MapPin, Film } from 'lucide-react';

export default function CharacterDetailPage() {
  const { id } = useParams();
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';

  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadPerson() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPersonDetail(id, tmdbLang);
        if (isMounted) {
          setPerson(data);
          document.title = `${data.name} — SAW WIKI`;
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
    loadPerson();
    return () => {
      isMounted = false;
    };
  }, [id, tmdbLang]);

  const sawIds = new Set(SAW_MOVIES.map((m) => m.tmdbId));
  const sawAppearances = (person?.movie_credits?.cast || []).filter((c) =>
    sawIds.has(c.id)
  );

  return (
    <div className="space-y-6">
      <Link
        to="/characters"
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded border font-mono-saw text-xs font-bold uppercase transition-all ${
          isLight
            ? 'bg-[#FAF6E8] hover:bg-[#782E28] text-[#211D19] hover:text-[#FAF6E8] border-[#B5B398] hover:border-[#782E28]'
            : 'bg-[#1b1814] hover:bg-[#782E28] text-[#d6c7b2] hover:text-[#FAF6E8] border-[#463c32]'
        }`}
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t('backToCharacters')}</span>
      </Link>

      {error && (
        <div className="p-4 rounded bg-[#782E28] border border-[#211D19] text-[#FAF6E8] text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div
          className={`h-80 rounded-lg border animate-pulse ${
            isLight ? 'bg-[#FAF6E8] border-[#B5B398]' : 'bg-[#1a1714] border-[#332c24]'
          }`}
        />
      ) : person ? (
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-8 rounded-xl border-2 ${
            isLight
              ? 'bg-[#FAF6E8] border-[#782E28] shadow-[0_8px_30px_rgba(33,29,25,0.08)]'
              : 'bg-[#161310] border-[#782E28]'
          }`}
        >
          <div className="md:col-span-4 lg:col-span-3">
            {person.profile_path ? (
              <img
                src={getTmdbImageUrl(person.profile_path, 'w500')}
                alt={person.name}
                className="w-full rounded-lg border-2 border-[#782E28] shadow-md object-cover"
              />
            ) : (
              <div
                className={`aspect-[2/3] rounded-lg flex items-center justify-center font-mono-saw text-xs ${
                  isLight ? 'bg-[#DDC9AE]/40 text-[#211D19]/60' : 'bg-[#221d18] text-[#8c7e6a]'
                }`}
              >
                {t('noImage')}
              </div>
            )}
          </div>

          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div>
              <span className="font-mono-saw text-xs text-[#782E28] uppercase tracking-widest font-bold">
                {t('personFileBadge')}
              </span>
              <h1
                className={`font-cinzel text-3xl sm:text-4xl font-black tracking-wider mt-1 ${
                  isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                }`}
              >
                {person.name}
              </h1>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-mono-saw">
              {person.birthday && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${
                    isLight
                      ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19]'
                      : 'bg-[#1d1915] border-[#3d342b] text-[#dfd3c0]'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-[#782E28]" />
                  {t('born')}: {person.birthday}
                </span>
              )}
              {person.place_of_birth && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${
                    isLight
                      ? 'bg-[#F3EFDC] border-[#B5B398] text-[#211D19]'
                      : 'bg-[#1d1915] border-[#3d342b] text-[#dfd3c0]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-[#782E28]" />
                  {person.place_of_birth}
                </span>
              )}
            </div>

            <div
              className={`p-4 rounded border space-y-2 ${
                isLight ? 'bg-[#F3EFDC] border-[#B5B398]' : 'bg-[#110f0d] border-[#383028]'
              }`}
            >
              <h2 className="font-cinzel text-sm font-bold text-[#782E28] uppercase">
                {t('biography')}
              </h2>
              <p
                className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  isLight ? 'text-[#211D19]' : 'text-[#c8bba6]'
                }`}
              >
                {person.biography || t('noBiography')}
              </p>
            </div>

            {/* Saw Film Appearances */}
            <div className="space-y-3">
              <h3
                className={`font-cinzel text-base font-bold flex items-center gap-2 ${
                  isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                }`}
              >
                <Film className="w-4 h-4 text-[#782E28]" />
                <span>
                  {t('sawAppearancesTitle')} ({sawAppearances.length})
                </span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sawAppearances.map((credit) => {
                  const matchedMovie = SAW_MOVIES.find((m) => m.tmdbId === credit.id);
                  return (
                    <Link
                      key={`${credit.id}-${credit.credit_id}`}
                      to={matchedMovie ? `/movies/${matchedMovie.slug}` : '/'}
                      className={`group p-3 rounded border transition-colors flex items-center justify-between ${
                        isLight
                          ? 'bg-[#F3EFDC] hover:bg-[#782E28] border-[#B5B398] hover:border-[#782E28]'
                          : 'bg-[#1c1814] hover:bg-[#782E28] border-[#463c32]'
                      }`}
                    >
                      <div>
                        <div
                          className={`font-cinzel font-bold text-xs ${
                            isLight
                              ? 'text-[#211D19] group-hover:text-[#FAF6E8]'
                              : 'text-[#f2eadc]'
                          }`}
                        >
                          {matchedMovie ? matchedMovie.title : credit.title}
                        </div>
                        <div
                          className={`font-mono-saw text-[11px] ${
                            isLight
                              ? 'text-[#782E28] group-hover:text-[#FAF6E8]/90'
                              : 'text-[#c8bba6]'
                          }`}
                        >
                          {t('roleLabel')}: {credit.character || t('unspecified')}
                        </div>
                      </div>
                      <span
                        className={`font-mono-saw text-[10px] font-bold uppercase ${
                          isLight
                            ? 'text-[#782E28] group-hover:text-[#FAF6E8]'
                            : 'text-[#e5c39b]'
                        }`}
                      >
                        {t('openLink')}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
