export const MOVIE_GENRES: Record<number, string> = {
  28: "Aksiyon", 12: "Macera", 16: "Animasyon", 35: "Komedi", 80: "Suç",
  99: "Belgesel", 18: "Dram", 10751: "Aile", 14: "Fantastik", 36: "Tarih",
  27: "Korku", 10402: "Müzik", 9648: "Gizem", 10749: "Romantik",
  878: "Bilim Kurgu", 10770: "TV Filmi", 53: "Gerilim", 10752: "Savaş", 37: "Vahşi Batı",
};

export const TV_GENRES: Record<number, string> = {
  10759: "Aksiyon & Macera", 16: "Animasyon", 35: "Komedi", 80: "Suç",
  99: "Belgesel", 18: "Dram", 10751: "Aile", 10762: "Çocuk", 9648: "Gizem",
  10763: "Haber", 10764: "Reality", 10765: "Bilim Kurgu & Fantazi",
  10766: "Pembe Dizi", 10767: "Talk Show", 10768: "Savaş & Politika", 37: "Vahşi Batı",
};

export const genreNames = (ids: number[]) =>
  ids.map((i) => MOVIE_GENRES[i] ?? TV_GENRES[i]).filter(Boolean).slice(0, 3);

export const COUNTRIES = [
  { code: "US", name: "ABD" }, { code: "TR", name: "Türkiye" }, { code: "GB", name: "Birleşik Krallık" },
  { code: "FR", name: "Fransa" }, { code: "DE", name: "Almanya" }, { code: "ES", name: "İspanya" },
  { code: "IT", name: "İtalya" }, { code: "JP", name: "Japonya" }, { code: "KR", name: "Güney Kore" },
  { code: "IN", name: "Hindistan" }, { code: "CA", name: "Kanada" }, { code: "SE", name: "İsveç" },
];
