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
        variables: {
  colorPrimary: "#ffffff",
  colorPrimaryForeground: "#000000",
  colorBackground: "#0a0a0a",
  colorForeground: "#fafafa",
  colorInput: "#171717",
  colorInputForeground: "#fafafa",
  borderRadius: "0.75rem",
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
