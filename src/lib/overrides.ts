// Anahtar: "movie:TMDB_ID" veya "tv:TMDB_ID" (ID, themoviedb.org/movie/550 adresindeki sayı)
export const OVERRIDES: Record<string, { poster?: string; backdrop?: string }> = {
  // "movie:550": {
  //   poster: "https://image.tmdb.org/t/p/original/ornek-afis.jpg",
  //   backdrop: "https://image.tmdb.org/t/p/original/ornek-backdrop.jpg",
  // },
  // "tv:1399": { backdrop: "https://image.tmdb.org/t/p/original/ornek.jpg" },
};