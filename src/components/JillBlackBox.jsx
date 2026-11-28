import React, { useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Jill Tuck — "The Black Box" interaktif bölümü.
 * Kapalı kutu (görsel + "Open the box") tek bir düğmedir. Açılınca John'un bıraktığı
 * üç zarf kutudan yukarı kayarak çıkar; seçilen zarfın içeriği hemen altında küçük bir mektup gibi açılır.
 */
export default function JillBlackBox({ hoffmanRoute, gordonRoute }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedEnvelope, setSelectedEnvelope] = useState(null);

  const envelopes = [
    {
      id: 'easton',
      recipient: 'William Easton',
      text: 'Five envelopes contained materials for William Easton’s game. Jill handed them to Hoffman.',
      link: null,
    },
    {
      id: 'hoffman',
      recipient: 'Mark Hoffman',
      text: 'The sixth envelope contained Hoffman’s photograph. John had left Jill a test meant for Hoffman himself.',
      link: { to: hoffmanRoute, label: 'Read Hoffman’s file →' },
    },
    {
      id: 'gordon',
      recipient: 'Dr. Lawrence Gordon',
      text: 'Jill delivered John’s message to Gordon. John asked him to watch over Jill and act on his behalf if anything happened to her.',
      link: { to: gordonRoute, label: 'Read Gordon’s file →' },
    },
  ];

  const selected = envelopes.find((e) => e.id === selectedEnvelope) || null;

  const closeBox = () => {
    setIsOpen(false);
    setSelectedEnvelope(null);
  };

  return (
    <div className="w-full pt-2">
      {/* Kapalı / açık kutu: görsel ve yazı aynı düğmenin içinde */}
      <button
        type="button"
        onClick={() => (isOpen ? closeBox() : setIsOpen(true))}
        aria-expanded={isOpen}
        aria-controls="jill-black-box-envelopes"
        className="group block w-full max-w-[440px] text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#782A25] dark:focus-visible:outline-[#D68F83]"
      >
        <img
          src={`${import.meta.env.BASE_URL}dossiers/jill-black-box.png`}
          alt="John Kramer’s black box with its key and a sealed envelope"
          className="block h-auto w-full dark:invert transition-transform duration-200 group-hover:-translate-y-0.5"
        />
        <span className="mt-2 inline-flex items-center gap-2 font-source-serif text-base italic font-semibold text-[#782A25] dark:text-[#D68F83] underline-offset-4 group-hover:underline">
          {isOpen ? 'Close the box' : 'Open the box'}
        </span>
      </button>

      {isOpen && (
        <div id="jill-black-box-envelopes" className="mt-6 space-y-5">
          {/* Zarflar: mobilde alt alta, masaüstünde hafifçe üst üste */}
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-0">
            {envelopes.map((env, idx) => {
              const isSelected = selectedEnvelope === env.id;
              return (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => setSelectedEnvelope(env.id)}
                  aria-pressed={isSelected}
                  style={{ animationDelay: `${idx * 50}ms` }}
                  className={`animate-envelope-rise relative w-full md:w-[220px] min-h-[112px] shrink-0 text-left cursor-pointer bg-[#EFE6D2] px-4 pb-3.5 pt-10 pr-6 transition-[transform,box-shadow,border-color] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#782A25] dark:focus-visible:outline-[#D68F83] ${
                    idx > 0 ? 'md:-ml-5' : ''
                  } ${
                    idx === 1
                      ? 'md:rotate-[1deg]'
                      : idx === 2
                        ? 'md:-rotate-[0.8deg]'
                        : 'md:-rotate-[0.6deg]'
                  } ${
                    isSelected
                      ? 'z-30 -translate-y-1.5 border-2 border-[#782A25] shadow-[0_10px_22px_rgba(0,0,0,0.35)] dark:shadow-[0_0_0_2px_rgba(214,143,131,0.55),0_12px_26px_rgba(0,0,0,0.75)]'
                      : 'z-10 border border-[#c4b497] shadow-[0_4px_12px_rgba(0,0,0,0.18)] hover:z-20 hover:-translate-y-1'
                  }`}
                >
                  {/* İnce kat izi (zarf kapağı) */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 38"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 top-0 h-9 w-full"
                  >
                    <path
                      d="M0 0 L50 35 L100 0"
                      fill="none"
                      stroke={isSelected ? '#782A25' : '#a39377'}
                      strokeWidth={isSelected ? '1.1' : '0.75'}
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>

                  <span
                    className={`block font-baskerville text-[15px] font-bold leading-snug ${
                      isSelected ? 'text-[#782A25]' : 'text-[#211D19]'
                    }`}
                  >
                    {env.recipient}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Seçilen zarfın içeriği: zarfların hemen altında küçük bir mektup */}
          {selected && (
            <div
              key={selected.id}
              className="animate-envelope-rise w-full max-w-[580px] bg-[#F7F1E3] dark:bg-[#211d19] border border-[#c9baa0] dark:border-[#782A25]/70 px-5 py-4 shadow-[0_6px_18px_rgba(0,0,0,0.16)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
            >
              <p className="font-source-serif text-xs font-bold uppercase tracking-[0.22em] text-[#782A25] dark:text-[#D68F83]">
                {selected.recipient}
              </p>
              <p className="mt-2 font-source-serif text-[17px] leading-[1.6] text-[#211D19] dark:text-[#EFE7D8]">
                {selected.text}
              </p>
              {selected.link && (
                <Link
                  to={selected.link.to}
                  className="mt-3 inline-block font-source-serif text-[15px] italic font-semibold text-[#782A25] dark:text-[#D68F83] hover:underline underline-offset-4"
                >
                  {selected.link.label}
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
