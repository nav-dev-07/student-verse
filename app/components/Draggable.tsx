"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Fling-able sticker. Positioned by left/top % inside the nearest
 * `[data-drag-bounds]` ancestor, then dragged with momentum + wall bounces.
 */
export default function Draggable({
  x,
  y,
  mx,
  my,
  r = 0,
  children,
  label = "DRAG",
  style,
}: {
  x: string;
  y: string;
  /** position on narrow screens */
  mx?: string;
  my?: string;
  r?: number;
  children: ReactNode;
  label?: string;
  style?: CSSProperties;
}) {
  const el = useRef<HTMLDivElement>(null);
  const s = useRef({ dx: 0, dy: 0, rot: r, vx: 0, vy: 0, vr: 0, lx: 0, ly: 0, lt: 0, raf: 0, b: [0, 0, 0, 0] });

  const apply = () => {
    const st = s.current;
    if (el.current) el.current.style.transform = `translate3d(${st.dx}px,${st.dy}px,0) rotate(${st.rot}deg)`;
  };

  const bounds = () => {
    const node = el.current!;
    const parent = (node.closest("[data-drag-bounds]") as HTMLElement) ?? node.parentElement!;
    const pr = parent.getBoundingClientRect();
    const er = node.getBoundingClientRect();
    const st = s.current;
    st.b = [st.dx - (er.left - pr.left), st.dx + (pr.right - er.right), st.dy - (er.top - pr.top), st.dy + (pr.bottom - er.bottom)];
  };

  const down = (e: React.PointerEvent) => {
    const st = s.current;
    cancelAnimationFrame(st.raf);
    el.current!.setPointerCapture(e.pointerId);
    el.current!.classList.add("grabbing");
    bounds();
    st.lx = e.clientX;
    st.ly = e.clientY;
    st.lt = performance.now();
    st.vx = st.vy = 0;
  };

  const move = (e: React.PointerEvent) => {
    if (!el.current?.hasPointerCapture(e.pointerId)) return;
    const st = s.current;
    const now = performance.now();
    const dt = Math.max(1, now - st.lt);
    const mx = e.clientX - st.lx;
    const my = e.clientY - st.ly;
    st.dx = Math.min(st.b[1], Math.max(st.b[0], st.dx + mx));
    st.dy = Math.min(st.b[3], Math.max(st.b[2], st.dy + my));
    st.vx = st.vx * 0.5 + (mx / dt) * 16 * 0.5;
    st.vy = st.vy * 0.5 + (my / dt) * 16 * 0.5;
    st.rot += mx * 0.15;
    st.lx = e.clientX;
    st.ly = e.clientY;
    st.lt = now;
    apply();
  };

  const up = (e: React.PointerEvent) => {
    const st = s.current;
    el.current?.releasePointerCapture(e.pointerId);
    el.current?.classList.remove("grabbing");
    st.vr = st.vx * 0.6;
    const tick = () => {
      st.vx *= 0.94;
      st.vy *= 0.94;
      st.vr *= 0.92;
      st.dx += st.vx;
      st.dy += st.vy;
      st.rot += st.vr;
      if (st.dx < st.b[0] || st.dx > st.b[1]) {
        st.dx = Math.min(st.b[1], Math.max(st.b[0], st.dx));
        st.vx *= -0.7;
        st.vr += st.vy * 0.4;
      }
      if (st.dy < st.b[2] || st.dy > st.b[3]) {
        st.dy = Math.min(st.b[3], Math.max(st.b[2], st.dy));
        st.vy *= -0.7;
        st.vr -= st.vx * 0.4;
      }
      apply();
      if (Math.abs(st.vx) + Math.abs(st.vy) + Math.abs(st.vr) > 0.2) st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  };

  return (
    <div
      ref={el}
      className="drag"
      data-cursor={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      style={{ left: x, top: y, ["--mx" as string]: mx ?? x, ["--my" as string]: my ?? y, transform: `rotate(${r}deg)`, pointerEvents: "auto", ...style }}
    >
      {children}
    </div>
  );
}
