import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { trTR } from "@clerk/localizations";
import Providers from "@/components/providers";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "dotfilm",
  description: "Film ve dizileri keşfet, listene ekle, izle.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider
      localization={trTR}
      appearance={{
  cssLayerName: "clerk",
  variables: {
    colorPrimary: "#ffffff",
    colorPrimaryForeground: "#000000",
    colorBackground: "#0a0a0a",
    colorForeground: "#fafafa",
    colorInput: "#171717",
    colorInputForeground: "#fafafa",
    borderRadius: "0.75rem",
  },
  elements: {
    modalBackdrop: "bg-black/80 backdrop-blur-sm",
    card: "bg-neutral-950 border border-white/10 shadow-2xl",
    formButtonPrimary: "bg-white text-black hover:bg-white/80 shadow-none",
    socialButtonsBlockButton: "bg-neutral-900 border-white/10 hover:bg-neutral-800",
    footerActionLink: "text-white underline",
  },
}}
    >
      <html lang="tr" className="dark">
        <body className={`${inter.className} bg-black text-neutral-200 antialiased`}>
          <Providers>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            <main>{children}</main>
            <Footer />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
