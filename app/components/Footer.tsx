"use client";

import { Slapped, useSlaps } from "./Slaps";
import { C } from "./zine";

const WORD = "STUDENTVERSE";
const HOVER = [C.orange, C.pink, C.cyan, C.violet, C.blue];

export default function Footer() {
  const { slaps, slap, clear } = useSlaps();

  return (
    <footer className="footer" id="footer">
      <div className="slap-zone" onPointerDown={slap} data-cursor="SLAP!" />
      <Slapped slaps={slaps} />

      <div className="wrap" style={{ position: "relative", zIndex: 3, pointerEvents: "none" }}>
        <div className="kicker" style={{ color: C.orange }}>
          ● 07 / the back cover
        </div>
        <h2 className="display h-sec" style={{ margin: "10px 0 18px", color: "#fff" }}>
          GET THE APP.
          <br />
          <span style={{ color: C.pink }}>SLAP SOME STICKERS.</span>
        </h2>
        <p className="mono" style={{ fontSize: 14, maxWidth: 520, lineHeight: 1.6, opacity: 0.8 }}>
          Click anywhere on this black page to slap a sticker on it. It&apos;s the back cover of a zine, so make a mess.
          {slaps.length > 0 && ` (${slaps.length} slapped)`}
        </p>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 26, pointerEvents: "auto" }}>
          <a href="#" className="btn light press" style={{ boxShadow: `4px 4px 0 ${C.orange}` }} data-cursor="iOS">
            ↓ APP STORE
          </a>
          <a href="#" className="btn light press" style={{ boxShadow: `4px 4px 0 ${C.cyan}` }} data-cursor="ANDROID">
            ▶ GOOGLE PLAY
          </a>
          {slaps.length > 0 && (
            <button className="btn press" style={{ background: C.pink, borderColor: "#fff", boxShadow: "4px 4px 0 #fff" }} onClick={clear} data-cursor="CLEAN">
              PEEL ALL
            </button>
          )}
        </div>
      </div>

      <div className="giant" aria-label="StudentVerse" style={{ pointerEvents: "none" }}>
        {WORD.split("").map((ch, i) => (
          <span key={i} style={{ pointerEvents: "auto", ["--c" as string]: HOVER[i % HOVER.length] }} onPointerEnter={(e) => (e.currentTarget.style.color = HOVER[i % HOVER.length])} onPointerLeave={(e) => (e.currentTarget.style.color = "")}>
            {ch}
          </span>
        ))}
      </div>

      <div className="wrap foot-row">
        <span>© 2026 STUDENTVERSE</span>
        <span>MADE BY NAVNISHA ✦</span>
      </div>
    </footer>
  );
}
