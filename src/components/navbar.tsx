"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useClerk, useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { LayoutGrid, LogIn, LogOut, Menu, Search, Settings, User, UserPlus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Anasayfa", href: "/" },
  { label: "Filmler", href: "/kesfet?type=movie&lock=1" },
  { label: "Diziler", href: "/kesfet?type=tv&lock=1" },
  { label: "Keşfet", href: "/kesfet" },
  { label: "Alanım", href: "/alanim" },
];

const itemCls = "gap-3 py-2 focus:bg-white/10 focus:text-white";

export default function Navbar() {
  const pathname = usePathname();
  const type = useSearchParams().get("type");
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();
  const { openSignIn, openSignUp, signOut } = useClerk();
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);

  const signed = isLoaded && isSignedIn;
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const initial = (email[0] ?? "?").toUpperCase();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/kesfet")) {
      if (pathname !== "/kesfet") return false;
      return new URL(href, "http://x").searchParams.get("type") === type;
    }
    return pathname.startsWith(href);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "border-b border-white/10 bg-black/80 backdrop-blur-md" : "bg-linear-to-b from-black/80 to-transparent",
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 md:px-12">
        <div className="flex items-center gap-2 md:gap-8">
          <Sheet open={sheet} onOpenChange={setSheet}>
            <SheetTrigger aria-label="Menü" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-white hover:bg-white/10 hover:text-white md:hidden")}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-64 border-white/10 bg-black text-white">
              <SheetTitle className="p-4 text-xl font-bold text-white">dotfilm</SheetTitle>
              <nav className="flex flex-col gap-1 px-2">
                {LINKS.map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    onClick={() => setSheet(false)}
                    className={cn("rounded-md px-3 py-2 text-sm transition-colors hover:bg-white/10", isActive(l.href) ? "bg-white/10 text-white" : "text-neutral-400")}
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <Link href="/" className="text-xl font-bold tracking-tight md:text-2xl">
            <span className="text-white">dot</span>
            <span className="text-neutral-400">film</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className={cn("relative py-1 text-sm transition-colors hover:text-white", isActive(l.href) ? "text-white" : "text-neutral-400")}
              >
                {l.label}
                {isActive(l.href) && (
                  <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-white" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1 md:gap-2">
          <Link href="/ara" aria-label="Ara" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-white hover:bg-white/10 hover:text-white")}>
            <Search className="size-5" />
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Profil"
              className="flex size-9 items-center justify-center rounded-full border border-white/20 text-sm font-semibold text-white outline-none transition-colors hover:bg-white/10 data-[state=open]:bg-white/10"
            >
              {signed ? (
                <span className="flex size-full items-center justify-center rounded-full bg-white text-black">{initial}</span>
              ) : (
                <User className="size-4" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 border-white/10 bg-neutral-950 text-white">
              {signed ? (
                <>
                  <DropdownMenuGroup>
  <DropdownMenuLabel className="flex items-center gap-3 py-2">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white font-semibold text-black">{initial}</span>
    <span className="truncate text-sm font-normal text-neutral-200">{email}</span>
  </DropdownMenuLabel>
</DropdownMenuGroup>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem className={itemCls} onClick={() => router.push("/alanim")}>
                    <LayoutGrid className="size-4" /> Alanım
                  </DropdownMenuItem>
                  <DropdownMenuItem className={itemCls} onClick={() => toast("Ayarlar sayfası yakında")}>
                    <Settings className="size-4" /> Ayarlar
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem className={itemCls} onClick={() => signOut({ redirectUrl: "/" })}>
                    <LogOut className="size-4" /> Çıkış Yap
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem className={itemCls} onClick={() => openSignIn()}>
                    <LogIn className="size-4" /> Giriş Yap
                  </DropdownMenuItem>
                  <DropdownMenuItem className={itemCls} onClick={() => openSignUp()}>
                    <UserPlus className="size-4" /> Kayıt Ol
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem className={itemCls} onClick={() => toast("Ayarlar sayfası yakında")}>
                    <Settings className="size-4" /> Ayarlar
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
