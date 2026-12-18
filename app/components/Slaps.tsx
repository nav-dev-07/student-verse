"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { C, StarBurst } from "./zine";

export type Slap = { id: number; x: number; y: number; r: number; k: number };

export const STICKERS: (() => React.ReactNode)[] = [
  () => <StarBurst label="-50%" size={110} fontSize={28} bg={C.orange} rotate={0} />,
  () => (
    <span className="sticker" style={{ background: C.pink, color: "#fff", fontSize: 32 }}>
      STUDENT MODE
    </span>
  ),
  () => <StarBurst label="FREE" size={96} fontSize={24} bg={C.cyan} rotate={0} spikes={18} />,
  () => (
    <span className="sticker" style={{ background: C.white, fontSize: 28 }}>
      BROKE BUT ICONIC
    </span>
  ),
  () => (
    <div style={{ width: 90, height: 90, borderRadius: "50%", background: C.white, border: "3px solid #111", display: "grid", placeItems: "center" }}>
      <Image src="/zine/logo.png" alt="" width={62} height={60} />
    </div>
  ),
  () => (
    <span className="sticker" style={{ background: C.violet, color: "#fff", fontSize: 30 }}>
      NO CAP ✦
    </span>
  ),
  () => <StarBurst label="AED 5" size={100} fontSize={22} bg={C.pink} color="#fff" rotate={0} spikes={10} />,
  () => (
    <span className="sticker" style={{ background: C.orange, fontSize: 30 }}>
      DEAL OR NO DEAL
    </span>
  ),
];

/** Click-to-slap state: call `slap` from a pointerdown on the zone the stickers land in. */
export function useSlaps(max = 40, pool: number[] = STICKERS.map((_, i) => i)) {
  const [slaps, setSlaps] = useState<Slap[]>([]);
  const id = useRef(0);
  const last = useRef(-1);
  const slap = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    // never the same sticker twice in a row
    let k = pool[(Math.random() * pool.length) | 0];
    if (k === last.current && pool.length > 1) k = pool[(pool.indexOf(k) + 1 + ((Math.random() * (pool.length - 1)) | 0)) % pool.length];
    last.current = k;
    const s: Slap = {
      id: id.current++,
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      r: (Math.random() - 0.5) * 50,
      k,
    };
    setSlaps((v) => [...v.slice(-(max - 1)), s]);
  };
  return { slaps, slap, clear: () => setSlaps([]) };
}

export function Slapped({ slaps }: { slaps: Slap[] }) {
  return (
    <>
      {slaps.map((s) => (
        <div key={s.id} className="slapped" style={{ left: s.x, top: s.y, ["--r" as string]: `${s.r}deg` }}>
          {STICKERS[s.k]()}
        </div>
      ))}
    </>
  );
}
