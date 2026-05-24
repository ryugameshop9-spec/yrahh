import { createFileRoute, Link } from "@tanstack/react-router";
import { SpiderBackground } from "@/components/SpiderBackground";
import { Sparkles, Zap, Shield, Layers, ArrowRight, Globe } from "lucide-react";
import heroBg from "@/assets/spider-hero-bg.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SpiderBio — Premium Spider Anime Link in Bio" },
      {
        name: "description",
        content: "Halaman link bio bertema Spider Anime dengan neon merah-biru, glassmorphism, dan animasi smooth.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const features = [
    { icon: Zap, title: "Animasi Smooth", desc: "Efek jaring, particle, glow, dan fade transition yang halus." },
    { icon: Layers, title: "Glassmorphism", desc: "Kartu kaca premium dengan blur dan border neon." },
    { icon: Shield, title: "Admin Panel", desc: "Kelola link, banner, galeri, testimoni, dan analitik." },
    { icon: Globe, title: "URL Unik", desc: "domain.com/u/username untuk setiap kreator." },
    { icon: Sparkles, title: "QR + Share", desc: "Generate QR Code dan share ke WhatsApp/Telegram." },
    { icon: Shield, title: "Aman & Cepat", desc: "Rate limit, validasi input, dan auth terproteksi." },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <SpiderBackground />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 font-display text-xl font-bold tracking-widest">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-spider glow-red">
            <span className="text-sm font-black">S</span>
          </span>
          <span className="text-gradient-spider">SPIDERBIO</span>
        </div>
        <Link
          to="/login"
          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium backdrop-blur transition hover:border-spider-red/60 hover:glow-red"
        >
          Masuk / Daftar →
        </Link>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pt-12 pb-24 text-center md:pt-24">
        <div
          className="absolute inset-0 -z-10 opacity-30"
          style={{
            backgroundImage: `url(${heroBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            maskImage: "radial-gradient(ellipse at center, black 30%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 70%)",
          }}
        />

        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-spider-red/30 bg-spider-red/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-spider-red animate-[fade-up_0.6s_ease-out]">
          <Sparkles className="h-3.5 w-3.5" /> Spider Anime Edition
        </div>

        <h1 className="font-display text-5xl font-black leading-[1.05] tracking-tight md:text-7xl lg:text-8xl animate-[fade-up_0.7s_ease-out_0.1s_both]">
          Satu Link.
          <br />
          <span className="text-gradient-spider">Semua Identitasmu.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground md:text-lg animate-[fade-up_0.7s_ease-out_0.2s_both]">
          Halaman bio premium bertema Spider Hero — dark mode, neon merah-biru, kartu kaca,
          dan animasi jaring laba-laba. Cocok untuk kreator, toko online, dan influencer.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row animate-[fade-up_0.7s_ease-out_0.3s_both]">
          <Link
            to="/login"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-spider px-7 py-3.5 font-display font-bold uppercase tracking-wider glow-red transition hover:scale-105"
          >
            Buat Bio Gratis
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
          <Link to="/login" className="inline-flex items-center gap-2 rounded-full border border-spider-blue/40 bg-spider-blue/10 px-7 py-3.5 font-display font-bold uppercase tracking-wider backdrop-blur transition hover:glow-blue">
            Masuk ke Admin
          </Link>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="glass-card rounded-3xl p-6 transition hover:-translate-y-1 hover:border-spider-red/40"
              style={{ animation: `fade-up 0.6s ease-out ${0.1 * i}s both` }}
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-spider glow-red">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-1 font-display text-lg font-bold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-border/50 py-8 text-center text-xs text-muted-foreground">
        © 2026 SpiderBio. Powered by Spider-Tech.
      </footer>
    </div>
  );
}
