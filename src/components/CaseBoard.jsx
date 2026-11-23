import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { fetchSawCastIndex, normalizeName } from '../services/tmdb';
import { useLanguage } from '../context/LanguageContext';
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

// Panoda süs amaçlı "kanıt" kâğıtları — ana bölümlere bağlantı verir
function StickyLink({ to, children, className, color = '#f2d65c', pos }) {
  return (
    <Link
      to={to}
      className={`absolute z-[5] flex items-center justify-center p-[0.6cqw] text-center font-mono-saw text-[clamp(8px,0.85cqw,14px)] font-bold leading-snug text-[#1c1915] shadow-[2px_5px_10px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:z-40 hover:scale-110 hover:rotate-0 ${className}`}
      style={{ backgroundColor: color, width: '7.6%', height: '8.6%', ...pos }}
    >
      {children}
    </Link>
  );
}

export default function CaseBoard() {
  const { lang, tmdbLang } = useLanguage();
  const tr = lang === 'tr';
  const isLight = useTheme().theme === 'light';
  const ink = isLight ? 'text-[#211D19]' : 'text-[#f2eadc]';

  const [castIndex, setCastIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoverKey, setHoverKey] = useState(null);
  const [hoverConn, setHoverConn] = useState(null);
  const [activeConn, setActiveConn] = useState(null);

  // TMDB'den tüm Saw kadrosunu çek, pano karakterlerini oyuncu adıyla eşleştir
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    fetchSawCastIndex(tmdbLang)
      .then((index) => isMounted && setCastIndex(index))
      .catch((err) => isMounted && setError(err.message))
      .finally(() => isMounted && setLoading(false));
    return () => {
      isMounted = false;
    };
  }, [tmdbLang]);

  const people = useMemo(() => {
    const out = {};
    if (!castIndex) return out;
    for (const c of BOARD_CHARACTERS) {
      const p = castIndex.get(normalizeName(c.actor));
      if (p) out[c.key] = p;
    }
    return out;
  }, [castIndex]);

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
            {tr ? 'Dosya № 0001 · Çözülmemiş' : 'Case File № 0001 · Unsolved'}
          </p>
          <h1 id="case-board-title" className={`font-cinzel text-2xl font-black tracking-wider sm:text-4xl ${ink}`}>
            {tr ? 'JIGSAW DAVASI' : 'THE JIGSAW CASE'}
          </h1>
        </div>
        <p className={`max-w-md font-mono-saw text-xs leading-relaxed opacity-80 ${ink}`}>
          {tr
            ? 'Fotoğrafa tıkla → karakter dosyası. İpe tıkla → iki kişi arasındaki bağlantı.'
            : 'Click a photo → character file. Click a string → how two people are connected.'}
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded border border-[#211D19] bg-[#782E28] p-3 text-sm text-[#FAF6E8]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            {tr ? 'Fotoğraflar TMDB’den yüklenemedi: ' : 'Could not load photos from TMDB: '}
            {error}
          </span>
        </div>
      )}

      {/* Ahşap çerçeve + yatay kaydırma (küçük ekranlar) */}
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="relative min-w-[960px] p-[22px] shadow-[0_24px_60px_rgba(0,0,0,0.75),0_4px_10px_rgba(0,0,0,0.5)]">
          {/* Ceviz çerçeve: gönye (45°) kesimli dört parça (dokular: scripts/generate-board-textures.py) */}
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
            {/* --- Süsler: FBI dosya kartı, şehir haritası, gazete kupürü --- */}
            <div
              aria-hidden="true"
              className="absolute z-[4] rotate-[-2deg] bg-[#f3efe2] p-[0.7cqw] font-['Special_Elite',monospace] text-[#1c1915] shadow-[0_2px_2px_rgba(0,0,0,0.3),0_10px_18px_-6px_rgba(0,0,0,0.6)]"
              style={{ left: '44.6%', top: '4%', width: '10.8%', height: '21%',
                backgroundImage: 'linear-gradient(transparent 22%, rgba(193,18,31,0.55) 22% calc(22% + 1px), transparent calc(22% + 1px)), repeating-linear-gradient(0deg, transparent 0 1.05cqw, rgba(70,110,160,0.16) 1.05cqw calc(1.05cqw + 1px))' }}
            >
              <p className="text-[clamp(6px,0.62cqw,10px)] leading-tight tracking-wider">FEDERAL BUREAU OF INVESTIGATION</p>
              <p className="mt-[0.9cqw] text-[clamp(6px,0.66cqw,11px)] leading-[1.6]">
                CASE NO. 04-JGSW-117<br />
                {tr ? 'ŞÜPHELİ' : 'SUBJECT'}: KRAMER, J.<br />
                {tr ? 'TAKMA AD' : 'A.K.A.'}: "JIGSAW"<br />
                {tr ? 'DURUM' : 'STATUS'}: {tr ? 'AÇIK' : 'OPEN'}
              </p>
              <span className="absolute bottom-[8%] right-[6%] rotate-[-14deg] border-[0.18cqw] border-[#b0151d] px-[0.35cqw] text-[clamp(7px,0.8cqw,13px)] font-bold tracking-widest text-[#b0151d] opacity-80 mix-blend-multiply">
                {tr ? 'GİZLİ' : 'CLASSIFIED'}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="absolute z-[4] rotate-[2deg] bg-[#e6dfc6] shadow-[0_2px_2px_rgba(0,0,0,0.3),0_12px_20px_-8px_rgba(0,0,0,0.6)]"
              style={{ left: '1.4%', top: '74%', width: '19.5%', height: '23.5%' }}
            >
              <svg viewBox="0 0 312 235" className="h-full w-full" preserveAspectRatio="none">
                <rect width="312" height="235" fill="#e9e3cc" />
                <path d="M-5 160 C60 140 90 190 160 170 S260 120 320 140" stroke="#9fb6c4" strokeWidth="16" fill="none" opacity="0.8" />
                <g stroke="#c9c0a4" strokeWidth="5">
                  {[30, 75, 120, 165, 210, 255, 300].map((x) => <line key={`v${x}`} x1={x} y1="0" x2={x - 18} y2="235" />)}
                  {[25, 65, 105, 205].map((y) => <line key={`h${y}`} x1="0" y1={y} x2="312" y2={y + 10} />)}
                </g>
                <path d="M0 0 L312 235" stroke="#d8ceae" strokeWidth="9" opacity="0.6" />
                <g fill="none" stroke="#c1121f" strokeWidth="3" style={{ filter: 'url(#marker-rough)' }}>
                  <circle cx="92" cy="86" r="17" />
                  <circle cx="226" cy="58" r="13" />
                  <circle cx="200" cy="196" r="14" />
                  <path d="M92 86 L226 58 L200 196 Z" strokeDasharray="6 5" strokeWidth="2" />
                </g>
                <text x="110" y="122" fontFamily="'Permanent Marker', cursive" fontSize="15" fill="#b0151d">Gideon Plant</text>
                <text x="8" y="226" fontFamily="'Special Elite', monospace" fontSize="11" fill="#3a352d">{tr ? 'SAHNE HARİTASI — SEKTÖR 4' : 'CRIME SCENES — SECTOR 4'}</text>
              </svg>
              <span className="absolute left-1/2 top-[-3%] h-[1cqw] w-[1cqw] -translate-x-1/2 rounded-full shadow-[0.25cqw_0.35cqw_0.3cqw_rgba(0,0,0,0.55)]"
                style={{ background: 'radial-gradient(circle at 34% 30%, #d6e4ff 0%, #2f5dd8 35%, #0f2a73 100%)' }} />
            </div>

            <div
              aria-hidden="true"
              className="absolute z-[4] rotate-[3deg] bg-[#e4dcc4] p-[0.8cqw] shadow-[0_2px_2px_rgba(0,0,0,0.3),0_12px_20px_-8px_rgba(0,0,0,0.6)]"
              style={{ left: '80%', top: '63%', width: '17%', height: '22%', clipPath: 'polygon(0 2%, 6% 0, 18% 3%, 31% 0, 47% 2%, 63% 0, 80% 3%, 100% 0, 99% 30%, 100% 62%, 98% 100%, 72% 98%, 50% 100%, 24% 97%, 0 100%, 2% 55%)' }}
            >
              <p className="font-cinzel text-[clamp(6px,0.6cqw,10px)] tracking-[0.2em] text-[#3a352d]">THE DAILY HERALD</p>
              <p className="mt-[0.2cqw] border-y border-[#1c1915] py-[0.25cqw] font-cinzel text-[clamp(8px,1.05cqw,17px)] font-black leading-none text-[#1c1915]">
                {tr ? 'JIGSAW YİNE SAHNEDE' : 'JIGSAW STRIKES AGAIN'}
              </p>
              <div className="mt-[0.45cqw] grid grid-cols-2 gap-[0.5cqw]">
                {[0, 1].map((col) => (
                  <div key={col} className="space-y-[0.28cqw]">
                    {[100, 92, 97, 70, 88, 95, 60].map((w, i) => (
                      <div key={i} className="h-[0.22cqw] bg-[#1c1915]/40" style={{ width: `${Math.min(100, w + col * 7)}%` }} />
                    ))}
                  </div>
                ))}
              </div>
              <p className="mt-[0.4cqw] -rotate-2 font-['Permanent_Marker',cursive] text-[clamp(7px,0.8cqw,13px)] text-[#b0151d]">
                “I want to play a game.”
              </p>
            </div>

            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute z-[4] -rotate-12 drop-shadow-[2px_4px_4px_rgba(0,0,0,0.5)]"
              style={{ left: '37%', top: '61.5%', width: '4.2%' }}>
              <path
                d="M10 30 H38 C34 18 46 10 50 10 C54 10 66 18 62 30 H90 V58 C78 54 70 66 70 70 C70 74 78 86 90 82 V90 H10 V62 C22 66 30 54 30 50 C30 46 22 34 10 38 Z"
                fill="#efe6cf" stroke="#1c1915" strokeWidth="2"
              />
            </svg>

            <span aria-hidden="true" className="absolute z-[4] rounded-full border-[0.35cqw] border-[#5a3a1e]/35"
              style={{ left: '91%', top: '88%', width: '5.5%', aspectRatio: '1' }} />

            {/* Ana bölümlere giden yapışkan notlar */}
            <StickyLink to="/characters" className="-rotate-6" color="#f2d65c" pos={{ left: '80.5%', top: '38%' }}
              >{tr ? '→ TÜM KURBANLAR & OYUNCULAR' : '→ ALL VICTIMS & CAST'}</StickyLink>
            <StickyLink to="/movies/saw-i" className="rotate-3" color="#f7a8b8" pos={{ left: '89.6%', top: '40%' }}
              >{tr ? '→ VAKA #1: SAW (2004)' : '→ CASE #1: SAW (2004)'}</StickyLink>
            <StickyLink to="/gallery" className="-rotate-2" color="#a8d8f0" pos={{ left: '84.5%', top: '50.5%' }}
              >{tr ? '→ KANIT FOTOĞRAFLARI' : '→ EVIDENCE PHOTOS'}</StickyLink>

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
                {/* Keçeli kalem izini pürüzlü göstermek için (kartlardaki X / daire, haritadaki halkalar) */}
                <filter id="marker-rough">
                  <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" result="t" />
                  <feDisplacementMap in="SourceGraphic" in2="t" scale="2.5" />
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
                      aria-label={`${byKey[s.from].name} — ${byKey[s.to].name}: ${s.label[lang] || s.label.en}`}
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
                {hovered.label[lang] || hovered.label.en}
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
                lang={lang}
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
        <LegendItem dash={null} width={4}>{tr ? 'Çırak / kişisel bağ / ittifak' : 'Apprentice / personal / alliance'}</LegendItem>
        <LegendItem dash="6 4" width={3}>{tr ? 'Öldürme / şiddet' : 'Killing / violence'}</LegendItem>
        <LegendItem dash="2 4" width={2.5}>{tr ? 'Soruşturma' : 'Investigation'}</LegendItem>
        <span className="sm:hidden">{tr ? '← Panoyu kaydır →' : '← Swipe the board →'}</span>
      </div>

      {activeConn && (
        <ConnectionNote
          connection={activeConn}
          from={byKey[activeConn.from]}
          to={byKey[activeConn.to]}
          people={people}
          lang={lang}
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
