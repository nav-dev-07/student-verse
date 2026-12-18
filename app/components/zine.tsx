import type { CSSProperties, ReactNode } from "react";

export const C = {
  orange: "#FF9614",
  cup: "#FE890A",
  pink: "#FF0294",
  pinkSoft: "#FFC6E6",
  cyan: "#04CDFF",
  dcyan: "#00CDFD",
  blue: "#0473FE",
  violet: "#8007E3",
  ink: "#111111",
  paper: "#F5F4F0",
  white: "#FFFFFF",
  lblue: "#BFE6FF",
};

/** Spiky starburst sticker — same geometry as the mockup kit's StarBurst. */
export function StarBurst({
  label,
  size = 84,
  bg = C.orange,
  color = C.ink,
  fontSize = 22,
  rotate = -10,
  spikes = 14,
  style,
  className,
}: {
  label?: ReactNode;
  size?: number;
  bg?: string;
  color?: string;
  fontSize?: number;
  rotate?: number;
  spikes?: number;
  style?: CSSProperties;
  className?: string;
}) {
  const c = size / 2;
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? c - 2 : c * 0.76;
    const a = (Math.PI * i) / spikes;
    pts.push(`${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`);
  }
  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        position: "relative",
        display: "grid",
        placeItems: "center",
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polygon points={pts.join(" ")} fill={bg} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
      {label != null && (
        <span className="display" style={{ position: "relative", fontSize, color, lineHeight: 1, textAlign: "center" }}>
          {label}
        </span>
      )}
    </div>
  );
}

/** The little three-line "action" burst from the mockup. */
export function Burst({ color = C.ink, rotate = 0, scale = 1, style }: { color?: string; rotate?: number; scale?: number; style?: CSSProperties }) {
  return (
    <svg
      width={34 * scale}
      height={26 * scale}
      viewBox="0 0 34 26"
      style={{ transform: `rotate(${rotate}deg)`, overflow: "visible", ...style }}
      aria-hidden
    >
      <g stroke={color} strokeWidth={3.4} strokeLinecap="round">
        <line x1="5" y1="25" x2="-2" y2="13" />
        <line x1="17" y1="25" x2="17" y2="3" />
        <line x1="29" y1="25" x2="36" y2="13" />
      </g>
    </svg>
  );
}

/** Zigzag colour band used at the bottom of the mockup screens. */
export function Zigzag({ color, height = 110, flip = false }: { color: string; height?: number; flip?: boolean }) {
  const w = 400;
  const p = `0,${height} 0,${height * 0.35} ${w * 0.45},${height * 0.7} ${w * 0.5},${height * 0.4} ${w},0 ${w},${height}`;
  return (
    <svg
      className="zigzag"
      viewBox={`0 0 ${w} ${height}`}
      preserveAspectRatio="none"
      height={height}
      style={flip ? { top: -1, bottom: "auto", transform: "scaleY(-1)" } : undefined}
      aria-hidden
    >
      <polygon points={p} fill={color} />
    </svg>
  );
}

/** Small four-point sparkle used in the marquee. */
export function Sparkle({ size = 34, color = C.orange }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path
        d="M20 1 C22 14 26 18 39 20 C26 22 22 26 20 39 C18 26 14 22 1 20 C14 18 18 14 20 1 Z"
        fill={color}
        stroke="#111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Deterministic PRNG so decorative "random" bits render identically on server + client. */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
