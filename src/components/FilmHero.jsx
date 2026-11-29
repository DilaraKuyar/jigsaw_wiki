import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getTmdbImageUrl } from '../services/tmdb';
import SawVIIBackdrop from './SawVIIBackdrop';

/**
 * Film sayfalarının tam genişlikli hero bölümü (SAW I'deki banyo sahnesiyle aynı düzen):
 * filmin konusuyla bağlantılı TMDB karesi sağda, sol taraf karanlık ve metin orada.
 *
 * props:
 *  - title:  "SAW III", "JIGSAW" ...
 *  - hero:   data/filmHeroes.js içindeki film kaydı
 *  - movieData: TMDB film detayı (vizyon yılı / süre için; yoksa hero'daki değerler)
 */
export default function FilmHero({ title, hero, movieData, t, onOpenCaseFile, isLight = false, zooming = false, fullViewport = false }) {
  // TMDB API yanıtından canlı yıl, süre ve sahne görseli eşleşmesini al; API yüklenirken hero yapılandırmasını yedek olarak kullan
  const year = movieData?.release_date?.slice(0, 4) || hero.year;
  const runtime = movieData?.runtime || hero.runtime;
  const desc = Array.isArray(hero.desc) ? hero.desc : hero.desc.en;

  const apiBackdrops = movieData?.images?.backdrops || [];
  const matchedApiBackdrop = apiBackdrops.find((b) => b.file_path === hero.backdropPath);
  const resolvedBackdropPath =
    matchedApiBackdrop?.file_path || hero.backdropPath || movieData?.backdrop_path;
  const useLightHero = isLight && Boolean(hero.lightLocalImage);
  const imgSrc = useLightHero
    ? hero.lightLocalImage
    : hero.localImage || getTmdbImageUrl(resolvedBackdropPath, 'original');
  const altImgSrc = hero.dualFluorescent
    ? useLightHero
      ? hero.lightLocalImageAlt
      : hero.localImageAlt
    : null;
  const isWarmRust = Boolean(hero.pendantLamp) && !useLightHero;

  return (
    <section
      className={`relative w-full overflow-hidden ${zooming ? 'saw6-hero-zooming' : ''} ${
        useLightHero
          ? 'bg-transparent'
          : isWarmRust
            ? 'bg-[#1a0500]'
            : 'bg-[#020502]'
      }`}
    >
      {/* Navbar ile görsel arasında yumuşak geçiş (yalnızca koyu modda) */}
      {!useLightHero && (
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-20 z-20 pointer-events-none"
          style={{
            background: isWarmRust
              ? 'linear-gradient(to bottom, #160400 0%, rgba(55, 13, 1, 0.45) 55%, transparent 100%)'
              : 'linear-gradient(to bottom, #020502 0%, rgba(2, 5, 2, 0.45) 55%, transparent 100%)',
          }}
        />
      )}

      <div
        className={`relative w-full ${
          fullViewport
            ? 'min-h-[max(540px,calc(100svh-4rem))] flex items-center'
            : 'min-h-[540px] sm:min-h-[640px] lg:min-h-[740px]'
        }`}
      >
        <div
          data-saw6-hero-media
          className={`absolute inset-0 z-0 overflow-hidden ${
            useLightHero ? 'bg-transparent' : isWarmRust ? 'bg-[#1a0500]' : 'bg-[#020502]'
          }`}
          style={
            useLightHero
              ? {
                  WebkitMaskImage:
                    'linear-gradient(to bottom, black 0%, black 60%, rgba(0,0,0,0.8) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, black 0%, black 60%, rgba(0,0,0,0.8) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)',
                }
              : undefined
          }
        >
          {hero.countdown ? (
            <SawVIIBackdrop src={imgSrc} alt={hero.alt} />
          ) : hero.dualFluorescent && altImgSrc ? (
            <div className="relative w-full h-full">
              <img
                src={imgSrc}
                alt={`${title} — ${hero.alt}`}
                className="absolute inset-0 w-full h-full object-cover object-[70%_center] sm:object-center select-none"
              />
              <img
                src={altImgSrc}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-[70%_center] sm:object-center select-none animate-jigsaw-right-tube"
              />
            </div>
          ) : (
            <img
              src={imgSrc}
              alt={`${title} — ${hero.alt}`}
              className={
                hero.fullBleed
                  ? `w-full h-full object-cover object-[70%_center] sm:object-center select-none ${
                      useLightHero
                        ? ''
                        : hero.fluorescent
                          ? 'animate-saw4-fluorescent'
                          : hero.pendantLamp || hero.spiralLamp
                            ? 'animate-saw6-pendant'
                            : hero.emeraldArch
                              ? 'animate-saw3-arch'
                              : ''
                    }`
                  : 'absolute inset-y-0 right-0 h-full w-full sm:w-[68%] object-cover select-none'
              }
              style={hero.fullBleed ? undefined : { objectPosition: hero.focus }}
            />
          )}

          {/* SAW III Soğuk Hava Deposu / Buzlu Borular — Sağ Üst Kafesli Lamba Açıl-Kapan (Yalnızca Koyu Modda) */}
          {hero.emeraldArch && !useLightHero && (
            <>
              {/* 1) Sağ üstteki kafesli lamba ampul çekirdeği (x: ~93.3%, y: ~14.5%) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw3-backlight mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(5.5% 9% at 93.3% 14.5%, rgba(235, 248, 255, 0.95) 0%, rgba(175, 218, 240, 0.55) 45%, rgba(110, 165, 195, 0.18) 78%, transparent 100%),
                    radial-gradient(22% 32% at 91% 18%, rgba(155, 205, 230, 0.34) 0%, rgba(95, 145, 175, 0.12) 55%, transparent 85%)
                  `,
                }}
              />
              {/* 2) Lambadan buzlu paslı borulara ve sarkıtlara vuran soğuk buz-mavisi yansıma */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw3-backlight mix-blend-screen"
                style={{
                  background:
                    'radial-gradient(28% 42% at 83% 38%, rgba(140, 190, 215, 0.16) 0%, rgba(75, 120, 145, 0.05) 58%, transparent 85%)',
                }}
              />
            </>
          )}

          {/* SAW IV Morg Tavanındaki Yatay Floresan Tüpü & Otopsi Masası Soğuk Yansıma Katmanı (Yalnızca Koyu Modda) */}
          {hero.fluorescent && !useLightHero && (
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

          {/* SAW VI Atlıkarınca (Shotgun Carousel) Üzerindeki Sıcak Kehribar/Bakır Sarkıt Lamba (Yalnızca Koyu Modda) */}
          {hero.pendantLamp && !useLightHero && (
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

          {/* SPIRAL Tünel Kafesli Lamba — Yüksek Kontrastlı Kehribar Işık Patlaması & Kızıl Spiral Vurgusu (Yalnızca Koyu Modda) */}
          {hero.spiralLamp && !useLightHero && (
            <>
              {/* 1) Kafesli tünel ampulü yüksek parlaklık çekirdeği (x: ~74.2%, y: ~16.5%) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw6-cone-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(6% 9% at 74.2% 16.5%, rgba(255, 246, 208, 0.98) 0%, rgba(255, 175, 70, 0.72) 42%, rgba(225, 105, 28, 0.28) 74%, transparent 100%),
                    radial-gradient(24% 34% at 73% 22%, rgba(255, 160, 58, 0.44) 0%, rgba(195, 85, 22, 0.16) 55%, transparent 86%)
                  `,
                }}
              />
              {/* 2) Kırmızı spiral duvarı ve ıslak tünel tabanındaki parlama yansıması */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none animate-saw6-cone-glow mix-blend-screen"
                style={{
                  background: `
                    radial-gradient(22% 32% at 66% 40%, rgba(255, 130, 55, 0.24) 0%, rgba(185, 45, 25, 0.1) 55%, transparent 85%),
                    radial-gradient(14% 18% at 86% 84%, rgba(255, 195, 95, 0.34) 0%, rgba(210, 120, 35, 0.1) 55%, transparent 85%)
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

          {/* Sahnedeki ışık kaynağının titreyen halesi (Yalnızca Koyu Modda) */}
          {hero.glow && !useLightHero && !hero.fluorescent && !hero.pendantLamp && !hero.emeraldArch && (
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

          {/* Sol taraf yumuşak geçiş (koyu modda karanlık perde; açık modda yalnızca Saw VII'de metin kontrastı için sıcak krem geçiş) */}
          {!useLightHero ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: hero.countdown
                  ? 'linear-gradient(to bottom, transparent 30%, rgba(8, 3, 3, 0.58) 62%, #080303 100%)'
                  : isWarmRust
                  ? 'linear-gradient(90deg, #160400 0%, rgba(40, 9, 1, 0.9) 28%, rgba(55, 13, 1, 0.28) 52%, transparent 74%)'
                  : hero.fullBleed
                    ? 'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.88) 28%, rgba(4, 10, 5, 0.25) 52%, transparent 74%)'
                    : 'linear-gradient(90deg, #010301 0%, rgba(2, 6, 3, 0.94) 26%, rgba(4, 10, 5, 0.55) 40%, transparent 58%), radial-gradient(120% 90% at 65% 50%, transparent 55%, rgba(1, 3, 1, 0.75) 100%)',
              }}
            />
          ) : hero.countdown ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(243, 239, 220, 0.94) 0%, rgba(243, 239, 220, 0.82) 34%, rgba(243, 239, 220, 0.35) 56%, transparent 74%)',
              }}
            />
          ) : null}
        </div>

        {/* Metin bloğu */}
        <div className="movie-hero-copy relative z-30">
          <div className="max-w-xl space-y-3 lg:space-y-4">
            <div className="inline-block">
              <h1
                className={`movie-hero-title font-cinzel ${
                  useLightHero
                    ? 'text-[#211D19] drop-shadow-[0_2px_10px_rgba(243,239,220,0.75)]'
                    : 'text-[#F3EFE6] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]'
                }`}
              >
                {title}
              </h1>
              <div
                className="h-[3px] w-full mt-3 rounded-full"
                style={{ background: 'linear-gradient(90deg, #8b1e18 0%, #782E28 75%, transparent 100%)' }}
              />
            </div>

            <div
              className={`font-cinzel text-lg sm:text-xl tracking-wide ${
                useLightHero
                  ? hero.countdown
                    ? 'text-[#1a1511] font-bold'
                    : 'text-[#423930] font-semibold'
                  : 'text-[#dfd9cc] font-normal'
              }`}
            >
              {year} &middot; {runtime} {t('minShort')}
              {hero.alternateTitle && <span className="block mt-1 font-bold">{hero.alternateTitle}</span>}
              {hero.timelineLabel && (
                <span
                  className={`mt-1.5 block font-mono text-xs font-semibold tracking-[0.14em] uppercase ${
                    useLightHero ? 'text-[#7A1C18]' : 'text-[#e9c389]'
                  }`}
                >
                  {hero.timelineLabel}
                </span>
              )}
            </div>

            <p
              className={`font-serif text-base sm:text-xl leading-relaxed max-w-lg ${
                useLightHero
                  ? hero.countdown
                    ? 'text-[#1a1511] font-bold drop-shadow-[0_1px_6px_rgba(243,239,220,0.95)]'
                    : 'text-[#26211d] drop-shadow-[0_1px_6px_rgba(243,239,220,0.85)]'
                  : 'text-[#e2ddd0]/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]'
              }`}
            >
              {desc[0]}
              {desc[1] && (
                <>
                  <br />
                  {desc[1]}
                </>
              )}
            </p>

            <div className="pt-3">
              <button
                type="button"
                onClick={onOpenCaseFile}
                className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-lg bg-[#7A1C18] hover:bg-[#92221d] text-[#F5EFE6] font-serif text-base sm:text-lg font-medium tracking-wide shadow-[0_6px_25px_rgba(0,0,0,0.45)] transition-all duration-200 cursor-pointer"
              >
                <span>Open case file</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
