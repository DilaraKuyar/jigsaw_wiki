export default async function handler(req, res) {
  const rawPath = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path || '';
  const cleanPath = rawPath.replace(/^\/+/, '').split('?')[0];

  if (!/^(original|w1280|w500|w342|w300|w185)\/[a-zA-Z0-9_\-.]+\.(png|jpg|jpeg|svg|webp)$/i.test(cleanPath)) {
    return res.status(400).send('Invalid image path');
  }

  try {
    const imgRes = await fetch(`https://image.tmdb.org/t/p/${cleanPath}`);
    if (!imgRes.ok) {
      return res.status(imgRes.status).send('Image fetch error');
    }
    const contentType = imgRes.headers.get('content-type') || 'image/png';
    const arrayBuffer = await imgRes.arrayBuffer();
    res.status(200);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.send(Buffer.from(arrayBuffer));
  } catch {
    return res.status(502).send('Image proxy error');
  }
}
