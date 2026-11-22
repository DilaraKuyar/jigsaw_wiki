import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Layout from './components/Layout';
import IntroVideoOverlay from './components/IntroVideoOverlay';
import Home from './pages/Home';
import MoviePage from './pages/MoviePage';
import CharactersPage from './pages/CharactersPage';
import CharacterDetailPage from './pages/CharacterDetailPage';
import GalleryPage from './pages/GalleryPage';

export default function App() {
  // Kullanıcı siteyi ilk açtığında intro_saw.mp4 film başlığı gibi oynar.
  // Video bittiğinde veya sağ alttaki "Atla / Skip" butonuna basıldığında
  // ortaya doğru zoom yaparak her zaman Ana Sayfa (Home -> "/") açılır.
  // SAW I banyo sahnesi ise yalnızca menüden veya kartlardan "SAW I"e tıklanınca açılır.
  const [showIntro, setShowIntro] = useState(true);
  const navigate = useNavigate();

  const handleIntroFinish = () => {
    navigate('/', { replace: true });
    setShowIntro(false);
  };

  return (
    <LanguageProvider>
      <ThemeProvider>
        {showIntro && (
          <IntroVideoOverlay onFinish={handleIntroFinish} />
        )}
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="movies/:slug" element={<MoviePage />} />
            <Route path="characters" element={<CharactersPage />} />
            <Route path="characters/:id" element={<CharacterDetailPage />} />
            <Route path="gallery" element={<GalleryPage />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </LanguageProvider>
  );
}
