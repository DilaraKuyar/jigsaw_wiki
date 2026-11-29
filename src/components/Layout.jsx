import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useTheme } from '../context/ThemeContext';

function BloodStainSprite({ variant = 1, className = '', style = {} }) {
  const bgPos = variant === 1 ? '0% 50%' : variant === 2 ? '50% 50%' : '100% 50%';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none bg-no-repeat ${className}`}
      style={{
        backgroundImage: "url('/backgrounds/light/blood_lightmode1.png')",
        backgroundSize: '300% 100%',
        backgroundPosition: bgPos,
        ...style,
      }}
    />
  );
}

function getStainPlacementsForPath(pathname) {
  const presets = [
    [
      { variant: 1, className: 'top-24 left-3 sm:left-6 w-24 h-24 sm:w-32 sm:h-32 opacity-55 -rotate-6' },
      { variant: 3, className: 'hidden md:block top-[38%] right-6 w-28 h-28 lg:w-36 lg:h-36 opacity-50 rotate-12' },
      { variant: 2, className: 'hidden sm:block bottom-14 left-[12%] w-20 h-20 sm:w-24 sm:h-24 opacity-40 rotate-45' },
    ],
    [
      { variant: 2, className: 'top-24 right-4 sm:right-10 w-24 h-24 sm:w-32 sm:h-32 opacity-55 rotate-6' },
      { variant: 1, className: 'hidden md:block top-[48%] left-4 w-28 h-28 lg:w-36 lg:h-36 opacity-50 -rotate-12' },
      { variant: 3, className: 'hidden sm:block bottom-16 right-[14%] w-24 h-24 sm:w-28 sm:h-28 opacity-45 -rotate-6' },
    ],
    [
      { variant: 3, className: 'top-28 left-4 sm:left-10 w-24 h-24 sm:w-32 sm:h-32 opacity-55 -rotate-12' },
      { variant: 2, className: 'hidden md:block bottom-20 right-8 w-24 h-24 lg:w-32 lg:h-32 opacity-45 rotate-12' },
      { variant: 1, className: 'hidden lg:block top-[32%] right-4 w-24 h-24 opacity-45 rotate-3' },
    ],
    [
      { variant: 1, className: 'top-24 right-5 sm:right-12 w-24 h-24 sm:w-32 sm:h-32 opacity-55 rotate-3' },
      { variant: 3, className: 'hidden md:block bottom-24 left-6 w-28 h-28 lg:w-36 lg:h-36 opacity-50 -rotate-12' },
      { variant: 2, className: 'hidden lg:block top-[55%] right-[8%] w-20 h-20 opacity-40 rotate-18' },
    ],
    [
      { variant: 2, className: 'top-24 left-4 sm:left-8 w-24 h-24 sm:w-28 sm:h-28 opacity-55 -rotate-6' },
      { variant: 1, className: 'hidden md:block bottom-16 right-6 w-28 h-28 lg:w-36 lg:h-36 opacity-50 rotate-6' },
      { variant: 3, className: 'hidden sm:block top-[42%] left-[6%] w-24 h-24 opacity-45 rotate-12' },
    ],
    [
      { variant: 3, className: 'top-24 right-4 sm:right-8 w-24 h-24 sm:w-32 sm:h-32 opacity-55 rotate-6' },
      { variant: 1, className: 'hidden md:block bottom-20 left-5 w-28 h-28 lg:w-32 lg:h-32 opacity-50 -rotate-6' },
      { variant: 2, className: 'hidden lg:block top-[36%] left-8 w-20 h-20 opacity-40 rotate-12' },
    ],
  ];

  if (pathname === '/') return presets[0];

  let hash = 0;
  for (let i = 0; i < pathname.length; i++) {
    hash = (hash * 31 + pathname.charCodeAt(i)) % presets.length;
  }
  return presets[hash] || presets[1];
}

export default function Layout() {
  const { theme } = useTheme();
  const location = useLocation();
  const isLight = theme === 'light';
  const hasFullBleedHero = location.pathname.startsWith('/movies/');
  const isSaw6 = location.pathname === '/movies/saw-vi';

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  const stainPlacements = getStainPlacementsForPath(location.pathname);

  return (
    <div
      className={`min-h-screen flex flex-col relative overflow-x-clip transition-colors duration-300 ${
        isLight
          ? 'bg-[#F3EFDC] text-[#211D19] selection:bg-[#782E28] selection:text-[#FAF6E8]'
          : isSaw6
            ? 'bg-[#370d01] text-[#eae2d3] selection:bg-[#782E28] selection:text-[#FAF6E8]'
            : 'bg-[#030804] text-[#eae2d3] selection:bg-[#782E28] selection:text-[#FAF6E8]'
      }`}
    >
      {/* BACKGROUND-ONLY FULL PAGE HAZE & BLOOD STAINS LAYER */}
      {isLight ? (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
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

          <div className="absolute -top-20 -left-20 w-[420px] h-[420px] rounded-full bg-[#B5B398]/35 blur-3xl" />
          <div className="absolute top-[28%] right-[-80px] w-[460px] h-[460px] rounded-full bg-[#DDC9AE]/45 blur-3xl" />
          <div className="absolute bottom-[-100px] left-[22%] w-[500px] h-[380px] rounded-full bg-[#B5B398]/30 blur-3xl" />
          <div className="absolute bottom-[10%] right-[12%] w-[360px] h-[360px] rounded-full bg-[#DDC9AE]/40 blur-3xl" />

          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }}
          />

          <img
            src="/backgrounds/light/transparent_blood.png"
            alt=""
            className="hidden md:block absolute inset-0 w-full h-full object-cover object-center opacity-55 select-none"
          />

          {stainPlacements.map((stain, index) => (
            <BloodStainSprite
              key={`${location.pathname}-stain-${index}`}
              variant={stain.variant}
              className={`absolute ${stain.className}`}
            />
          ))}
        </div>
      ) : (
        /* KOYU MOD ARKA PLANI: SAW VI'da paslı kızıl-kahve (#370d01), diğerlerinde banyo siyah-yeşili */
        <div
          className="fixed inset-0 pointer-events-none z-0"
          aria-hidden="true"
          style={{
            backgroundImage: isSaw6
              ? `
                radial-gradient(60% 50% at 78% 25%, rgba(88, 24, 4, 0.45) 0%, transparent 100%),
                radial-gradient(55% 50% at 20% 80%, rgba(55, 13, 1, 0.55) 0%, transparent 100%),
                linear-gradient(180deg, #1b0500 0%, #370d01 45%, #2b0901 75%, #160400 100%)
              `
              : `
                radial-gradient(60% 50% at 78% 25%, rgba(36, 54, 32, 0.35) 0%, transparent 100%),
                radial-gradient(55% 50% at 20% 80%, rgba(18, 32, 18, 0.45) 0%, transparent 100%),
                linear-gradient(180deg, #020502 0%, #060e06 45%, #0a140a 75%, #030703 100%)
              `,
          }}
        />
      )}

      {/* Persistent Top Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main
        className={`relative z-10 flex-1 w-full ${
          hasFullBleedHero ? '' : 'max-w-[1440px] mx-auto px-4 sm:px-6 py-8'
        }`}
      >
        <Outlet />
      </main>

      {/* Dedicated Footer Component */}
      <Footer />
    </div>
  );
}
