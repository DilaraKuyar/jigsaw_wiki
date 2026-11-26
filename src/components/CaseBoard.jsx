import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  buildSawCastIndex,
  fetchPersonDetail,
  normalizeName,
  resolveActorProfilePath,
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import SuspectCard from './SuspectCard';
import ConnectionNote from './ConnectionNote';
import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  CARD_H,
  CENTER_H,
  BOARD_CHARACTERS,
  BOARD_CONNECTIONS,
  STRING_STYLES,
} from '../data/caseBoard';

const byKey = Object.fromEntries(BOARD_CHARACTERS.map((c) => [c.key, c]));

// Panoda daha önce kullanılmış raptiyelerden kalan delikler (sabit tohumla üretilir, her render'da aynı)
const PIN_HOLES = (() => {
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 70 }, () => [rand() * 98 + 1, rand() * 97 + 1]);
})();

/** Gönye kesimli dört parça ceviz çerçeve (üst/alt yatay, sol/sağ dikey lifli) */
function WoodFrame() {
  const T = '22px'; // çerçeve kalınlığı — kapsayıcının p-[22px] değeriyle aynı
  const pieces = [
    { side: 'top', tex: 'wood_h', style: { top: 0, left: 0, right: 0, height: T, clipPath: `polygon(0 0, 100% 0, calc(100% - ${T}) 100%, ${T} 100%)` } },
    { side: 'bottom', tex: 'wood_h', style: { bottom: 0, left: 0, right: 0, height: T, clipPath: `polygon(${T} 0, calc(100% - ${T}) 0, 100% 100%, 0 100%)`, transform: 'scaleY(-1)' } },
    { side: 'left', tex: 'wood_v', style: { top: 0, bottom: 0, left: 0, width: T, clipPath: `polygon(0 0, 100% ${T}, 100% calc(100% - ${T}), 0 100%)` } },
    { side: 'right', tex: 'wood_v', style: { top: 0, bottom: 0, right: 0, width: T, clipPath: `polygon(0 ${T}, 100% 0, 100% 100%, 0 calc(100% - ${T}))`, transform: 'scaleX(-1)' } },
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {pieces.map((p) => (
        <span
          key={p.side}
          className="absolute"
          style={{
            ...p.style,
            backgroundImage: `url('/textures/${p.tex}.png')`,
            backgroundSize: p.tex === 'wood_h' ? `auto ${T}` : `${T} auto`,
          }}
        />
      ))}
      {/* Gönye birleşim çizgileri ve iç kenardaki gölge */}
      <span className="absolute inset-[22px] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_0_0_2px_rgba(255,220,170,0.08)]" />
    </div>
  );
}

/** Raptiyenin sanal koordinatı (kartın üst-orta noktası) */
function pinOf(c) {
  const h = c.center ? CENTER_H : CARD_H;
  return { x: c.x, y: c.y - h / 2 + 7 };
}

/** Yerçekimiyle hafifçe sarkan ip için ikinci dereceden Bezier eğrisi */
function stringGeometry(conn) {
  const a = pinOf(byKey[conn.from]);
  const b = pinOf(byKey[conn.to]);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + Math.min(70, len * 0.09) };
  return {
    d: `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`,
    // Eğrinin orta noktası (t = 0.5) — etiket burada gösterilir
    mid: { x: 0.25 * a.x + 0.5 * c.x + 0.25 * b.x, y: 0.25 * a.y + 0.5 * c.y + 0.25 * b.y },
  };
}

export default function CaseBoard({ movies = [], loading = false, error = null }) {
  const isLight = useTheme().theme === 'light';
  const ink = isLight ? 'text-[#211D19]' : 'text-[#f2eadc]';

  const [hoverKey, setHoverKey] = useState(null);
  const [hoverConn, setHoverConn] = useState(null);
  const [activeConn, setActiveConn] = useState(null);
  const [apiResolvedProfiles, setApiResolvedProfiles] = useState({});

  // Home.jsx'ten props olarak gelen movies verisinden oyuncu fotoğraflarını ve ID'lerini indeksle
  const castIndex = useMemo(() => buildSawCastIndex(movies), [movies]);

  // Hoffman (Costas Mandylor) için TMDB person/{id}?append_to_response=images API'sinden alternatif portreyi canlı doğrula
  const hoffmanId = castIndex?.get(normalizeName('Costas Mandylor'))?.id;
  useEffect(() => {
    if (!hoffmanId) return;
    let isMounted = true;
    fetchPersonDetail(hoffmanId)
      .then((personData) => {
        if (!isMounted || !personData) return;
        const matchedPath = resolveActorProfilePath(personData, 'Costas Mandylor');
        if (matchedPath) {
          setApiResolvedProfiles((prev) => ({ ...prev, hoffman: matchedPath }));
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [hoffmanId]);

  const people = useMemo(() => {
    const out = {};
    if (!castIndex) return out;
    for (const c of BOARD_CHARACTERS) {
      const p = castIndex.get(normalizeName(c.actor));
      if (p) {
        out[c.key] = apiResolvedProfiles[c.key]
          ? { ...p, profile_path: apiResolvedProfiles[c.key] }
          : p;
      }
    }
    return out;
  }, [castIndex, apiResolvedProfiles]);

  const strings = useMemo(
    () => BOARD_CONNECTIONS.map((conn, i) => ({ ...conn, id: i, ...stringGeometry(conn) })),
    []
  );

  const closeNote = useCallback(() => setActiveConn(null), []);

  // Bir karakter üzerine gelince onun ipleri öne çıkar, diğerleri soluklaşır
  const focusKeys = useMemo(() => {
    if (hoverKey) {
      const set = new Set([hoverKey]);
      BOARD_CONNECTIONS.forEach((c) => {
        if (c.from === hoverKey) set.add(c.to);
        if (c.to === hoverKey) set.add(c.from);
      });
      return set;
    }
    if (hoverConn !== null) {
      const c = BOARD_CONNECTIONS[hoverConn];
      return new Set([c.from, c.to]);
    }
    return null;
  }, [hoverKey, hoverConn]);

  const isStringActive = (s) =>
    hoverConn === s.id || (hoverKey && (s.from === hoverKey || s.to === hoverKey));
  const anyFocus = hoverKey !== null || hoverConn !== null;
  const hovered = hoverConn !== null ? strings[hoverConn] : null;

  return (
    <section aria-labelledby="case-board-title" className="space-y-3">
      {/* Pano başlığı */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-saw text-xs font-bold uppercase tracking-[0.3em] text-[#782E28]">
            Case File № 0001 · Unsolved
          </p>
          <h1 id="case-board-title" className={`font-cinzel text-2xl font-black tracking-wider sm:text-4xl ${ink}`}>
            THE JIGSAW CASE
          </h1>
        </div>
        <p className={`max-w-md font-mono-saw text-xs leading-relaxed opacity-80 ${ink}`}>
          Click a photo → character file. Click a string → how two people are connected.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded border border-[#211D19] bg-[#782E28] p-3 text-sm text-[#FAF6E8]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>Could not load photos from TMDB: {error}</span>
        </div>
      )}

      {/* Ahşap çerçeve + yatay kaydırma (küçük ekranlar) */}
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="relative min-w-[960px] p-[22px] shadow-[0_24px_60px_rgba(0,0,0,0.75),0_4px_10px_rgba(0,0,0,0.5)]">
          {/* Ceviz çerçeve: gönye (45°) kesimli dört parça */}
          <WoodFrame />

          {/* Mantar pano (public/textures/cork.png — döşenebilir mantar dokusu) */}
          <div
            className="@container relative aspect-[16/10] w-full overflow-hidden shadow-[inset_0_3px_6px_rgba(0,0,0,0.6),inset_0_0_50px_rgba(0,0,0,0.45)]"
            style={{
              backgroundColor: '#9c6c40',
              backgroundImage: "url('/textures/cork.png')",
              backgroundSize: '512px 512px',
            }}
          >
            {/* Yıllanmış izler: güneşten solma + eski raptiye delikleri */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(255,225,180,0.07), transparent 70%), linear-gradient(180deg, rgba(0,0,0,0.12), transparent 18%, transparent 82%, rgba(0,0,0,0.18))' }}
            />
            {PIN_HOLES.map(([x, y], i) => (
              <span
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute z-[2] h-[0.28cqw] w-[0.28cqw] rounded-full"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  background: 'radial-gradient(circle at 45% 45%, #1d1208 0 45%, rgba(220,180,130,0.35) 60%, transparent 75%)',
                }}
              />
            ))}

            {/* --- İpler (SVG) --- */}
            <svg
              viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            >
              <defs>
                <filter id="string-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="b" />
                  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              {strings.map((s) => {
                const st = STRING_STYLES[s.type];
                const active = isStringActive(s);
                const faded = anyFocus && !active;
                return (
                  <g
                    key={s.id}
                    className="transition-opacity duration-300"
                    style={{ opacity: faded ? 0.18 : 1 }}
                  >
                    {/* Gölge */}
                    <path d={s.d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={st.width}
                      strokeDasharray={st.dash || undefined} transform="translate(3 5)" strokeLinecap="round" />
                    {/* İp */}
                    <path d={s.d} fill="none" stroke={active ? '#ff2a2a' : st.color}
                      strokeWidth={active ? st.width + 2 : st.width} strokeDasharray={st.dash || undefined}
                      strokeLinecap="round" filter={active ? 'url(#string-glow)' : undefined} />
                    {/* İplik dokusu */}
                    <path d={s.d} fill="none" stroke="rgba(255,170,170,0.45)" strokeWidth="0.8"
                      strokeDasharray="2 5" />
                    {/* Geniş, görünmez tıklama alanı */}
                    <path
                      d={s.d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="16"
                      className="cursor-pointer focus:outline-none"
                      style={{ pointerEvents: 'stroke' }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${byKey[s.from].name} — ${byKey[s.to].name}: ${s.label}`}
                      onMouseEnter={() => setHoverConn(s.id)}
                      onMouseLeave={() => setHoverConn(null)}
                      onFocus={() => setHoverConn(s.id)}
                      onBlur={() => setHoverConn(null)}
                      onClick={() => setActiveConn(s)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveConn(s);
                        }
                      }}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Üzerine gelinen ipin etiketi */}
            {hovered && (
              <div
                className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-1/2 rotate-[-2deg] whitespace-nowrap bg-[#f4efe4] px-[0.6cqw] py-[0.25cqw] font-mono-saw text-[clamp(9px,0.85cqw,14px)] font-bold text-[#a4161a] shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
                style={{ left: `${(hovered.mid.x / BOARD_WIDTH) * 100}%`, top: `${(hovered.mid.y / BOARD_HEIGHT) * 100}%` }}
              >
                {hovered.label}
              </div>
            )}

            {/* --- Karakter fotoğrafları --- */}
            {BOARD_CHARACTERS.map((c, i) => (
              <SuspectCard
                key={c.key}
                index={i}
                character={c}
                person={people[c.key]}
                loading={loading}
                highlighted={focusKeys?.has(c.key)}
                dimmed={focusKeys ? !focusKeys.has(c.key) : false}
                onHover={setHoverKey}
              />
            ))}

            {/* Masa lambası ışığı + kenar gölgesi (gerçekçi aydınlatma) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[45]"
              style={{ background: 'radial-gradient(ellipse 60% 55% at 46% 38%, rgba(255,236,190,0.13), transparent 70%), radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(20,10,0,0.5) 100%)' }}
            />
          </div>
        </div>
      </div>

      {/* Lejant */}
      <div className={`flex flex-wrap items-center gap-x-5 gap-y-1 font-mono-saw text-[11px] opacity-80 ${ink}`}>
        <LegendItem dash={null} width={4}>Apprentice / personal / alliance</LegendItem>
        <LegendItem dash="6 4" width={3}>Killing / violence</LegendItem>
        <LegendItem dash="2 4" width={2.5}>Investigation</LegendItem>
        <span className="sm:hidden">← Swipe the board →</span>
      </div>

      {activeConn && (
        <ConnectionNote
          connection={activeConn}
          from={byKey[activeConn.from]}
          to={byKey[activeConn.to]}
          people={people}
          onClose={closeNote}
        />
      )}
    </section>
  );
}

function LegendItem({ dash, width, children }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="34" height="8" aria-hidden="true">
        <line x1="1" y1="4" x2="33" y2="4" stroke="#c1121f" strokeWidth={width} strokeDasharray={dash || undefined} strokeLinecap="round" />
      </svg>
      {children}
    </span>
  );
}
