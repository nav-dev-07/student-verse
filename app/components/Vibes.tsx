"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { C, StarBurst } from "./zine";

const ink = { stroke: "#111", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const ICONS: Record<string, React.ReactNode> = {
  dine: (
    <svg viewBox="0 0 100 100" className="icon" aria-hidden>
      <circle cx="54" cy="56" r="34" fill="#fff" {...ink} />
      <circle cx="54" cy="56" r="22" fill="none" {...ink} strokeDasharray="5 6" />
      <path d="M14 14 v30 M8 14 v14 a6 6 0 0 0 12 0 v-14 M14 44 v46" fill="none" {...ink} />
      <path d="M90 12 c-10 6 -10 26 0 30 v48" fill="#fff" {...ink} />
    </svg>
  ),
  online: (
    <svg viewBox="0 0 100 100" className="icon" aria-hidden>
      <rect x="10" y="20" width="80" height="56" rx="8" fill="#fff" {...ink} />
      <path d="M10 34 h80" {...ink} />
      <circle cx="20" cy="27" r="2.5" fill="#111" />
      <circle cx="29" cy="27" r="2.5" fill="#111" />
      <path d="M44 46 l20 12 -9 3 6 11 -5 3 -6 -11 -7 6 z" fill={C.pink} {...ink} />
    </svg>
  ),
  attractions: (
    <svg viewBox="0 0 100 100" className="icon" aria-hidden>
      <path d="M8 30 h84 v12 a8 8 0 0 0 0 16 v12 h-84 v-12 a8 8 0 0 0 0 -16 z" fill="#fff" {...ink} />
      <path d="M64 30 v40" {...ink} strokeDasharray="4 5" />
      <path d="M34 40 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill={C.orange} {...ink} strokeWidth={2.5} />
    </svg>
  ),
  baitna: (
    <svg viewBox="0 0 100 100" className="icon" aria-hidden>
      <path d="M12 48 L50 14 L88 48 V88 H12 Z" fill="#fff" {...ink} />
      <rect x="40" y="58" width="20" height="30" fill={C.cyan} {...ink} />
      <rect x="22" y="52" width="12" height="12" fill={C.orange} {...ink} />
      <rect x="66" y="52" width="12" height="12" fill={C.orange} {...ink} />
    </svg>
  ),
};

const TILES = [
  { key: "dine", label: "DINE-OUT", bg: C.orange, color: C.ink, n: "01", count: "214 DEALS", img: "/zine/qahwa-lab.jpg", deal: "QAHWA LAB", sub: "Specialty coffee · JLT", off: "-30%", burst: C.pink },
  { key: "online", label: "ONLINE DEALS", bg: C.cyan, color: C.ink, n: "02", count: "98 CODES", img: "/zine/yoga-mat.jpg", deal: "FLOW STUDIO", sub: "Yoga mats + kit · online", off: "-40%", burst: C.orange },
  { key: "attractions", label: "ATTRACTIONS", bg: C.violet, color: C.white, n: "03", count: "36 PASSES", img: "/zine/waterpark.jpg", deal: "WAVE PARK", sub: "Day pass · Sat & Sun", off: "AED 99", burst: C.cyan },
  { key: "baitna", label: "BAITNA", bg: C.pink, color: C.ink, n: "04", count: "52 ROOMS", img: "/zine/boxing-bag.jpg", deal: "THE LOFT GYM", sub: "Student unit + gym access", off: "-20%", burst: C.orange },
];

// Labels are all 60px tall and on one line. A label too wide for its tile may run
// into the tile's right padding (stopping RIGHT_GAP from the edge) and is squeezed
// sideways only by what's still left over. Each label's width in Anton per 1px of
// font size (at the label's tighter tracking) gives the first paint, for a
// 286px-wide tile face; after that it's measured live.
const LABEL_FIT: Record<string, number> = { "DINE-OUT": 3.29, "ONLINE DEALS": 4.88, ATTRACTIONS: 4.66, BAITNA: 2.55 };
const LABEL_PX = 60;
const RIGHT_GAP = 8;
const squeeze = (room: number, natural: number) => Math.min(1, room / natural);
const firstSqueeze = (label: string) => squeeze(286 - 22 - RIGHT_GAP, LABEL_PX * (LABEL_FIT[label] ?? 5));

export default function Vibes() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const burger = useRef<HTMLImageElement>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);

  // squeeze each label sideways just enough to fit its tile on one line
  useEffect(() => {
    const fit = () => {
      for (const el of labels.current) {
        const face = el?.parentElement;
        if (!el || !face) continue;
        const room = face.clientWidth - parseFloat(getComputedStyle(face).paddingLeft) - RIGHT_GAP;
        const sx = squeeze(room, el.offsetWidth);
        el.style.transform = sx < 1 ? `scaleX(${sx.toFixed(4)})` : "none";
      }
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    labels.current.forEach((el) => el?.parentElement && ro.observe(el.parentElement));
    return () => ro.disconnect();
  }, []);

  // burger spins with scroll
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (burger.current) burger.current.style.transform = `rotate(${scrollY * 0.12}deg)`;
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  const tilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${py * -12}deg) rotateY(${px * 14}deg) translateY(-6px)`;
  };
  const untilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <section className="vibes" id="vibes">
      <Image ref={burger} src="/zine/zine-burger.webp" alt="" width={1254} height={1254} className="burger-float" />
      <div className="wrap" style={{ position: "relative" }}>
        <div className="sec-head vibes-head">
          <div data-reveal>
            <div className="kicker">● 01 / pick your vibe</div>
            <h2 className="display h-sec" style={{ margin: "10px 0 0" }}>
              WHAT ARE WE
              <br />
              DOING <span style={{ color: C.pink }}>TONIGHT?</span>
            </h2>
          </div>
          <p data-reveal style={{ ["--d" as string]: "120ms" }}>
            Four doors into the city. Tap a tile to flip it and see today&apos;s loudest deal behind it.
          </p>
        </div>

        <div className="tiles">
          {TILES.map((t, i) => (
            <div key={t.key} data-reveal style={{ ["--d" as string]: `${i * 90}ms`, ["--rr" as string]: `${i % 2 ? 3 : -3}deg` }}>
              <button
                className={`tile ${flipped[t.key] ? "flipped" : ""}`}
                style={{ width: "100%", transition: "transform .2s ease-out", transformStyle: "preserve-3d" }}
                data-cursor={flipped[t.key] ? "BACK" : "FLIP"}
                onPointerMove={tilt}
                onPointerLeave={untilt}
                onClick={() => setFlipped((f) => ({ ...f, [t.key]: !f[t.key] }))}
                aria-pressed={!!flipped[t.key]}
                aria-label={`${t.label}: ${flipped[t.key] ? `${t.deal} ${t.off}` : "flip to see deal"}`}
              >
                <div className="tile-inner">
                  <div className="tile-face tile-front" style={{ background: t.bg, color: t.color }}>
                    <div className="num">
                      <span>{t.n}</span>
                      <span>{t.count}</span>
                    </div>
                    {ICONS[t.key]}
                    <div
                      className="display tile-label"
                      ref={(el) => void (labels.current[i] = el)}
                      style={{ transform: `scaleX(${firstSqueeze(t.label).toFixed(4)})` }}
                    >
                      {t.label}
                    </div>
                  </div>
                  <div className="tile-face tile-back">
                    <div className="ph">
                      <Image src={t.img} alt="" fill sizes="300px" />
                      <div className="burst-pos">
                        <StarBurst label={t.off} size={92} fontSize={t.off.length > 4 ? 18 : 24} bg={t.burst} rotate={-12} />
                      </div>
                    </div>
                    <div className="body">
                      <div className="display">{t.deal}</div>
                      <div className="mono">{t.sub}</div>
                      <div className="tap">TAP TO FLIP BACK ↺</div>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
