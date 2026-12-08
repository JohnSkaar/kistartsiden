/**
 * Hvert prosjekt får sitt eget «stjernebilde», generert fra slugen.
 * Ingen opplastede bilder betyr ingen bilder å moderere, og gjenkjennelige kort.
 */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const PALETTES = [
  ["#0c1322", "#142238", "#FFB25C", "#5EF0C8"],
  ["#0b1020", "#1c2d47", "#F29C94", "#FFB25C"],
  ["#081418", "#0f2a2e", "#5EF0C8", "#F3EFE6"],
  ["#120f1f", "#251d3b", "#FFB25C", "#F29C94"],
];

export function ProjectCover({ seed, className = "" }: { seed: string; className?: string }) {
  const r = rng(seed);
  const [bg1, bg2, light, line] = PALETTES[Math.floor(r() * PALETTES.length)];
  const count = 7 + Math.floor(r() * 6);
  const pts = Array.from({ length: count }, () => ({ x: 20 + r() * 360, y: 30 + r() * 170, s: 1.2 + r() * 2.8 }));
  const edges: [number, number][] = [];
  pts.forEach((p, i) => {
    let best = -1;
    let bestD = Infinity;
    pts.forEach((q, j) => {
      if (j === i) return;
      const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    });
    if (best >= 0) edges.push([i, best]);
  });
  const id = `g-${seed.replace(/[^a-z0-9]/gi, "").slice(0, 24)}`;
  return (
    <svg viewBox="0 0 400 250" className={className} role="img" aria-label="Generert omslag" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bg1} />
          <stop offset="1" stopColor={bg2} />
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill={`url(#${id})`} />
      <path d={`M0 ${190 + r() * 20} Q 120 ${150 + r() * 30} 200 ${185} T 400 ${170 + r() * 30} V250 H0Z`} fill="#000" opacity="0.35" />
      {edges.map(([a, b], i) => (
        <line key={i} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke={line} strokeOpacity="0.45" strokeWidth="0.8" />
      ))}
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={p.s * 3.2} fill={light} opacity="0.12" />
          <circle cx={p.x} cy={p.y} r={p.s} fill={light} />
        </g>
      ))}
    </svg>
  );
}
