import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext({
  lang: 'en',
  tmdbLang: 'en-US',
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => key,
});

const translations = {
  en: {
    // Navbar
    home: 'Home',
    homeTitle: 'Back to Home',
    victims: 'Victims',
    victimsTitle: 'Victims & Characters (?)',
    galleryTitle: 'Visual Gallery',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    switchToDark: 'Switch to Dark Mode',
    switchToLight: 'Switch to Light Mode',
    spiralEmpty: 'Spiral',

    // Footer
    footerRight: 'SAW UNIVERSE WIKI',

    // Home Page
    homePageTitle: 'SAW WIKI — Home',
    archiveBadge: 'JIGSAW ARCHIVE // I – X',
    heroDesc1: "Welcome to John Kramer's (Jigsaw) tests. Use the top navigation tabs ",
    heroDescAnd: ' and ',
    heroDesc2: ' to explore each of the 10 films, inspect the cast & victims, and browse scenes from the franchise.',
    openSaw1: 'Explore SAW (2004)',
    victimsAndCast: '? Victims & Cast',
    evidenceGallery: '♦ Visual Gallery',
    filmsCountBadge: '10 FILMS',
    chronologicalFiles: 'THE FRANCHISE',
    chronologicalDesc: 'Select any chapter below or from the top bar to open its dedicated page, synopsis, cast roster, and scene stills.',
    searchPlaceholderHome: 'Search title or synopsis across all 10 Saw films (e.g., SAW I, Jigsaw, Kramer)...',
    filterAll: 'All Films (10)',
    filterClassic: 'Original Series (I - VII)',
    filterModern: 'Modern Era (Jigsaw / X / Spiral)',
    collectionTitle: 'SAW FILM COLLECTION',
    collectionHint: 'Select a film to view its details, cast, and scenes',
    noImage: 'No Image',
    minShort: 'min',
    openFile: 'View Film',
    errorLoad: 'Could not load film details.',

    // MoviePage
    movieNotFound: 'Saw film not found',
    backToHome: 'Back to Home',
    fileBadge: 'CHAPTER',
    releaseDate: 'Release',
    runtime: 'Runtime',
    rating: 'Rating',
    votes: 'votes',
    synopsisTitle: 'Synopsis',
    budget: 'Budget',
    boxOffice: 'Box Office',
    originalTitle: 'Original Title',
    archiveImages: 'Stills & Posters',
    unknown: 'Unknown',
    frames: 'Images',
    tabCast: 'Cast & Characters',
    tabGallery: 'Scenes & Posters',
    castSectionTitle: 'CAST & CHARACTERS',
    filterCastPlaceholder: 'Filter actor or character in this film...',
    noPortrait: 'No Portrait',
    unknownRole: 'Unknown Role',
    movieScenesTitle: 'Film Scenes',
    sceneAlt: 'scene',

    // CharactersPage
    charactersPageTitle: 'Victims & Characters — SAW WIKI',
    charactersArchiveBadge: 'SAW UNIVERSE // VICTIMS & CAST',
    charactersHeading: 'CHARACTERS & CAST',
    charactersSearchPlaceholder: 'Search actor or character (e.g., Tobin Bell, Jigsaw)...',
    filmCount: 'Films',
    characterDefault: 'Character',
    loadMoreCharacters: 'Load More Characters',
    remaining: 'Remaining',

    // CharacterDetailPage
    backToCharacters: 'Back to Characters List',
    personFileBadge: 'CAST PROFILE',
    born: 'Born',
    biography: 'Biography',
    noBiography: 'No biography available.',
    sawAppearancesTitle: 'Saw Film Appearances',
    roleLabel: 'Role',
    unspecified: 'Unspecified',
    openLink: 'View →',

    // GalleryPage
    galleryPageTitle: 'Visual Gallery — SAW WIKI',
    galleryBadge: 'SAW UNIVERSE // SCENES & STILLS',
    galleryHeading: 'VISUAL GALLERY',
    allTenFilms: 'All 10 Films (SAW I – SPIRAL)',
    sceneStills: 'Scene Stills',
    goToPage: 'View Film →',
  },
  tr: {
    // Navbar
    home: 'Ana Sayfa',
    homeTitle: 'Ana Sayfaya Dön',
    victims: 'Kurbanlar',
    victimsTitle: 'Kurbanlar & Karakterler (?)',
    galleryTitle: 'Görsel Galeri',
    lightMode: 'Açık Mod',
    darkMode: 'Koyu Mod',
    switchToDark: 'Koyu Moda Geç',
    switchToLight: 'Açık Moda Geç',
    spiralEmpty: 'Spiral',

    // Footer
    footerRight: 'SAW EVRENİ WIKI',

    // Home Page
    homePageTitle: 'SAW WIKI — Ana Sayfa',
    archiveBadge: 'JIGSAW ARŞİVİ // I – X',
    heroDesc1: "John Kramer'ın (Jigsaw) sınavlarına hoş geldiniz. Üst menüdeki ",
    heroDescAnd: ' ve ',
    heroDesc2: ' sekmelerinden 10 filmin her birinin sayfasına geçebilir, oyuncu kadrosunu ve film karelerini inceleyebilirsiniz.',
    openSaw1: 'SAW (2004) Sayfasını Aç',
    victimsAndCast: '? Kurbanlar & Oyuncular',
    evidenceGallery: '♦ Görsel Galeri',
    filmsCountBadge: '10 FİLM',
    chronologicalFiles: 'FİLM SERİSİ',
    chronologicalDesc: 'Herhangi bir filme tıklayarak konusunu, oyuncu kadrosunu ve film içi sahnelerini görüntüleyebilirsiniz.',
    searchPlaceholderHome: '10 Saw filmi içinde başlık veya konu ara (örn: SAW I, Jigsaw, Kramer)...',
    filterAll: 'Tüm Filmler (10)',
    filterClassic: 'Orijinal Seri (I - VII)',
    filterModern: 'Modern Dönem (Jigsaw / X / Spiral)',
    collectionTitle: 'SAW FİLM KOLEKSİYONU',
    collectionHint: 'Detayları, oyuncuları ve sahneleri görmek için bir filme tıklayın',
    noImage: 'Görsel Yok',
    minShort: 'dk',
    openFile: 'Filmi İncele',
    errorLoad: 'Film bilgileri yüklenemedi.',

    // MoviePage
    movieNotFound: 'Böyle bir Saw filmi bulunamadı',
    backToHome: 'Ana Sayfaya Dön',
    fileBadge: 'BÖLÜM',
    releaseDate: 'Vizyon',
    runtime: 'Süre',
    rating: 'Puan',
    votes: 'oy',
    synopsisTitle: 'Film Özeti',
    budget: 'Bütçe',
    boxOffice: 'Gişe Hasılatı',
    originalTitle: 'Orijinal Başlık',
    archiveImages: 'Sahne & Afiş',
    unknown: 'Bilinmiyor',
    frames: 'Görsel',
    tabCast: 'Oyuncular & Karakterler',
    tabGallery: 'Sahneler & Afişler',
    castSectionTitle: 'OYUNCU VE KARAKTER KADROSU',
    filterCastPlaceholder: 'Bu filmdeki oyuncu veya karakteri filtrele...',
    noPortrait: 'Portre Yok',
    unknownRole: 'Bilinmeyen Rol',
    movieScenesTitle: 'Film Sahneleri',
    sceneAlt: 'sahne',

    // CharactersPage
    charactersPageTitle: 'Kurbanlar & Karakterler — SAW WIKI',
    charactersArchiveBadge: 'SAW EVRENİ // KURBANLAR & OYUNCULAR',
    charactersHeading: 'KARAKTERLER & OYUNCULAR',
    charactersSearchPlaceholder: 'Oyuncu veya karakter ara (örn: Tobin Bell, Jigsaw)...',
    filmCount: 'Film',
    characterDefault: 'Karakter',
    loadMoreCharacters: 'Daha Fazla Karakter Yükle',
    remaining: 'Kaldı',

    // CharacterDetailPage
    backToCharacters: 'Karakterler Listesine Dön',
    personFileBadge: 'OYUNCU PROFİLİ',
    born: 'Doğum',
    biography: 'Biyografi',
    noBiography: 'Biyografi metni bulunmuyor.',
    sawAppearancesTitle: 'Yer Aldığı Saw Filmleri',
    roleLabel: 'Rol',
    unspecified: 'Belirtilmemiş',
    openLink: 'İncele →',

    // GalleryPage
    galleryPageTitle: 'Görsel Galeri — SAW WIKI',
    galleryBadge: 'SAW EVRENİ // FİLM SAHNELERİ',
    galleryHeading: 'GÖRSEL GALERİ',
    allTenFilms: 'Tüm 10 Film (SAW I – SPIRAL)',
    sceneStills: 'Sahne Görselleri',
    goToPage: 'Filme Git →',
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'tr' : 'en'));
  };

  const t = (key) => {
    return translations[lang]?.[key] ?? translations.en[key] ?? key;
  };

  const tmdbLang = lang === 'tr' ? 'tr-TR' : 'en-US';

  return (
    <LanguageContext.Provider value={{ lang, tmdbLang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
