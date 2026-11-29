import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function EvidenceScene({
  title, introduction, isLight, backButtonRef, onBack, children, panel,
}) {
  return (
    <section
      aria-labelledby="bathroom-case-title"
      className={`flex min-h-[inherit] flex-col px-4 py-4 sm:px-10 sm:py-6 ${
        isLight
          ? 'bg-[#F3EFDC] text-[#211D19]'
          : 'bg-[#100f0b] text-[#f2e7d0]'
      }`}
    >
      <header className="relative z-10 mx-auto w-full max-w-[1500px]">
        <button
          ref={backButtonRef}
          type="button"
          onClick={onBack}
          className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-xs ${
            isLight ? 'text-[#7A1C18] hover:bg-[#7A1C18]/10' : 'bg-black/25 text-[#ded3bb] hover:bg-black/50 hover:text-white'
          }`}
        >
          <ArrowLeft size={13} aria-hidden="true" />
          Back to film
        </button>
        <h2 id="bathroom-case-title" className={`mt-2 font-cinzel text-xl font-bold sm:text-2xl ${isLight ? 'text-[#7A1C18]' : 'text-[#f2eadc]'}`}>{title}</h2>
      </header>

      <div className="mx-auto grid w-full max-w-[1500px] flex-1 content-center items-center gap-5 py-4 md:grid-cols-[minmax(0,1100px)_minmax(235px,1fr)] md:gap-8">
        <div className={`relative isolate aspect-[1593/987] w-full overflow-hidden rounded-sm ${
          isLight ? 'ring-1 ring-[#7A1C18]/30 shadow-md' : 'ring-1 ring-[#a78753]/30'
        }`}>
          <div className="absolute inset-0">{children}</div>
          {introduction && (
            <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/85 via-black/55 to-transparent px-3 pt-3 pb-6 sm:px-6 sm:pt-5 sm:pb-10">
              <p className="max-w-[43ch] font-mono text-[11px] leading-snug text-[#faf5e5] sm:text-sm sm:leading-relaxed">
                {introduction}
              </p>
            </div>
          )}
        </div>

        <div className={`relative z-10 w-full rounded-sm border px-4 py-3 sm:p-5 ${
          isLight ? 'border-[#7A1C18]/20 bg-[#faf5e5]' : 'border-[#a78753]/35 bg-[#19160f]'
        }`}>
          {panel}
        </div>
      </div>
    </section>
  );
}
