"use client";

import { Fragment, useEffect, useRef } from "react";
import { C, Sparkle } from "./zine";

const A = ["-30% QAHWA LAB", "FREE DESSERT FRIDAYS", "AED 99 WAVE PARK", "2-FOR-1 GYM PASSES", "ROOMS IN BAITNA"];
const B = ["SCRATCH", "SPIN", "TEAR", "FLING", "SAVE", "REPEAT"];

function Row({ items, color, speed, rowRef }: { items: string[]; color: string; speed: number; rowRef: React.RefObject<HTMLDivElement | null> }) {
  const seq = [...items, ...items, ...items, ...items];
  return (
    <div className="marquee-row" ref={rowRef} data-speed={speed}>
      {[0, 1].map((k) => (
        <Fragment key={k}>
          {seq.map((t, i) => (
            <span className="marquee-item" key={`${k}-${i}`}>
              {t}
              <Sparkle size={34} color={i % 2 ? color : C.white} />
            </span>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

/** Two counter-scrolling bands that speed up / reverse with scroll velocity. */
export default function Marquee() {
  const r1 = useRef<HTMLDivElement>(null);
  const r2 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0,
      last = scrollY,
      vel = 0,
      dir = 1,
      x1 = 0,
      x2 = 0;
    const loop = () => {
      const d = scrollY - last;
      last = scrollY;
      if (d !== 0) dir = d > 0 ? 1 : -1;
      vel += (Math.abs(d) - vel) * 0.1;
      const base = reduce ? 0 : 1.1;
      const boost = Math.min(vel * 0.6, 22);
      x1 -= (base + boost) * dir;
      x2 += (base + boost) * dir;
      for (const [ref, x] of [
        [r1, x1],
        [r2, x2],
      ] as const) {
        const el = ref.current;
        if (!el) continue;
        const half = el.scrollWidth / 2;
        const wrapped = ((x % half) - half) % half;
        el.style.transform = `translate3d(${wrapped}px,0,0) skewX(${-Math.min(vel, 30) * 0.4 * dir}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="marquee" aria-label="Featured deals">
      <Row items={A} color={C.orange} speed={1} rowRef={r1} />
      <Row items={B} color={C.cyan} speed={-1} rowRef={r2} />
    </div>
  );
}
