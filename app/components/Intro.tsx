"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { C, StarBurst } from "./zine";

const STUDENT = "STUDENT".split("");
const VERSE: [string, string][] = [
  ["V", C.orange],
  ["E", C.pink],
  ["R", C.violet],
  ["S", C.blue],
  ["E", C.cyan],
];
// letters land from the middle of the word outwards (--o = distance from centre)
const LETTERS: [string, string | undefined][] = [...STUDENT.map((l): [string, undefined] => [l, undefined]), ...VERSE];
const MID = (LETTERS.length - 1) / 2;
const DEALS = ["COFFEE", "BURGERS", "GYMS", "WATERPARKS", "ROOMS", "DEALS"];
const STRIPES = [C.orange, C.pink, C.violet, C.blue, C.cyan];

/**
 * ~4s opening splash. The whole timeline is CSS, so it starts with the first
 * paint (before hydration); JS only removes it once the last stripe has wiped
 * away, and lets a click or key press skip it.
 */
export default function Intro() {
  const [state, setState] = useState<"playing" | "skipping" | "done">("playing");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (state === "done" || !el) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let alive = true;
    const finish = () => alive && setState("done");
    if (state === "playing") {
      // The CSS timeline began at first paint, possibly well before hydration:
      // wait for whatever is left of it (nothing, under reduced motion).
      const timeline = el.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
      Promise.all(timeline.map((a) => a.finished)).then(finish, () => {});
    }
    const skip = () => setState((s) => (s === "playing" ? "skipping" : s));
    addEventListener("keydown", skip);
    // safety net in case a finish never arrives (background tab etc.)
    const t = setTimeout(finish, state === "skipping" ? 600 : 5500);
    return () => {
      alive = false;
      document.body.style.overflow = prev;
      removeEventListener("keydown", skip);
      clearTimeout(t);
    };
  }, [state]);

  if (state === "done") return null;

  return (
    <div
      ref={root}
      className={`intro ${state === "skipping" ? "skip" : ""}`}
      aria-hidden
      data-cursor="SKIP"
      onPointerDown={() => setState("skipping")}
      onAnimationEnd={(e) => {
        if (e.animationName === "introSkip" && e.target === e.currentTarget) setState("done");
      }}
    >
      <div className="intro-stage">
        <div className="intro-logo">
          <Image src="/zine/logo.png" alt="" width={124} height={119} priority />
        </div>

        <div className="intro-mark">
          <h2 className="display intro-word">
            {LETTERS.map(([l, c], i) => (
              <span key={i} className="intro-letter" style={{ ["--o" as string]: Math.floor(Math.abs(i - MID)), color: c }}>
                {l}
              </span>
            ))}
          </h2>
          <div className="intro-burst">
            <StarBurst label="-25%" size={118} fontSize={34} bg={C.pink} color={C.white} rotate={0} spikes={16} />
          </div>
        </div>
        <span className="sticker intro-sticker">VOL.01 — THE CAMPUS ZINE</span>

        <div className="intro-load mono-b">
          <div className="intro-load-row">
            <span>LOADING</span>
            <span className="intro-ticker">
              <span>
                {DEALS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
            <span className="intro-pct" />
          </div>
          <div className="intro-bar">
            <span />
          </div>
        </div>
      </div>

      <div className="intro-wipe">
        {STRIPES.map((c, i) => (
          <span key={c} style={{ ["--i" as string]: i, background: c }} />
        ))}
      </div>
    </div>
  );
}
