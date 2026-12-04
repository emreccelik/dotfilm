import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 px-4 py-4 md:px-12">
      <div className="flex items-center justify-between text-xs text-neutral-500 md:text-sm">
        <div className="flex items-center gap-3">
          <span>Copyright © 2026 dotfilm</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tmdb-logo.svg" alt="TMDB" className="h-3 w-auto md:h-4" />
          <span className="hidden lg:inline">Bu ürün TMDB API'sini kullanır, TMDB tarafından onaylanmamıştır.</span>
        </div>
        <nav className="flex gap-4">
          <Link href="/yardim" className="transition-colors hover:text-white">Yardım</Link>
          <Link href="/iletisim" className="transition-colors hover:text-white">İletişim</Link>
        </nav>
      </div>
    </footer>
  );
}
