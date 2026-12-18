"use client";

import { useEffect, useRef } from "react";

/** Custom cursor with contextual labels, scroll progress bar, and reveal-on-scroll. */
export default function GlobalFx() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // reveal on scroll
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // scroll progress
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  // cursor
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("cursor-on");
    let x = innerWidth / 2,
      y = innerHeight / 2,
      rx = x,
      ry = y,
      raf = 0,
      visible = false;
    const show = (v: boolean) => {
      visible = v;
      if (dot.current) dot.current.style.opacity = v ? "1" : "0";
      if (ring.current) ring.current.style.opacity = v ? "1" : "0";
    };
    show(false);
    let over: Element | null = null;
    const refresh = () => {
      const t = over?.closest?.("[data-cursor]") as HTMLElement | null;
      const text = t?.dataset.cursor ?? "";
      if (ring.current && label.current) {
        ring.current.classList.toggle("big", !!text);
        if (label.current.textContent !== text) label.current.textContent = text;
      }
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!visible) show(true);
      over = e.target as Element | null;
      refresh();
    };
    // a label can change under a still pointer (PLAY → PAUSE, FLIP → BACK)
    const mo = new MutationObserver(refresh);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-cursor"] });
    const down = () => ring.current?.classList.add("down");
    const up = () => ring.current?.classList.remove("down");
    const leave = () => show(false);
    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      if (dot.current) dot.current.style.transform = `translate(${x}px,${y}px)`;
      if (ring.current) ring.current.style.translate = `${rx}px ${ry}px`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      mo.disconnect();
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("cursor-on");
    };
  }, []);

  return (
    <>
      <div ref={bar} className="progress" aria-hidden />
      <div ref={ring} className="cur-ring" aria-hidden style={{ opacity: 0 }}>
        <span ref={label} />
      </div>
      <div ref={dot} className="cur-dot" aria-hidden style={{ opacity: 0 }} />
    </>
  );
}
