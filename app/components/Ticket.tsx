"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { confetti } from "./confetti";
import { Burst, C, mulberry32 } from "./zine";

function FakeQR({ size = 150, seed = 7 }: { size?: number; seed?: number }) {
  const cells = useMemo(() => {
    const N = 25;
    const rnd = mulberry32(seed);
    const out: [number, number][] = [];
    const finder = (x: number, y: number) => (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > 0.52) out.push([x, y]);
    return { N, out };
  }, [seed]);
  const u = size / cells.N;
  const F = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x * u} y={y * u} width={7 * u} height={7 * u} fill="#111" />
      <rect x={(x + 1) * u} y={(y + 1) * u} width={5 * u} height={5 * u} fill="#fff" />
      <rect x={(x + 2) * u} y={(y + 2) * u} width={3 * u} height={3 * u} fill="#111" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label="Ticket code">
      {cells.out.map(([x, y]) => (
        <rect key={`${x}.${y}`} x={x * u} y={y * u} width={u + 0.3} height={u + 0.3} fill="#111" />
      ))}
      {F(0, 0)}
      {F(cells.N - 7, 0)}
      {F(0, cells.N - 7)}
    </svg>
  );
}

/* ------------------------------------------------------------------
   The tear, ported from the UOWD Tech Club event ticket (itself after
   React Bits' TearTicket). The stub turns about the right end of the
   perforation as it is pulled down, held back by paper bridges along the
   cut. The bridges stretch into fibres and snap one by one, the far ones
   first. Once the last bridge gives,
   the stub hangs from the pointer; let go, it drops under gravity and fades.
   ------------------------------------------------------------------ */
const BRIDGES = 13;
const TEAR_ANGLE = 30; // degrees of pull at which the last bridge gives way
const STRETCH = 30; // px a bridge stretches before it snaps
const RESISTANCE = 0.45; // how much the intact bridges hold the stub back
const GRAVITY = 2400;
const RETRACT = 0.17; // s for a snapped bridge's fibres to spring back
const INSET = 22; // the perforation starts/ends this far in (past the notches)

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rad = (deg: number) => (deg * Math.PI) / 180;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const f = (n: number) => n.toFixed(2);

type Point = { x: number; y: number };
type Bridge = Point & { mid: number };
type Line = { bridges: Bridge[]; hinge: Point; hingeV: number; origin: Point };
type Phase = "idle" | "held" | "free" | "drop" | "return";
// The stub sits below the body, so the cut line runs across and the stub turns
// about its right end: pulled down, the left end peels off first.
const SIGN = -1;

function measureLine(strip: HTMLElement): Line {
  const x0 = strip.offsetLeft + INSET;
  const len = strip.offsetWidth - INSET * 2;
  const y = strip.offsetTop;
  const bridges = Array.from({ length: BRIDGES }, (_, i) => {
    const mid = ((i + 0.5) * len) / BRIDGES;
    return { mid, x: x0 + mid, y };
  });
  const hinge = { x: x0 + len, y };
  return {
    bridges,
    hinge,
    hingeV: len,
    origin: { x: hinge.x - strip.offsetLeft, y: hinge.y - strip.offsetTop },
  };
}

export default function Ticket() {
  const tk = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const perfRef = useRef<HTMLDivElement>(null);
  const stub = useRef<HTMLDivElement>(null);
  const fibres = useRef<(SVGPathElement | null)[]>([]);
  const [torn, setTorn] = useState(false);
  const [free, setFree] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [n, setN] = useState(0);
  const reduceRef = useRef(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    reduceRef.current = mq.matches;
    const on = () => (reduceRef.current = mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const sim = useRef({
    raf: 0,
    last: 0,
    phase: "idle" as Phase,
    id: null as number | null,
    line: null as Line | null,
    grab: { x: 0, y: 0 },
    start: { x: 0, y: 0 },
    point: { x: 0, y: 0 },
    a0: 0,
    theta: 0,
    thetaV: 0,
    sx: 0,
    sy: 0,
    vx: 0,
    vy: 0,
    spin: 0,
    pvx: 0,
    pvy: 0,
    pt: 0,
    fade: 1,
    age: 0,
    bx: 0,
    bv: 0,
    snapped: [] as boolean[],
    snapAt: [] as number[],
    span: [] as number[],
  });

  /** Draws the stub, the body's recoil, and every bridge's fibres. Returns whether fibres are still springing back. */
  const paint = useCallback((now: number) => {
    const s = sim.current;
    const line = s.line;
    const strip = stub.current;
    if (strip) {
      const turn = (s.theta * SIGN * 180) / Math.PI;
      strip.style.transform = s.theta || s.sx || s.sy ? `translate(${f(s.sx)}px, ${f(s.sy)}px) rotate(${turn.toFixed(3)}deg)` : "";
      strip.style.opacity = s.fade < 1 ? s.fade.toFixed(3) : "";
    }
    const recoil = s.bx ? `translateY(${f(s.bx)}px)` : "";
    if (mainRef.current) mainRef.current.style.transform = recoil;
    if (perfRef.current) perfRef.current.style.transform = recoil;
    if (!line) return false;
    const cos = Math.cos(s.theta * SIGN);
    const sin = Math.sin(s.theta * SIGN);
    const live = s.phase !== "idle" && !reduceRef.current;
    let busy = false;
    line.bridges.forEach((b, i) => {
      const near = fibres.current[i * 2];
      const far = fibres.current[i * 2 + 1];
      if (!near || !far) return;
      const dx = b.x - line.hinge.x;
      const dy = b.y - line.hinge.y;
      const tx = line.hinge.x + dx * cos - dy * sin + s.sx;
      const ty = line.hinge.y + dx * sin + dy * cos + s.sy;
      const ox = b.x;
      const oy = b.y + s.bx;
      const gx = tx - ox;
      const gy = ty - oy;
      const gap = Math.hypot(gx, gy);
      if (!s.snapped[i]) {
        // Still holding: two fibres stretch across the gap, thinning as they go.
        if (!live || gap < 0.35) {
          near.style.opacity = "0";
          far.style.opacity = "0";
          return;
        }
        const k = clamp(gap / STRETCH, 0, 1);
        const sag = gap * 0.18;
        const w = (2.2 - 1.4 * k).toFixed(2);
        const mx = sag + gx / 2;
        const my = gy / 2;
        near.setAttribute("d", `M${f(ox - 1.8)},${f(oy)}Q${f(ox - 1.8 + mx)},${f(oy + my)} ${f(tx - 1.8)},${f(ty)}`);
        far.setAttribute("d", `M${f(ox + 1.8)},${f(oy)}Q${f(ox + 1.8 + gx - mx)},${f(oy + gy - my)} ${f(tx + 1.8)},${f(ty)}`);
        near.style.strokeWidth = w;
        far.style.strokeWidth = w;
        near.style.opacity = "1";
        far.style.opacity = "1";
        s.span[i] = gap;
        return;
      }
      // Snapped: the two ends spring back to their own pieces.
      const t = (now - s.snapAt[i]) / 1000 / RETRACT;
      if (!live || t >= 1 || !s.snapAt[i]) {
        near.style.opacity = "0";
        far.style.opacity = "0";
        return;
      }
      busy = true;
      const left = (1 - t) * (1 - t);
      const len = (s.span[i] || STRETCH) * 0.5 * left;
      const ux = gap > 0.01 ? gx / gap : 1;
      const uy = gap > 0.01 ? gy / gap : 0;
      near.setAttribute("d", `M${f(ox)},${f(oy)}L${f(ox + ux * len)},${f(oy + uy * len)}`);
      far.setAttribute("d", `M${f(tx)},${f(ty)}L${f(tx - ux * len)},${f(ty - uy * len)}`);
      near.style.strokeWidth = "1.2";
      far.style.strokeWidth = "1.2";
      near.style.opacity = left.toFixed(2);
      far.style.opacity = left.toFixed(2);
    });
    return busy;
  }, []);

  /** The stub has come free and gone: stamp the ticket. */
  const finish = useCallback(() => {
    if (stub.current) stub.current.style.visibility = "hidden";
    setTorn(true);
  }, []);

  const stepRef = useRef<(now: number) => void>(() => {});
  useEffect(() => {
    stepRef.current = (now: number) => {
      const s = sim.current;
      const line = s.line;
      const dt = clamp((now - s.last) / 1000, 0.001, 0.034);
      s.last = now;
      const limit = rad(TEAR_ANGLE);
      if (line && s.phase === "held") {
        // The stub follows the pull about the hinge, held back by the bridges still intact.
        const count = line.bridges.length;
        const intact = line.bridges.filter((_, i) => !s.snapped[i]).length;
        const follow = 0.92 * (1 - clamp(RESISTANCE, 0, 0.95) * (intact / count));
        const angle = Math.atan2(s.point.y - line.hinge.y, s.point.x - line.hinge.x);
        const want = clamp(wrap(angle - s.a0) * SIGN * follow, 0, limit + 0.1);
        s.theta += (want - s.theta) * (1 - Math.exp(-dt / 0.035));
        const away = clamp((s.point.y - s.start.y || 0) * 0.05, -2, 4);
        const side = clamp((s.point.x - s.start.x || 0) * 0.05, -3, 3);
        s.sx += (side - s.sx) * (1 - Math.exp(-dt / 0.05));
        s.sy += (away - s.sy) * (1 - Math.exp(-dt / 0.05));
        const slack = Math.hypot(s.sx, s.sy);
        let left = 0;
        line.bridges.forEach((b, i) => {
          if (s.snapped[i]) return;
          const d = Math.abs(b.mid - line.hingeV);
          if (2 * d * Math.sin(s.theta / 2) + slack > STRETCH || s.theta >= limit) {
            s.snapped[i] = true;
            s.snapAt[i] = now;
            s.bv -= 560 / count;
          } else left += 1;
        });
        if (left === 0) {
          s.phase = "free";
          s.bv -= 150;
          setFree(true);
        }
      } else if (line && s.phase === "free") {
        // Torn free, it hangs from the pointer.
        const cos = Math.cos(s.theta * SIGN);
        const sin = Math.sin(s.theta * SIGN);
        const gx = s.grab.x - line.hinge.x;
        const gy = s.grab.y - line.hinge.y;
        const wx = s.point.x - line.hinge.x - (gx * cos - gy * sin);
        const wy = s.point.y - line.hinge.y - (gx * sin + gy * cos);
        s.sx += (wx - s.sx) * (1 - Math.exp(-dt / 0.045));
        s.sy += (wy - s.sy) * (1 - Math.exp(-dt / 0.045));
        const hang = limit * 0.55 + clamp(s.pvx * 0.0009 * SIGN, -0.3, 0.3);
        s.theta += (hang - s.theta) * (1 - Math.exp(-dt / 0.12));
      } else if (s.phase === "drop") {
        // Let go, it falls, turning, and fades.
        s.age += dt;
        s.vy += GRAVITY * dt;
        s.sx += s.vx * dt;
        s.sy += s.vy * dt;
        s.theta += s.spin * dt;
        if (s.age > 0.16) s.fade = clamp(1 - (s.age - 0.16) / 0.42, 0, 1);
        if (s.fade <= 0) {
          s.phase = "idle";
          finish();
        }
      } else if (s.phase === "return") {
        // Let go while still attached: it swings back into place.
        s.thetaV += (-300 * s.theta - 24 * s.thetaV) * dt;
        s.theta += s.thetaV * dt;
        s.sx += (0 - s.sx) * (1 - Math.exp(-dt / 0.07));
        s.sy += (0 - s.sy) * (1 - Math.exp(-dt / 0.07));
        if (Math.abs(s.theta) < 0.0008 && Math.abs(s.thetaV) < 0.01 && Math.hypot(s.sx, s.sy) < 0.05) {
          Object.assign(s, { theta: 0, thetaV: 0, sx: 0, sy: 0, phase: "idle" });
        }
      }
      // The body recoils a little as bridges snap.
      s.bv += (-520 * s.bx - 30 * s.bv) * dt;
      s.bx += s.bv * dt;
      const busy = paint(now);
      const moving = Math.abs(s.bx) > 0.02 || Math.abs(s.bv) > 0.5;
      if (s.phase !== "idle" || moving || busy) s.raf = requestAnimationFrame((t) => stepRef.current(t));
      else {
        s.bx = 0;
        s.bv = 0;
        paint(now);
        s.raf = 0;
      }
    };
  }, [finish, paint]);

  useEffect(() => {
    const s = sim.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  const run = () => {
    const s = sim.current;
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame((t) => stepRef.current(t));
  };

  const local = (e: React.PointerEvent): Point => {
    const box = tk.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  /** Tears it at once, from the keyboard or with reduced motion. */
  const tearNow = () => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.phase = "idle";
    setFree(true);
    const r = stub.current?.getBoundingClientRect();
    if (r) confetti(r.left + r.width / 2, r.top + r.height / 2, 50, 1);
    finish();
  };

  /** Mends the ticket: stub back in place, every bridge whole. */
  const reprint = () => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    Object.assign(s, { raf: 0, phase: "idle", id: null, line: null, theta: 0, thetaV: 0, sx: 0, sy: 0, fade: 1, age: 0, bx: 0, bv: 0, snapped: [], snapAt: [], span: [] });
    if (stub.current) {
      stub.current.style.visibility = "";
      stub.current.style.transform = "";
      stub.current.style.opacity = "";
    }
    paint(performance.now());
    setFree(false);
    setTorn(false);
    setN((v) => v + 1);
  };

  const tilt = (e: React.PointerEvent) => {
    if (sim.current.id !== null || sim.current.phase !== "idle" || !tk.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tk.current.style.transform = `rotateX(${py * -22}deg) rotateY(${px * 26}deg)`;
    tk.current.style.setProperty("--hx", `${50 + px * 120}%`);
    tk.current.style.setProperty("--hy", `${50 + py * 120}%`);
    tk.current.style.setProperty("--ho", "0.85");
  };
  const untilt = () => {
    if (!tk.current) return;
    tk.current.style.transform = "";
    tk.current.style.setProperty("--ho", "0.35");
  };

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    const strip = stub.current;
    if (torn || !strip || e.button !== 0 || s.id !== null || s.phase === "drop") return;
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    // Flatten the 3D tilt so the tear runs in the ticket's own plane.
    untilt();
    const p = local(e);
    s.id = e.pointerId;
    s.start = p;
    s.point = p;
    s.pt = performance.now();
    s.pvx = 0;
    s.pvy = 0;
    if (s.theta < 0.01 || !s.line) {
      s.line = measureLine(strip);
      strip.style.transformOrigin = `${s.line.origin.x}px ${s.line.origin.y}px`;
    }
    const line = s.line;
    const cos = Math.cos(-s.theta * SIGN);
    const sin = Math.sin(-s.theta * SIGN);
    const ux = p.x - s.sx - line.hinge.x;
    const uy = p.y - s.sy - line.hinge.y;
    s.grab = { x: line.hinge.x + ux * cos - uy * sin, y: line.hinge.y + ux * sin + uy * cos };
    s.a0 = Math.atan2(s.grab.y - line.hinge.y, s.grab.x - line.hinge.x) - (s.theta * SIGN) / 0.92;
    s.phase = "held";
    s.thetaV = 0;
    setGrabbing(true);
    run();
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    if (s.id !== e.pointerId) return;
    const p = local(e);
    const now = performance.now();
    const dt = Math.max(0.004, (now - s.pt) / 1000);
    s.pvx += ((p.x - s.point.x) / dt - s.pvx) * 0.35;
    s.pvy += ((p.y - s.point.y) / dt - s.pvy) * 0.35;
    s.pt = now;
    s.point = p;
    if (reduceRef.current && Math.hypot(p.x - s.start.x, p.y - s.start.y) > 28) {
      s.id = null;
      setGrabbing(false);
      tearNow();
    }
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    if (s.id !== e.pointerId) return;
    s.id = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    setGrabbing(false);
    if (s.phase === "free") {
      const still = performance.now() - s.pt > 80;
      s.vx = still ? 0 : clamp(s.pvx, -1600, 1600);
      s.vy = still ? 0 : clamp(s.pvy, -1600, 1200);
      s.spin = clamp(s.vx * 0.004, -6, 6) + 1.2 * SIGN;
      s.age = 0;
      s.phase = "drop";
      confetti(e.clientX, e.clientY, 50, 1);
    } else if (s.phase === "held") {
      s.phase = "return";
    }
    run();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (torn || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if (!e.repeat) tearNow();
  }

  return (
    <section className="ticket-sec" id="ticket">
      <Image src="/zine/zine-dumbbell.jpg" alt="" width={1536} height={1024} className="dumbbell" />
      <div className="wrap ticket-grid" style={{ position: "relative" }}>
        <div>
          <div className="kicker" data-reveal>
            ● 05 / tickets with feelings
          </div>
          <h2 className="display h-sec" data-reveal style={{ margin: "10px 0 18px" }}>
            TEAR IT.
            <br />
            <span style={{ color: C.white, WebkitTextStroke: "2.5px #111" }}>IT&apos;S YOURS.</span>
          </h2>
          <p data-reveal style={{ fontSize: 18, lineHeight: 1.5, maxWidth: 440, fontWeight: 500 }}>
            Every attraction you book lands in your wallet as a real-feeling ticket. Move your cursor to catch the holo foil, then grab the pink stub and rip it off at the door.
          </p>
          {torn && (
            <button className="btn press" style={{ marginTop: 18 }} onClick={reprint} data-cursor="PRINT">
              PRINT ANOTHER ↻
            </button>
          )}
        </div>

        <div className="ticket-stage" onPointerMove={tilt} onPointerLeave={untilt} data-reveal>
          <div className="ticket" ref={tk} data-free={free || undefined} data-grabbing={grabbing || undefined}>
            <div ref={mainRef} className="ticket-main" style={torn ? { borderBottom: "3px solid #111", borderRadius: "20px 20px 10px 10px" } : undefined}>
              <div className="holo" />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <span className="sticker" style={{ background: C.orange, fontSize: 16, transform: "rotate(-6deg)" }}>
                  ATTRACTION TICKET
                </span>
                <span className="mono-b" style={{ fontSize: 11 }}>
                  № SV-{2900 + n}
                </span>
              </div>
              <div className="display big" style={{ marginTop: 18 }}>
                WAVE PARK
                <br />
                DAY PASS
              </div>
              <div className="mono-b" style={{ fontSize: 14, marginTop: 6 }}>
                SAT, 29 MAR · GATE B · 10:00
              </div>
              <div style={{ borderTop: "3px dotted #111", margin: "18px 0" }} />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
                <FakeQR size={140} seed={7 + n} />
                <div style={{ textAlign: "right" }}>
                  <div className="display strike" style={{ fontSize: 28 }}>
                    AED 145
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end", marginTop: 6 }}>
                    <Burst rotate={-90} />
                    <span className="sticker" style={{ background: C.pink, color: "#fff", fontSize: 34, transform: "rotate(-6deg)" }}>
                      AED 99
                    </span>
                  </div>
                </div>
              </div>
              {torn && <div className="redeemed">REDEEMED</div>}
            </div>
            {!torn && (
              <div className="perf" ref={perfRef}>
                <span className="notch-l" />
                <span className="notch-r" />
              </div>
            )}

            {/* The paper fibres that stretch across the perforation as the stub is pulled. */}
            <svg className="tk-fibres" aria-hidden>
              {Array.from({ length: BRIDGES }, (_, i) => (
                <g key={i}>
                  <path ref={(el) => void (fibres.current[i * 2] = el)} />
                  <path ref={(el) => void (fibres.current[i * 2 + 1] = el)} />
                </g>
              ))}
            </svg>

            <div
              key={n}
              ref={stub}
              className="ticket-stub"
              role="button"
              tabIndex={torn ? -1 : 0}
              aria-label="Tear off the stub to redeem the ticket"
              aria-disabled={torn || undefined}
              data-cursor="TEAR"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onLostPointerCapture={onPointerUp}
              onKeyDown={onKeyDown}
              onDragStart={(e) => e.preventDefault()}
            >
              <div>
                <div className="display" style={{ fontSize: 28 }}>
                  ADMIT ONE
                </div>
                <div className="mono-b" style={{ fontSize: 11 }}>
                  STUDENT · ID VERIFIED ✓
                </div>
              </div>
              <Image src="/zine/logo.png" alt="" width={46} height={44} draggable={false} />
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only" role="status">
        {torn ? "Ticket torn. Redeemed." : ""}
      </span>
    </section>
  );
}
