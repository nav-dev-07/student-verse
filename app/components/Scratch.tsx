"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { confetti } from "./confetti";
import { C, StarBurst } from "./zine";

const PRIZES = [
  { img: "/zine/cappuccino.jpg", name: "QAHWA LAB", what: "30% off any coffee", off: "-30%", code: "SV-QAHWA-30", bg: C.orange },
  { img: "/zine/cheesecake.jpg", name: "SUGAR RUSH", what: "Free cheesecake slice", off: "FREE", code: "SV-SWEET-00", bg: C.cyan },
  { img: "/zine/green-bowl.jpg", name: "GREEN BOWL", what: "2-for-1 lunch bowls", off: "2 FOR 1", code: "SV-BOWL-241", bg: C.pink },
  { img: "/zine/riwaq-gallery.jpg", name: "RIWAQ GALLERY", what: "Entry for AED 20", off: "AED 20", code: "SV-ART-020", bg: C.lblue },
];

const BRUSH = 46;

export default function Scratch() {
  const card = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const [idx, setIdx] = useState(0);
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const prize = PRIZES[idx % PRIZES.length];

  const paint = useCallback(() => {
    const c = cvs.current;
    if (!c) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const { width: w, height: h } = c.getBoundingClientRect();
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = "source-over";

    g.fillStyle = C.ink;
    g.fillRect(0, 0, w, h);
    // halftone that fades across the card
    for (let y = 0; y < h + 14; y += 14) {
      for (let x = (y / 14) % 2 ? 7 : 0; x < w + 14; x += 14) {
        const t = x / w;
        g.fillStyle = t < 0.5 ? C.orange : C.pink;
        g.beginPath();
        g.arc(x, y, 1 + 2.6 * Math.abs(Math.sin(t * Math.PI + y / 60)), 0, Math.PI * 2);
        g.fill();
      }
    }
    const display = getComputedStyle(document.documentElement).getPropertyValue("--font-anton").trim() || "Impact";
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-space-mono").trim() || "monospace";

    // centre sticker
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(-0.07);
    const fs = Math.max(34, w * 0.1);
    g.font = `${fs}px ${display}`;
    const label = "SCRATCH ME";
    const tw = g.measureText(label).width + 36;
    const th = fs * 1.35;
    g.fillStyle = C.ink;
    g.fillRect(-tw / 2 + 6, -th / 2 + 6, tw, th);
    g.fillStyle = C.white;
    g.strokeStyle = C.ink;
    g.lineWidth = 3;
    g.fillRect(-tw / 2, -th / 2, tw, th);
    g.strokeRect(-tw / 2, -th / 2, tw, th);
    g.fillStyle = C.ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 0, 2);
    g.restore();

    g.font = `700 12px ${mono}`;
    g.fillStyle = C.white;
    g.textAlign = "left";
    g.fillText("STUDENT LUCK CARD", 18, 28);
    g.textAlign = "right";
    g.fillText(`№ 00${42 + idx}`, w - 18, h - 20);
  }, [idx]);

  useEffect(() => {
    paint();
    document.fonts?.ready.then(() => !doneRef.current && paint());
    const ro = new ResizeObserver(() => !doneRef.current && paint());
    if (cvs.current) ro.observe(cvs.current);
    return () => ro.disconnect();
  }, [paint]);

  const measure = () => {
    if (doneRef.current) return;
    const c = cvs.current!;
    const g = c.getContext("2d")!;
    const { data } = g.getImageData(0, 0, c.width, c.height);
    let clear = 0,
      total = 0;
    const step = 4 * 12;
    for (let i = 3; i < data.length; i += step) {
      total++;
      if (data[i] < 40) clear++;
    }
    const p = clear / total;
    setPct(p);
    if (p > 0.55) {
      doneRef.current = true;
      setDone(true);
      setPct(1);
      const r = card.current!.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2, 70, 1.1);
    }
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (doneRef.current) return;
    if (e.pointerType === "mouse" && e.buttons !== 1) {
      last.current = null;
      return;
    }
    const c = cvs.current!;
    const r = c.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const g = c.getContext("2d")!;
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = BRUSH;
    g.beginPath();
    const p = last.current ?? { x: x - 0.1, y };
    g.moveTo(p.x, p.y);
    g.lineTo(x, y);
    g.stroke();
    last.current = { x, y };
    if (++moves.current % 8 === 0) measure();
  };

  const reset = () => {
    doneRef.current = false;
    setDone(false);
    setPct(0);
    moves.current = 0;
    last.current = null;
    setIdx((i) => i + 1);
  };

  return (
    <section className="scratch-sec" id="scratch">
      <div className="wrap scratch-grid">
        <div>
          <div className="kicker" data-reveal>
            ● 02 / daily luck
          </div>
          <h2 className="display h-sec" data-reveal style={{ margin: "10px 0 18px" }}>
            SCRATCH
            <br />
            <span style={{ color: C.white, WebkitTextStroke: "2.5px #111" }}>YOUR</span> LUCK
          </h2>
          <p data-reveal style={{ fontSize: 18, lineHeight: 1.5, maxWidth: 440, fontWeight: 500 }}>
            One free card a day. Scratch the ink off with your mouse or finger. Every card wins something, because being broke is enough of a loss.
          </p>
          <div style={{ maxWidth: 420, marginTop: 26 }} data-reveal>
            <div className="mono-b" style={{ fontSize: 12, marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
              <span>INK REMOVED</span>
              <span>{Math.round(Math.min(pct / 0.55, 1) * 100)}%</span>
            </div>
            <div className="meter">
              <i style={{ width: `${Math.min(pct / 0.55, 1) * 100}%` }} />
            </div>
            {done && (
              <button className="btn light press" style={{ marginTop: 22 }} onClick={reset} data-cursor="AGAIN">
                ANOTHER CARD ↻
              </button>
            )}
          </div>
        </div>

        <div className="scratch-card" ref={card} data-reveal style={{ ["--rr" as string]: "6deg" }}>
          <div className="scratch-prize">
            <div className="pic">
              <Image src={prize.img} alt="" fill sizes="320px" />
            </div>
            <div className="txt">
              <span className="sticker" style={{ background: prize.bg, fontSize: 14, alignSelf: "flex-start", transform: "rotate(-5deg)" }}>
                YOU WON
              </span>
              <div className="display" style={{ fontSize: "clamp(26px,3.4vw,40px)", marginTop: 12 }}>
                {prize.name}
              </div>
              <div className="mono" style={{ fontSize: 13, marginTop: 4 }}>
                {prize.what}
              </div>
              <div className="code">{prize.code}</div>
            </div>
            <div style={{ position: "absolute", left: "44%", top: "50%", translate: "-50% -50%" }}>
              <StarBurst label={prize.off} size={110} fontSize={prize.off.length > 4 ? 20 : 28} bg={C.white} rotate={-14} />
            </div>
          </div>
          <canvas
            ref={cvs}
            className={`scratch-canvas ${done ? "gone" : ""}`}
            data-cursor="SCRATCH"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              last.current = null;
              scratch(e);
            }}
            onPointerMove={scratch}
            onPointerUp={() => {
              last.current = null;
              measure();
            }}
            aria-label="Scratch card — drag to scratch"
          />
        </div>
      </div>
    </section>
  );
}
