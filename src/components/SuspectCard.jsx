import React from 'react';
import { Link } from 'react-router-dom';
import { getTmdbImageUrl, isActorBlackAndWhite } from '../services/tmdb';
import { getCharacterRoute } from '../data/characterDossiers';
import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  CARD_W,
  CARD_H,
  CENTER_W,
  CENTER_H,
  EDGE_ANCHOR_OFFSETS,
} from '../data/caseBoard';

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.35' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

// Gazete baskısı tram (halftone dot) dokusu
const HALFTONE_DOTS =
  'radial-gradient(circle, rgba(24, 20, 16, 0.28) 0.75px, transparent 0.85px)';

// Makasla/elle yırtılarak kesilmiş gazete kupürü kenar maskeleri (clip-path)
const NEWSPAPER_CLIP_PATHS = [
  'polygon(1% 2%, 18% 0%, 42% 1.5%, 69% 0%, 98% 1%, 100% 24%, 98.5% 58%, 100% 97%, 82% 99.5%, 54% 98%, 22% 100%, 0.5% 98.5%, 1.5% 64%, 0% 31%)',
  'polygon(0% 1.5%, 26% 0%, 58% 2%, 99% 0.5%, 98% 35%, 100% 72%, 98.5% 99%, 71% 98%, 38% 100%, 1% 98%, 0% 62%, 1.5% 28%)',
  'polygon(1.5% 0%, 34% 1.5%, 74% 0%, 99.5% 2%, 98.5% 44%, 100% 88%, 97.5% 99.5%, 64% 98.5%, 29% 100%, 0% 97.5%, 1.5% 54%, 0% 19%)',
  'polygon(0.5% 1%, 29% 0%, 66% 1.5%, 98.5% 0%, 100% 38%, 98.5% 76%, 99.5% 99%, 68% 100%, 32% 98.5%, 1% 99.5%, 0% 58%, 1.5% 22%)',
  'polygon(1% 0.5%, 38% 2%, 78% 0%, 99% 1.5%, 100% 48%, 98% 92%, 99% 99.5%, 58% 98%, 24% 100%, 0.5% 98.5%, 0% 46%, 1.5% 16%)',
  'polygon(0% 2%, 24% 0.5%, 56% 1.5%, 99.5% 0%, 98.5% 32%, 100% 68%, 99% 98.5%, 74% 100%, 41% 98%, 0.5% 99.5%, 1.5% 52%, 0% 24%)',
  'polygon(1.5% 1%, 32% 0%, 71% 2%, 98.5% 0.5%, 100% 41%, 98.5% 81%, 99.5% 99%, 62% 98.5%, 27% 100%, 0% 98%, 1% 56%, 0% 21%)',
];

const PIN_GRADIENTS = {
  red: 'radial-gradient(circle at 32% 28%, #ff9b9b 0%, #c91822 35%, #6e080e 78%, #360205 100%)',
  white: 'radial-gradient(circle at 32% 28%, #ffffff 0%, #e8e2d5 42%, #9e9689 80%, #524c44 100%)',
  yellow: 'radial-gradient(circle at 32% 28%, #fff3a8 0%, #e0b422 38%, #8f6c08 80%, #4a3602 100%)',
  brass: 'radial-gradient(circle at 32% 28%, #f7e3a1 0%, #b88928 42%, #6e4f10 82%, #382605 100%)',
};

/**
 * Yalnızca hikâyede doğrudan bir işlevi olan karakterler için arkadaki belge:
 * - Gordon: Yatay hastane onkoloji belgesi
 * - Strahm: FBI soruşturma raporu
 */
function PurposefulStoryDocument({ type, isDarkBoard }) {
  if (type === 'hospital-horizontal') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-[78%] top-[10%] z-0 w-[160%] h-[82%] rotate-[2.5deg] p-[6%] shadow-[3px_12px_26px_rgba(0,0,0,0.75)] border ${
          isDarkBoard
            ? 'bg-[#cfc1a5] border-[#8f8068]'
            : 'bg-[#e3d8c3] border-[#b5a78e]'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(120,95,60,0.18) 100%)',
        }}
      >
        <div className="flex items-center justify-between border-b border-[#6e6252]/50 pb-[2.5%] pl-[38%]">
          <span className="font-mono-saw text-[clamp(5px,0.58cqw,9.5px)] font-bold tracking-wider text-[#26201b] uppercase">
            ANGEL OF MERCY HOSPITAL
          </span>
          <span className="font-mono-saw text-[clamp(4.5px,0.48cqw,7.5px)] text-[#782A25] font-bold">
            ONCOLOGY
          </span>
        </div>

        <div className="mt-[3.5%] pl-[38%] space-y-[3%] font-mono-saw text-[clamp(4.5px,0.5cqw,8px)] leading-tight text-[#332c25]">
          <div>
            <span className="font-bold">ATTENDING:</span> L. Gordon, M.D.
          </div>
          <div>
            <span className="font-bold">PATIENT:</span> Kramer, John &middot; Frontal Lobe
          </div>
          <div>
            <span className="font-bold">EVIDENCE:</span> Penlight recovered at scene
          </div>
          <svg viewBox="0 0 160 28" className="w-full h-[22%] pt-[2%] opacity-70">
            <path
              d="M0 16 H28 L33 5 L38 25 L43 12 L48 16 H95 L100 4 L105 24 L110 11 L115 16 H160"
              stroke="#5c2824"
              strokeWidth="1.2"
              fill="none"
            />
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'fbi-report') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -left-[24%] -top-[14%] z-0 w-[148%] h-[132%] -rotate-[3.5deg] p-[8%] shadow-[3px_14px_28px_rgba(0,0,0,0.75)] border ${
          isDarkBoard
            ? 'bg-[#cbbca0] border-[#8c7d65]'
            : 'bg-[#dfd3bc] border-[#b5a68c]'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#5c5143]/50 pb-[3%]">
          <span className="font-mono-saw text-[clamp(5px,0.58cqw,9px)] font-bold tracking-wider text-[#26201b]">
            FBI FIELD REPORT // 04-JG
          </span>
          <span className="font-mono-saw text-[clamp(4px,0.46cqw,7.5px)] font-bold text-[#782A25]">
            CONFIDENTIAL
          </span>
        </div>
        <div className="mt-[88%] space-y-[3%] font-mono-saw text-[clamp(4.5px,0.48cqw,7.5px)] text-[#362f28]">
          <div>AGENT: Strahm, Peter &mdash; Behavioral Analysis</div>
          <div>SUBJECT OF INQUIRY: Det. Mark Hoffman</div>
          <div className="h-[2px] w-4/5 bg-[#4a4035]/40 mt-[2%]" />
        </div>
      </div>
    );
  }

  return null;
}

/**
 * SuspectCard:
 * - Koyu Modda (isDarkBoard = true): Yırtılmış/kesilmiş eskitilmiş gazete kupürü ("kesilmiş gazete küpürleri gibi")
 * - Açık Modda (isDarkBoard = false): Eskitilmiş Polaroid fotoğraf baskısı
 */
export default function SuspectCard({
  character,
  person,
  loading,
  index,
  dimmed,
  highlighted,
  usedAnchors = [],
  isDarkBoard = true,
  onHover,
}) {
  const w = character.w || (character.center ? CENTER_W : CARD_W);
  const h = character.h || (character.center ? CENTER_H : CARD_H);
  const tilt = character.tilt ?? 0;
  const photo = person?.profile_path ? getTmdbImageUrl(person.profile_path, 'original') : null;
  const forceBw = Boolean(person?.blackAndWhite || isActorBlackAndWhite(character.actor));
  const to = person ? getCharacterRoute(person) : '/characters';
  const pinBg = PIN_GRADIENTS[character.pinColor] || PIN_GRADIENTS.red;
  const clipPath =
    NEWSPAPER_CLIP_PATHS[(character.clipVariant ?? index) % NEWSPAPER_CLIP_PATHS.length];

  return (
    <Link
      to={to}
      onMouseEnter={() => onHover(character.key)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(character.key)}
      onBlur={() => onHover(null)}
      title={`${character.name} — ${character.actor} (${character.films})`}
      className={`group absolute block origin-center transition-[opacity,filter] duration-300 hover:z-40 focus-visible:z-40 focus-visible:outline-none ${
        dimmed
          ? isDarkBoard
            ? 'brightness-[0.38] saturate-[0.35] opacity-75'
            : 'opacity-40 saturate-[0.55] brightness-[0.92]'
          : ''
      } ${highlighted ? 'z-30' : 'z-10'}`}
      style={{
        left: `${((character.x - w / 2) / BOARD_WIDTH) * 100}%`,
        top: `${((character.y - h / 2) / BOARD_HEIGHT) * 100}%`,
        width: `${(w / BOARD_WIDTH) * 100}%`,
        height: `${(h / BOARD_HEIGHT) * 100}%`,
      }}
    >
      {/* İşlevsel hikâye belgesi (Gordon ve Strahm için) */}
      {character.backingDoc && (
        <PurposefulStoryDocument type={character.backingDoc} isDarkBoard={isDarkBoard} />
      )}

      <div
        className="relative z-10 h-full w-full transition-transform duration-300 group-hover:scale-[1.04]"
        style={{ transform: `rotate(${tilt}deg)` }}
      >
        {isDarkBoard ? (
          /* ===================================================================
             KOYU MOD: KESİLMİŞ & ESKİTİLMİŞ GAZETE KÜPÜRÜ TASARIMI
             -> Üzerine gelindiğinde Polaroid/küpür çerçevesi hafifçe ışıldar
             =================================================================== */
          <div
            className={`relative h-full w-full transition-[filter] duration-300 ${
              highlighted
                ? 'drop-shadow-[0_0_24px_rgba(233,195,137,0.52)] drop-shadow-[0_14px_26px_rgba(0,0,0,0.95)]'
                : 'drop-shadow-[0_14px_24px_rgba(0,0,0,0.88)]'
            }`}
          >
            {/* Köşedeki sararmış selobant parçası */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -top-[3.5%] z-30 h-[7.5%] w-[34%] bg-[#c8b88a]/45 shadow-[0_1px_3px_rgba(0,0,0,0.45)] backdrop-blur-[0.5px] ${
                index % 2 === 0 ? '-left-[8%] -rotate-[28deg]' : '-right-[8%] rotate-[28deg]'
              }`}
            />

            {/* Kesilmiş gazete kağıdı gövdesi */}
            <div
              className="relative flex h-full w-full flex-col justify-between p-[4.5%] pb-[3.5%]"
              style={{
                clipPath,
                backgroundColor: '#d4c4a3',
                backgroundImage: `
                  radial-gradient(circle at 18% 15%, rgba(120, 92, 52, 0.25) 0%, transparent 45%),
                  radial-gradient(circle at 85% 88%, rgba(95, 70, 38, 0.32) 0%, transparent 50%),
                  linear-gradient(180deg, #dfd1b4 0%, #d2c2a0 55%, #bfa982 100%)
                `,
                boxShadow: 'inset 0 0 18px rgba(70, 50, 22, 0.45)',
              }}
            >
              {/* Üst gazete künyesi & tarih şeridi */}
              <div className="border-b border-[#3a3126]/60 pb-[1.5%] flex items-center justify-between gap-1">
                <span className="font-baskerville text-[clamp(4.5px,0.48cqw,8px)] font-bold uppercase tracking-[0.14em] text-[#2b241c] truncate">
                  {character.newspaperMeta || 'METRO CHRONICLE'}
                </span>
                <span className="font-mono-saw text-[clamp(4.5px,0.46cqw,7.5px)] font-bold text-[#6e1a1f] shrink-0">
                  EXH. {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Gazete kupürü fotoğraf alanı (mürekkep tramlı & eskitilmiş) */}
              <div className="relative my-[2%] h-[68%] w-full overflow-hidden bg-[#1e1b17] border border-[#3d3429]/60">
                {loading ? (
                  <div className="h-full w-full animate-pulse bg-[#2d2924]" />
                ) : photo ? (
                  <img
                    src={photo}
                    alt={`${character.name} (${character.actor})`}
                    loading="lazy"
                    className="h-full w-full object-cover object-[50%_18%] grayscale contrast-[1.32] brightness-[0.88] sepia-[24%] transition-[filter,transform] duration-500 group-hover:scale-[1.04] group-hover:grayscale-[35%] group-hover:contrast-[1.15]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-['Special_Elite',monospace] text-[clamp(10px,1cqw,16px)] text-[#6d655a]">
                    NO PHOTO
                  </div>
                )}

                {/* Gazete tram (halftone) noktaları + kağıt greni + mürekkep kararması */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply"
                  style={{ backgroundImage: HALFTONE_DOTS, backgroundSize: '3px 3px' }}
                />
                <div
                  className="pointer-events-none absolute inset-0 opacity-35 mix-blend-overlay"
                  style={{ backgroundImage: GRAIN, backgroundSize: '130px' }}
                />
                <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_2.2cqw_rgba(20,15,8,0.75)]" />
              </div>

              {/* Alt Gazete Manşet / Küpür Başlığı ve El Yazısı Not */}
              <div className="border-t-2 border-double border-[#2b241c]/70 pt-[1.5%] flex flex-col justify-center">
                <div className="font-baskerville font-bold uppercase tracking-tight text-[#1a1612] leading-[1.05] text-[clamp(5.5px,0.62cqw,10.5px)] line-clamp-1">
                  {character.newspaperHeadline}
                </div>
                <div className="mt-[1%] flex items-baseline justify-between gap-1">
                  <span
                    className={`font-['Special_Elite',monospace] font-bold uppercase tracking-wider text-[#231d17] leading-none ${
                      character.center
                        ? 'text-[clamp(10px,1.25cqw,20px)]'
                        : character.w && character.w < 170
                          ? 'text-[clamp(7.5px,0.88cqw,14px)]'
                          : 'text-[clamp(8.5px,1.02cqw,16px)]'
                    }`}
                  >
                    {character.displayName || character.name}
                  </span>
                  <span className="font-['Caveat',cursive] font-bold text-[#7c171d] text-[clamp(7px,0.85cqw,13.5px)] leading-none shrink-0">
                    {character.role.split('/')[0].trim()}
                  </span>
                </div>
              </div>
            </div>

            {/* Üst-orta kırmızı raptiye */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[1.5%] z-30 h-[1.05cqw] w-[1.05cqw] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0.2cqw_0.35cqw_0.3cqw_rgba(0,0,0,0.85)]"
              style={{ background: PIN_GRADIENTS.red }}
            />
          </div>
        ) : (
          /* ===================================================================
             AÇIK MOD: YÜKSEK KONTRASTLI ARŞİV POLAROID KARTI
             -> Sıcak manila pano üzerinde net kemik beyazı çerçeve + hover ışıldaması
             =================================================================== */
          <>
            <div
              className={`relative flex h-full w-full flex-col justify-between bg-[#FCF9F0] border p-[4.5%] pb-[2.5%] transition-all duration-300 ${
                highlighted
                  ? 'border-[#782A25] ring-2 ring-[#782A25]/45 shadow-[0_0_26px_rgba(120,42,37,0.34),0_16px_30px_-8px_rgba(33,29,25,0.32)]'
                  : 'border-[#211D19]/28 shadow-[0_4px_12px_rgba(33,29,25,0.22),0_12px_24px_-8px_rgba(33,29,25,0.26)] group-hover:border-[#782A25]/70'
              }`}
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #FFFDF8 0%, #FAF5E7 78%, #EFE6D1 100%)',
              }}
            >
              <div className="relative h-[82%] w-full overflow-hidden bg-[#1e1a16] border border-[#211D19]/15">
                {loading ? (
                  <div className="h-full w-full animate-pulse bg-[#dfd6c3]" />
                ) : photo ? (
                  <img
                    src={photo}
                    alt={`${character.name} (${character.actor})`}
                    loading="lazy"
                    className={`h-full w-full object-cover object-[50%_18%] transition-[filter,transform] duration-500 group-hover:scale-[1.03] ${
                      forceBw
                        ? 'grayscale contrast-[1.12] brightness-[0.98]'
                        : 'saturate-[0.88] contrast-[1.06] brightness-[0.98] group-hover:saturate-100'
                    }`}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-['Special_Elite',monospace] text-[clamp(10px,1cqw,16px)] text-[#6d655a]">
                    NO PHOTO
                  </div>
                )}

                <span className="absolute left-[4%] top-[4%] bg-[#211D19]/80 px-[0.35cqw] py-[0.06cqw] font-mono-saw text-[clamp(5px,0.5cqw,8.5px)] font-bold tracking-wider text-[#FAF6E8]">
                  EXH. {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="flex h-[18%] items-center justify-center pt-[1%]">
                <span
                  className={`block text-center font-baskerville font-bold tracking-tight text-[#211D19] leading-none ${
                    character.center
                      ? 'text-[clamp(11px,1.4cqw,22px)]'
                      : character.w && character.w < 170
                        ? 'text-[clamp(7.5px,0.92cqw,14px)]'
                        : 'text-[clamp(8.5px,1.08cqw,16px)]'
                  }`}
                >
                  {character.displayName || character.name}
                </span>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[1%] z-30 h-[1.05cqw] w-[1.05cqw] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0.15cqw_0.25cqw_0.25cqw_rgba(33,29,25,0.45)]"
              style={{ background: PIN_GRADIENTS.red }}
            />
          </>
        )}
      </div>

      {/* İplerin bağlandığı kenar raptiyeleri */}
      {usedAnchors.map((anchorName) => {
        if (anchorName === 'top') return null;
        const off = EDGE_ANCHOR_OFFSETS[anchorName];
        if (!off) return null;
        return (
          <span
            key={anchorName}
            aria-hidden="true"
            className="pointer-events-none absolute z-30 h-[0.9cqw] w-[0.9cqw] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0.18cqw_0.32cqw_0.3cqw_rgba(0,0,0,0.85)]"
            style={{
              left: `${(0.5 + off.dx) * 100}%`,
              top: `${(0.5 + off.dy) * 100}%`,
              background: isDarkBoard ? PIN_GRADIENTS.red : PIN_GRADIENTS.brass,
            }}
          />
        );
      })}
    </Link>
  );
}
