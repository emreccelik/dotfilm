import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!user || !email) return NextResponse.json({ error: "Giriş yapılmamış" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const text = typeof body.message === "string" ? body.message.trim() : "";
  if (text.length < 5 || text.length > 2000) {
    return NextResponse.json({ error: "Mesaj 5 ile 2000 karakter arasında olmalı" }, { status: 400 });
  }
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL) {
    return NextResponse.json({ error: "E-posta ayarı eksik" }, { status: 500 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "dotfilm <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO_EMAIL],
      reply_to: email,
      subject: `dotfilm geri bildirim: ${email}`,
      text: `${text}\n\n— ${email}`,
    }),
  });
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    return NextResponse.json({ error: d.message ?? "Gönderilemedi" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}