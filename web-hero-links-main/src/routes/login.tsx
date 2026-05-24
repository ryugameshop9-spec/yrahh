import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/use-auth";
import { SpiderBackground } from "@/components/SpiderBackground";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — SpiderBio" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/admin" });
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
            data: { username: username.trim().toLowerCase() || undefined },
          },
        });
        if (error) throw error;
        toast.success("Akun dibuat! Silakan login.");
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Selamat datang kembali, Hero!");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Gagal");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setBusy(true);
    try {
      await lovable.auth.signInWithOAuth("google", {
        redirect_uri: `${window.location.origin}/admin`,
      });
    } catch (err: any) {
      toast.error(err.message ?? "Gagal login Google");
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      <SpiderBackground />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
        <Link to="/" className="mb-6 text-center font-display text-2xl font-black tracking-widest">
          <span className="text-gradient-spider">SPIDERBIO</span>
        </Link>

        <div className="glass-card rounded-3xl p-6 animate-[fade-up_0.5s_ease-out]">
          <h1 className="font-display text-2xl font-bold">
            {mode === "login" ? "Masuk Sarang" : "Bergabung dengan Spider-Verse"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "login" ? "Kelola halaman bio kamu." : "Buat halaman link bio dalam 30 detik."}
          </p>

          <button
            onClick={handleGoogle}
            disabled={busy}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card px-4 py-3 text-sm font-semibold transition hover:border-spider-blue/50 hover:glow-blue disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#fff" d="M21.35 11.1h-9.17v2.96h5.27c-.24 1.42-1.69 4.16-5.27 4.16-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.43l2.53-2.43C16.91 3.96 14.78 3 12.18 3 6.97 3 2.76 7.21 2.76 12.37s4.21 9.37 9.42 9.37c5.43 0 9.04-3.82 9.04-9.19 0-.62-.07-1.09-.17-1.45z"/></svg>
            Lanjut dengan Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> atau <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "signup" && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Username</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  pattern="[a-z0-9_]+"
                  minLength={3}
                  maxLength={30}
                  placeholder="spiderhero"
                  className="mt-1 w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm outline-none transition focus:border-spider-red"
                />
              </div>
            )}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm outline-none transition focus:border-spider-red"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm outline-none transition focus:border-spider-red"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-spider px-4 py-3 font-display font-bold uppercase tracking-wider glow-red transition hover:scale-[1.02] disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "login" ? "Masuk" : "Daftar"}
            </button>
          </form>

          <button
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="mt-4 w-full text-center text-xs text-muted-foreground hover:text-foreground"
          >
            {mode === "login" ? "Belum punya akun? Daftar →" : "Sudah punya akun? Masuk →"}
          </button>
        </div>
      </div>
    </div>
  );
}
