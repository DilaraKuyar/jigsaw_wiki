import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

/**
 * blood_lightmode1.png (2032x774) içinde yan yana 3 farklı kan lekesi (splatter) yer alıyor:
 * - variant 1 (Sol leke — sıçrayan ve aşağı süzülen damlalar): backgroundPosition "0% 50%"
 * - variant 2 (Orta leke — yoğun yuvarlak pıhtı lekesi): backgroundPosition "50% 50%"
 * - variant 3 (Sağ leke — çapraz serpinti damlacıklar): backgroundPosition "100% 50%"
 *
 * backgroundSize: "300% 100%" kullanılarak tek PNG'den 3 leke ayrı ayrı kırpılıp
 * sayfaların farklı noktalarına küçültülerek yerleştirilir.
 */
function BloodStainSprite({ variant = 1, className = '', style = {} }) {
  const bgPos = variant === 1 ? '0% 50%' : variant === 2 ? '50% 50%' : '100% 50%';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none bg-no-repeat ${className}`}
      style={{
        backgroundImage: "url('/blood_lightmode1.png')",
        backgroundSize: '300% 100%',
        backgroundPosition: bgPos,
        ...style,
      }}
    />
  );
}

/**
 * Bulunulan sayfaya (Ana Sayfa, 10 farklı film sayfası, Kurbanlar, Galeri) göre
 * 3 kan lekesinin yerlerini, açılarını ve boyutlarını farklı noktalara dağıtan düzen:
 */
function getStainPlacementsForPath(pathname) {
  // Film sayfalarında her film için farklı koordinat/varyant kombinasyonu
  const presets = [
    // Preset 0: Home (/)
    [
      { variant: 1, className: 'top-24 left-3 sm:left-6 w-24 h-24 sm:w-32 sm:h-32 opacity-55 -rotate-6' },
      { variant: 3, className: 'hidden md:block top-[38%] right-6 w-28 h-28 lg:w-36 lg:h-36 opacity-50 rotate-12' },
      { variant: 2, className: 'hidden sm:block bottom-14 left-[12%] w-20 h-20 sm:w-24 sm:h-24 opacity-40 rotate-45' },
    ],
    // Preset 1: SAW I
    [
      { variant: 2, className: 'top-24 right-4 sm:right-10 w-24 h-24 sm:w-32 sm:h-32 opacity-55 rotate-6' },
      { variant: 1, className: 'hidden md:block top-[48%] left-4 w-28 h-28 lg:w-36 lg:h-36 opacity-50 -rotate-12' },
      { variant: 3, className: 'hidden sm:block bottom-16 right-[14%] w-24 h-24 sm:w-28 sm:h-28 opacity-45 -rotate-6' },
    ],
    // Preset 2: SAW II
    [
      { variant: 3, className: 'top-28 left-4 sm:left-10 w-24 h-24 sm:w-32 sm:h-32 opacity-55 -rotate-12' },
      { variant: 2, className: 'hidden md:block bottom-20 right-8 w-24 h-24 lg:w-32 lg:h-32 opacity-45 rotate-12' },
      { variant: 1, className: 'hidden lg:block top-[32%] right-4 w-24 h-24 opacity-45 rotate-3' },
    ],
    // Preset 3: SAW III
    [
      { variant: 1, className: 'top-24 right-5 sm:right-12 w-24 h-24 sm:w-32 sm:h-32 opacity-55 rotate-3' },
      { variant: 3, className: 'hidden md:block bottom-24 left-6 w-28 h-28 lg:w-36 lg:h-36 opacity-50 -rotate-12' },
      { variant: 2, className: 'hidden lg:block top-[55%] right-[8%] w-20 h-20 opacity-40 rotate-18' },
    ],
    // Preset 4: SAW IV
    [
      { variant: 2, className: 'top-24 left-4 sm:left-8 w-24 h-24 sm:w-28 sm:h-28 opacity-55 -rotate-6' },
      { variant: 1, className: 'hidden md:block bottom-16 right-6 w-28 h-28 lg:w-36 lg:h-36 opacity-50 rotate-6' },
      { variant: 3, className: 'hidden sm:block top-[42%] left-[6%] w-24 h-24 opacity-45 rotate-12' },
    ],
    // Preset 5: Characters & Gallery & Diğer Filmler
    [
      { variant: 3, className: 'top-24 right-4 sm:right-8 w-24 h-24 sm:w-32 sm:h-32 opacity-55 rotate-6' },
      { variant: 1, className: 'hidden md:block bottom-20 left-5 w-28 h-28 lg:w-32 lg:h-32 opacity-50 -rotate-6' },
      { variant: 2, className: 'hidden lg:block top-[36%] left-8 w-20 h-20 opacity-40 rotate-12' },
    ],
  ];

  if (pathname === '/') return presets[0];

  // Pathname'den deterministik bir indeks üret (her sayfa kendine özgü leke dağılımına sahip olsun)
  let hash = 0;
  for (let i = 0; i < pathname.length; i++) {
    hash = (hash * 31 + pathname.charCodeAt(i)) % presets.length;
  }
  return presets[hash] || presets[1];
}

export default function Layout() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const location = useLocation();
  const isLight = theme === 'light';

  const stainPlacements = getStainPlacementsForPath(location.pathname);

  return (
    <div
      className={`min-h-screen flex flex-col relative transition-colors duration-300 ${
        isLight
          ? 'bg-[#F3EFDC] text-[#211D19] selection:bg-[#782E28] selection:text-[#FAF6E8]'
          : 'bg-[#11100e] text-[#eae2d3] selection:bg-[#782E28] selection:text-[#FAF6E8]'
      }`}
    >
      {/* YALNIZCA ARKA PLANA UYGULANAN TAM SAYFA PUS VE KAN LEKESİ KATMANI (Tailwind fixed inset-0 pointer-events-none z-0) */}
      {isLight ? (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          {/* 1. Kirli krem (#F3EFDC) üstünde soluk zeytin (#B5B398) ve bej/kum (#DDC9AE) tonlarında,
                 sayfanın tamamına yayılan ve yer yer yoğunlaşan pus (haze/mist) katmanı */}
          <div
            className="absolute inset-0 bg-[#F3EFDC]"
            style={{
              backgroundImage: `
                radial-gradient(45% 40% at 14% 18%, rgba(181, 179, 152, 0.55) 0%, rgba(181, 179, 152, 0) 100%),
                radial-gradient(50% 45% at 86% 24%, rgba(221, 201, 174, 0.60) 0%, rgba(221, 201, 174, 0) 100%),
                radial-gradient(55% 50% at 48% 54%, rgba(181, 179, 152, 0.38) 0%, rgba(181, 179, 152, 0) 100%),
                radial-gradient(48% 42% at 20% 82%, rgba(221, 201, 174, 0.58) 0%, rgba(221, 201, 174, 0) 100%),
                radial-gradient(52% 48% at 84% 85%, rgba(181, 179, 152, 0.52) 0%, rgba(181, 179, 152, 0) 100%),
                linear-gradient(135deg, rgba(181, 179, 152, 0.18) 0%, rgba(243, 239, 220, 0.05) 50%, rgba(221, 201, 174, 0.22) 100%)
              `,
            }}
          />

          {/* 2. Yer yer yoğunlaşan ikinci yumuşak pus bulutları (Tailwind blur-3xl katmanları) */}
          <div className="absolute -top-20 -left-20 w-[420px] h-[420px] rounded-full bg-[#B5B398]/35 blur-3xl" />
          <div className="absolute top-[28%] right-[-80px] w-[460px] h-[460px] rounded-full bg-[#DDC9AE]/45 blur-3xl" />
          <div className="absolute bottom-[-100px] left-[22%] w-[500px] h-[380px] rounded-full bg-[#B5B398]/30 blur-3xl" />
          <div className="absolute bottom-[10%] right-[12%] w-[360px] h-[360px] rounded-full bg-[#DDC9AE]/40 blur-3xl" />

          {/* 3. Çok hafif kağıt dokusu (grain) — Sadece arka planda, metinleri ve portreleri etkilemez */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* 4. Kenarlardaki ince izler için transparent_blood.png (düşük opaklıkla) */}
          <img
            src="/transparent_blood.png"
            alt=""
            className="hidden md:block absolute inset-0 w-full h-full object-cover object-center opacity-55 select-none"
          />

          {/* 5. blood_lightmode1.png içindeki 3 lekenin ayrı ayrı küçültülerek sayfaların farklı noktalarına dağıtılması */}
          {stainPlacements.map((stain, index) => (
            <BloodStainSprite
              key={`${location.pathname}-stain-${index}`}
              variant={stain.variant}
              className={`absolute ${stain.className}`}
            />
          ))}
        </div>
      ) : (
        <div
          className="fixed inset-0 pointer-events-none opacity-25 z-0"
          aria-hidden="true"
          style={{
            backgroundImage: `
              radial-gradient(circle at 15% 20%, rgba(120, 46, 40, 0.25) 0%, transparent 40%),
              radial-gradient(circle at 85% 75%, rgba(95, 75, 50, 0.18) 0%, transparent 45%)
            `,
          }}
        />
      )}

      {/* Persistent Top Navigation */}
      <Navbar />

      {/* Main Content Area (z-10 keeps text, buttons, and portraits sharp) */}
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer
        className={`relative z-10 border-t py-6 px-4 sm:px-6 text-center text-xs font-mono-saw transition-colors ${
          isLight
            ? 'border-[#B5B398]/70 bg-[#FAF6E8]/85 text-[#211D19]/80'
            : 'border-[#2e2720] bg-[#0c0b09]/90 text-[#8c7e6a]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span>🪚</span>
            <span className="font-bold tracking-widest uppercase text-[#782E28] dark:text-[#c8bba6]">
              SAW UNIVERSE ARCHIVE
            </span>
            <span>— &ldquo;Live or Die. Make Your Choice.&rdquo;</span>
          </div>
          <div>{t('footerRight')}</div>
        </div>
      </footer>
    </div>
  );
}
