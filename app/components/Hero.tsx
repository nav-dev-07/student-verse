"use client";

import Image from "next/image";
import { useRef } from "react";
import Draggable from "./Draggable";
import { Slapped, useSlaps } from "./Slaps";
import { Burst, C, StarBurst, Zigzag } from "./zine";

const LINES: { words: { t: string; outline?: boolean }[]; d: number }[] = [
  { words: [{ t: "DEALS" }], d: 120 },
  { words: [{ t: "BUILT" }, { t: "FOR", outline: true }], d: 260 },
  { words: [{ t: "STUDENTS" }], d: 400 },
];

export default function Hero() {
  const art = useRef<HTMLDivElement>(null);
  const { slaps, slap, clear } = useSlaps(25);

  const onMove = (e: React.PointerEvent) => {
    if (!art.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width - 0.5;
    const my = (e.clientY - r.top) / r.height - 0.5;
    art.current.style.transform = `translate(${mx * -40}px, ${my * -30}px) rotate(${mx * 6}deg)`;
  };

  return (
    <section className="hero" onPointerMove={onMove} data-drag-bounds>
      <div className="wrap">
        <div className="hero-grid">
          <div style={{ position: "relative", zIndex: 6 }}>
            <span className="sticker" style={{ background: C.white, fontSize: 18, transform: "rotate(-4deg)" }}>
              VOL.01 — THE CAMPUS ZINE
            </span>
            <h1 className="display">
              {LINES.map((l, i) => (
                <span className="line" key={i}>
                  <span style={{ ["--d" as string]: `${l.d}ms` }}>
                    {l.words.map((w, j) => (
                      <span key={j}>
                        {j > 0 && " "}
                        <span className={`word ${w.outline ? "outline-word" : ""}`}>{w.t}</span>
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </h1>
            <p className="hero-sub">
              Coffee, burgers, gyms, waterparks and rooms to rent — every student discount in the city, in one very loud app.
            </p>
            <div className="hero-cta">
              <a href="#scratch" className="btn press shadow-white" data-cursor="LUCK?">
                TRY YOUR LUCK →
              </a>
              <a href="#vibes" className="btn light press" data-cursor="GO">
                SEE DEALS ↓
              </a>
            </div>
          </div>

          <div className="hero-art">
            <div className="cup">
              <div ref={art} style={{ transition: "transform .25s ease-out", width: "100%", display: "grid", placeItems: "center" }}>
                <div className="cup-inner">
                  <Image src="/zine/zine-cup.jpg" alt="Takeaway coffee cup" width={1199} height={1308} priority />
                </div>
              </div>
            </div>
            {/* click around the cup to slap stickers on the page */}
            <div className="hero-slap" onPointerDown={slap} data-cursor="SLAP!" />
            <Slapped slaps={slaps} />
            {slaps.length > 0 && (
              <button className="chip press hero-peel" onClick={clear} data-cursor="PEEL">
                PEEL ALL ({slaps.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* fling-able sticker layer */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 7 }}>
        <Draggable x="74%" y="24%" mx="44%" my="58%" r={-12}>
          <StarBurst label="-25%" size={160} fontSize={44} bg={C.white} rotate={0} />
        </Draggable>
        <Draggable x="60%" y="66%" mx="6%" my="86%" r={-8}>
          <span className="sticker" style={{ background: C.pink, color: C.white, fontSize: 30 }}>
            STUDENTS ONLY
          </span>
        </Draggable>
        <Draggable x="86%" y="44%" mx="58%" my="80%" r={9}>
          <span className="sticker" style={{ background: C.cyan, fontSize: 26 }}>
            NO CAP ✦
          </span>
        </Draggable>
        <Draggable x="52%" y="12%" mx="4%" my="60%" r={10}>
          <StarBurst label="AED 99" size={110} fontSize={24} bg={C.pink} color={C.white} rotate={0} spikes={18} />
        </Draggable>
        <Draggable x="88%" y="9%" mx="6%" my="71%" r={-6}>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: "50%",
              background: C.ink,
              border: "3px solid #111",
              display: "grid",
              placeItems: "center",
              boxShadow: "4px 4px 0 #fff",
            }}
          >
            <Image src="/zine/logo.png" alt="" width={58} height={56} />
          </div>
        </Draggable>
        <div className="hide-sm" style={{ position: "absolute", left: "70%", top: "20%" }}>
          <Burst rotate={-30} scale={1.6} />
        </div>
      </div>

      <div className="hint">psst — fling the stickers, or click around the coffee ↗</div>
      <Zigzag color="var(--page)" height={120} />
    </section>
  );
}
