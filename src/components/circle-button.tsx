"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  onClick: () => void;
  active?: boolean;
  className?: string;
  children: ReactNode;
}

export default function CircleButton({ label, onClick, active = false, className, children }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full border text-white backdrop-blur transition-colors",
        active ? "border-white bg-white/25 hover:bg-white/35" : "border-white/40 bg-black/40 hover:bg-white/15",
        className,
      )}
    >
      {children}
    </button>
  );
}