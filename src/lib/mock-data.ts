import { MOVIE_GENRES, TV_GENRES } from "@/lib/genres";
import type { Raw } from "@/lib/tmdb";

const TITLES = [
  "Gece Yarısı", "Son Durak", "Gölge Oyunu", "Kayıp Şehir", "Sessiz Dalga",
  "Demir Yol", "Yıldız Tozu", "Karanlık Orman", "Altın Saat", "Uzak Sahil",
  "Cam Kule", "Beyaz Kar", "Gizli Bahçe", "Çelik Kalp", "Mavi Hat",
  "Eski Dost", "Rüzgâr Gülü", "Son Perde", "Kırık Ayna", "Yeni Dünya",
];
const OVERVIEW =
  "Beklenmedik bir olay, sıradan bir hayatı bambaşka bir yöne çeker. Gizemlerle dolu bu yolculukta herkesin sakladığı bir sır vardır. Bu metin tasarımı görmek için üretilmiş örnek bir özettir.";
const GENRES = [[28, 12, 878], [18, 53], [35, 10749], [27, 9648], [16, 10751], [80, 18]];

function make(id: number, tv: boolean, mediaType?: string): Raw {
  const t = TITLES[id % TITLES.length];
  const date = `${2018 + (id % 8)}-0${1 + (id % 9)}-15`;
  return {
    id,
    title: tv ? undefined : t,
    name: tv ? t : undefined,
    overview: OVERVIEW,
    poster_path: `mock:${id}`,
    backdrop_path: `mock:${id}`,
    vote_average: 6 + (id % 35) / 10,
    release_date: tv ? undefined : date,
    first_air_date: tv ? date : undefined,
    genre_ids: GENRES[id % GENRES.length],
    media_type: mediaType,
  };
}

export function mockResponse(path: string, params: Record<string, string | number | undefined>) {
  const detail = path.match(/^\/(movie|tv)\/(\d+)$/);
  if (detail) {
    const r = make(Number(detail[2]), detail[1] === "tv", detail[1]);
    return {
      ...r,
      runtime: 128,
      number_of_seasons: 3,
      genres: (r.genre_ids ?? []).map((id) => ({ id, name: MOVIE_GENRES[id] ?? TV_GENRES[id] })),
    };
  }

  const page = Number(params.page ?? 1);

  if (path.includes("/person")) {
    return {
      total_pages: 10,
      results: Array.from({ length: 20 }, (_, i) => ({
        id: page * 100 + i,
        name: `Oyuncu ${(page - 1) * 20 + i + 1}`,
        profile_path: `mock:p${i}`,
        known_for_department: "Acting",
      })),
    };
  }

  const tv = path.includes("/tv");
  const multi = path.includes("/multi");
  const seed = [...path].reduce((a, c) => a + c.charCodeAt(0), 0);

  return {
    total_pages: 10,
    results: Array.from({ length: 20 }, (_, i) => {
      const id = seed * 100 + (page - 1) * 20 + i;
      const isTv = multi ? i % 2 === 1 : tv;
      return make(id, isTv, multi ? (isTv ? "tv" : "movie") : undefined);
    }),
  };
}