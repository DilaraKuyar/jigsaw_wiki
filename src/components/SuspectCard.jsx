import React from 'react';
import { Link } from 'react-router-dom';
import { getTmdbImageUrl, isActorBlackAndWhite } from '../services/tmdb';
import { BOARD_WIDTH, BOARD_HEIGHT, CARD_W, CARD_H, CENTER_W, CENTER_H } from '../data/caseBoard';

/** Anahtardan sabit (her render'da aynı) sayı üretir — eğim ve bant konumu için */
function hashOf(key) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 997;
  return h;
}

// Fotoğraf baskısı üzerindeki film grenini taklit eden gürültü dokusu
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

/**
 * Panoya raptiyeyle tutturulmuş gerçek fotoğraf baskısı + daktilo etiketi.
 * Tıklanınca oyuncunun /characters/:id detay sayfasını açar (TMDB kişi id'si).
 */
export default function SuspectCard({ character, person, loading, index, dimmed, highlighted, onHover }) {
  const w = character.center ? CENTER_W : CARD_W;
  const h = character.center ? CENTER_H : CARD_H;
  const hash = hashOf(character.key);
  const tilt = character.center ? -1.2 : ((hash % 13) - 6) / 2;
  const tapeLeft = hash % 2 === 0;
  const photo = person?.profile_path ? getTmdbImageUrl(person.profile_path, 'original') : null;
  const forceBw = Boolean(person?.blackAndWhite || isActorBlackAndWhite(character.actor));
  const to = person ? `/characters/${person.id}` : '/characters';
  const note = character.note;

  return (
    <Link
      to={to}
      onMouseEnter={() => onHover(character.key)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(character.key)}
      onBlur={() => onHover(null)}
      title={`${character.name} — ${character.actor} (${character.films})`}
      className={`group absolute block origin-top transition-[opacity,filter] duration-300 hover:z-40 focus-visible:z-40 focus-visible:outline-none ${
        dimmed ? 'brightness-[0.45] saturate-[0.4]' : ''
      } ${highlighted ? 'z-30' : 'z-10'}`}
      style={{
        left: `${((character.x - w / 2) / BOARD_WIDTH) * 100}%`,
        top: `${((character.y - h / 2) / BOARD_HEIGHT) * 100}%`,
        width: `${(w / BOARD_WIDTH) * 100}%`,
        height: `${(h / BOARD_HEIGHT) * 100}%`,
        transform: `rotate(${tilt}deg)`,
      }}
    >
      <div className="relative h-full w-full transition-transform duration-300 group-hover:-translate-y-[0.3cqw] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]">
        {/* --- Fotoğraf baskısı --- */}
        <div
          className="absolute inset-x-0 top-0 h-[84%] bg-[#f6f3ea] p-[3.5%] shadow-[0_1px_1px_rgba(0,0,0,0.35),0_10px_14px_-6px_rgba(0,0,0,0.65),0_22px_30px_-14px_rgba(0,0,0,0.55)] transition-shadow duration-300 group-hover:shadow-[0_2px_2px_rgba(0,0,0,0.35),0_22px_30px_-8px_rgba(0,0,0,0.75)] group-focus-visible:ring-4 group-focus-visible:ring-[#e5383b]"
        >
          <div className="relative h-full w-full overflow-hidden bg-[#1d1b18]">
            {loading ? (
              <div className="h-full w-full animate-pulse bg-[#2d2924]" />
            ) : photo ? (
              <img
                src={photo}
                alt={`${character.name} (${character.actor})`}
                loading="lazy"
                className={`h-full w-full object-cover object-[50%_18%] transition-[filter] duration-500 ${
                  forceBw
                    ? 'grayscale contrast-[1.18] brightness-[0.94] group-hover:grayscale group-hover:contrast-[1.22]'
                    : 'grayscale-[60%] sepia-[18%] contrast-[1.15] brightness-[0.93] group-hover:grayscale-0 group-hover:sepia-0'
                }`}
              />
            ) : (
              <div className="flex h-full items-center justify-center font-['Special_Elite',monospace] text-[clamp(10px,1cqw,16px)] text-[#6d655a]">
                NO PHOTO
              </div>
            )}

            {/* Gren + kenar kararması + parlak baskı yansıması */}
            <div className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: GRAIN, backgroundSize: '160px' }} />
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_2.2cqw_rgba(0,0,0,0.55)]" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.28)_0%,rgba(255,255,255,0.06)_28%,transparent_42%,transparent_78%,rgba(255,255,255,0.08)_100%)]" />

            {/* Delil numarası */}
            <span className="absolute right-[5%] top-[4%] bg-[#f2d65c] px-[0.3cqw] font-['Special_Elite',monospace] text-[clamp(6px,0.62cqw,11px)] leading-tight text-[#1c1915] shadow-sm">
              EXH. {String(index + 1).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Köşedeki şeffaf bant */}
        <span
          aria-hidden="true"
          className={`absolute top-[-2%] h-[7%] w-[34%] bg-[#ece3c4]/60 shadow-[0_1px_2px_rgba(0,0,0,0.25)] backdrop-blur-[1px] ${
            tapeLeft ? 'left-[-9%] -rotate-[38deg]' : 'right-[-9%] rotate-[38deg]'
          }`}
        />

        {/* --- Daktilo etiketi --- */}
        <div
          className={`absolute bottom-0 left-1/2 w-[92%] -translate-x-1/2 bg-[#efe8d4] px-[5%] py-[3%] text-center shadow-[0_3px_6px_rgba(0,0,0,0.45)] ${
            hash % 3 === 0 ? 'rotate-[1.5deg]' : '-rotate-[1.5deg]'
          }`}
          style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 9px, rgba(70,110,160,0.13) 9px 10px)' }}
        >
          {character.alias && (
            <span className="block font-['Permanent_Marker',cursive] text-[clamp(11px,1.35cqw,24px)] leading-none tracking-wider text-[#b0151d]">
              {character.alias}
            </span>
          )}
          <span
            className={`block font-['Special_Elite',monospace] uppercase leading-tight text-[#1c1915] ${
              character.center ? 'text-[clamp(9px,0.95cqw,16px)]' : 'text-[clamp(7px,0.78cqw,13px)]'
            }`}
          >
            {character.name}
          </span>
          <span className="block font-['Special_Elite',monospace] text-[clamp(6px,0.58cqw,10px)] leading-tight text-[#5b5148]">
            {character.role} · {character.films}
          </span>
        </div>

        {/* El yazısı not (yırtık kâğıt parçası) */}
        {note && (
          <span
            className={`absolute z-10 bg-[#fbf8ee] px-[0.45cqw] py-[0.3cqw] text-center font-['Permanent_Marker',cursive] text-[clamp(8px,0.9cqw,15px)] leading-tight text-[#1f2a44] shadow-[0_3px_6px_rgba(0,0,0,0.45)] ${
              character.center
                ? 'left-[-24%] top-[3%] w-[58%] rotate-[-7deg]'
                : 'right-[-14%] top-[56%] w-[62%] rotate-[6deg]'
            }`}
          >
            {note}
          </span>
        )}
      </div>

      {/* Raptiye (ipler buraya bağlanır) */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-[-0.9%] z-10 h-[1.05cqw] w-[1.05cqw] -translate-x-1/2 rounded-full shadow-[0.25cqw_0.35cqw_0.3cqw_rgba(0,0,0,0.55)]"
        style={{ background: 'radial-gradient(circle at 34% 30%, #ffb3b3 0%, #e01e1e 32%, #8a0b12 78%, #4a0308 100%)' }}
      />
    </Link>
  );
}
