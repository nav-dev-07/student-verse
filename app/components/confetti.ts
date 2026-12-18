// Zine confetti: paper scraps, mini starbursts and stars flung from a point.
// Only ever called from event handlers / effects, so Math.random is safe here.
const COLORS = ["#FF9614", "#FF0294", "#04CDFF", "#0473FE", "#8007E3", "#FFFFFF", "#FFC6E6"];

function starPath(spikes: number, size: number) {
  const c = size / 2;
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? c - 1 : c * 0.55;
    const a = (Math.PI * i) / spikes;
    pts.push(`${c + r * Math.cos(a)},${c + r * Math.sin(a)}`);
  }
  return pts.join(" ");
}

export function confetti(x: number, y: number, count = 46, power = 1) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) count = Math.min(count, 8);
  const layer = document.createElement("div");
  layer.className = "confetti";
  document.body.appendChild(layer);

  let alive = count;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    const color = COLORS[(Math.random() * COLORS.length) | 0];
    const kind = Math.random();
    const s = 10 + Math.random() * 16;
    el.style.position = "absolute";
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    if (kind < 0.35) {
      el.innerHTML = `<svg width="${s * 1.6}" height="${s * 1.6}" style="overflow:visible"><polygon points="${starPath(
        kind < 0.15 ? 5 : 10,
        s * 1.6,
      )}" fill="${color}" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>`;
    } else if (kind < 0.7) {
      el.style.width = `${s * 0.7}px`;
      el.style.height = `${s * 1.3}px`;
      el.style.background = color;
      el.style.border = "2px solid #111";
    } else {
      el.style.width = `${s}px`;
      el.style.height = `${s}px`;
      el.style.borderRadius = "50%";
      el.style.background = color;
      el.style.border = "2px solid #111";
    }
    layer.appendChild(el);

    const ang = Math.random() * Math.PI * 2;
    const v = (240 + Math.random() * 380) * power;
    const dx = Math.cos(ang) * v;
    const dy = Math.sin(ang) * v - 260 * power;
    const rot = (Math.random() - 0.5) * 1080;
    const dur = 1100 + Math.random() * 900;
    const anim = el.animate(
      [
        { transform: "translate(-50%,-50%) rotate(0deg) scale(0.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% + ${dy * 0.6}px)) rotate(${rot * 0.5}deg) scale(1)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 700}px)) rotate(${rot}deg) scale(0.9)`, opacity: 0 },
      ],
      { duration: dur, easing: "cubic-bezier(.15,.6,.4,1)", fill: "forwards" },
    );
    anim.onfinish = () => {
      el.remove();
      if (--alive === 0) layer.remove();
    };
  }
}
