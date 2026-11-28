import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
  CARD_W,
  CARD_H,
  CENTER_W,
  CENTER_H,
  BOARD_CHARACTERS,
  BOARD_CONNECTIONS,
  EDGE_ANCHOR_OFFSETS,
  STRING_STYLES,
} from '../data/caseBoard';

const byKey = Object.fromEntries(BOARD_CHARACTERS.map((c) => [c.key, c]));

const PIN_HOLES = (() => {
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 45 }, () => [rand() * 94 + 3, rand() * 92 + 4]);
})();

/**
 * Açık mod için eskitilmiş metal pano çerçevesi
 */
function MetalFrame() {
  const T = '16px';
  const corners = [
    'top-[5px] left-[5px]',
    'top-[5px] right-[5px]',
    'bottom-[5px] left-[5px]',
    'bottom-[5px] right-[5px]',
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
      <span
        className="absolute top-0 left-0 right-0"
        style={{
          height: T,
          clipPath: `polygon(0 0, 100% 0, calc(100% - ${T}) 100%, ${T} 100%)`,
          background:
            'linear-gradient(180deg, #b0aba1 0%, #878279 45%, #666159 85%, #4a4640 100%)',
        }}
      />
      <span
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: T,
          clipPath: `polygon(${T} 0, calc(100% - ${T}) 0, 100% 100%, 0 100%)`,
          background:
            'linear-gradient(0deg, #5e5a52 0%, #7d786f 50%, #9c968c 90%, #4a4640 100%)',
        }}
      />
      <span
        className="absolute top-0 bottom-0 left-0"
        style={{
          width: T,
          clipPath: `polygon(0 0, 100% ${T}, 100% calc(100% - ${T}), 0 100%)`,
          background:
            'linear-gradient(90deg, #9e998f 0%, #7c776e 50%, #5c5851 90%, #45413b 100%)',
        }}
      />
      <span
        className="absolute top-0 bottom-0 right-0"
        style={{
          width: T,
          clipPath: `polygon(0 ${T}, 100% 0, 100% 100%, 0 calc(100% - ${T}))`,
          background:
            'linear-gradient(270deg, #6e6a62 0%, #8a857b 55%, #a39e94 90%, #45413b 100%)',
        }}
      />
      {corners.map((pos, i) => (
        <span
          key={i}
          className={`absolute ${pos} w-[6px] h-[6px] rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.8)]`}
          style={{
            background:
              'radial-gradient(circle at 35% 35%, #d8d3c8 0%, #7d786e 55%, #3d3a35 100%)',
          }}
        />
      ))}
      <span className="absolute inset-[16px] shadow-[inset_0_6px_14px_rgba(0,0,0,0.7),inset_0_0_0_1px_rgba(0,0,0,0.65)]" />
    </div>
  );
}

/**
 * KOYU MOD ÖZEL ARKA PLAN SAHNESİ:
 * - Koyu arduvaz/karatahta soruşturma yüzeyi (tebeşir izleri, çizikler ve sağ üstten vuran sıcak masa lambası halesi)
 * - Sol kenarda: Olay yeri fotoğrafları, 10'lu parmak izi kartı, kırmızı işaretli şehir haritası ve büyüteç
 * - Sağ kenarda: Koridor/olay yeri fotoğrafları, sarı not kağıdı ve sağ alt köşede üst üste soruşturma klasörleri
 * - Ortadaki geniş karanlık boşlukta ise 7 karakterin eskitilmiş gazete kupürleri ve kırmızı ipleri yer alır.
 */
function DarkNoirPerimeterProps() {
  const redPin =
    'radial-gradient(circle at 32% 28%, #ff9b9b 0%, #c91822 35%, #6e080e 78%, #360205 100%)';

  return (
    <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 z-[3] overflow-hidden">
      {/* 1) Sağ üstten vuran sıcak tungsten masa/tavan lambası ışığı ve toz zerrecikleri */}
      <div
        className="absolute -top-[8%] right-[16%] w-[38%] h-[42%] rounded-full mix-blend-screen"
        style={{
          background:
            'radial-gradient(circle at 52% 18%, rgba(255, 232, 185, 0.72) 0%, rgba(235, 165, 88, 0.26) 34%, rgba(160, 95, 38, 0.08) 62%, transparent 80%)',
        }}
      />

      {/* Karatahta üzerindeki silik tebeşir çizgileri ve kroki izleri */}
      <svg
        viewBox="0 0 1600 1000"
        className="absolute inset-0 w-full h-full opacity-22"
      >
        {/* Sağ üstteki beyaz tebeşir sokak/kroki çizgileri */}
        <path
          d="M 1110 35 L 1165 115 L 1125 220 L 1190 310 M 1165 115 L 1280 95"
          stroke="#e5dcc8"
          strokeWidth="1.6"
          fill="none"
          strokeOpacity="0.55"
        />
        {/* Tebeşir yüzey çizikleri ve silik ızgara */}
        <line x1="260" y1="0" x2="260" y2="1000" stroke="#9aa8b0" strokeWidth="0.5" strokeOpacity="0.2" />
        <line x1="1340" y1="0" x2="1340" y2="1000" stroke="#9aa8b0" strokeWidth="0.5" strokeOpacity="0.2" />
        <path
          d="M 110 40 L 310 190 M 115 210 L 420 265"
          stroke="#a4161a"
          strokeWidth="2.2"
          strokeOpacity="0.65"
          fill="none"
        />
        <circle cx="310" cy="190" r="5.5" fill="#b81d27" />
        <circle cx="420" cy="265" r="5.5" fill="#b81d27" />
      </svg>

      {/* =====================================================================
          SOL KENAR DELİL KÜMESİ (Fotoğraflar, Parmak İzi Kartı, Harita ve Büyüteç)
         ===================================================================== */}

      {/* Sol-Üst 1: Karanlık siluet fotoğrafı */}
      <div className="absolute left-[2.2%] top-[1.5%] w-[11.5%] h-[22%] -rotate-[2deg] bg-[#cfc3ac] p-[0.45%] pb-[1.4%] shadow-[0_12px_28px_rgba(0,0,0,0.85)] opacity-85">
        <div className="w-full h-full bg-[#0d1012] overflow-hidden relative">
          <img
            src="/backgrounds/dark/saw3.png"
            alt=""
            className="w-full h-full object-cover grayscale contrast-150 brightness-50"
          />
          <div className="absolute inset-0 bg-black/35" />
        </div>
        <span
          className="absolute right-[8%] bottom-[12%] w-[0.8cqw] h-[0.8cqw] rounded-full shadow"
          style={{ background: redPin }}
        />
      </div>

      {/* Sol-Orta 2: Eğik gece/yağmurlu olay yeri fotoğrafı */}
      <div className="absolute left-[1.8%] top-[22%] w-[14.5%] h-[23%] -rotate-[8deg] bg-[#d6c9b0] p-[0.45%] shadow-[0_16px_32px_rgba(0,0,0,0.9)]">
        <div className="w-full h-full bg-[#0c1014] overflow-hidden relative">
          <img
            src="/backgrounds/dark/saw4.png"
            alt=""
            className="w-full h-full object-cover contrast-125 brightness-60 saturate-50"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 60% 45%, rgba(255,170,75,0.28) 0%, transparent 50%), linear-gradient(180deg, rgba(5,10,15,0.4) 0%, rgba(5,10,15,0.7) 100%)',
            }}
          />
        </div>
        <span
          className="absolute right-[6%] -top-[3%] w-[0.9cqw] h-[0.9cqw] rounded-full shadow"
          style={{ background: redPin }}
        />
      </div>

      {/* Sol-Orta 3: Bantlanmış şehir manzarası fotoğrafı */}
      <div className="absolute left-[6.2%] top-[44.5%] w-[12.5%] h-[17.5%] rotate-[4deg] bg-[#cfc2a9] p-[0.4%] shadow-[0_12px_26px_rgba(0,0,0,0.85)] opacity-90">
        <span className="absolute -top-[6%] left-[38%] w-[24%] h-[12%] bg-[#c8b688]/55 shadow-sm" />
        <div className="w-full h-full bg-[#121518] overflow-hidden">
          <img
            src="/backgrounds/dark/saw6.png"
            alt=""
            className="w-full h-full object-cover grayscale-[40%] contrast-125 brightness-65"
          />
        </div>
      </div>

      {/* Sol-Alt 4: 10'lu Parmak İzi Kartı */}
      <div className="absolute -left-[0.8%] top-[51.5%] w-[11.5%] h-[23%] -rotate-[11deg] bg-[#c9baa0] p-[0.8%] shadow-[0_14px_28px_rgba(0,0,0,0.9)] border border-[#8f8068]">
        <div className="text-[clamp(4px,0.42cqw,7px)] font-mono-saw font-bold text-[#2b241d] border-b border-[#5c5042]/50 pb-[3%] mb-[5%]">
          FINGERPRINT RECORD // MPD
        </div>
        <div className="grid grid-cols-3 gap-[6%] h-[68%]">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="border border-[#5c5042]/45 bg-[#baa98e]/60 flex items-center justify-center p-[10%]"
            >
              <div
                className="w-full h-full rounded-full bg-[#241f1a]/80"
                style={{
                  backgroundImage:
                    'repeating-radial-gradient(circle, rgba(25,20,16,0.9) 0 1px, transparent 1px 2.2px)',
                }}
              />
            </div>
          ))}
        </div>
        <span
          className="absolute right-[4%] top-[44%] w-[0.9cqw] h-[0.9cqw] rounded-full shadow"
          style={{ background: redPin }}
        />
      </div>

      {/* Sol-Alt 5: Kırmızı İşaretli Şehir Haritası + Alt Küpür */}
      <div className="absolute left-[3.5%] bottom-[2%] w-[16.5%] h-[29%] rotate-[7deg] bg-[#cbb998] p-[0.8%] shadow-[0_14px_30px_rgba(0,0,0,0.9)] border border-[#948266] opacity-90">
        <svg viewBox="0 0 160 140" className="w-full h-full">
          {/* Harita sokak ızgarası */}
          <path
            d="M0 20 H160 M0 45 H160 M0 75 H160 M0 105 H160 M25 0 V140 M60 0 V140 M95 0 V140 M130 0 V140 M10 0 L140 140 M150 10 L20 130"
            stroke="#7a6b53"
            strokeWidth="0.9"
            fill="none"
          />
          {/* Kırmızı kalemle çizilmiş hedef daireleri */}
          <circle cx="85" cy="64" r="18" stroke="#9e1b22" strokeWidth="1.8" fill="none" strokeDasharray="4 2" />
          <circle cx="118" cy="78" r="14" stroke="#9e1b22" strokeWidth="1.6" fill="none" />
          <path d="M50 92 Q85 64 118 78" stroke="#9e1b22" strokeWidth="1.5" fill="none" />
        </svg>
      </div>

      {/* Sol-Alt 6: Gerçekçi Büyüteç (Haritanın Üzerinde) */}
      <div className="absolute left-[5.5%] bottom-[-2%] w-[13.5%] h-[26%] z-20 pointer-events-none">
        <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_14px_22px_rgba(0,0,0,0.95)]">
          {/* Ahşap/pirinç büyüteç sapı */}
          <line x1="96" y1="96" x2="168" y2="168" stroke="#1a1410" strokeWidth="14" strokeLinecap="round" />
          <line x1="96" y1="96" x2="164" y2="164" stroke="#5c3a22" strokeWidth="8" strokeLinecap="round" />
          <line x1="94" y1="94" x2="108" y2="108" stroke="#b5945b" strokeWidth="11" strokeLinecap="round" />
          {/* Büyüteç merceği ve metal çerçevesi */}
          <circle
            cx="58"
            cy="58"
            r="46"
            fill="rgba(22, 26, 28, 0.58)"
            stroke="#7d7568"
            strokeWidth="6"
          />
          <circle
            cx="58"
            cy="58"
            r="43"
            fill="none"
            stroke="rgba(255, 245, 225, 0.35)"
            strokeWidth="1.8"
          />
          {/* Mercek cam yansıması */}
          <path
            d="M 28 38 A 34 34 0 0 1 76 26"
            stroke="rgba(255, 255, 255, 0.38)"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>

      {/* =====================================================================
          SAĞ KENAR DELİL KÜMESİ (Koridor Fotoğrafı, Sarı Not, Klasör Yığını)
         ===================================================================== */}

      {/* Sağ-Üst 1: Küçük vesikalık/delil karesi */}
      <div className="absolute right-[13.5%] top-[2%] w-[5.5%] h-[11%] -rotate-[2deg] bg-[#dfd0b2] p-[0.3%] shadow-[0_8px_18px_rgba(0,0,0,0.8)]">
        <div className="w-full h-full bg-[#382e24]" />
      </div>

      {/* Sağ-Üst 2: Endüstriyel Koridor Fotoğrafı */}
      <div className="absolute right-[3.2%] top-[3.5%] w-[11.8%] h-[24.5%] rotate-[4deg] bg-[#dfd2b8] p-[0.45%] pb-[1.3%] shadow-[0_16px_34px_rgba(0,0,0,0.9)]">
        <div className="w-full h-full bg-[#141210] overflow-hidden">
          <img
            src="/backgrounds/dark/saw1.png"
            alt=""
            className="w-full h-full object-cover grayscale-[25%] contrast-125 brightness-75"
          />
        </div>
        <span
          className="absolute left-1/2 -top-[2.5%] w-[0.9cqw] h-[0.9cqw] -translate-x-1/2 rounded-full shadow"
          style={{ background: redPin }}
        />
      </div>

      {/* Sağ-Orta 3: Küçük Sarı Post-it Notu */}
      <div className="absolute right-[15.2%] top-[27.5%] w-[4.2%] h-[6.8%] -rotate-[3deg] bg-[#d8c56c] p-[0.35%] shadow-[0_6px_14px_rgba(0,0,0,0.75)] flex flex-col justify-center gap-[12%]">
        <div className="h-[1.5px] w-4/5 bg-[#4a4228]/55 mx-auto" />
        <div className="h-[1.5px] w-3/4 bg-[#4a4228]/50 mx-auto" />
        <div className="h-[1.5px] w-4/5 bg-[#4a4228]/45 mx-auto" />
      </div>

      {/* Sağ-Orta 4: Gece siluetleri fotoğrafı ve üzerinden geçen kırmızı ip */}
      <div className="absolute right-[1.2%] top-[36.5%] w-[15.5%] h-[20.5%] rotate-[1.5deg] bg-[#d8cbb2] p-[0.45%] shadow-[0_16px_32px_rgba(0,0,0,0.9)]">
        <div className="w-full h-full bg-[#120e0a] overflow-hidden relative">
          <img
            src="/backgrounds/dark/saw6.png"
            alt=""
            className="w-full h-full object-cover contrast-135 brightness-65"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 82% 35%, rgba(255,190,95,0.45) 0%, transparent 45%)',
            }}
          />
        </div>
        <span
          className="absolute left-[42%] -top-[3%] w-[0.9cqw] h-[0.9cqw] rounded-full shadow"
          style={{ background: redPin }}
        />
      </div>

      {/* Sağ-Alt 5: Üst Üste Yığılmış Soruşturma Klasörleri ve Evraklar */}
      <div className="absolute -right-[2%] -bottom-[4%] w-[24%] h-[34%] z-10">
        {/* Alt açık krem dosya sayfası */}
        <div className="absolute inset-0 -rotate-[12deg] bg-[#cbbda4] border border-[#8f8068] shadow-[0_-8px_28px_rgba(0,0,0,0.9)] p-[6%]">
          <div className="w-full h-full border border-[#6e604b]/50 p-[5%] space-y-[5%]">
            <div className="h-[3px] w-1/2 bg-[#3d352b]/55" />
            <div className="h-[2px] w-3/4 bg-[#3d352b]/35" />
            <div className="h-[2px] w-2/3 bg-[#3d352b]/35" />
          </div>
        </div>
        {/* Orta kraft klasör */}
        <div className="absolute inset-x-[6%] inset-y-[4%] -rotate-[6deg] bg-[#9e7b4f] border border-[#6e5230] shadow-[0_-6px_20px_rgba(0,0,0,0.85)]" />
        {/* Üst koyu siyah/antrasit kapaklı vaka defteri */}
        <div
          className="absolute left-[18%] right-[-4%] top-[10%] bottom-[-6%] -rotate-[18deg] bg-[#161514] border border-[#2e2b28] shadow-[0_-10px_28px_rgba(0,0,0,0.95)]"
          style={{
            backgroundImage:
              'linear-gradient(135deg, #242220 0%, #141312 55%, #0c0b0a 100%)',
          }}
        />
      </div>
    </div>
  );
}

/** Karakterin belirtilen kenarındaki raptiyenin sanal pano koordinatı */
function anchorPinOf(c, anchorName = 'top') {
  const w = c.w || (c.center ? CENTER_W : CARD_W);
  const h = c.h || (c.center ? CENTER_H : CARD_H);
  const off = EDGE_ANCHOR_OFFSETS[anchorName] || EDGE_ANCHOR_OFFSETS.top;
  return {
    x: c.x + off.dx * w,
    y: c.y + off.dy * h,
  };
}

/** İki kenar raptiyesi arasında (varsa özel via kontrol noktasından geçen) Bezier eğrisi */
function stringGeometry(conn) {
  const a = anchorPinOf(byKey[conn.from], conn.fromAnchor);
  const b = anchorPinOf(byKey[conn.to], conn.toAnchor);
  const len = Math.hypot(b.x - a.x, b.y - a.y);

  let c;
  if (conn.via) {
    c = {
      x: 2 * conn.via.x - 0.5 * (a.x + b.x),
      y: 2 * conn.via.y - 0.5 * (a.y + b.y),
    };
  } else {
    c = {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2 + Math.min(35, len * 0.045),
    };
  }

  return {
    d: `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`,
    mid: {
      x: 0.25 * a.x + 0.5 * c.x + 0.25 * b.x,
      y: 0.25 * a.y + 0.5 * c.y + 0.25 * b.y,
    },
  };
}

const ENVELOPE_PIN = { x: 755, y: 695 };
const ENVELOPE_RIGHT_PIN = { x: 855, y: 785 };
const BATHROOM_PIN = { x: 1035, y: 805 };

export default function CaseBoard({ movies = [], loading = false, error = null }) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const isDarkBoard = !isLight;

  const [hoverKey, setHoverKey] = useState(null);
  const [hoverConn, setHoverConn] = useState(null);
  const [activeConn, setActiveConn] = useState(null);
  const [apiResolvedProfiles, setApiResolvedProfiles] = useState({});

  const [envelopeRevealed, setEnvelopeRevealed] = useState(false);
  const [bathroomRevealed, setBathroomRevealed] = useState(false);
  const [hoverEnvelopeThread, setHoverEnvelopeThread] = useState(false);

  const castIndex = useMemo(() => buildSawCastIndex(movies), [movies]);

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

  const usedAnchorsByChar = useMemo(() => {
    const map = {};
    for (const c of BOARD_CHARACTERS) map[c.key] = new Set();
    for (const conn of BOARD_CONNECTIONS) {
      if (conn.fromAnchor) map[conn.from]?.add(conn.fromAnchor);
      if (conn.toAnchor) map[conn.to]?.add(conn.toAnchor);
    }
    return Object.fromEntries(
      Object.entries(map).map(([k, set]) => [k, Array.from(set)])
    );
  }, []);

  const closeNote = useCallback(() => setActiveConn(null), []);

  const handleStringClick = (s) => {
    if (s.revealsEnvelope) {
      setEnvelopeRevealed(true);
    }
    setActiveConn(s);
  };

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
  const anyFocus = hoverKey !== null || hoverConn !== null || hoverEnvelopeThread;
  const hovered = hoverConn !== null ? strings[hoverConn] : null;

  const jillBottomPin = anchorPinOf(byKey.jill, 'bottomRight');
  const gordonRightPin = anchorPinOf(byKey.lawrence, 'rightUpper');
  const envelopeToBathroomPath = `M ${ENVELOPE_RIGHT_PIN.x} ${ENVELOPE_RIGHT_PIN.y} Q 945 820 ${BATHROOM_PIN.x} ${BATHROOM_PIN.y}`;

  return (
    <section aria-labelledby="case-board-title" className="space-y-3">
      {error && (
        <div className="flex items-center gap-3 rounded border border-[#211D19] bg-[#782E28] p-3 text-sm text-[#FAF6E8]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>Could not load photos from TMDB: {error}</span>
        </div>
      )}

      {/* =====================================================================
          RESPONSIVE DEDEKTİF PANOSU KAPSAYICISI
          - Koyu Mod (isDarkBoard): Koyu arduvaz karatahta, sağ üst sıcak lamba,
            kenarlarda soruşturma delilleri (büyüteç, harita, parmak izi, klasörler),
            ortada yırtılmış gazete kupürü karakterler ve kırmızı bağlantı ipleri.
          - Açık Mod (!isDarkBoard): Floresan lambalı klasik mantar pano.
         ===================================================================== */}
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div
          className={`relative min-w-[920px] rounded-sm shadow-[0_28px_70px_rgba(0,0,0,0.9)] ${
            isDarkBoard ? 'p-0 border border-[#2b2824]' : 'px-7 pb-8 pt-14'
          }`}
          style={
            isDarkBoard
              ? undefined
              : {
                  background:
                    'radial-gradient(ellipse 68% 50% at 50% 6%, #c8bca6 0%, #9b8e78 48%, #6d6352 100%)',
                }
          }
        >
          {/* AÇIK MOD: Tepe Floresan Lamba Armatürü */}
          {!isDarkBoard && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-30 w-[42%] max-w-[520px] flex flex-col items-center"
              >
                <div
                  className="w-full h-3.5 rounded-b-sm flex items-center justify-between px-3 shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
                  style={{
                    background:
                      'linear-gradient(90deg, #5a5751 0%, #8c8880 12%, #b5b0a6 50%, #8c8880 88%, #5a5751 100%)',
                  }}
                />
                <div className="relative w-[94%] h-4 -mt-0.5 flex items-center">
                  <span className="w-3 h-4 bg-gradient-to-b from-[#7c7870] to-[#45423d] shrink-0" />
                  <div
                    className="flex-1 h-3.5"
                    style={{
                      background:
                        'linear-gradient(180deg, #fffdf7 0%, #ffffff 45%, #f5eedc 85%, #d8ceb8 100%)',
                      boxShadow:
                        '0 2px 14px rgba(255, 250, 230, 0.95), 0 8px 36px rgba(255, 240, 200, 0.75), 0 22px 75px rgba(255, 232, 175, 0.45)',
                    }}
                  />
                  <span className="w-3 h-4 bg-gradient-to-b from-[#7c7870] to-[#45423d] shrink-0" />
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
                style={{
                  background:
                    'radial-gradient(ellipse 52% 38% at 50% 4%, rgba(255, 250, 232, 0.34) 0%, rgba(255, 238, 195, 0.12) 48%, transparent 78%)',
                }}
              />
            </>
          )}

          {/* Sol Üst "THE JIGSAW CASE" Kraft Gazete/Dosya Başlığı */}
          <div
            className={`absolute z-30 bg-[#cbb99d] px-4 py-1 shadow-[0_3px_8px_rgba(0,0,0,0.65)] border border-[#9e8c70] -rotate-[0.6deg] ${
              isDarkBoard ? 'top-4 left-[17%]' : 'top-3.5 left-7'
            }`}
          >
            <h1
              id="case-board-title"
              className="font-baskerville text-xs sm:text-sm font-bold tracking-[0.08em] text-[#231e19] uppercase"
            >
              THE JIGSAW CASE
            </h1>
          </div>

          {/* ANA PANO YÜZEYİ */}
          <div
            className={
              isDarkBoard
                ? 'relative'
                : 'relative p-[16px] shadow-[0_22px_50px_rgba(0,0,0,0.8),0_4px_12px_rgba(0,0,0,0.6)]'
            }
          >
            {!isDarkBoard && <MetalFrame />}

            <div
              className="@container relative aspect-[16/10] w-full overflow-hidden"
              style={
                isDarkBoard
                  ? {
                      backgroundColor: '#13181c',
                      backgroundImage: `
                        radial-gradient(ellipse 46% 42% at 72% 8%, rgba(75, 62, 46, 0.42) 0%, transparent 70%),
                        radial-gradient(ellipse 55% 50% at 48% 48%, #1d242a 0%, #12171b 62%, #090c0e 100%)
                      `,
                    }
                  : {
                      backgroundColor: '#8d5e34',
                      backgroundImage: "url('/textures/cork.png')",
                      backgroundSize: '460px 460px',
                    }
              }
            >
              {/* Koyu Mod: Kenar delilleri, büyüteç, harita, parmak izi kartı ve sıcak tepe ışığı */}
              {isDarkBoard ? (
                <DarkNoirPerimeterProps />
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[1]"
                    style={{
                      background: `
                        radial-gradient(ellipse 65% 55% at 50% 18%, rgba(255, 238, 195, 0.18) 0%, transparent 68%),
                        radial-gradient(ellipse 85% 80% at 50% 50%, transparent 52%, rgba(18, 9, 2, 0.58) 100%)
                      `,
                    }}
                  />
                  {PIN_HOLES.map(([x, y], i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className="pointer-events-none absolute z-[2] h-[0.26cqw] w-[0.26cqw] rounded-full"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        background:
                          'radial-gradient(circle at 45% 45%, #1d1208 0 48%, rgba(220,180,130,0.3) 65%, transparent 80%)',
                      }}
                    />
                  ))}
                </>
              )}

              {/* ===============================================================
                  KADEMELİ KEŞİF 1: JILL–GORDON İPİNE BASINCA AÇILAN YIPRANMIŞ ZARF
                 =============================================================== */}
              {envelopeRevealed && (
                <div className="absolute left-[40.2%] top-[69%] z-20 w-[14.8%] h-[19%] -rotate-[1.2deg] transition-all duration-500">
                  <div className="mx-auto w-[88%] h-[58%] bg-[#dfd2b8] pt-[6%] px-[5%] text-center shadow-[0_-2px_6px_rgba(0,0,0,0.45)] border border-[#a8997e]">
                    <div className="font-baskerville text-[clamp(5.5px,0.64cqw,10.5px)] font-bold tracking-wide text-[#241f1a] uppercase">
                      JOHN&rsquo;S FINAL MESSAGE
                    </div>
                    <div className="mt-[6%] font-mono-saw text-[clamp(5px,0.58cqw,9.5px)] text-[#2e2720]">
                      Watch over Jill.
                    </div>
                  </div>
                  <div
                    onClick={() => setBathroomRevealed(true)}
                    role="button"
                    tabIndex={0}
                    title="Click the thread from the envelope to reveal Gordon's final move"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setBathroomRevealed(true);
                      }
                    }}
                    className="relative -mt-[14%] w-full h-[66%] bg-[#b88a47] shadow-[0_10px_22px_rgba(0,0,0,0.8)] border border-[#8c652c] cursor-pointer"
                    style={{
                      backgroundImage:
                        'linear-gradient(180deg, #c4944e 0%, #ad7f3d 65%, #946a2e 100%)',
                    }}
                  >
                    <svg viewBox="0 0 100 60" className="w-full h-full opacity-45">
                      <path d="M0 0 L50 34 L100 0" fill="none" stroke="#5e3f15" strokeWidth="1.5" />
                      <path d="M0 60 L38 26 M100 60 L62 26" fill="none" stroke="#5e3f15" strokeWidth="1" />
                    </svg>
                    <span className="absolute left-1/2 top-[28%] -translate-x-1/2 w-[12%] h-[8%] bg-[#524c44] rounded-[1px] shadow-sm" />
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-[-3%] z-30 h-[1.05cqw] w-[1.05cqw] -translate-x-1/2 rounded-full shadow-[0.2cqw_0.35cqw_0.3cqw_rgba(0,0,0,0.8)]"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #ff9b9b 0%, #c91822 35%, #6e080e 78%, #360205 100%)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-[-2%] top-[52%] z-30 h-[0.9cqw] w-[0.9cqw] rounded-full shadow-[0.18cqw_0.3cqw_0.28cqw_rgba(0,0,0,0.8)]"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #ff9b9b 0%, #c91822 35%, #6e080e 78%, #360205 100%)',
                    }}
                  />
                </div>
              )}

              {/* ===============================================================
                  KADEMELİ KEŞİF 2: ZARFTAN ÇIKAN İPE BASINCA EKLENEN BANYO KÜPÜRÜ
                 =============================================================== */}
              {bathroomRevealed && (
                <Link
                  to="/movies/saw-i"
                  title="Open SAW I — The Bathroom Scene"
                  className="group absolute left-[57.5%] top-[73.5%] z-20 w-[14.8%] h-[19%] rotate-[1.1deg] transition-transform duration-300 hover:scale-105 hover:z-40"
                >
                  <div className="relative h-full w-full bg-[#d8cab0] p-[4.5%] pb-[14%] shadow-[0_12px_26px_rgba(0,0,0,0.85)]">
                    <div className="h-full w-full overflow-hidden bg-[#141311]">
                      <img
                        src="/backgrounds/dark/saw1.png"
                        alt="The bathroom"
                        loading="lazy"
                        className="h-full w-full object-cover grayscale contrast-125 brightness-90 group-hover:grayscale-0 transition-all duration-500"
                      />
                    </div>
                    <div className="absolute -bottom-[6%] left-1/2 -translate-x-1/2 w-[78%] bg-[#cfc0a3] py-[2%] text-center shadow-[0_3px_6px_rgba(0,0,0,0.55)] -rotate-[1deg]">
                      <span className="font-['Caveat',cursive] font-semibold text-[clamp(9px,1.15cqw,18px)] text-[#241f1a] leading-none">
                        The bathroom
                      </span>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-[-3%] z-30 h-[1.05cqw] w-[1.05cqw] -translate-x-1/2 rounded-full shadow-[0.2cqw_0.35cqw_0.3cqw_rgba(0,0,0,0.8)]"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #ff9b9b 0%, #c91822 35%, #6e080e 78%, #360205 100%)',
                    }}
                  />
                </Link>
              )}

              {/* --- ETKİLEŞİMLİ KIRMIZI İPLER (SVG) --- */}
              <svg
                viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
                className="pointer-events-none absolute inset-0 z-25 h-full w-full"
              >
                <defs>
                  <filter id="string-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3.5" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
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
                      style={{ opacity: faded ? 0.24 : 1 }}
                    >
                      <path
                        d={s.d}
                        fill="none"
                        stroke="rgba(0,0,0,0.55)"
                        strokeWidth={st.width + 0.6}
                        transform="translate(2.5 4)"
                        strokeLinecap="round"
                      />
                      <path
                        d={s.d}
                        fill="none"
                        stroke={active ? st.activeColor : st.color}
                        strokeOpacity={active ? 1 : 0.82}
                        strokeWidth={active ? st.width + 1.6 : st.width}
                        strokeLinecap="round"
                        filter={active ? 'url(#string-glow)' : undefined}
                      />
                      <path
                        d={s.d}
                        fill="none"
                        stroke={
                          active
                            ? 'rgba(255,175,175,0.45)'
                            : 'rgba(220,145,145,0.2)'
                        }
                        strokeWidth="0.8"
                        strokeDasharray="2 5"
                      />
                      <path
                        d={s.d}
                        fill="none"
                        stroke="transparent"
                        strokeWidth="18"
                        className="cursor-pointer focus:outline-none"
                        style={{ pointerEvents: 'stroke' }}
                        tabIndex={0}
                        role="button"
                        aria-label={`${byKey[s.from].name} — ${byKey[s.to].name}: ${s.label}`}
                        onMouseEnter={() => setHoverConn(s.id)}
                        onMouseLeave={() => setHoverConn(null)}
                        onFocus={() => setHoverConn(s.id)}
                        onBlur={() => setHoverConn(null)}
                        onClick={() => handleStringClick(s)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleStringClick(s);
                          }
                        }}
                      />
                    </g>
                  );
                })}

                {envelopeRevealed && (
                  <g>
                    <path
                      d={`M ${jillBottomPin.x} ${jillBottomPin.y} Q 610 660 ${ENVELOPE_PIN.x} ${ENVELOPE_PIN.y}`}
                      fill="none"
                      stroke="#8a242a"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${gordonRightPin.x} ${gordonRightPin.y} Q 555 755 ${ENVELOPE_PIN.x} ${ENVELOPE_PIN.y}`}
                      fill="none"
                      stroke="#8a242a"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d={envelopeToBathroomPath}
                      fill="none"
                      stroke="rgba(0,0,0,0.5)"
                      strokeWidth="3.8"
                      transform="translate(2 3.5)"
                      strokeLinecap="round"
                    />
                    <path
                      d={envelopeToBathroomPath}
                      fill="none"
                      stroke={hoverEnvelopeThread || !bathroomRevealed ? '#b81d27' : '#782f33'}
                      strokeWidth={hoverEnvelopeThread ? 5 : 3.6}
                      strokeDasharray={bathroomRevealed ? undefined : '8 5'}
                      strokeLinecap="round"
                      filter={hoverEnvelopeThread ? 'url(#string-glow)' : undefined}
                    />
                    <path
                      d={envelopeToBathroomPath}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="20"
                      className="cursor-pointer focus:outline-none"
                      style={{ pointerEvents: 'stroke' }}
                      tabIndex={0}
                      role="button"
                      aria-label="Reveal where Gordon carried out John's final message"
                      onMouseEnter={() => setHoverEnvelopeThread(true)}
                      onMouseLeave={() => setHoverEnvelopeThread(false)}
                      onFocus={() => setHoverEnvelopeThread(true)}
                      onBlur={() => setHoverEnvelopeThread(false)}
                      onClick={() => setBathroomRevealed(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setBathroomRevealed(true);
                        }
                      }}
                    />
                  </g>
                )}
              </svg>

              {envelopeRevealed && !bathroomRevealed && (
                <>
                  <button
                    type="button"
                    onClick={() => setBathroomRevealed(true)}
                    onMouseEnter={() => setHoverEnvelopeThread(true)}
                    onMouseLeave={() => setHoverEnvelopeThread(false)}
                    title="Click to reveal final destination"
                    className="absolute z-40 -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                    style={{
                      left: `${(BATHROOM_PIN.x / BOARD_WIDTH) * 100}%`,
                      top: `${(BATHROOM_PIN.y / BOARD_HEIGHT) * 100}%`,
                    }}
                  >
                    <span
                      className="block h-[1.15cqw] w-[1.15cqw] rounded-full shadow-[0.2cqw_0.35cqw_0.3cqw_rgba(0,0,0,0.85)] ring-4 ring-[#b81d27]/55 animate-pulse"
                      style={{
                        background:
                          'radial-gradient(circle at 32% 28%, #ff9b9b 0%, #c91822 35%, #6e080e 78%, #360205 100%)',
                      }}
                    />
                  </button>
                  <div
                    onClick={() => setBathroomRevealed(true)}
                    className="cursor-pointer absolute z-40 -translate-x-1/2 -translate-y-1/2 rotate-[-1.5deg] whitespace-nowrap bg-[#dfd1b4] px-[0.6cqw] py-[0.24cqw] font-mono-saw text-[clamp(8.5px,0.8cqw,13px)] font-bold text-[#8f1720] shadow-[0_4px_12px_rgba(0,0,0,0.8)] border border-[#9b151e]"
                    style={{
                      left: `${(945 / BOARD_WIDTH) * 100}%`,
                      top: `${(795 / BOARD_HEIGHT) * 100}%`,
                    }}
                  >
                    Follow final instruction &rarr;
                  </div>
                </>
              )}

              {/* Üzerine gelinen ipin etiketi */}
              {hovered && (
                <div
                  className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-1/2 rotate-[-1.5deg] whitespace-nowrap bg-[#dfd1b4] px-[0.65cqw] py-[0.28cqw] font-mono-saw text-[clamp(9px,0.85cqw,14px)] font-bold text-[#8f1720] shadow-[0_6px_16px_rgba(0,0,0,0.8)] border border-[#a8997e]"
                  style={{
                    left: `${(hovered.mid.x / BOARD_WIDTH) * 100}%`,
                    top: `${(hovered.mid.y / BOARD_HEIGHT) * 100}%`,
                  }}
                >
                  {hovered.label}
                </div>
              )}

              {/* --- 7 KARAKTER KÜPÜRÜ (TMDB API'DEN) --- */}
              {BOARD_CHARACTERS.map((c, i) => (
                <SuspectCard
                  key={c.key}
                  index={i}
                  character={c}
                  person={people[c.key]}
                  loading={loading}
                  highlighted={focusKeys?.has(c.key)}
                  dimmed={focusKeys ? !focusKeys.has(c.key) : false}
                  usedAnchors={usedAnchorsByChar[c.key] || []}
                  isDarkBoard={isDarkBoard}
                  onHover={setHoverKey}
                />
              ))}
            </div>
          </div>
        </div>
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
