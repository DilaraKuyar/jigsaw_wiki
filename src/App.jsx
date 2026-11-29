import React, { lazy, Suspense, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { SoundtrackProvider, useSoundtrack } from './context/SoundtrackContext';
import Layout from './components/Layout';
import IntroVideoOverlay from './components/IntroVideoOverlay';
import BillyEasterEgg from './components/BillyEasterEgg';
const Home = lazy(() => import('./pages/Home'));
const MoviePage = lazy(() => import('./pages/MoviePage'));
const CharactersPage = lazy(() => import('./pages/CharactersPage'));
const CharacterDetailPage = lazy(() => import('./pages/CharacterDetailPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const LocationsPage = lazy(() => import('./pages/LocationsPage'));

function AppContent({ showIntro, setShowIntro }) {
  const navigate = useNavigate();
  const { startSoundtrack } = useSoundtrack();

  const handleIntroFinish = () => {
    try {
      sessionStorage.setItem('jigsaw-intro-seen', 'true');
    } catch {
      // Session storage may be disabled in privacy mode.
    }
    startSoundtrack();
    navigate('/', { replace: true });
    setShowIntro(false);
  };

  return (
    <>
      <BillyEasterEgg />
      {showIntro && (
        <IntroVideoOverlay onFinish={handleIntroFinish} />
      )}
      <Suspense fallback={<div className="min-h-screen bg-[#030804]" aria-label="Loading" />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="movies/:slug" element={<MoviePage />} />
            <Route path="characters" element={<CharactersPage />} />
            <Route path="characters/:id" element={<CharacterDetailPage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="locations/:slug?" element={<LocationsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  // Kullanıcı siteyi ilk açtığında intro_saw.mp4 film başlığı gibi oynar.
  // Video bittiğinde veya sağ alttaki "Atla / Skip" butonuna basıldığında
  // ortaya doğru zoom yaparak her zaman Ana Sayfa (Home -> "/") açılır.
  // SAW I banyo sahnesi ise yalnızca menüden veya kartlardan "SAW I"e tıklanınca açılır.
  const [showIntro, setShowIntro] = useState(() => {
    if (/^\/locations(?:\/|$)/.test(window.location.pathname)) return false;
    try {
      return sessionStorage.getItem('jigsaw-intro-seen') !== 'true';
    } catch {
      return true;
    }
  });

  return (
    <LanguageProvider>
      <ThemeProvider>
        <SoundtrackProvider active={!showIntro}>
          <AppContent showIntro={showIntro} setShowIntro={setShowIntro} />
        </SoundtrackProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
