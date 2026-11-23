import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { getTmdbImageUrl } from '../services/tmdb';

const TYPE_LABELS = {
  apprentice: { en: 'Apprenticeship', tr: 'Çıraklık' },
  family: { en: 'Personal tie', tr: 'Kişisel bağ' },
  ally: { en: 'Alliance', tr: 'İttifak' },
  test: { en: 'Game / test', tr: 'Oyun / sınav' },
  kill: { en: 'Blood on the string', tr: 'İpte kan var' },
  law: { en: 'Investigation', tr: 'Soruşturma' },
};

function Mugshot({ character, person, onClose }) {
  const photo = person?.profile_path ? getTmdbImageUrl(person.profile_path, 'w185') : null;
  return (
    <Link
      to={person ? `/characters/${person.id}` : '/characters'}
      onClick={onClose}
      className="group flex w-28 flex-col items-center gap-1.5 sm:w-32"
    >
      <div className="aspect-square w-full overflow-hidden border-4 border-[#f4efe4] bg-[#2a2622] shadow-md transition-transform group-hover:-rotate-2 group-hover:scale-105">
        {photo ? (
          <img src={photo} alt={character.name} className="h-full w-full object-cover object-top" />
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
export default function ConnectionNote({ connection, from, to, people, lang, onClose }) {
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
      aria-label={connection.label[lang] || connection.label.en}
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
          aria-label={lang === 'tr' ? 'Kapat' : 'Close'}
        >
          <X className="h-5 w-5" />
        </button>

        <p className="font-mono-saw text-[11px] font-bold uppercase tracking-[0.25em] text-[#a4161a]">
          {lang === 'tr' ? 'Bağlantı Notu' : 'Connection Note'} · {TYPE_LABELS[connection.type]?.[lang] || TYPE_LABELS[connection.type]?.en}
        </p>

        <div className="mt-5 flex items-center justify-between gap-2">
          <Mugshot character={from} person={people[from.key]} onClose={onClose} />
          <div className="flex flex-1 flex-col items-center gap-2">
            <svg viewBox="0 0 120 30" className="w-full max-w-[140px]" aria-hidden="true">
              <path d="M2 10 Q60 34 118 10" fill="none" stroke="#c1121f" strokeWidth="3" strokeLinecap="round" />
              <circle cx="3" cy="10" r="4" fill="#d00000" />
              <circle cx="117" cy="10" r="4" fill="#d00000" />
            </svg>
            <h3 className="text-center font-cinzel text-base font-black uppercase tracking-wider text-[#a4161a] sm:text-lg">
              {connection.label[lang] || connection.label.en}
            </h3>
          </div>
          <Mugshot character={to} person={people[to.key]} onClose={onClose} />
        </div>

        <p className="mt-5 font-mono-saw text-sm leading-7">
          {connection.desc[lang] || connection.desc.en}
        </p>

        <p className="mt-4 text-right font-mono-saw text-[11px] italic text-[#5b5148]">
          {lang === 'tr' ? 'Fotoğrafa tıkla → karakter dosyası' : 'Click a photo → character file'}
        </p>
      </div>
    </div>,
    document.body
  );
}
