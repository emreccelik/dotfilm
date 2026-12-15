"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { LibraryProvider } from "@/components/library-provider";
import { MediaProvider } from "@/components/media-provider";
import { useEffect } from "react";
import { ArtworkProvider } from "@/components/artwork-provider";

export default function Providers({ children }: { children: ReactNode }) {
    useEffect(() => {
    const block = (e: DragEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === "IMG") e.preventDefault();
    };
    document.addEventListener("dragstart", block);
    return () => document.removeEventListener("dragstart", block);
  }, []);
  
  return (
    <LibraryProvider>
  <ArtworkProvider>
      <MediaProvider>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
  style: { background: "#171717", color: "#fafafa", border: "1px solid #262626" },
  success: { icon: null },
  error: { icon: null },
}}
        />
      </MediaProvider>
    </ArtworkProvider>
</LibraryProvider>
  );
}
