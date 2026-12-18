"use client";

import { useEffect, useRef, useState } from "react";
import { C, StarBurst } from "./zine";

const ROWS = [
  { key: "coffee", label: "COFFEES / WEEK", max: 14, save: 52 * 6, color: C.orange, unit: "☕" },
  { key: "meals", label: "MEALS OUT / WEEK", max: 10, save: 52 * 18, color: C.pink, unit: "🍔" },
  { key: "gym", label: "GYM VISITS / WEEK", max: 7, save: 52 * 12, color: C.cyan, unit: "🏋" },
  { key: "fun", label: "DAYS OUT / MONTH", max: 8, save: 12 * 45, color: C.violet, unit: "🎢" },
] as const;

type K = (typeof ROWS)[number]["key"];

function useTween(target: number) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    let raf = 0;
    const from = cur.current;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 700);
      const e = 1 - Math.pow(1 - k, 4);
      cur.current = from + (target - from) * e;
      setV(cur.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

export default function Savings() {
  const [vals, setVals] = useState<Record<K, number>>({ coffee: 5, meals: 3, gym: 3, fun: 2 });
  const total = ROWS.reduce((s, r) => s + vals[r.key] * r.save, 0);
  const shown = useTween(total);
  const equiv = [
    { t: `${Math.floor(total / 1450)} FLIGHTS HOME`, bg: C.cyan },
    { t: `${Math.floor(total / 22)} CHEESECAKES`, bg: C.pink },
    { t: `${(total / 2300).toFixed(1)} MONTHS OF RENT`, bg: C.orange },
  ];

  return (
    <section className="save-sec" id="save">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="kicker" data-reveal>
              ● 06 / the maths
            </div>
            <h2 className="display h-sec" data-reveal style={{ margin: "10px 0 0" }}>
              HOW MUCH
              <br />
              YOU&apos;D <span style={{ color: C.orange, WebkitTextStroke: "2.5px #111" }}>SAVE</span>
            </h2>
          </div>
          <p data-reveal>Slide in your habits. We&apos;ll do the uncomfortable maths on what being a student is actually costing you.</p>
        </div>

        <div className="save-grid">
          <div data-reveal>
            {ROWS.map((r) => {
              const p = (vals[r.key] / r.max) * 100;
              return (
                <div className="box slider-row" key={r.key}>
                  <div className="top">
                    <span className="display">{r.label}</span>
                    <span className="val">
                      {vals[r.key]} <span style={{ fontSize: 24 }}>{r.unit}</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    className="zine"
                    min={0}
                    max={r.max}
                    value={vals[r.key]}
                    aria-label={r.label}
                    data-cursor="SLIDE"
                    style={{ ["--p" as string]: `${p}%`, ["--fill" as string]: r.color }}
                    onChange={(e) => setVals((v) => ({ ...v, [r.key]: +e.target.value }))}
                  />
                </div>
              );
            })}
          </div>

          <div className="total-card" data-reveal style={{ ["--d" as string]: "120ms" }}>
            <div className="kicker" style={{ color: "#fff" }}>
              YOU&apos;D KEEP, PER YEAR
            </div>
            <div className="total-mid">
              <div className="amount">
                <span style={{ fontSize: "0.4em", verticalAlign: "0.9em", marginRight: 8 }}>AED</span>
                {Math.round(shown).toLocaleString("en-US")}
              </div>
              <div className="mono" style={{ fontSize: 14, opacity: 0.8, marginTop: 14 }}>
                based on avg. StudentVerse discounts. That&apos;s roughly…
              </div>
            </div>
            <div className="equiv">
              {equiv.map((e, i) => (
                <span key={i} className="sticker" style={{ background: e.bg, transform: `rotate(${[-4, 3, -2][i]}deg)` }}>
                  {e.t}
                </span>
              ))}
            </div>
            <div style={{ position: "absolute", right: -26, top: -34 }}>
              <StarBurst label={total > 15000 ? "BALLER" : total > 6000 ? "NICE" : "OK"} size={110} fontSize={total > 15000 ? 22 : 28} bg={C.pink} color="#fff" rotate={12} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
