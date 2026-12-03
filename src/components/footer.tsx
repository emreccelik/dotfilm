import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 px-4 py-4 md:px-12">
      <div className="flex items-center justify-between text-xs text-neutral-500 md:text-sm">
        <span>
  Copyright © 2026 dotfilm
  <span className="hidden md:inline"> · Bu ürün TMDB API'sini kullanır, TMDB tarafından onaylanmamıştır.</span>
</span>
        <nav className="flex gap-4">
          <Link href="/yardim" className="transition-colors hover:text-white">Yardım</Link>
          <Link href="/iletisim" className="transition-colors hover:text-white">İletişim</Link>
        </nav>
      </div>
    </footer>
  );
}
