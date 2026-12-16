"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  { q: "dotfilm nedir?", a: "dotfilm, film ve dizileri keşfedip izleyebildiğin, kendi listelerini oluşturabildiğin bir platformdur. Yeni çıkanları, trend olanları ve türlere göre en iyileri tek yerden bulabilirsin." },
  { q: "dotfilm ne gibi seçenekler sunar?", a: "Ana sayfada, Filmler ve Diziler sayfalarında trend ve popüler yapımlara göz atabilir, Keşfet bölümünde tür, yıl, puan ve ülkeye göre filtreleyebilirsin. Arama ile film, dizi ve oyuncu bulabilir, oyuncuya tıklayıp oynadığı yapımları görebilirsin. Alanım bölümünde İzleme Listesi, Favoriler, Geçmiş ve İzlenenler listelerin tutulur, kaldığın yerden her cihazdan devam edebilirsin. Dizilerde bölümleri sezon sezon seçip doğrudan açabilirsin. Bilgi penceresindeki kalem butonuyla her film ve dizinin afişini ve arka planını beğendiğin bir görselle değiştirebilirsin, seçimin hesabına kaydedilir ve sadece sende görünür. Oynatıcıda altyazı seçenekleri de bulunur." },  { q: "dotfilm ne gibi seçenekler sunar?", a: "İzlediğin film veya dizileri favorilere eklme, izleme listesine alma, afişlerini ve arka planlarını değiştirme, kaldığın yerden devam ettirme, tüm dillerdeki altyazılar ile izleme gibi seçenekler sunar. Keşfet kısmından film,dizi,oyuncular ve kategorileri ile istediğinize hemen ulaşırsınız." },
  { q: "dotfilm ücretsiz midir?", a: "Evet, dotfilm ücretsizdir ve reklam içermez. Film izlemek ve listelerini kullanmak için ücretsiz bir hesap açman yeterlidir." },
  { q: "dotfilm'de altyazılar nasıl çalışır?", a: "Dizi veya filmi açtıktan sonra altyazı kısmından istediğiniz dili seçebilirsiniz. Eğer konuşmalarla aynı aynda gelmiyorsa en çok tercih edilen kaynaklardan birkaç tanesini konuşmaları eşitleyene kadar deneyebilirsiniz." },
  { q: "dotfilm'de bir sorunla karşılaşırsam ne yapmalıyım? ", a: "Sayfanın en altındaki İletişim bağlantısından giriş yaparak bize mesaj gönderebilirsin. Sorunu kısaca anlatman yeterli, e-posta adresin mesajla birlikte bize ulaşır ve sana oradan dönüş yapılır." },
];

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
