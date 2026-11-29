import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { getCharacterRoute } from '../data/characterDossiers';
import { X } from 'lucide-react';
import { getTmdbImageUrl, isActorBlackAndWhite } from '../services/tmdb';

const TYPE_LABELS = {
  apprentice: 'Apprenticeship',
  family: 'Personal tie',
  ally: 'Alliance',
  test: 'Game / test',
  kill: 'Blood on the string',
  law: 'Investigation',
};

function Mugshot({ character, person, onClose }) {
  const photo = person?.profile_path ? getTmdbImageUrl(person.profile_path, 'w300') : null;
  const forceBw = Boolean(person?.blackAndWhite || isActorBlackAndWhite(character.actor));
  return (
    <Link
      to={person ? getCharacterRoute(person) : '/characters'}
      onClick={onClose}
      className="group flex w-28 flex-col items-center gap-1.5 sm:w-32"
    >
      <div className="aspect-square w-full overflow-hidden border-4 border-[#f4efe4] bg-[#2a2622] shadow-md transition-transform group-hover:-rotate-2 group-hover:scale-105">
        {photo ? (
          <img
            src={photo}
            alt={character.name}
            className={`h-full w-full object-cover object-top ${forceBw ? 'grayscale contrast-110' : ''}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-cinzel text-3xl text-[#5b5148]">?</div>
        )}
      </div>
      <span className="text-center font-mono-saw text-xs font-bold leading-tight text-[#1c1915] group-hover:text-[#a4161a] group-hover:underline">
        {character.name}
      </span>
    </Link>
  );
}

/**
 * Bir ipe tıklanınca açılan "dosya notu": iki karakter arasındaki ilişkiyi anlatır.
 */
export default function ConnectionNote({ connection, from, to, people, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Portal: not, navbar dahil tüm sayfanın üstünde görünsün
  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={connection.label}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rotate-[-1deg] bg-[#efe6cf] px-6 pb-6 pt-8 text-[#1c1915] shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent 0 27px, rgba(120,46,40,0.18) 27px 28px)',
        }}
      >
        {/* Bant */}
        <span className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-2 bg-[#e8dcb0]/80 shadow-sm" />

        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 cursor-pointer rounded p-1 text-[#5b5148] hover:bg-[#a4161a] hover:text-[#f4efe4]"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-saw text-[11px] font-bold uppercase tracking-[0.22em] text-[#a4161a]">
          <span>Connection Note &middot; {TYPE_LABELS[connection.type]}</span>
          {connection.films && (
            <span className="rounded-xs border border-[#a4161a]/35 bg-[#a4161a]/10 px-1.5 py-0.5 text-[10px] tracking-[0.14em]">
              {connection.films}
            </span>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <Mugshot character={from} person={people[from.key]} onClose={onClose} />
          <div className="flex flex-1 flex-col items-center gap-2">
            <svg viewBox="0 0 120 30" className="w-full max-w-[140px]" aria-hidden="true">
              <path d="M4 10 Q60 32 116 10" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="1.8" transform="translate(1 2.5)" strokeLinecap="round" />
              <path d="M4 10 Q60 32 116 10" fill="none" stroke="#9e1922" strokeWidth="1.7" strokeLinecap="round" />
              <path d="M4 10 Q60 32 116 10" fill="none" stroke="rgba(255,195,180,0.45)" strokeWidth="0.6" strokeDasharray="1.5 2.5" strokeLinecap="round" />
              <circle cx="4" cy="10" r="3.6" fill="#a4161a" />
              <circle cx="116" cy="10" r="3.6" fill="#a4161a" />
            </svg>
            <h3 className="text-center font-cinzel text-base font-black uppercase tracking-wider text-[#a4161a] sm:text-lg">
              {connection.label}
            </h3>
          </div>
          <Mugshot character={to} person={people[to.key]} onClose={onClose} />
        </div>

        <p className="mt-5 font-mono-saw text-sm leading-7">
          {connection.desc}
        </p>

        <p className="mt-4 text-right font-mono-saw text-[11px] italic text-[#5b5148]">
          Click a photo → character file
        </p>
      </div>
    </div>,
    document.body
  );
}
