export default async function handler(req, res) {
  const token = (process.env.TMDB_READ_TOKEN || process.env.VITE_TMDB_READ_TOKEN || '').trim();
  if (!token) {
    return res.status(500).json({ error: 'Server config error: TMDB_READ_TOKEN is missing.' });
  }

  const rawPath = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path || '';
  const queryParams = new URLSearchParams();
  for (const [key, val] of Object.entries(req.query || {})) {
    if (key === 'path') continue;
    if (Array.isArray(val)) queryParams.set(key, val.join(','));
    else if (val !== undefined) queryParams.set(key, String(val));
  }

  const queryString = queryParams.toString();
  const cleanUrl = `${rawPath}${queryString ? `?${queryString}` : ''}`;

  if (!/^(movie|collection|search|person)\/[a-zA-Z0-9_\-\/?=&%,.+]+$/.test(cleanUrl)) {
    return res.status(400).json({ error: `Invalid API request format: ${cleanUrl}` });
  }

  try {
    const response = await fetch(`https://api.themoviedb.org/3/${cleanUrl}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
    const data = await response.text();
    res.status(response.status);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=86400, stale-while-revalidate=3600');
    return res.send(data);
  } catch {
    return res.status(502).json({ error: 'TMDB API connection error.' });
  }
}
