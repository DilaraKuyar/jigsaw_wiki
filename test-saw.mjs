const token = process.env.TMDB_READ_TOKEN;
if (!token) throw new Error("TMDB_READ_TOKEN eksik.");

const actors = [
  "Tobin Bell",
  "Shawnee Smith",
  "Costas Mandylor",
  "Cary Elwes",
  "Betsy Russell",
];

const credits = await Promise.all([176, 214].map(async (movieId) => {
  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}/credits?language=en-US`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!response.ok) throw new Error(`TMDB isteği başarısız: ${response.status}`);
  return (await response.json()).cast;
}));

console.table(actors.map((name) => {
  const person = credits.flat().find((entry) => entry.name === name);
  return {
    actor: name,
    character: person?.character ?? "Bulunamadı",
    photo: person?.profile_path
      ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
      : null,
  };
}));