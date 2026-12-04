// Anahtar: "movie:TMDB_ID" veya "tv:TMDB_ID" (ID, themoviedb.org/movie/550 adresindeki sayı)
export const OVERRIDES: Record<string, { poster?: string; backdrop?: string }> = {
  // "movie:550": {
  //   poster: "https://image.tmdb.org/t/p/original/ornek-afis.jpg",
  //   backdrop: "https://image.tmdb.org/t/p/original/ornek-backdrop.jpg",
  // },
  // "tv:1399": { backdrop: "https://image.tmdb.org/t/p/original/ornek.jpg" },
  "movie:969681":{
    poster: "https://image.tmdb.org/t/p/original/kYySrq73W9qzldhIebOGQImd4.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/w9zQKE8gksbgcO1T3kmHF8zF5v0.jpg",
  }, //brand new day

  "movie:1003596":{
    poster: "https://image.tmdb.org/t/p/original/lqISQ00iIpuykH922MxBlpvdCz2.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/cFKNpdyzdE1HMFeiCXEoVrY9IEH.jpg",
  }, //brand new day

















  "tv:1396": {
    poster: "https://image.tmdb.org/t/p/original/m9qXTc8EEKkd2mb3QUajlKGr6YQ.jpg",
    backdrop:"https://image.tmdb.org/t/p/original/n3u3kgNttY1F5Ixi5bMY9BwZImQ.jpg",
  } //breaking bad

















};