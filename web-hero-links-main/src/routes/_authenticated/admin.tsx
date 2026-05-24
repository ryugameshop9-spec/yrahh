import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { SpiderBackground } from "@/components/SpiderBackground";
import { uploadMedia } from "@/lib/admin-queries";
import { toast } from "sonner";
import {
  LogOut, Plus, Trash2, ExternalLink, Eye, EyeOff, ArrowUp, ArrowDown,
  Image as ImageIcon, Link2, User, Megaphone, Quote, BarChart3, Loader2,
  Pencil, X, Save, Globe,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — SpiderBio" }] }),
  component: AdminPanel,
});

type Tab = "profile" | "links" | "banners" | "gallery" | "testimonials" | "analytics";

function AdminPanel() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("profile");

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "profile", label: "Profil", icon: User },
    { id: "links", label: "Link", icon: Link2 },
    { id: "banners", label: "Banner", icon: Megaphone },
    { id: "gallery", label: "Galeri", icon: ImageIcon },
    { id: "testimonials", label: "Testimoni", icon: Quote },
    { id: "analytics", label: "Statistik", icon: BarChart3 },
  ];

  return (
    <div className="relative min-h-screen">
      <SpiderBackground />
      <div className="relative z-10">
        <header className="sticky top-0 z-20 border-b border-border/50 bg-background/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link to="/" className="font-display text-lg font-black tracking-widest">
              <span className="text-gradient-spider">SPIDERBIO</span>
              <span className="ml-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Admin</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-muted-foreground sm:inline">{user?.email}</span>
              <button
                onClick={async () => { await signOut(); navigate({ to: "/login" }); }}
                className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold transition hover:border-spider-red/50"
              >
                <LogOut className="h-3.5 w-3.5" /> Keluar
              </button>
            </div>
          </div>

          <nav className="mx-auto max-w-6xl overflow-x-auto px-2 pb-2">
            <div className="flex gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    tab === t.id
                      ? "bg-gradient-spider glow-red"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <t.icon className="h-3.5 w-3.5" /> {t.label}
                </button>
              ))}
            </div>
          </nav>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6">
          {tab === "profile" && <ProfileTab />}
          {tab === "links" && <LinksTab />}
          {tab === "banners" && <BannersTab />}
          {tab === "gallery" && <GalleryTab />}
          {tab === "testimonials" && <TestimonialsTab />}
          {tab === "analytics" && <AnalyticsTab />}
        </main>
      </div>
    </div>
  );
}

/* ---------------- PROFILE ---------------- */
function ProfileTab() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: profile, isLoading } = useQuery({
    queryKey: ["my-profile", user!.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
      if (error) throw error;
      return data;
    },
  });

  const [form, setForm] = useState({ username: "", display_name: "", bio: "", avatar_url: "", cover_url: "", is_public: true });
  useEffect(() => {
    if (profile) setForm({
      username: profile.username, display_name: profile.display_name, bio: profile.bio ?? "",
      avatar_url: profile.avatar_url ?? "", cover_url: profile.cover_url ?? "", is_public: profile.is_public,
    });
  }, [profile]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("profiles").update(form).eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Profil tersimpan"); qc.invalidateQueries({ queryKey: ["my-profile"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: "avatar_url" | "cover_url") => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const url = await uploadMedia(user!.id, file, "profile");
      setForm((f) => ({ ...f, [field]: url }));
      toast.success("Upload berhasil");
    } catch (err: any) { toast.error(err.message); }
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="glass-card max-w-2xl rounded-3xl p-6">
      <h2 className="font-display text-xl font-bold">Profil Publik</h2>
      <p className="mb-5 text-xs text-muted-foreground">URL kamu: <span className="text-spider-red">/u/{form.username}</span></p>

      <div className="flex items-center gap-4">
        {form.avatar_url ? (
          <img src={form.avatar_url} className="h-20 w-20 rounded-full border-2 border-spider-red/60 object-cover glow-red" alt="" />
        ) : (
          <div className="h-20 w-20 rounded-full bg-card" />
        )}
        <label className="cursor-pointer rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:border-spider-red/50">
          Ganti Avatar
          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, "avatar_url")} />
        </label>
      </div>

      <div className="mt-5 grid gap-3">
        <Field label="Username" value={form.username} onChange={(v) => setForm({ ...form, username: v.toLowerCase() })} />
        <Field label="Nama Tampil" value={form.display_name} onChange={(v) => setForm({ ...form, display_name: v })} />
        <Field label="Bio" value={form.bio} onChange={(v) => setForm({ ...form, bio: v })} textarea />

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
          Halaman dapat dilihat publik
        </label>
      </div>

      <button onClick={() => save.mutate()} disabled={save.isPending}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-spider px-5 py-2.5 text-sm font-display font-bold uppercase tracking-wider glow-red disabled:opacity-50">
        {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        <Save className="h-4 w-4" /> Simpan
      </button>

      {form.username && (
        <a href={`/u/${form.username}`} target="_blank" rel="noreferrer"
           className="ml-3 inline-flex items-center gap-1.5 text-xs text-spider-blue hover:underline">
          <Globe className="h-3.5 w-3.5" /> Buka halaman publik
        </a>
      )}
    </div>
  );
}

/* ---------------- LINKS ---------------- */
function LinksTab() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: links = [], isLoading } = useQuery({
    queryKey: ["my-links", user!.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("links").select("*").eq("user_id", user!.id).order("position");
      if (error) throw error;
      return data;
    },
  });

  const [editing, setEditing] = useState<any | null>(null);

  const upsert = useMutation({
    mutationFn: async (payload: any) => {
      if (payload.id) {
        const { error } = await supabase.from("links").update(payload).eq("id", payload.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("links").insert({ ...payload, user_id: user!.id, position: links.length });
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["my-links"] }); setEditing(null); toast.success("Tersimpan"); },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("links").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["my-links"] }); toast.success("Dihapus"); },
  });

  const toggleActive = async (l: any) => {
    await supabase.from("links").update({ is_active: !l.is_active }).eq("id", l.id);
    qc.invalidateQueries({ queryKey: ["my-links"] });
  };

  const move = async (l: any, dir: -1 | 1) => {
    const idx = links.findIndex((x: any) => x.id === l.id);
    const swap = links[idx + dir]; if (!swap) return;
    await Promise.all([
      supabase.from("links").update({ position: swap.position }).eq("id", l.id),
      supabase.from("links").update({ position: l.position }).eq("id", swap.id),
    ]);
    qc.invalidateQueries({ queryKey: ["my-links"] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Kelola Link</h2>
        <button onClick={() => setEditing({ title: "", url: "", variant: "red", link_type: "custom", is_active: true })}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-spider px-4 py-2 text-xs font-display font-bold uppercase tracking-wider glow-red">
          <Plus className="h-4 w-4" /> Tambah
        </button>
      </div>

      <div className="grid gap-2">
        {links.map((l: any, i: number) => (
          <div key={l.id} className="glass-card flex items-center gap-3 rounded-2xl p-3">
            <div className="flex flex-col gap-1">
              <button onClick={() => move(l, -1)} disabled={i === 0} className="rounded p-0.5 hover:bg-card disabled:opacity-30"><ArrowUp className="h-3 w-3" /></button>
              <button onClick={() => move(l, 1)} disabled={i === links.length - 1} className="rounded p-0.5 hover:bg-card disabled:opacity-30"><ArrowDown className="h-3 w-3" /></button>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{l.title}</div>
              <div className="truncate text-xs text-muted-foreground">{l.url}</div>
              <div className="mt-0.5 text-[10px] uppercase tracking-wider text-spider-blue">{l.click_count} klik</div>
            </div>
            <button onClick={() => toggleActive(l)} className="rounded-full p-2 hover:bg-card" title={l.is_active ? "Sembunyikan" : "Tampilkan"}>
              {l.is_active ? <Eye className="h-4 w-4 text-spider-blue" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
            </button>
            <button onClick={() => setEditing(l)} className="rounded-full p-2 hover:bg-card"><Pencil className="h-4 w-4" /></button>
            <button onClick={() => del.mutate(l.id)} className="rounded-full p-2 hover:bg-card"><Trash2 className="h-4 w-4 text-spider-red" /></button>
          </div>
        ))}
        {links.length === 0 && <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Belum ada link. Klik "Tambah" untuk mulai.</div>}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing.id ? "Edit Link" : "Tambah Link"}>
          <Field label="Judul" value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} />
          <Field label="URL" value={editing.url} onChange={(v) => setEditing({ ...editing, url: v })} placeholder="https://..." />
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tipe</label>
            <select value={editing.link_type} onChange={(e) => setEditing({ ...editing, link_type: e.target.value })}
              className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2 text-sm">
              {["custom","whatsapp","instagram","tiktok","youtube","shopee","tokopedia","telegram","website"].map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Warna</label>
            <select value={editing.variant} onChange={(e) => setEditing({ ...editing, variant: e.target.value })}
              className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2 text-sm">
              <option value="red">Spider Red</option>
              <option value="blue">Spider Blue</option>
              <option value="glass">Glass</option>
            </select>
          </div>
          <button onClick={() => upsert.mutate(editing)} disabled={upsert.isPending || !editing.title || !editing.url}
            className="mt-2 w-full rounded-full bg-gradient-spider py-2.5 text-sm font-display font-bold uppercase tracking-wider glow-red disabled:opacity-50">
            Simpan
          </button>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- BANNERS ---------------- */
function BannersTab() { return <MediaListTab table="banners" titleLabel="Banner Promo" hasLink hasTitle />; }
function GalleryTab() { return <MediaListTab table="gallery_items" titleLabel="Galeri" hasCaption />; }

function MediaListTab({ table, titleLabel, hasLink, hasTitle, hasCaption }: { table: "banners" | "gallery_items"; titleLabel: string; hasLink?: boolean; hasTitle?: boolean; hasCaption?: boolean; }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const { data: items = [], isLoading } = useQuery({
    queryKey: [table, user!.id],
    queryFn: async () => {
      const { data, error } = await supabase.from(table).select("*").eq("user_id", user!.id).order("position");
      if (error) throw error;
      return data;
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true);
    try {
      const url = await uploadMedia(user!.id, file, table);
      const { error } = await supabase.from(table).insert({
        user_id: user!.id, image_url: url, position: items.length,
        ...(hasTitle ? { title: "" } : {}), ...(hasLink ? { link_url: null } : {}), ...(hasCaption ? { caption: "" } : {}),
      } as any);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: [table] });
      toast.success("Berhasil ditambahkan");
    } catch (err: any) { toast.error(err.message); }
    finally { setBusy(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const del = async (id: string) => {
    await supabase.from(table).delete().eq("id", id);
    qc.invalidateQueries({ queryKey: [table] });
  };

  const toggle = async (it: any) => {
    await supabase.from(table).update({ is_active: !it.is_active }).eq("id", it.id);
    qc.invalidateQueries({ queryKey: [table] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">{titleLabel}</h2>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-spider px-4 py-2 text-xs font-display font-bold uppercase tracking-wider glow-red">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Upload Gambar
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it: any) => (
          <div key={it.id} className="glass-card overflow-hidden rounded-2xl">
            <img src={it.image_url} className="aspect-video w-full object-cover" alt="" />
            <div className="flex items-center justify-between p-3">
              <button onClick={() => toggle(it)} className="text-xs">
                {it.is_active ? <Eye className="h-4 w-4 text-spider-blue" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
              </button>
              <button onClick={() => del(it.id)} className="text-spider-red"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="col-span-full rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Belum ada item.</div>}
      </div>
    </div>
  );
}

/* ---------------- TESTIMONIALS ---------------- */
function TestimonialsTab() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["testimonials", user!.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("testimonials").select("*").eq("user_id", user!.id).order("position");
      if (error) throw error;
      return data;
    },
  });
  const [editing, setEditing] = useState<any | null>(null);

  const save = useMutation({
    mutationFn: async (p: any) => {
      if (p.id) await supabase.from("testimonials").update(p).eq("id", p.id);
      else await supabase.from("testimonials").insert({ ...p, user_id: user!.id, position: items.length });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["testimonials"] }); setEditing(null); toast.success("Tersimpan"); },
  });

  const del = async (id: string) => {
    await supabase.from("testimonials").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["testimonials"] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Testimoni</h2>
        <button onClick={() => setEditing({ name: "", message: "", rating: 5, is_active: true })}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-spider px-4 py-2 text-xs font-display font-bold uppercase tracking-wider glow-red">
          <Plus className="h-4 w-4" /> Tambah
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((t: any) => (
          <div key={t.id} className="glass-card rounded-2xl p-4">
            <div className="text-xs text-spider-blue">{"★".repeat(t.rating)}</div>
            <p className="mt-1 text-sm">{t.message}</p>
            <div className="mt-2 flex items-center justify-between">
              <div className="text-xs font-semibold">— {t.name}</div>
              <div className="flex gap-1">
                <button onClick={() => setEditing(t)} className="p-1"><Pencil className="h-3.5 w-3.5" /></button>
                <button onClick={() => del(t.id)} className="p-1"><Trash2 className="h-3.5 w-3.5 text-spider-red" /></button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="col-span-full rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Belum ada testimoni.</div>}
      </div>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing.id ? "Edit Testimoni" : "Tambah Testimoni"}>
          <Field label="Nama" value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
          <Field label="Pesan" value={editing.message} onChange={(v) => setEditing({ ...editing, message: v })} textarea />
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rating (1–5)</label>
            <input type="number" min={1} max={5} value={editing.rating}
              onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2 text-sm" />
          </div>
          <button onClick={() => save.mutate(editing)} disabled={!editing.name || !editing.message}
            className="mt-2 w-full rounded-full bg-gradient-spider py-2.5 text-sm font-display font-bold uppercase tracking-wider glow-red disabled:opacity-50">
            Simpan
          </button>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- ANALYTICS ---------------- */
function AnalyticsTab() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["analytics", user!.id],
    queryFn: async () => {
      const [linksRes, clicksRes] = await Promise.all([
        supabase.from("links").select("id,title,click_count").eq("user_id", user!.id).order("click_count", { ascending: false }),
        supabase.from("link_clicks").select("id,created_at").eq("user_id", user!.id).gte("created_at", new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()),
      ]);
      return { links: linksRes.data ?? [], clicks: clicksRes.data ?? [] };
    },
  });
  if (isLoading || !data) return <Spinner />;

  const totalClicks = data.links.reduce((s, l) => s + (l.click_count ?? 0), 0);
  const last30 = data.clicks.length;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total Klik" value={totalClicks} />
        <Stat label="30 Hari Terakhir" value={last30} />
        <Stat label="Jumlah Link" value={data.links.length} />
      </div>

      <div className="glass-card rounded-2xl p-5">
        <h3 className="mb-3 font-display text-lg font-bold">Top Link</h3>
        <div className="space-y-2">
          {data.links.map((l) => (
            <div key={l.id} className="flex items-center justify-between rounded-xl bg-card/50 px-3 py-2 text-sm">
              <span className="truncate">{l.title}</span>
              <span className="font-display font-bold text-spider-red">{l.click_count}</span>
            </div>
          ))}
          {data.links.length === 0 && <div className="text-sm text-muted-foreground">Belum ada data.</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- helpers ---------------- */
function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-3xl font-black text-gradient-spider">{value}</div>
    </div>
  );
}

function Spinner() {
  return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-spider-red" /></div>;
}

function Field({ label, value, onChange, textarea, placeholder }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3}
          className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2 text-sm outline-none focus:border-spider-red" />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2 text-sm outline-none focus:border-spider-red" />
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-4 backdrop-blur-md sm:items-center" onClick={onClose}>
      <div className="glass-card w-full max-w-md space-y-3 rounded-3xl p-5 animate-[fade-up_0.25s_ease-out]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
