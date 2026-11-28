import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { SAW_LOCATIONS } from '../data/sawLocations';
import { fetchMovieFullData, getMovieConfigBySlug, getTmdbImageUrl, SAW_MOVIES } from '../services/tmdb';

function LocationStill({ image, name }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let active = true;
    const film = getMovieConfigBySlug(image.film);
    fetchMovieFullData(film.tmdbId).then((data) => {
      const still = data.images?.backdrops?.find(({ file_path }) => file_path === image.path);
      if (active && still) setSrc(getTmdbImageUrl(still.file_path, 'w780'));
    }).catch(() => {});
    return () => { active = false; };
  }, [image]);

  if (!src) return null;
  return <img src={src} alt={`Film still associated with ${name}`} loading="lazy" onError={() => setSrc(null)} className="w-full max-w-3xl rounded border border-[#782E28]/30" />;
}

export default function LocationsPage() {
  const { theme } = useTheme();
  const { slug } = useParams();
  const { hash } = useLocation();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const film = params.get('film') || '';
  const type = params.get('type') || '';
  const location = SAW_LOCATIONS.find((entry) => entry.slug === slug);
  const isLight = theme === 'light';
  const surface = isLight ? 'bg-[#FAF6E8] border-[#B5B398] text-[#211D19]' : 'bg-[#161310] border-[#383028] text-[#f2eadc]';
  const accent = isLight ? 'text-[#782E28]' : 'text-[#ddad9d]';
  const control = `w-full rounded border px-3 py-2 text-sm sm:w-auto ${surface}`;
  const filterText = query.trim().toLowerCase();
  const entries = SAW_LOCATIONS.filter((entry) =>
    (!film || entry.films.includes(film)) &&
    (!type || entry.type === type) &&
    `${entry.name} ${entry.summary}`.toLowerCase().includes(filterText)
  );

  useEffect(() => {
    document.title = `${location?.name || 'Locations'} — SAW WIKI`;
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location, hash]);

  function setFilter(key, value) {
    const updated = new URLSearchParams(params);
    if (value) updated.set(key, value);
    else updated.delete(key);
    setParams(updated, { replace: true });
  }

  if (slug) {
    return (
      <div className="space-y-5">
        <Link to={`/locations${params.size ? `?${params}` : ''}`} className={`inline-flex items-center gap-2 text-sm font-semibold hover:underline ${accent}`}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to locations
        </Link>
        <article className={`space-y-5 rounded-lg border p-5 sm:p-8 ${surface}`}>
          {location ? (
            <>
              <p className={`flex items-center gap-2 font-mono text-xs uppercase tracking-wider ${accent}`}><MapPin size={15} aria-hidden="true" />{location.type}</p>
              <h1 className="font-cinzel text-2xl font-black sm:text-4xl">{location.name}</h1>
              <p className="max-w-prose text-base font-semibold">{location.summary}</p>
              {location.image && <LocationStill key={location.slug} image={location.image} name={location.name} />}
              <nav aria-label="On this page" className={`max-w-[72ch] space-y-2 rounded border p-4 ${isLight ? 'border-[#B5B398]/60 bg-[#F3EFDC]' : 'border-[#383028] bg-black/20'}`}>
                <h2 className="font-cinzel text-sm font-bold">On this page</h2>
                <ul className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                  {location.sections.map(({ title }, index) => (
                    <li key={title}>
                      <a href={`#location-section-${index + 1}`} className={`text-sm hover:underline focus-visible:underline ${accent}`}>{title}</a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="max-w-[72ch] space-y-5">
                {location.sections.map(({ title, text }, index) => (
                  <section id={`location-section-${index + 1}`} key={title} className={`scroll-mt-24 space-y-2 border-t pt-4 ${isLight ? 'border-[#B5B398]/60' : 'border-[#383028]'}`}>
                    <h2 className="font-cinzel text-base font-bold sm:text-lg">{title}</h2>
                    <p className="text-sm leading-relaxed sm:text-base">{text}</p>
                  </section>
                ))}
              </div>
              <div className="space-y-2">
                <h2 className="font-cinzel text-sm font-bold">Appears in</h2>
                <div className="flex flex-wrap gap-2">
                  {location.films.map((id) => (
                    <Link key={id} to={`/movies/${id}`} className={`rounded border border-[#782E28]/50 px-3 py-1.5 text-xs font-bold hover:underline ${accent}`}>
                      {getMovieConfigBySlug(id).title}
                    </Link>
                  ))}
                </div>
              </div>
            </>
          ) : <h1 className="font-cinzel text-2xl font-black">Location not found</h1>}
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className={`space-y-4 border-b pb-4 ${isLight ? 'border-[#B5B398] text-[#211D19]' : 'border-[#383028] text-[#f2eadc]'}`}>
        <div>
          <h1 className="font-cinzel text-2xl font-black tracking-wider sm:text-4xl">Locations</h1>
          <p className="mt-2 text-sm">Explore the rooms, buildings, and tunnels featured in the films.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <input type="search" aria-label="Search locations" placeholder="Search locations" value={query} onChange={(event) => setQuery(event.target.value)} className={control} />
          <select aria-label="Filter by film" value={film} onChange={(event) => setFilter('film', event.target.value)} className={control}>
            <option value="">All films</option>
            {SAW_MOVIES.map(({ slug: id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
          <select aria-label="Filter by location type" value={type} onChange={(event) => setFilter('type', event.target.value)} className={control}>
            <option value="">All location types</option>
            {['Rooms', 'Buildings', 'Infrastructure'].map((category) => <option key={category}>{category}</option>)}
          </select>
        </div>
      </header>
      <p role="status" className={`text-sm ${accent}`}>{entries.length} {entries.length === 1 ? 'location' : 'locations'}</p>
      {entries.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <li key={entry.slug}>
              <Link to={`/locations/${entry.slug}${params.size ? `?${params}` : ''}`} className={`flex h-full flex-col gap-2 rounded-lg border p-4 transition-colors hover:border-[#782E28] ${surface}`}>
                <p className={`flex items-center gap-2 text-xs ${accent}`}><MapPin size={14} aria-hidden="true" />{entry.type}</p>
                <h2 className="font-cinzel text-lg font-bold">{entry.name}</h2>
                <p className="text-sm leading-relaxed">{entry.summary}</p>
                <div className={`mt-auto flex items-end justify-between gap-2 pt-2 text-xs ${accent}`}>
                  <span>{entry.films.map((id) => getMovieConfigBySlug(id).navLabel).join(' · ')}</span>
                  <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className={`rounded border p-4 text-sm ${surface}`}>No locations match these filters.</p>}
    </div>
  );
}
