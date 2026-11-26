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
export default function FilmHero({ title, hero, movieData, t, onOpenCaseFile }) {
  // TMDB API yanıtından canlı yıl, süre ve sahne görseli eşleşmesini al; API yüklenirken hero yapılandırmasını yedek olarak kullan
  const year = movieData?.release_date?.slice(0, 4) || hero.year;
  const runtime = movieData?.runtime || hero.runtime;
  const desc = Array.isArray(hero.desc) ? hero.desc : hero.desc.en;

  const apiBackdrops = movieData?.images?.backdrops || [];
  const matchedApiBackdrop = apiBackdrops.find((b) => b.file_path === hero.backdropPath);
  const resolvedBackdropPath =
    matchedApiBackdrop?.file_path || hero.backdropPath || movieData?.backdrop_path;
  const imgSrc = hero.localImage || getTmdbImageUrl(resolvedBackdropPath, 'original');
  const isWarmRust = Boolean(hero.pendantLamp);

  return (
    <section
      className={`relative w-full overflow-hidden border-b ${
        isWarmRust ? 'bg-[#1a0500] border-[#4d1404]' : 'bg-[#020502] border-[#162716]'
      }`}
    >
      {/* Navbar ile görsel arasında yumuşak geçiş */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-20 z-20 pointer-events-none"
        style={{
          background: isWarmRust
            ? 'linear-gradient(to bottom, #160400 0%, rgba(55, 13, 1, 0.45) 55%, transparent 100%)'
            : 'linear-gradient(to bottom, #020502 0%, rgba(2, 5, 2, 0.45) 55%, transparent 100%)',
        }}
      />

      <div className="relative w-full min-h-[540px] sm:min-h-[640px] lg:min-h-[740px] flex items-center">
        <div
          className={`absolute inset-0 z-0 overflow-hidden ${
            isWarmRust ? 'bg-[#1a0500]' : 'bg-[#020502]'
          }`}
        >
          <img
            src={imgSrc}
            alt={`${title} — ${hero.alt}`}
            className={
              hero.fullBleed
                ? `w-full h-full object-cover object-[70%_center] sm:object-center select-none ${
                    hero.fluorescent
                      ? 'animate-saw4-fluorescent'
                      : hero.pendantLamp
                        ? 'animate-saw6-pendant'
                        : ''
                  }`
                : 'absolute inset-y-0 right-0 h-full w-full sm:w-[68%] object-cover select-none'
            }
            style={hero.fullBleed ? undefined : { objectPosition: hero.focus }}
          />

          {/* SAW IV Morg Tavanındaki Yatay Floresan Tüpü & Otopsi Masası Soğuk Yansıma Katmanı */}
          {hero.fluorescent && (
            <>
              {/* 1) Tavanda asılı floresan tüpünün tam üzerindeki (x: ~73%, y: ~12.8%, hafif eğimli) soğuk beyaz/buz-mavisi doğrusal tüp çekirdeği */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw4-tube-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(11% 3.2% at 73% 12.8%, rgba(240, 252, 255, 0.95) 0%, rgba(180, 235, 255, 0.55) 45%, rgba(110, 195, 230, 0.18) 75%, transparent 100%),
                    radial-gradient(28% 24% at 73% 14%, rgba(165, 225, 250, 0.32) 0%, rgba(110, 180, 210, 0.12) 50%, transparent 82%)
                  `,
                }}
              />
              {/* 2) Floresandan doğrudan altındaki çelik otopsi masasına, kasete ve ıslak zemine vuran soğuk morg ışığı konisi */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw4-tube-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(24% 12% at 71% 50%, rgba(185, 235, 255, 0.25) 0%, rgba(120, 185, 215, 0.08) 55%, transparent 85%),
                    radial-gradient(32% 48% at 72% 46%, rgba(150, 215, 240, 0.16) 0%, rgba(80, 145, 175, 0.06) 55%, transparent 85%)
                  `,
                }}
              />
            </>
          )}

          {/* SAW VI Atlıkarınca (Shotgun Carousel) Üzerindeki Sıcak Kehribar/Bakır Sarkıt Lamba & Işık Konisi Katmanı */}
          {hero.pendantLamp && (
            <>
              {/* 1) Sarkıt lambanın içindeki sıcak akkor ampul çekirdeği (x: ~78.8%, y: ~13.8%) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw6-cone-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(6% 4.5% at 78.8% 13.8%, rgba(255, 240, 195, 0.95) 0%, rgba(255, 175, 75, 0.6) 45%, rgba(215, 105, 30, 0.2) 78%, transparent 100%),
                    radial-gradient(22% 24% at 78.5% 18%, rgba(255, 160, 65, 0.34) 0%, rgba(195, 95, 30, 0.12) 55%, transparent 85%)
                  `,
                }}
              />
              {/* 2) Lambadan aşağıdaki paslı kırmızı atlıkarıncaya ve beton zemine inen sıcak kehribar ışık konisi */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw6-cone-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(26% 18% at 75.5% 65%, rgba(255, 175, 85, 0.28) 0%, rgba(205, 105, 35, 0.1) 55%, transparent 85%),
                    radial-gradient(22% 14% at 77% 84%, rgba(255, 185, 95, 0.22) 0%, rgba(185, 90, 25, 0.08) 55%, transparent 85%)
                  `,
                }}
              />
            </>
          )}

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

          {/* Sahnedeki ışık kaynağının titreyen halesi */}
          {hero.glow && !hero.fluorescent && !hero.pendantLamp && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none animate-saw-lamp-glow mix-blend-screen"
              style={{ background: hero.glow }}
            />
          )}

          {/* Sinematik renk birliği: hafif yeşil-siyah ton (kendi özel görseli olmayan TMDB kareleri için) */}
          {!hero.fullBleed && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[#0c1a0c]/25 mix-blend-multiply" />
          )}

          {/* Sol taraf siyaha geçiş + kenar kararması */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isWarmRust
                ? 'linear-gradient(90deg, #160400 0%, rgba(40, 9, 1, 0.9) 28%, rgba(55, 13, 1, 0.28) 52%, transparent 74%)'
                : hero.fullBleed
                  ? 'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.88) 28%, rgba(4, 10, 5, 0.25) 52%, transparent 74%)'
                  : 'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.94) 26%, rgba(4, 10, 5, 0.55) 40%, transparent 58%), radial-gradient(120% 90% at 65% 50%, transparent 55%, rgba(1, 3, 1, 0.75) 100%)',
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
                <span>Open case file</span>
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
        style={{
          background: isWarmRust
            ? 'linear-gradient(to bottom, transparent 0%, rgba(55, 13, 1, 0.78) 55%, #370d01 100%)'
            : 'linear-gradient(to bottom, transparent 0%, rgba(5, 11, 6, 0.75) 55%, #050b06 100%)',
        }}
      />
    </section>
  );
}
