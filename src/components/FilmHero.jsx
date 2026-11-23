import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getTmdbImageUrl } from '../services/tmdb';

/**
 * Film sayfalarının tam genişlikli hero bölümü (SAW I'deki banyo sahnesiyle aynı düzen):
 * filmin konusuyla bağlantılı TMDB karesi sağda, sol taraf karanlık ve metin orada.
 *
 * props:
 *  - title:  "SAW III", "JIGSAW" ...
 *  - hero:   data/filmHeroes.js içindeki film kaydı
 *  - movieData: TMDB film detayı (vizyon yılı / süre için; yoksa hero'daki değerler)
 */
export default function FilmHero({ title, hero, movieData, lang, t, onOpenCaseFile }) {
  const year = movieData?.release_date?.slice(0, 4) || hero.year;
  const runtime = movieData?.runtime || hero.runtime;
  const desc = hero.desc[lang] || hero.desc.en;

  return (
    <section className="relative w-full overflow-hidden bg-[#020502] border-b border-[#162716]">
      {/* Navbar ile görsel arasında yumuşak geçiş */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-20 z-20 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, #020502 0%, rgba(2, 5, 2, 0.45) 55%, transparent 100%)' }}
      />

      <div className="relative w-full min-h-[540px] sm:min-h-[640px] lg:min-h-[740px] flex items-center">
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#020502]">
          <img
            src={getTmdbImageUrl(hero.backdropPath, 'original')}
            alt={`${title} — ${hero.alt}`}
            className="absolute inset-y-0 right-0 h-full w-full sm:w-[68%] object-cover select-none"
            style={{ objectPosition: hero.focus }}
          />

          {/* Tüplü TV tarama çizgileri (yalnızca TV ekranı içeren karelerde) */}
          {hero.scanlines && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-30 mix-blend-multiply"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 1px, transparent 1px, transparent 3px)',
              }}
            />
          )}

          {/* Sahnedeki ışık kaynağının titreyen halesi (SAW I lambasıyla aynı animasyon) */}
          {hero.glow && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none animate-saw-lamp-glow mix-blend-screen"
              style={{ background: hero.glow }}
            />
          )}

          {/* Sinematik renk birliği: hafif yeşil-siyah ton (tüm filmler SAW I paletine yaklaşır) */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[#0c1a0c]/25 mix-blend-multiply" />

          {/* Sol taraf siyaha geçiş + kenar kararması */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.94) 26%, rgba(4, 10, 5, 0.55) 40%, transparent 58%), radial-gradient(120% 90% at 65% 50%, transparent 55%, rgba(1, 3, 1, 0.75) 100%)',
            }}
          />
        </div>

        {/* Metin bloğu */}
        <div className="relative z-30 max-w-[1440px] w-full mx-auto px-6 sm:px-12 lg:px-20 py-16">
          <div className="max-w-xl space-y-5">
            <div className="inline-block">
              <h1 className="font-cinzel text-5xl sm:text-6xl lg:text-7xl font-black tracking-[0.06em] text-[#F3EFE6] leading-none drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
                {title}
              </h1>
              <div
                className="h-[3px] w-full mt-3 rounded-full"
                style={{ background: 'linear-gradient(90deg, #8b1e18 0%, #782E28 75%, transparent 100%)' }}
              />
            </div>

            <div className="font-cinzel text-lg sm:text-xl text-[#dfd9cc] tracking-wide font-normal">
              {year} &middot; {runtime} {t('minShort')}
            </div>

            <p className="font-serif text-base sm:text-xl text-[#e2ddd0]/95 leading-relaxed max-w-lg drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {desc[0]}
              <br />
              {desc[1]}
            </p>

            <div className="pt-3">
              <button
                type="button"
                onClick={onOpenCaseFile}
                className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-lg bg-[#7A1C18] hover:bg-[#92221d] text-[#F5EFE6] font-serif text-base sm:text-lg font-medium tracking-wide shadow-[0_6px_25px_rgba(0,0,0,0.8)] transition-all duration-200 cursor-pointer"
              >
                <span>{lang === 'tr' ? 'Vaka dosyasını aç' : 'Open case file'}</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Alt geçiş */}
      <div
        aria-hidden="true"
        className="h-20 w-full pointer-events-none -mt-20 relative z-20"
        style={{ background: 'linear-gradient(to bottom, transparent 0%, rgba(5, 11, 6, 0.75) 55%, #050b06 100%)' }}
      />
    </section>
  );
}
