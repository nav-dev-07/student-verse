"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { confetti } from "./confetti";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  ["VIBES", "#vibes"],
  ["SCRATCH", "#scratch"],
  ["ORBIT", "#orbit"],
  ["SPIN", "#spin"],
  ["TICKET", "#ticket"],
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = scrollY;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = scrollY;
        const d = y - last;
        setScrolled(y > 40);
        // slide away when scrolling down, come back when scrolling up;
        // small jitters (< 6px) don't count, and it always shows near the top
        if (y < 120) setHidden(false);
        else if (d > 6) setHidden(true);
        else if (d < -6) setHidden(false);
        if (Math.abs(d) > 6 || y < 120) last = y;
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", on);
    };
  }, []);

  return (
    <header
      className={`nav ${scrolled ? "scrolled" : ""} ${hidden ? "nav-hidden" : ""}`}
      // keyboard users tabbing into the nav bring it back
      onFocus={() => setHidden(false)}
    >
      <div className="wrap nav-inner">
        <button
          className="brand"
          data-cursor="BOOP"
          aria-label="StudentVerse — celebrate"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            confetti(r.left + 18, r.top + r.height / 2, 30, 0.8);
          }}
        >
          <Image src="/zine/logo.png" alt="" width={34} height={33} priority />
          <b>STUDENTVERSE</b>
        </button>
        <nav className="nav-links">
          {LINKS.map(([l, h]) => (
            <a key={h} href={h} className="chip">
              {l}
            </a>
          ))}
        </nav>
        <ThemeToggle />
        <a href="#footer" className="btn press shadow-white" data-cursor="YES!">
          GET THE APP
        </a>
      </div>
    </header>
  );
}
