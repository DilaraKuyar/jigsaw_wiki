import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  fetchPersonDetail,
  fetchMovieFullData,
  getTmdbImageUrl,
  SAW_MOVIES,
  normalizeName,
  resolveActorProfilePath,
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  MAIN_DOSSIER_LINKS,
  resolveCharacterDossier,
  renderRichText,
} from '../data/characterDossiers';
import JillBlackBox from '../components/JillBlackBox';
import { Calendar, MapPin, Film } from 'lucide-react';

/**
 * Character + Section illustration mapping (matched strictly by `${dossier.id}::${section.heading}`).
 * Uses transparent PNGs in public/images/dossiers/ with `dark:invert` so line hatching and shadows
 * work seamlessly in both Light (#F1EBDD) and Dark (#171513) themes.
 */
const SECTION_ILLUSTRATIONS = {
  'john-kramer::Before Jigsaw': {
    file: 'gideon-plant.png',
    alt: 'Architectural illustration of the Gideon Meatpacking Plant',
    caption: 'Gideon Meatpacking Plant — Kramer’s first project',
    placement: 'between-paragraphs',
  },
  'amanda-young::Background': {
    file: 'amanda-transcript.png',
    alt: 'Engraved microcassette and police interrogation transcript',
    caption: 'Interrogation tape & arrest record — Eric Matthews case',
    placement: 'beside-second-paragraph',
  },
  'lawrence-gordon::The Penlight': {
    file: 'gordon-penlight.png',
    alt: 'Vintage medical penlight found at Jigsaw crime scene',
    caption: 'Evidence item — Gordon’s penlight found at the crime scene',
    placement: 'under-heading',
  },
  'mark-hoffman::The Pendulum: A Copycat Murder': {
    file: 'hoffman-case-file.png',
    alt: 'Redacted police case file for the Seth Baxter murder',
    caption: 'Seth Baxter case',
    placement: 'under-heading',
  },
};

// Jill Tuck → "The Black Box": görsel ve zarflar JillBlackBox bileşeninde interaktif gösterilir
const isJillBlackBoxSection = (dossierId, heading) =>
  dossierId === 'jill-tuck' && heading === 'The Black Box';

export default function CharacterDetailPage() {
  const { id } = useParams();
  const { theme } = useTheme();
  const { t, tmdbLang } = useLanguage();
  const isLight = theme === 'light';

  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actorIdMap, setActorIdMap] = useState({});

  const initialDossier = resolveCharacterDossier(id, '');

  useEffect(() => {
    let isMounted = true;
    fetchMovieFullData(663, tmdbLang)
      .then((data) => {
        if (!isMounted) return;
        const map = {};
        for (const c of data?.credits?.cast || []) {
          const norm = normalizeName(c.name);
          if (norm === 'costas mandylor' || norm === 'betsy russell') {
            map[norm] = c.id;
          }
        }
        setActorIdMap(map);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [tmdbLang]);

  useEffect(() => {
    let isMounted = true;
    async function loadPerson() {
      setLoading(true);
      setError(null);
      try {
        let targetPersonId = id;
        const isNumericId = /^\d+$/.test(String(id));

        if (!isNumericId && initialDossier) {
          if (initialDossier.tmdbId) {
            targetPersonId = initialDossier.tmdbId;
          } else {
            const actorKey = normalizeName(initialDossier.actorName || '');
            if (actorIdMap[actorKey]) {
              targetPersonId = actorIdMap[actorKey];
            } else {
              const saw4 = await fetchMovieFullData(663, tmdbLang);
              const found = (saw4?.credits?.cast || []).find(
                (c) => normalizeName(c.name) === actorKey
              );
              if (found?.id) {
                targetPersonId = found.id;
                if (isMounted) {
                  setActorIdMap((prev) => ({ ...prev, [actorKey]: found.id }));
                }
              }
            }
          }
        }

        if (/^\d+$/.test(String(targetPersonId))) {
          const data = await fetchPersonDetail(targetPersonId, tmdbLang);
          if (isMounted) {
            setPerson(data);
            const matchedDossier = resolveCharacterDossier(targetPersonId, data.name);
            document.title = matchedDossier
              ? `${matchedDossier.titleDisplay} — SAW WIKI`
              : `${data.name} — SAW WIKI`;
          }
        } else if (initialDossier && isMounted) {
          document.title = `${initialDossier.titleDisplay} — SAW WIKI`;
        }
      } catch (err) {
        if (isMounted && !initialDossier) {
          setError(err.message || t('errorLoad'));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    loadPerson();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      isMounted = false;
    };
  }, [id, tmdbLang, actorIdMap]);

  const dossier = resolveCharacterDossier(id, person?.name || '') || initialDossier;

  const sawIds = new Set(SAW_MOVIES.map((m) => m.tmdbId));
  const sawAppearances = (person?.movie_credits?.cast || []).filter((c) =>
    sawIds.has(c.id)
  );

  const resolvedProfilePath =
    resolveActorProfilePath(person, person?.name || dossier?.actorName || '') ||
    dossier?.defaultProfilePath ||
    null;

  const firstSection = dossier?.sections?.[0] || null;
  const remainingSections = dossier?.sections?.slice(1) || [];
  const firstIllustration =
    dossier && firstSection
      ? SECTION_ILLUSTRATIONS[`${dossier.id}::${firstSection.heading}`] || null
      : null;

  return (
    <div className="max-w-[1220px] mx-auto space-y-8 pb-20 text-[#211D19] dark:text-[#EFE7D8]">
      {/* =====================================================================
          TOP EDITORIAL BAR: Plain text "← Back to characters" on left,
          Plain text character links on right with #782A25 / dark:#D68F83 underline on active
         ===================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#211D19]/20 dark:border-[#EFE7D8]/20 pb-3.5">
        <Link
          to="/characters"
          className="inline-flex items-center gap-2 font-source-serif text-base text-[#211D19] dark:text-[#EFE7D8] hover:text-[#782A25] dark:hover:text-[#D68F83] transition-colors"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Back to characters</span>
        </Link>

        <nav
          aria-label="Primary characters"
          className="flex flex-wrap items-center gap-5 sm:gap-7"
        >
          {MAIN_DOSSIER_LINKS.map((item) => {
            const isCurrent = dossier?.id === item.slug;
            const targetId = item.tmdbId || actorIdMap[item.actorKey] || item.slug;
            return (
              <Link
                key={item.slug}
                to={`/characters/${targetId}`}
                className={`font-source-serif text-base py-1 transition-colors border-b-2 -mb-[15px] ${
                  isCurrent
                    ? 'text-[#782A25] dark:text-[#D68F83] font-semibold border-[#782A25] dark:border-[#D68F83]'
                    : 'text-[#211D19] dark:text-[#EFE7D8] border-transparent hover:text-[#782A25] dark:hover:text-[#D68F83]'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {error && !dossier && (
        <div className="p-4 bg-[#782A25] text-[#F1EBDD] text-sm">
          {error}
        </div>
      )}

      {loading && !dossier ? (
        <div className="h-96 animate-pulse bg-[#e6decb] dark:bg-[#221f1c]" />
      ) : dossier ? (
        /* =====================================================================
           REFERENCE EDITORIAL DOSSIER DESIGN
           - Title in Libre Baskerville 700 (Normal Title Case, text-5xl lg:text-6xl font-bold tracking-tight)
           - Body text in Source Serif 4 400 (w-full text-[18px] leading-[1.6], no opacity)
           - Character + Section specific PNG illustrations with dark:invert
           ===================================================================== */
        <div className="space-y-12">
          {/* TOP ASYMMETRIC BLOCK */}
          <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] lg:grid-cols-[320px_1fr] gap-8 lg:gap-12 items-start">
            {/* LEFT COLUMN: Sharp-cornered dark B&W portrait + 3-row identity summary */}
            <aside className="space-y-5">
              <div className="relative w-full aspect-[4/5] rounded-none overflow-hidden bg-[#0a0908] shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
                {resolvedProfilePath ? (
                  <img
                    src={getTmdbImageUrl(resolvedProfilePath, 'original')}
                    alt={`${dossier.name} (${person?.name || dossier.actorName})`}
                    className="w-full h-full object-cover object-top grayscale contrast-125 brightness-95"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-mono-saw text-xs text-[#8c7e6a]">
                    {t('noImage')}
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.75)]"
                />
              </div>

              {/* 3-line Identity Summary directly on the paper background */}
              <dl className="space-y-2.5 font-source-serif text-[15px] leading-snug pt-1">
                {dossier.identity.slice(0, 3).map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[7.25rem_1fr] gap-2">
                    <dt className="font-bold text-[#782A25] dark:text-[#D68F83]">
                      {label}
                    </dt>
                    <dd className="text-[#211D19] dark:text-[#EFE7D8]">
                      {renderRichText(value, isLight)}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>

            {/* RIGHT COLUMN: Title Case Name, Burgundy Italic Subtitle, Quote & First Section */}
            <div className="space-y-7">
              <header className="space-y-2">
                <h1 className="font-baskerville text-5xl lg:text-6xl font-bold tracking-tight text-[#211D19] dark:text-[#EFE7D8]">
                  {dossier.titleDisplay}
                </h1>

                {dossier.subtitleDisplay && (
                  <p className="font-baskerville italic text-2xl sm:text-3xl text-[#782A25] dark:text-[#D68F83]">
                    {dossier.subtitleDisplay}
                  </p>
                )}

                {dossier.quote && (
                  <blockquote className="mt-4 border-l-2 border-[#782A25] dark:border-[#D68F83] pl-3.5 py-0.5 font-source-serif italic text-[18px] leading-[1.6] text-[#211D19] dark:text-[#EFE7D8]">
                    &ldquo;{dossier.quote}&rdquo;
                  </blockquote>
                )}
              </header>

              {/* First Section (e.g. Before Jigsaw / Background / Before the Game) */}
              {firstSection && (
                <section id={`section-${firstSection.id}`} className="space-y-4 pt-1">
                  <h2 className="font-baskerville text-2xl sm:text-3xl font-bold tracking-tight text-[#211D19] dark:text-[#EFE7D8]">
                    {firstSection.heading}
                  </h2>

                  {/* Case A: John Kramer -> Before Jigsaw (gideon-plant.png between paragraphs 1 and 2) */}
                  {firstIllustration?.placement === 'between-paragraphs' ? (
                    <div className="space-y-4 font-source-serif text-[18px] leading-[1.6] text-[#211D19] dark:text-[#EFE7D8]">
                      {firstSection.paragraphs?.[0] && (
                        <p className="w-full">
                          {renderRichText(firstSection.paragraphs[0], isLight)}
                        </p>
                      )}

                      <figure className="my-6">
                        <img
                          src={`${import.meta.env.BASE_URL}dossiers/${firstIllustration.file}`}
                          alt={firstIllustration.alt}
                          className="block h-auto w-full max-w-[760px] dark:invert"
                        />
                        <figcaption className="mt-2 text-sm italic text-stone-700 dark:text-stone-300">
                          {firstIllustration.caption}
                        </figcaption>
                      </figure>

                      {firstSection.paragraphs?.slice(1).map((p, idx) => (
                        <p key={idx} className="w-full">
                          {renderRichText(p, isLight)}
                        </p>
                      ))}
                    </div>
                  ) : firstIllustration?.placement === 'beside-second-paragraph' ? (
                    /* Case B: Amanda Young -> Background (amanda-transcript.png beside the 2nd paragraph as a small transcript record) */
                    <div className="space-y-5 font-source-serif text-[18px] leading-[1.6] text-[#211D19] dark:text-[#EFE7D8]">
                      {firstSection.paragraphs?.[0] && (
                        <p className="w-full">
                          {renderRichText(firstSection.paragraphs[0], isLight)}
                        </p>
                      )}

                      <div className="flex flex-col sm:flex-row items-start gap-6 w-full">
                        <div className="flex-1 space-y-4">
                          {firstSection.paragraphs?.slice(1).map((p, idx) => (
                            <p key={idx}>{renderRichText(p, isLight)}</p>
                          ))}
                        </div>

                        <figure className="w-48 sm:w-52 shrink-0">
                          <img
                            src={`${import.meta.env.BASE_URL}dossiers/${firstIllustration.file}`}
                            alt={firstIllustration.alt}
                            className="block h-auto w-full dark:invert"
                          />
                          <figcaption className="mt-1.5 text-xs italic leading-snug text-stone-700 dark:text-stone-300">
                            {firstIllustration.caption}
                          </figcaption>
                        </figure>
                      </div>
                    </div>
                  ) : (
                    /* Default First Section */
                    <div className="space-y-4 font-source-serif w-full text-[18px] leading-[1.6] text-[#211D19] dark:text-[#EFE7D8]">
                      {firstSection.paragraphs?.map((p, idx) => (
                        <p key={idx}>{renderRichText(p, isLight)}</p>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>

          {/* SUBSEQUENT SECTIONS */}
          <div className="space-y-0">
            {remainingSections.map((section) => {
              const secIllust =
                SECTION_ILLUSTRATIONS[`${dossier.id}::${section.heading}`] || null;
              const isLeftLarge = secIllust?.placement === 'left-large';

              return (
                <section
                  key={section.id}
                  id={`section-${section.id}`}
                  className={`border-t border-[#211D19]/30 dark:border-[#EFE7D8]/20 py-8 sm:py-10 grid grid-cols-1 ${
                    isLeftLarge
                      ? 'md:grid-cols-[380px_1fr] lg:grid-cols-[440px_1fr]'
                      : 'md:grid-cols-[340px_1fr] lg:grid-cols-[380px_1fr]'
                  } gap-6 lg:gap-10 items-start`}
                >
                  {/* Left Side: Heading + Optional Sublabel + Optional Under-Heading / Left-Large Illustration */}
                  <div className="space-y-3 pr-2">
                    <h2 className="font-baskerville text-2xl sm:text-[28px] font-bold tracking-tight leading-snug text-[#211D19] dark:text-[#EFE7D8]">
                      {section.heading}
                    </h2>
                    {section.sublabel && (
                      <p className="font-source-serif text-xs font-bold uppercase tracking-[0.28em] text-[#782A25] dark:text-[#D68F83]">
                        {section.sublabel}
                      </p>
                    )}

                    {/* Gordon (The Penlight), Hoffman (The Pendulum), or Jill (The Black Box) illustration under heading on left */}
                    {(secIllust?.placement === 'under-heading' ||
                      secIllust?.placement === 'left-large') && (
                      <figure className="pt-3">
                        <img
                          src={`${import.meta.env.BASE_URL}dossiers/${secIllust.file}`}
                          alt={secIllust.alt}
                          className={`block h-auto w-full dark:invert ${
                            secIllust.placement === 'left-large'
                              ? 'max-w-[420px]'
                              : 'max-w-[320px]'
                          }`}
                        />
                        <figcaption className="mt-2 font-source-serif text-sm italic text-stone-700 dark:text-stone-300">
                          {secIllust.caption}
                        </figcaption>
                      </figure>
                    )}
                  </div>

                  {/* Right Side: Vertical Divider + Narrative Text (w-full text-[18px] leading-[1.6]) */}
                  <div className="md:border-l md:border-[#211D19]/30 dark:md:border-[#EFE7D8]/20 md:pl-8 lg:pl-10 space-y-4 font-source-serif text-[18px] leading-[1.6] text-[#211D19] dark:text-[#EFE7D8]">
                    {isJillBlackBoxSection(dossier.id, section.heading) ? (
                      <>
                        {/* Bernie Feldman'ın kutuyu teslim ettiği giriş paragrafı + interaktif kutu/zarflar */}
                        {section.paragraphs?.[0] && (
                          <p className="w-full">{renderRichText(section.paragraphs[0], isLight)}</p>
                        )}
                        <JillBlackBox
                          hoffmanRoute={`/characters/${actorIdMap['costas mandylor'] || 'mark-hoffman'}`}
                          gordonRoute={`/characters/${
                            MAIN_DOSSIER_LINKS.find((l) => l.slug === 'lawrence-gordon')?.tmdbId ||
                            'lawrence-gordon'
                          }`}
                        />
                      </>
                    ) : (
                      <>
                    {section.paragraphs?.map((p, pIdx) => (
                      <p key={pIdx} className="w-full">
                        {renderRichText(p, isLight)}
                      </p>
                    ))}

                    {section.bullets?.length > 0 && (
                      <ul className="space-y-2.5 border-l-2 border-[#782A25] dark:border-[#D68F83] pl-4 py-1 w-full">
                        {section.bullets.map((item, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-3 w-1.5 h-1.5 bg-[#782A25] dark:bg-[#D68F83] shrink-0"
                            />
                            <span>{renderRichText(item, isLight)}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.afterParagraphs?.map((p, aIdx) => (
                      <p key={aIdx} className="w-full">
                        {renderRichText(p, isLight)}
                      </p>
                    ))}
                      </>
                    )}
                  </div>
                </section>
              );
            })}

            {/* TRIVIA SECTION */}
            {dossier.trivia?.length > 0 && (
              <section
                id="section-trivia"
                className="border-t border-[#211D19]/30 dark:border-[#EFE7D8]/20 py-8 sm:py-10 grid grid-cols-1 md:grid-cols-[340px_1fr] lg:grid-cols-[380px_1fr] gap-6 lg:gap-10 items-start"
              >
                <div className="space-y-2 pr-2">
                  <h2 className="font-baskerville text-2xl sm:text-[28px] font-bold tracking-tight leading-snug text-[#211D19] dark:text-[#EFE7D8]">
                    Trivia
                  </h2>
                  <p className="font-source-serif text-xs font-bold uppercase tracking-[0.28em] text-[#782A25] dark:text-[#D68F83]">
                    ARCHIVE NOTES
                  </p>
                </div>

                <div className="md:border-l md:border-[#211D19]/30 dark:md:border-[#EFE7D8]/20 md:pl-8 lg:pl-10">
                  <ul className="space-y-2.5 font-source-serif w-full text-[18px] leading-[1.6] text-[#211D19] dark:text-[#EFE7D8]">
                    {dossier.trivia.map((fact, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-3">
                        <span className="font-bold text-[#782A25] dark:text-[#D68F83] shrink-0">
                          &bull;
                        </span>
                        <span>{renderRichText(fact, isLight)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* FULL CHARACTER PROFILE TABLE AT THE BOTTOM */}
            <section className="border-t border-[#211D19]/30 dark:border-[#EFE7D8]/20 py-8 sm:py-10 grid grid-cols-1 md:grid-cols-[340px_1fr] lg:grid-cols-[380px_1fr] gap-6 lg:gap-10 items-start">
              <div className="space-y-2 pr-2">
                <h2 className="font-baskerville text-2xl sm:text-[28px] font-bold tracking-tight leading-snug text-[#211D19] dark:text-[#EFE7D8]">
                  Dossier Record
                </h2>
                <p className="font-source-serif text-xs font-bold uppercase tracking-[0.28em] text-[#782A25] dark:text-[#D68F83]">
                  COMPLETE IDENTITY FILE
                </p>
              </div>

              <div className="md:border-l md:border-[#211D19]/30 dark:md:border-[#EFE7D8]/20 md:pl-8 lg:pl-10">
                <dl className="divide-y divide-[#211D19]/15 dark:divide-[#EFE7D8]/15 font-source-serif text-[16px] w-full">
                  {dossier.identity.map(([label, value]) => (
                    <div
                      key={label}
                      className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-1 sm:gap-4 py-2.5 first:pt-0 last:pb-0"
                    >
                      <dt className="font-bold text-[#782A25] dark:text-[#D68F83]">
                        {label}
                      </dt>
                      <dd className="text-[#211D19] dark:text-[#EFE7D8]">
                        {renderRichText(value, isLight)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          </div>
        </div>
      ) : person ? (
        /* =====================================================================
           STANDARD TMDB CAST PROFILE VIEW (For other cast members)
           ===================================================================== */
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-8 border border-[#211D19]/30 dark:border-[#EFE7D8]/20">
          <div className="md:col-span-4 lg:col-span-3 space-y-5">
            {resolveActorProfilePath(person, person.name) ? (
              <img
                src={getTmdbImageUrl(resolveActorProfilePath(person, person.name), 'original')}
                alt={person.name}
                className="w-full object-cover grayscale contrast-125"
              />
            ) : (
              <div className="aspect-[2/3] flex items-center justify-center font-mono-saw text-xs bg-[#DDC9AE]/40 dark:bg-[#221d18]">
                {t('noImage')}
              </div>
            )}
          </div>

          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div>
              <h1 className="font-baskerville text-3xl sm:text-4xl font-bold tracking-tight">
                {person.name}
              </h1>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-mono-saw">
              {person.birthday && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#211D19]/25 dark:border-[#EFE7D8]/25 font-bold">
                  <Calendar className="w-3.5 h-3.5 text-[#782A25] dark:text-[#D68F83]" />
                  {t('born')}: {person.birthday}
                </span>
              )}
              {person.place_of_birth && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#211D19]/25 dark:border-[#EFE7D8]/25 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-[#782A25] dark:text-[#D68F83]" />
                  {person.place_of_birth}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="font-baskerville text-base font-bold text-[#782A25] dark:text-[#D68F83]">
                {t('biography')}
              </h2>
              <p className="font-source-serif w-full text-[18px] leading-[1.6] whitespace-pre-line">
                {person.biography || t('noBiography')}
              </p>
            </div>

            <div className="space-y-3 pt-4">
              <h3 className="font-baskerville text-base font-bold flex items-center gap-2">
                <Film className="w-4 h-4 text-[#782A25] dark:text-[#D68F83]" />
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
                      className="group p-3 border border-[#211D19]/25 dark:border-[#EFE7D8]/20 hover:bg-[#782A25] hover:text-[#F1EBDD] transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="font-baskerville font-bold text-xs">
                          {matchedMovie ? matchedMovie.title : credit.title}
                        </div>
                        <div className="font-mono-saw text-[11px] text-[#782A25] dark:text-[#D68F83] group-hover:text-[#F1EBDD]">
                          {t('roleLabel')}: {credit.character || t('unspecified')}
                        </div>
                      </div>
                      <span className="font-mono-saw text-[10px] font-bold uppercase text-[#782A25] dark:text-[#D68F83] group-hover:text-[#F1EBDD]">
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
