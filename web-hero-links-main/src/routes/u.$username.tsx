import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SpiderBackground } from "@/components/SpiderBackground";
import { LinkButton } from "@/components/LinkButton";
import { BadgeCheck, Share2, QrCode, Loader2, Link2 } from "lucide-react";

export const Route = createFileRoute("/u/$username")({
  head: ({ params }) => ({
    meta: [
      { title: `@${params.username} — SpiderBio` },
      { name: "description", content: `Halaman link bio @${params.username} di SpiderBio.` },
      { property: "og:title", content: `@${params.username} — SpiderBio` },
    ],
  }),
  component: ProfilePage,
});

async function fetchProfileData(username: string) {
  const { data: profile, error } = await supabase
    .from("profiles").select("*").eq("username", username).eq("is_public", true).maybeSingle();
  if (error) throw error;
  if (!profile) return null;

  const [linksRes, bannersRes, galleryRes, testRes] = await Promise.all([
    supabase.from("links").select("*").eq("user_id", profile.user_id).eq("is_active", true).order("position"),
    supabase.from("banners").select("*").eq("user_id", profile.user_id).eq("is_active", true).order("position"),
    supabase.from("gallery_items").select("*").eq("user_id", profile.user_id).eq("is_active", true).order("position"),
    supabase.from("testimonials").select("*").eq("user_id", profile.user_id).eq("is_active", true).order("position"),
  ]);
  return {
    profile,
    links: linksRes.data ?? [],
    banners: bannersRes.data ?? [],
    gallery: galleryRes.data ?? [],
    testimonials: testRes.data ?? [],
  };
}

function ProfilePage() {
  const { username } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["public-profile", username],
    queryFn: () => fetchProfileData(username),
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-spider-red" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="relative min-h-screen">
        <SpiderBackground />
        <div className="relative z-10 mx-auto max-w-md px-5 pt-24 text-center">
          <h1 className="font-display text-3xl font-bold">@{username}</h1>
          <p className="mt-3 text-muted-foreground">Halaman ini belum ada atau privat.</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-gradient-spider px-5 py-2.5 font-display font-bold uppercase tracking-wider glow-red">
            Buat punyamu →
          </Link>
        </div>
      </div>
    );
  }

  const { profile, links, banners, gallery, testimonials } = data;

  const handleClick = async (linkId: string, url: string) => {
    // Fire-and-forget click tracking
    supabase.from("link_clicks").insert({
      link_id: linkId,
      user_id: profile.user_id,
      referrer: document.referrer || null,
      user_agent: navigator.userAgent,
    }).then(() => {});
    // Increment counter (best effort)
    const link = links.find((l: any) => l.id === linkId);
    if (link) {
      supabase.from("links").update({ click_count: (link.click_count ?? 0) + 1 }).eq("id", linkId).then(() => {});
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: profile.display_name, url }).catch(() => {});
    else { await navigator.clipboard.writeText(url); }
  };

  return (
    <div className="relative min-h-screen">
      <SpiderBackground />

      <main className="relative z-10 mx-auto max-w-md px-5 pt-10 pb-16">
        <section className="glass-card rounded-3xl p-6 text-center animate-[fade-up_0.6s_ease-out]">
          <div className="relative mx-auto mb-4 h-28 w-28">
            <div className="absolute inset-0 rounded-full bg-gradient-spider blur-xl opacity-60 animate-[pulse-glow_2.4s_ease-in-out_infinite]" />
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.display_name}
                className="relative h-28 w-28 rounded-full border-2 border-spider-red/60 object-cover glow-red" />
            ) : (
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-spider-red/60 bg-card font-display text-3xl font-bold glow-red">
                {profile.display_name[0]}
              </div>
            )}
          </div>

          <h1 className="flex items-center justify-center gap-1.5 font-display text-2xl font-bold">
            {profile.display_name}
            {profile.verified && <BadgeCheck className="h-5 w-5 fill-spider-blue text-background" />}
          </h1>
          <div className="mt-0.5 text-sm text-spider-red">@{profile.username}</div>
          {profile.bio && <p className="mt-3 text-sm text-muted-foreground">{profile.bio}</p>}

          <div className="mt-5 flex justify-center gap-2">
            <button onClick={share} className="inline-flex items-center gap-1.5 rounded-full border border-spider-blue/40 bg-spider-blue/10 px-4 py-2 text-xs font-semibold backdrop-blur transition hover:glow-blue">
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
          </div>
        </section>

        {banners.map((b: any, i: number) => (
          <a key={b.id} href={b.link_url ?? "#"} target={b.link_url ? "_blank" : undefined} rel="noreferrer"
             className="mt-5 block overflow-hidden rounded-3xl border border-spider-red/30 glow-red animate-[fade-up_0.5s_ease-out]"
             style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
            <img src={b.image_url} alt={b.title ?? ""} className="w-full" />
          </a>
        ))}

        {links.length > 0 && (
          <section className="mt-5 flex flex-col gap-3">
            {links.map((link: any, i: number) => (
              <div key={link.id} style={{ animation: `fade-up 0.5s ease-out ${0.15 + i * 0.05}s both` }}>
                <button onClick={() => handleClick(link.id, link.url)} className="block w-full text-left">
                  <LinkButton
                    icon={Link2}
                    title={link.title}
                    subtitle={link.url.replace(/^https?:\/\//, "").slice(0, 40)}
                    href="#"
                    variant={link.variant as any}
                  />
                </button>
              </div>
            ))}
          </section>
        )}

        {gallery.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Galeri</h2>
            <div className="grid grid-cols-3 gap-2">
              {gallery.map((g: any) => (
                <img key={g.id} src={g.image_url} alt={g.caption ?? ""} className="aspect-square rounded-xl object-cover" />
              ))}
            </div>
          </section>
        )}

        {testimonials.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Testimoni</h2>
            <div className="space-y-2">
              {testimonials.map((t: any) => (
                <div key={t.id} className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-spider-blue">{"★".repeat(t.rating)}</div>
                  <p className="mt-1 text-sm">{t.message}</p>
                  <div className="mt-2 text-xs font-semibold">— {t.name}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="mt-10 text-center text-[11px] uppercase tracking-widest text-muted-foreground">
          🕷️ Made with <Link to="/" className="text-spider-red">SpiderBio</Link>
        </footer>
      </main>
    </div>
  );
}
