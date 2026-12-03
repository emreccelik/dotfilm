"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = Array.from({ length: 5 }, () => ({
  q: "Buraya soru gelecek",
  a: "Buraya cevap eklenecek",
}));

export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="space-y-4 px-4 md:px-12">
      <h2 className="text-lg font-semibold text-white md:text-2xl">Sıkça Sorulan Sorular</h2>
      <div className="space-y-3">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className={cn(
                "rounded-xl border bg-neutral-900/60 transition-colors duration-300",
                isOpen ? "border-neutral-600" : "border-neutral-900 hover:border-neutral-800",
              )}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-4 text-left text-white md:p-6"
              >
                <span className="text-sm font-medium md:text-lg">{f.q}</span>
                <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.25 }} className="shrink-0">
                  <Plus className="size-5" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="answer"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 text-sm text-neutral-400 md:px-6 md:pb-6 md:text-base">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
