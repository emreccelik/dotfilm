"use client";

import { useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { Mail, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactView() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { openSignIn } = useClerk();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const email = user?.primaryEmailAddress?.emailAddress ?? "";

  async function send() {
    if (message.trim().length < 5) {
      toast.error("Mesaj çok kısa");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "");
      toast.success("Mesajınız gönderildi");
      setMessage("");
    } catch (e) {
      toast.error(e instanceof Error && e.message ? `Gönderilemedi: ${e.message}` : "Gönderilemedi");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center px-4 pb-10 pt-28 md:pt-32">
      <h1 className="text-3xl font-bold text-white md:text-5xl">İletişim</h1>
      <p className="mt-2 max-w-md text-center text-sm text-neutral-400 md:text-base">
        Görüş, öneri ya da sorunlarını bize yaz.
      </p>

      <div className="mt-8 w-full max-w-xl rounded-2xl border border-white/10 bg-neutral-950 p-5 shadow-2xl md:p-8">
        {!isLoaded ? null : !isSignedIn ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-neutral-300">Mesaj göndermek için giriş yapmalısınız.</p>
            <Button onClick={() => openSignIn()} className="rounded-full bg-white px-6 text-black hover:bg-white/80">
              Giriş Yap
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-300">E-posta</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
                <Input readOnly value={email} className="h-11 border-white/10 bg-neutral-900 pl-10 text-white" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-300">Mesaj</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={2000}
                placeholder="Nasıl yardımcı olabiliriz?"
                className="min-h-48 resize-none border-white/10 bg-neutral-900 text-white"
              />
              <p className="text-right text-xs text-neutral-500">{message.length}/2000</p>
            </div>

            <Button
              onClick={send}
              disabled={sending}
              className="h-12 w-full rounded-full bg-white text-base font-semibold text-black hover:bg-white/80"
            >
              <MessageSquare /> {sending ? "Gönderiliyor..." : "Mesajı Gönder"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}