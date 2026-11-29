import React, { createContext, useContext } from 'react';

const translations = {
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
  unknownRole: 'Character unnamed (Actor only)',
  movieScenesTitle: 'Film Scenes',
  sceneAlt: 'scene',

  // CharactersPage
  charactersPageTitle: 'Victims & Characters — SAW WIKI',
  charactersArchiveBadge: 'SAW UNIVERSE // VICTIMS & CAST',
  charactersHeading: 'CHARACTERS & CAST',
  charactersSearchPlaceholder: 'Search actor or character (e.g., Tobin Bell, Jigsaw)...',
  filmCount: 'Films',
  characterDefault: 'Character unnamed (Actor only)',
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
};

const t = (key) => translations[key] ?? key;

const LanguageContext = createContext({
  lang: 'en',
  tmdbLang: 'en-US',
  t,
});

export function LanguageProvider({ children }) {
  return (
    <LanguageContext.Provider value={{ lang: 'en', tmdbLang: 'en-US', t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
