import type { LucideIcon } from "lucide-react";

interface LinkButtonProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  href: string;
  variant?: "red" | "blue" | "glass";
}

export function LinkButton({ icon: Icon, title, subtitle, href, variant = "glass" }: LinkButtonProps) {
  const variantClass =
    variant === "red"
      ? "bg-gradient-to-r from-spider-red/90 to-spider-red/60 hover:glow-red border-spider-red/40"
      : variant === "blue"
        ? "bg-gradient-to-r from-spider-blue/90 to-spider-blue/60 hover:glow-blue border-spider-blue/40"
        : "glass-card hover:border-spider-red/50 hover:glow-red";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex items-center gap-4 rounded-2xl border px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] ${variantClass}`}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background/40 backdrop-blur transition-transform group-hover:scale-110 group-hover:rotate-3">
        <Icon className="h-5 w-5 text-foreground" />
      </div>
      <div className="flex-1 text-left">
        <div className="font-display text-base font-semibold tracking-wide text-foreground">{title}</div>
        {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
      </div>
      <div className="text-foreground/40 transition-all group-hover:translate-x-1 group-hover:text-foreground">→</div>
    </a>
  );
}
