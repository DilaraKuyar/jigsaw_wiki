/**
 * SAW Universe 10 Film Configuration & TMDB API Service
 * - Roman numerals are used for SAW I - VII.
 * - 8th film is JIGSAW, 9th film is SPIRAL (2021), 10th film is SAW X (2023).
 * - Top-left logo area matches the user's selected TMDB logo path via the API.
 * - SPIRAL top-left logo area is kept empty for now per user request.
 */

export const SAW_MOVIES = [
  {
    slug: 'saw-i',
    order: 1,
    navLabel: 'SAW I',
    title: 'SAW I',
    fullTitle: 'Saw (2004)',
    tmdbId: 176,
    preferredLogoPath: '/lLCS9L3YFspcaT7re09T3ZOuBGt.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/lLCS9L3YFspcaT7re09T3ZOuBGt.png',
    tagline: 'How much blood would you shed to stay alive?',
  },
  {
    slug: 'saw-ii',
    order: 2,
    navLabel: 'SAW II',
    title: 'SAW II',
    fullTitle: 'Saw II (2005)',
    tmdbId: 215,
    preferredLogoPath: '/zPSh8MIkk3MfQm0dPKr76Ek7QOo.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/zPSh8MIkk3MfQm0dPKr76Ek7QOo.png',
    tagline: 'Oh yes... there will be blood.',
  },
  {
    slug: 'saw-iii',
    order: 3,
    navLabel: 'SAW III',
    title: 'SAW III',
    fullTitle: 'Saw III (2006)',
    tmdbId: 214,
    preferredLogoPath: '/m7A1gqn4IiSFQuC7lRnmBdeBMYA.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/m7A1gqn4IiSFQuC7lRnmBdeBMYA.png',
    tagline: "Suffering? You haven't seen anything yet...",
  },
  {
    slug: 'saw-iv',
    order: 4,
    navLabel: 'SAW IV',
    title: 'SAW IV',
    fullTitle: 'Saw IV (2007)',
    tmdbId: 663,
    preferredLogoPath: '/wIpHzcN4QMMEj0X6lqNwJP9g9Ih.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/wIpHzcN4QMMEj0X6lqNwJP9g9Ih.png',
    tagline: "It's a trap.",
  },
  {
    slug: 'saw-v',
    order: 5,
    navLabel: 'SAW V',
    title: 'SAW V',
    fullTitle: 'Saw V (2008)',
    tmdbId: 11917,
    preferredLogoPath: '/9L80phiEYhgGk4O4UI3H1CT63Db.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/9L80phiEYhgGk4O4UI3H1CT63Db.png',
    tagline: "You won't believe how it ends.",
  },
  {
    slug: 'saw-vi',
    order: 6,
    navLabel: 'SAW VI',
    title: 'SAW VI',
    fullTitle: 'Saw VI (2009)',
    tmdbId: 22804,
    preferredLogoPath: '/8H6sIW7uypCeYR5OZy1p2kn4Tns.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/8H6sIW7uypCeYR5OZy1p2kn4Tns.png',
    tagline: 'The game comes full circle.',
  },
  {
    slug: 'saw-vii',
    order: 7,
    navLabel: 'SAW VII',
    title: 'SAW VII',
    fullTitle: 'Saw 3D: The Final Chapter (2010)',
    tmdbId: 41439,
    preferredLogoPath: '/yxlioLxWjLyebg8B7Hy4HQ7STVb.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/yxlioLxWjLyebg8B7Hy4HQ7STVb.png',
    tagline: 'The traps come alive.',
  },
  {
    slug: 'jigsaw',
    order: 8,
    navLabel: 'JIGSAW',
    title: 'JIGSAW',
    fullTitle: 'Jigsaw (2017)',
    tmdbId: 298250,
    preferredLogoPath: '/84zut6HOeLf3lXy1oHw1z81vA83.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/84zut6HOeLf3lXy1oHw1z81vA83.png',
    tagline: 'He is everything. He is everywhere. He is everyone.',
  },
  {
    slug: 'spiral',
    order: 9,
    navLabel: 'SPIRAL',
    title: 'SPIRAL',
    fullTitle: 'Spiral: From the Book of Saw (2021)',
    tmdbId: 602734,
    preferredLogoPath: null, // Kept empty per user request
    logoUrl: null,
    tagline: 'Want to play a game, Detective?',
  },
  {
    slug: 'saw-x',
    order: 10,
    navLabel: 'SAW X',
    title: 'SAW X',
    fullTitle: 'Saw X (2023)',
    tmdbId: 951491,
    preferredLogoPath: '/1zoSHMP1aY8IG6iEbNk2ulHyFq5.png',
    logoUrl: 'https://image.tmdb.org/t/p/original/1zoSHMP1aY8IG6iEbNk2ulHyFq5.png',
    tagline: 'Witness the return of Jigsaw.',
  },
];

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';
const movieListCache = new Map();

export function getTmdbImageUrl(path, size = 'w1280') {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getMovieConfigBySlug(slug) {
  return SAW_MOVIES.find((m) => m.slug === slug) || null;
}

/**
 * Fetches JSON from the secure server proxy (/api/tmdb/...),
 * with automatic fallback to direct TMDB API on static hosts (Render/Railway) if VITE_TMDB_READ_TOKEN is provided.
 */
async function fetchFromProxy(endpoint) {
  try {
    const response = await fetch(`/api/tmdb/${endpoint}`);
    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      return response.json();
    }
    // If proxy endpoint is not available (e.g., 404 or index.html returned on static deploy), try client token fallback
    const clientToken = (import.meta.env.VITE_TMDB_READ_TOKEN || '').trim();
    if (clientToken) {
      const directRes = await fetch(`https://api.themoviedb.org/3/${endpoint}`, {
        headers: {
          Authorization: `Bearer ${clientToken}`,
          Accept: 'application/json',
        },
      });
      if (!directRes.ok) {
        throw new Error(`TMDB API Error (${directRes.status})`);
      }
      return directRes.json();
    }
    throw new Error(`TMDB API Error (${response.status})`);
  } catch (err) {
    const clientToken = (import.meta.env.VITE_TMDB_READ_TOKEN || '').trim();
    if (clientToken) {
      const directRes = await fetch(`https://api.themoviedb.org/3/${endpoint}`, {
        headers: {
          Authorization: `Bearer ${clientToken}`,
          Accept: 'application/json',
        },
      });
      if (directRes.ok) {
        return directRes.json();
      }
    }
    throw err;
  }
}

const movieFullCache = new Map();

/**
 * Fetches full details, credits, and images of a specific Saw movie from TMDB API (cached in-memory)
 */
export async function fetchMovieFullData(tmdbId, language = 'en-US') {
  const key = `${tmdbId}:${language}`;
  if (movieFullCache.has(key)) {
    return movieFullCache.get(key);
  }
  const promise = fetchFromProxy(
    `movie/${tmdbId}?language=${language}&append_to_response=credits,images,videos&include_image_language=en,null,fr,tr`
  ).catch((err) => {
    movieFullCache.delete(key);
    throw err;
  });
  movieFullCache.set(key, promise);
  return promise;
}

/**
 * Fetches summary data for all 10 Saw movies in parallel from TMDB API (deduplicated & cached)
 */
export async function fetchAllSawMovies(language = 'en-US') {
  if (movieListCache.has(language)) {
    return movieListCache.get(language);
  }

  const promise = Promise.all(
    SAW_MOVIES.map(async (movieConfig) => {
      try {
        const data = await fetchFromProxy(
          `movie/${movieConfig.tmdbId}?language=${language}&append_to_response=images,credits&include_image_language=en,null`
        );
        const apiLogos = data.images?.logos || [];
        const matchedLogo = movieConfig.preferredLogoPath
          ? apiLogos.find((l) => l.file_path === movieConfig.preferredLogoPath)
          : null;

        const resolvedLogoUrl =
          movieConfig.slug === 'spiral'
            ? null
            : matchedLogo
              ? getTmdbImageUrl(matchedLogo.file_path, 'w300')
              : movieConfig.logoUrl;

        return {
          ...movieConfig,
          apiData: data,
          resolvedLogoUrl,
        };
      } catch (error) {
        return {
          ...movieConfig,
          apiData: null,
          resolvedLogoUrl: movieConfig.logoUrl,
          error: error.message,
        };
      }
    })
  );
  movieListCache.set(language, promise);
  const results = await promise;
  if (results.every((m) => !m.apiData)) {
    movieListCache.delete(language);
  }
  return results;
}

/** Aksan/büyük-küçük harf farkını yok sayan isim normalleştirme (örn. "Synnøve" → "synnove") */
export function normalizeName(name = '') {
  return name
    .toLowerCase()
    .replace(/ø/g, 'o')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z ]/g, '')
    .trim();
}

/**
 * Oyuncu adına göre TMDB API'nin `/person/{id}/images` (`profiles`) listesinden
 * tercih edilen portre görseli ve siyah-beyaz filtre yapılandırması.
 */
export const PREFERRED_ACTOR_PROFILES = {
  'costas mandylor': {
    preferredFilePath: '/yPkQdbhCj2EJM0cjDtkuJTlFp86.jpg',
    blackAndWhite: true,
  },
  'shawnee smith': {
    preferredFilePath: '/o3Hq4Wjsn3vZaZE9jDPOlIt56X3.jpg',
    blackAndWhite: false,
  },
};

export function getActorProfileConfig(actorName = '') {
  return PREFERRED_ACTOR_PROFILES[normalizeName(actorName)] || null;
}

/**
 * TMDB API yanıtından (`person.images.profiles` veya `person.profile_path`)
 * oyuncunun tercih edilen portre yolunu çözer.
 */
export function resolveActorProfilePath(person, actorName = '') {
  const name = actorName || person?.name || '';
  const pref = getActorProfileConfig(name);
  if (pref?.preferredFilePath) {
    const apiProfiles = person?.images?.profiles || [];
    const matched = apiProfiles.find((img) => img.file_path === pref.preferredFilePath);
    if (matched) return matched.file_path;
    return pref.preferredFilePath;
  }
  return person?.profile_path || null;
}

export function isActorBlackAndWhite(actorName = '') {
  return Boolean(getActorProfileConfig(actorName)?.blackAndWhite);
}

/**
 * Tüm Saw filmlerinin oyuncu kadrolarını oyuncu adına göre indeksler.
 * Dönen Map: normalleştirilmiş oyuncu adı → { id, name, character, profile_path, blackAndWhite }
 * Ana sayfadaki dedektif panosu fotoğrafları ve /characters/:id bağlantıları için kullanılır.
 */
export function buildSawCastIndex(movies = []) {
  const index = new Map();
  for (const m of movies) {
    for (const person of m.apiData?.credits?.cast || []) {
      const key = normalizeName(person.name);
      const existing = index.get(key);
      const resolvedPath = resolveActorProfilePath(person, person.name);
      const bw = isActorBlackAndWhite(person.name);
      // Fotoğrafı olan kaydı tercih et
      if (!existing || (!existing.profile_path && resolvedPath)) {
        index.set(key, {
          id: person.id,
          name: person.name,
          character: person.character,
          profile_path: resolvedPath,
          blackAndWhite: bw,
        });
      }
    }
  }
  return index;
}

/**
 * Fetches person/character details from TMDB API (/characters/:id)
 */
export async function fetchPersonDetail(personId, language = 'en-US') {
  return fetchFromProxy(`person/${personId}?language=${language}&append_to_response=movie_credits,images`);
}
