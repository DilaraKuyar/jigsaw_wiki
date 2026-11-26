import React, { Fragment, useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  fetchPersonDetail,
  getTmdbImageUrl,
  SAW_MOVIES,
  normalizeName,
  resolveActorProfilePath,
  isActorBlackAndWhite,
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { CHARACTER_DOSSIERS, CaseLink } from '../data/characterDossiers';
import { ArrowLeft, Calendar, MapPin, Film, Search, RotateCcw } from 'lucide-react';

/**
 * Korku filmi montajındaki ("şak-şak" jump-cut) sert metalik/fotoğraf flaşı darbe sesi
 */
function playFocusThud(audioCtxRef) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const now = ctx.currentTime;

    // 1) Sert alt darbe (sub-bass slam)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.085);

    oscGain.gain.setValueAtTime(0.65, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    // 2) Keskin "ŞAK!" kırbaç/deklanşör transient darbesi (high-impact noise snap)
    const bufferSize = Math.floor(ctx.sampleRate * 0.055);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.6);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1350, now);
    filter.Q.setValueAtTime(1.1, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.75, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.005, now + 0.055);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.055);
  } catch {
    // Ses engellenirse sessiz devam et
  }
}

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
          const norm = normalizeName(data.name);
          const dossier = CHARACTER_DOSSIERS[norm];
          document.title = dossier
            ? `${dossier.name} (${dossier.role}) — SAW WIKI`
            : `${data.name} — SAW WIKI`;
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

  const actorKey =
    String(id) === '2144' || String(person?.id) === '2144'
      ? 'tobin bell'
      : String(id) === '2146' || String(person?.id) === '2146'
        ? 'shawnee smith'
        : normalizeName(person?.name || '');
  const dossier = CHARACTER_DOSSIERS[actorKey] || null;

  const highlightClass = isLight
    ? 'rounded-sm bg-amber-200/80 px-1 font-bold text-[#211D19] underline decoration-amber-800 underline-offset-4'
    : 'bg-transparent font-bold text-amber-200 underline decoration-[#782E28] decoration-2 underline-offset-4';

  const dossierRef = useRef(null);
  const audioCtxRef = useRef(null);
  const timersRef = useRef([]);
  const [isInspecting, setIsInspecting] = useState(false);
  const [activeCue, setActiveCue] = useState(null);
  const [joltTick, setJoltTick] = useState(0);

  const clearTourTimers = useCallback(() => {
    timersRef.current.forEach((tId) => clearTimeout(tId));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTourTimers();
  }, [clearTourTimers]);

  const stopInspection = useCallback(() => {
    clearTourTimers();
    setActiveCue(null);
    setIsInspecting(false);
  }, [clearTourTimers]);

  const startDossierInspection = useCallback(() => {
    if (!dossier) return;
    clearTourTimers();
    setIsInspecting(true);

    // Korku filmlerindeki gibi düzensiz, gergin, aniden "ŞAK! — ŞAK!" diye kalın yazılmış (cue) yerlere atlayan kurgu zamanlaması
    const HORROR_CUT_TIMES = [0, 760, 1500, 2260, 3000, 3750];
    const cues = dossier.cues || [];

    cues.forEach((cue, idx) => {
      const cutTime = HORROR_CUT_TIMES[idx] ?? idx * 750;
      const tId = setTimeout(() => {
        setActiveCue(cue);
        setJoltTick((n) => n + 1);
        playFocusThud(audioCtxRef);

        if (dossierRef.current) {
          const el = dossierRef.current.querySelector(`[data-cue="${cue}"]`);
          if (el) {
            el.scrollIntoView({ behavior: 'auto', block: 'nearest' });
          }
        }
      }, cutTime);
      timersRef.current.push(tId);
    });

    const endId = setTimeout(() => {
      setActiveCue(null);
      setIsInspecting(false);
    }, cues.length * 760 + 250);
    timersRef.current.push(endId);
  }, [clearTourTimers, dossier]);

  // John Kramer veya Amanda Young dosya sayfası açıldığında kalın yazılı yerlere "şak-şak" odaklanma otomatik bir kez başlasın
  useEffect(() => {
    if (!loading && person && dossier) {
      const startId = setTimeout(() => {
        startDossierInspection();
      }, 650);
      return () => {
        clearTimeout(startId);
        clearTourTimers();
      };
    }
  }, [loading, person, dossier, startDossierInspection, clearTourTimers]);

  return (
    <div className="space-y-6">
      <Link
        to="/characters"
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded border font-mono-saw text-xs font-bold uppercase transition-all ${isLight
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
          className={`h-80 rounded-lg border animate-pulse ${isLight ? 'bg-[#FAF6E8] border-[#B5B398]' : 'bg-[#1a1714] border-[#332c24]'
            }`}
        />
      ) : person ? (
        <div
          key={`dossier-jolt-${joltTick}`}
          ref={dossierRef}
          className={`relative grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-8 rounded-xl border-2 ${
            activeCue ? 'animate-horror-jolt' : ''
          } ${
            isLight
              ? 'bg-[#FAF6E8] border-[#782E28] shadow-[0_8px_30px_rgba(33,29,25,0.08)]'
              : 'bg-[#161310] border-[#782E28]'
          }`}
        >
          <div className="md:col-span-4 lg:col-span-3 space-y-5">
            {resolveActorProfilePath(person, person.name) ? (
              <img
                src={getTmdbImageUrl(resolveActorProfilePath(person, person.name), 'original')}
                alt={dossier ? `${dossier.name} (${person.name})` : person.name}
                className={`w-full rounded-lg border-2 border-[#782E28] shadow-md object-cover ${
                  dossier || isActorBlackAndWhite(person.name) ? 'grayscale contrast-115' : ''
                }`}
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

            {dossier && (
              <dl
                className={`divide-y border-y font-mono-saw text-xs ${
                  isLight
                    ? 'border-[#B5B398] divide-[#B5B398]/70'
                    : 'border-[#383028] divide-[#383028]'
                }`}
              >
                {dossier.identity.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-2 py-2.5">
                    <dt className={isLight ? 'text-[#782E28] font-bold' : 'text-[#a89b87]'}>
                      {label}
                    </dt>
                    <dd className={isLight ? 'text-[#211D19] font-bold' : 'text-[#f2eadc]'}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            {dossier ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="font-mono-saw text-xs text-[#782E28] uppercase tracking-[0.18em] font-bold">
                      CHARACTER DOSSIER
                    </span>
                    <h1
                      id={`${dossier.id}-title`}
                      data-cue={dossier.id}
                      className={`font-cinzel text-3xl sm:text-4xl font-black tracking-wider mt-1 ${
                        isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                      }`}
                    >
                      {dossier.name}
                    </h1>
                    <p
                      data-cue={dossier.id === 'john-kramer' ? 'jigsaw-killer' : undefined}
                      className="font-mono-saw text-xs uppercase tracking-wider text-[#782E28] font-bold mt-1"
                    >
                      {dossier.role}
                    </p>
                  </div>

                  {/* Dedektif Göz Gezdirme ("Şak-Şak" Odak) Butonu */}
                  <button
                    type="button"
                    onClick={isInspecting ? stopInspection : startDossierInspection}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#782E28] hover:bg-[#92221d] text-[#FAF6E8] border border-[#FAF6E8]/30 font-cinzel text-xs font-bold uppercase tracking-wider shadow transition-all cursor-pointer"
                  >
                    {isInspecting ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Stop Scan</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" />
                        <span>Inspect Dossier</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-4">
                  {dossier.report.map(({ heading, body, links }) => (
                    <section
                      key={heading}
                      className={`p-4 rounded border space-y-3 ${
                        isLight ? 'bg-[#F3EFDC] border-[#B5B398]' : 'bg-[#110f0d] border-[#383028]'
                      }`}
                    >
                      <h2
                        className={`font-cinzel text-sm sm:text-base font-bold uppercase border-b pb-1.5 ${
                          isLight
                            ? 'text-[#782E28] border-[#B5B398]/70'
                            : 'text-[#e5c39b] border-[#383028]'
                        }`}
                      >
                        {heading}
                      </h2>
                      <p
                        className={`text-xs sm:text-sm leading-7 ${
                          isLight ? 'text-[#211D19]' : 'text-[#c8bba6]'
                        }`}
                      >
                        {body.map((part, idx) => {
                          if (typeof part === 'string') {
                            return (
                              <span
                                key={idx}
                                className={
                                  activeCue ? 'opacity-25 brightness-75' : 'opacity-100'
                                }
                              >
                                {part}
                              </span>
                            );
                          }
                          const isFocused = activeCue === part.cue;
                          const isOtherCue = activeCue && !isFocused;
                          return (
                            <mark
                              key={part.cue}
                              data-cue={part.cue}
                              onClick={() => {
                                clearTourTimers();
                                setIsInspecting(false);
                                setActiveCue((prev) => (prev === part.cue ? null : part.cue));
                                setJoltTick((n) => n + 1);
                                playFocusThud(audioCtxRef);
                              }}
                              className={`${highlightClass} inline-block origin-center cursor-pointer ${
                                isFocused
                                  ? isLight
                                    ? 'animate-horror-slam mx-2.5 px-2.5 py-0.5 rounded-sm bg-[#782E28] text-[#FAF6E8] font-black uppercase tracking-wider shadow-[0_0_0_3px_#f59e0b,0_10px_28px_rgba(120,46,40,0.75)] z-30 relative'
                                    : 'animate-horror-slam mx-3 px-2.5 py-0.5 rounded-sm bg-[#782E28] text-amber-200 font-black uppercase tracking-wider decoration-amber-300 decoration-2 shadow-[0_0_0_2px_#fbbf24,0_0_32px_rgba(220,38,38,0.85)] z-30 relative'
                                  : isOtherCue
                                    ? 'opacity-20'
                                    : 'hover:scale-110'
                              }`}
                            >
                              {part.text}
                            </mark>
                          );
                        })}
                      </p>

                      {links?.length > 0 && (
                        <div className="pt-1 flex flex-wrap gap-2">
                          {links.map((caseId) => (
                            <CaseLink key={caseId} caseId={caseId} isLight={isLight} />
                          ))}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="font-mono-saw text-xs text-[#782E28] uppercase tracking-widest font-bold">
                    {t('personFileBadge')}
                  </span>
                  <h1
                    className={`font-cinzel text-3xl sm:text-4xl font-black tracking-wider mt-1 ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
                      }`}
                  >
                    {person.name}
                  </h1>
                </div>

                <div className="flex flex-wrap gap-3 text-xs font-mono-saw">
                  {person.birthday && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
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
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold ${isLight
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
                  className={`p-4 rounded border space-y-2 ${isLight ? 'bg-[#F3EFDC] border-[#B5B398]' : 'bg-[#110f0d] border-[#383028]'
                    }`}
                >
                  <h2 className="font-cinzel text-sm font-bold text-[#782E28] uppercase">
                    {t('biography')}
                  </h2>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${isLight ? 'text-[#211D19]' : 'text-[#c8bba6]'
                      }`}
                  >
                    {person.biography || t('noBiography')}
                  </p>
                </div>
              </>
            )}

            {/* Saw Film Appearances */}
            <div className="space-y-3">
              <h3
                className={`font-cinzel text-base font-bold flex items-center gap-2 ${isLight ? 'text-[#211D19]' : 'text-[#f2eadc]'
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
                      className={`group p-3 rounded border transition-colors flex items-center justify-between ${isLight
                        ? 'bg-[#F3EFDC] hover:bg-[#782E28] border-[#B5B398] hover:border-[#782E28]'
                        : 'bg-[#1c1814] hover:bg-[#782E28] border-[#463c32]'
                        }`}
                    >
                      <div>
                        <div
                          className={`font-cinzel font-bold text-xs ${isLight
                            ? 'text-[#211D19] group-hover:text-[#FAF6E8]'
                            : 'text-[#f2eadc]'
                            }`}
                        >
                          {matchedMovie ? matchedMovie.title : credit.title}
                        </div>
                        <div
                          className={`font-mono-saw text-[11px] ${isLight
                            ? 'text-[#782E28] group-hover:text-[#FAF6E8]/90'
                            : 'text-[#c8bba6]'
                            }`}
                        >
                          {t('roleLabel')}: {credit.character || t('unspecified')}
                        </div>
                      </div>
                      <span
                        className={`font-mono-saw text-[10px] font-bold uppercase ${isLight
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
