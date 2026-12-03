"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { LibraryProvider } from "@/components/library-provider";
import { MediaProvider } from "@/components/media-provider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <LibraryProvider>
      <MediaProvider>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{ style: { background: "#171717", color: "#fafafa", border: "1px solid #262626" } }}
        />
      </MediaProvider>
    </LibraryProvider>
  );
}
