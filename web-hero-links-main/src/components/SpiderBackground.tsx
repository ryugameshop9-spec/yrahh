export function SpiderBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-hero">
      {/* Web pattern overlay */}
      <div className="absolute inset-0 opacity-40 web-pattern animate-[web-drift_40s_linear_infinite]" />

      {/* Floating glowing orbs */}
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-spider-red/30 blur-[120px] animate-[float_8s_ease-in-out_infinite]" />
      <div className="absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-spider-blue/30 blur-[140px] animate-[float_10s_ease-in-out_infinite]" />
      <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-spider-red/20 blur-[100px] animate-[float_12s_ease-in-out_infinite]" />

      {/* Large faint spider web SVG */}
      <svg
        className="absolute -right-40 -top-40 h-[40rem] w-[40rem] opacity-[0.07]"
        viewBox="0 0 400 400"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.6"
      >
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * Math.PI * 2) / 12;
          return (
            <line
              key={i}
              x1="200"
              y1="200"
              x2={200 + Math.cos(angle) * 200}
              y2={200 + Math.sin(angle) * 200}
            />
          );
        })}
        {[40, 80, 120, 160, 200].map((r) => (
          <polygon
            key={r}
            points={Array.from({ length: 12 })
              .map((_, i) => {
                const a = (i * Math.PI * 2) / 12;
                return `${200 + Math.cos(a) * r},${200 + Math.sin(a) * r}`;
              })
              .join(" ")}
          />
        ))}
      </svg>
    </div>
  );
}
