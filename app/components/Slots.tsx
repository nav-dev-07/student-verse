"use client";

import { useRef, useState } from "react";
import { confetti } from "./confetti";
import { C, StarBurst } from "./zine";

const REELS = [
  { label: "WHERE", items: ["BRUNCH", "GALLERY", "WAVE PARK", "BOXING", "KARAOKE", "ROOFTOP", "ARCADE", "SUNSET YOGA"], color: C.orange },
  { label: "WITH", items: ["SOLO", "ROOMIES", "A DATE", "STUDY GANG", "WHOLE CLASS", "YOUR MUM"], color: C.cyan },
  { label: "BUDGET", items: ["AED 20", "AED 45", "AED 99", "FREE", "AED 150", "AED 5"], color: C.pink },
];
const REPS = 9;
const ITEM = 132;
const PIVOT = 165;

export default function Slots() {
  const strips = useRef<(HTMLDivElement | null)[]>([]);
  const pos = useRef([0, 0, 0]);
  const machine = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y0: number; d: number } | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string[] | null>(null);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    const picks = REELS.map((r) => (Math.random() * r.items.length) | 0);
    REELS.forEach((r, i) => {
      const el = strips.current[i];
      if (!el) return;
      const len = r.items.length;
      // snap back to an early repetition without animating, then spin far down the strip
      const start = (pos.current[i] % len) + len;
      el.style.transition = "none";
      el.style.transform = `translateY(${-start * ITEM}px)`;
      void el.offsetHeight;
      const target = len * (REPS - 2) + picks[i];
      const dur = 1500 + i * 550;
      el.style.transition = `transform ${dur}ms cubic-bezier(.15,.75,.25,1.04)`;
      el.style.transform = `translateY(${-target * ITEM}px)`;
      pos.current[i] = target;
    });
    setTimeout(() => {
      setSpinning(false);
      const words = REELS.map((r, i) => r.items[picks[i]]);
      setResult(words);
      const m = machine.current?.getBoundingClientRect();
      if (m) confetti(m.left + m.width / 2, m.top + m.height / 3, words[2] === "FREE" ? 110 : 40, words[2] === "FREE" ? 1.3 : 0.9);
    }, 1500 + 2 * 550 + 120);
  };

  const setLever = (d: number, animate: boolean) => {
    const k = knob.current,
      s = stick.current;
    if (!k || !s) return;
    const tr = animate ? "transform .5s cubic-bezier(.3,1.7,.5,1), top .5s cubic-bezier(.3,1.7,.5,1), height .5s cubic-bezier(.3,1.7,.5,1)" : "none";
    k.style.transition = tr;
    s.style.transition = tr;
    k.style.transform = `translateY(${d}px)`;
    const kc = 23 + d;
    s.style.top = `${Math.min(kc, PIVOT)}px`;
    s.style.height = `${Math.max(8, Math.abs(kc - PIVOT))}px`;
  };

  return (
    <section className="slots-sec" id="spin">
      <div className="wrap" style={{ position: "relative" }}>
        <div className="sec-head">
          <div>
            <div className="kicker" data-reveal>
              ● 04 / indecision cure
            </div>
            <h2 className="display h-sec" data-reveal style={{ margin: "10px 0 0" }}>
              CAN&apos;T DECIDE?
              <br />
              <span style={{ color: C.orange }}>PULL THE LEVER.</span>
            </h2>
          </div>
          <p data-reveal style={{ color: "#fff" }}>
            Three reels, a lot of terrible ideas, and a few great ones. Drag the pink knob down (or smash SPIN) and let fate plan your weekend.
          </p>
        </div>

        <div className="machine-wrap" data-reveal>
          <div className={`machine ${spinning ? "spinning" : ""}`} ref={machine}>
            <div className="machine-top">
              <div className="display">FATE-O-MATIC 3000</div>
              <div className="bulbs" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>
            <div className="reels">
              {REELS.map((r, i) => (
                <div className="reel" key={r.label}>
                  <span className="reel-label">{r.label}</span>
                  <div className="reel-strip" ref={(el) => void (strips.current[i] = el)}>
                    {Array.from({ length: REPS }, (_, k) =>
                      r.items.map((it, j) => (
                        <div className="reel-item" key={`${k}-${j}`} style={{ color: j % 2 ? C.ink : r.color === C.cyan ? C.blue : r.color }}>
                          {it}
                        </div>
                      )),
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="machine-bottom">
              <div className="result" aria-live="polite">
                {spinning ? "SPINNING… FATE IS THINKING" : result ? `→ ${result[0]} with ${result[1]} for ${result[2]}. Orbit approves.` : "← waiting for a brave soul"}
              </div>
              <button className="btn press shadow-white" onClick={spin} disabled={spinning} data-cursor="SPIN!">
                SPIN
              </button>
            </div>
            {result?.[2] === "FREE" && (
              <div style={{ position: "absolute", right: -30, top: -40 }}>
                <StarBurst label="JACKPOT" size={130} fontSize={22} bg={C.cyan} rotate={12} />
              </div>
            )}
          </div>

          <div className="lever" aria-hidden>
            <div className="lever-base" />
            <div className="lever-track" />
            <div className="lever-stick" ref={stick} style={{ top: 23, height: PIVOT - 23 }} />
            <div
              className="lever-knob"
              ref={knob}
              data-cursor="PULL"
              onPointerDown={(e) => {
                if (spinning) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { y0: e.clientY, d: 0 };
              }}
              onPointerMove={(e) => {
                if (!drag.current) return;
                const d = Math.max(0, Math.min(250, e.clientY - drag.current.y0));
                drag.current.d = d;
                setLever(d, false);
              }}
              onPointerUp={() => {
                if (!drag.current) return;
                const pulled = drag.current.d > 150;
                drag.current = null;
                setLever(0, true);
                if (pulled) spin();
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
