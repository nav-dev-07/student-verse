"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { C, StarBurst } from "./zine";

type Stop = { n: string; t: string; p: string; img: string; tag: string; bg: string };
type Plan = { intro: string; stops: Stop[]; outro: string };
type Msg = { id: number; role: "u" | "o"; text: string; shown?: number; stops?: Stop[]; stopsShown?: number; typing?: boolean };

const PLANS: Record<string, Plan> = {
  friday: {
    intro: "Got it! Here's a fun, budget-friendly plan for 3, all under AED 150 each:",
    stops: [
      { n: "STOP 1", t: "BRUNCH", p: "AED 45 / PP", img: "/zine/cappuccino.jpg", tag: "EAT", bg: C.orange },
      { n: "STOP 2", t: "GALLERY", p: "AED 20 / PP", img: "/zine/riwaq-gallery.jpg", tag: "EXPLORE", bg: C.cyan },
      { n: "STOP 3", t: "DESSERT", p: "AED 53 / PP", img: "/zine/cheesecake.jpg", tag: "TREAT", bg: C.pink },
    ],
    outro: "Total: AED 118 each. You're welcome.",
  },
  gym: {
    intro: "Sweat first, then refuel. Under AED 60 total:",
    stops: [
      { n: "STOP 1", t: "BOXING CLASS", p: "AED 25 DAY PASS", img: "/zine/boxing-bag.jpg", tag: "SWEAT", bg: C.pink },
      { n: "STOP 2", t: "GREEN BOWL", p: "AED 28 · 2-FOR-1", img: "/zine/green-bowl.jpg", tag: "REFUEL", bg: C.cyan },
    ],
    outro: "AED 53. Protein and change left over.",
  },
  roomies: {
    intro: "A full Saturday with the roomies, and nobody has to sell a kidney:",
    stops: [
      { n: "STOP 1", t: "WAVE PARK", p: "AED 99 / PP", img: "/zine/waterpark.jpg", tag: "SPLASH", bg: C.cyan },
      { n: "STOP 2", t: "SMASH BURGERS", p: "AED 32 / PP", img: "/zine/burger.jpg", tag: "EAT", bg: C.orange },
      { n: "STOP 3", t: "SUNSET YOGA", p: "FREE", img: "/zine/yoga-mat.jpg", tag: "CHILL", bg: C.lblue },
    ],
    outro: "AED 131 each, and the sunset is on the house.",
  },
  date: {
    intro: "Romantic, but student-budget romantic:",
    stops: [
      { n: "STOP 1", t: "ART WALK", p: "AED 20 / PP", img: "/zine/riwaq-gallery.jpg", tag: "CUTE", bg: C.pink },
      { n: "STOP 2", t: "COFFEE", p: "-30% QAHWA LAB", img: "/zine/cappuccino.jpg", tag: "TALK", bg: C.orange },
      { n: "STOP 3", t: "SHARE A CAKE", p: "FREE W/ CODE", img: "/zine/cheesecake.jpg", tag: "SWEET", bg: C.violet },
    ],
    outro: "AED 62 for two. Very charming. Very legal.",
  },
};

const PROMPTS: { label: string; text: string; plan: keyof typeof PLANS }[] = [
  { label: "💪 GYM + LUNCH", text: "Gym session and a healthy lunch, under AED 60", plan: "gym" },
  { label: "🌊 ROOMIE SATURDAY", text: "Fun Saturday with my 3 roommates, under AED 150 each", plan: "roomies" },
  { label: "💘 BROKE DATE", text: "Date night but I'm extremely broke", plan: "date" },
  { label: "🎉 CHEAP FRIDAY", text: "Plan a cheap Friday for 3 near Downtown", plan: "friday" },
];

function pickPlan(q: string): keyof typeof PLANS {
  const s = q.toLowerCase();
  if (/gym|fit|work ?out|box|protein|run/.test(s)) return "gym";
  if (/date|love|crush|romant|partner/.test(s)) return "date";
  if (/room|water|weekend|saturday|friends|squad/.test(s)) return "roomies";
  return "friday";
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Orbit() {
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    { id: 1, role: "u", text: "Plan a cheap Friday for 3 near Downtown, under AED 150 each" },
    { id: 2, role: "o", text: PLANS.friday.intro, stops: PLANS.friday.stops, stopsShown: 3 },
  ]);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const chat = useRef<HTMLDivElement>(null);
  const nextId = useRef(3);

  useEffect(() => {
    chat.current?.scrollTo({ top: chat.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const patch = (id: number, p: Partial<Msg>) => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const ask = async (text: string, planKey: keyof typeof PLANS) => {
    if (busy || !text.trim()) return;
    setBusy(true);
    const plan = PLANS[planKey];
    const uid = nextId.current++;
    const oid = nextId.current++;
    const full = `${plan.intro}`;
    setMsgs((m) => [...m, { id: uid, role: "u", text }]);
    await wait(350);
    setMsgs((m) => [...m, { id: oid, role: "o", text: full, shown: 0, typing: true, stops: plan.stops, stopsShown: 0 }]);
    await wait(900);
    patch(oid, { typing: false });
    for (let i = 1; i <= full.length; i += 2) {
      patch(oid, { shown: i });
      await wait(16);
    }
    patch(oid, { shown: full.length });
    for (let s = 1; s <= plan.stops.length; s++) {
      await wait(380);
      patch(oid, { stopsShown: s });
    }
    await wait(400);
    const fid = nextId.current++;
    setMsgs((m) => [...m, { id: fid, role: "o", text: plan.outro }]);
    setBusy(false);
  };

  return (
    <section className="orbit-sec" id="orbit">
      <div className="orbit-glow" aria-hidden>
        <div className="orbiter">
          <div style={{ left: 320 }}>
            <StarBurst label="AI" size={70} fontSize={22} bg={C.cyan} rotate={0} />
          </div>
          <div style={{ left: -320 }}>
            <StarBurst size={44} bg={C.pink} rotate={0} />
          </div>
          <div style={{ top: 240 }}>
            <Image src="/zine/logo.png" alt="" width={56} height={54} />
          </div>
        </div>
      </div>
      <div className="wrap orbit-grid">
        <div style={{ position: "relative", zIndex: 2 }}>
          <div className="kicker" data-reveal>
            ● 03 / meet orbit
          </div>
          <h2 className="display h-sec" data-reveal style={{ margin: "10px 0 18px" }}>
            YOUR BROKE-
            <br />
            FRIENDLY <span style={{ color: C.violet }}>AI</span>
          </h2>
          <p data-reveal style={{ fontSize: 18, lineHeight: 1.5, maxWidth: 470, fontWeight: 500 }}>
            Tell Orbit your budget, your crew and your mood. It builds the whole day out of student deals, stop by stop. Pick a prompt or type your own.
          </p>
          <div className="prompts" data-reveal>
            {PROMPTS.map((p) => (
              <button key={p.label} className="chip press" disabled={busy} onClick={() => ask(p.text, p.plan)} style={{ opacity: busy ? 0.5 : 1 }} data-cursor="ASK">
                {p.label}
              </button>
            ))}
          </div>
          <p className="mono" style={{ fontSize: 12, marginTop: 22, opacity: 0.6 }}>
            * design demo: Orbit is pretending to plan, using made-up deals.
          </p>
        </div>

        <div data-reveal style={{ ["--rr" as string]: "4deg" }}>
          <div className="phone">
            <div className="phone-screen">
              <div className="notch" />
              <div className="phone-head">
                <Image src="/zine/logo.png" alt="" width={32} height={31} />
                <div className="display">ORBIT</div>
                <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
                  <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </div>
              <div className="chat" ref={chat}>
                {msgs.map((m) =>
                  m.role === "u" ? (
                    <div key={m.id} className="bub-u">
                      {m.text}
                    </div>
                  ) : (
                    <div key={m.id}>
                      <div className="bub-o">
                        <div className="av">
                          <Image src="/zine/logo.png" alt="" width={22} height={21} />
                        </div>
                        <div className="txt">
                          {m.typing ? (
                            <span className="dots">
                              <span />
                              <span />
                              <span />
                            </span>
                          ) : (
                            <>
                              {m.shown == null ? m.text : m.text.slice(0, m.shown)}
                              {m.shown != null && m.shown < m.text.length && <span className="caret" />}
                            </>
                          )}
                        </div>
                      </div>
                      {m.stops?.slice(0, m.stopsShown ?? 0).map((st, i) => (
                        <div key={st.n} className="box stop" style={{ marginRight: 4 }}>
                          <div className="thumb">
                            <Image src={st.img} alt="" fill sizes="60px" />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div className="display s">{st.n}</div>
                            <div className="display t">{st.t}</div>
                            <div className="mono-b" style={{ fontSize: 11 }}>
                              {st.p}
                            </div>
                          </div>
                          <span className="sticker" style={{ background: st.bg, color: st.bg === C.violet ? "#fff" : "#111", transform: `rotate(${i % 2 ? -10 : 10}deg)` }}>
                            {st.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  ),
                )}
              </div>
              <form
                className="phone-input"
                onSubmit={(e) => {
                  e.preventDefault();
                  const t = draft;
                  setDraft("");
                  ask(t, pickPlan(t));
                }}
              >
                <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask Orbit anything..." aria-label="Ask Orbit" />
                <button type="submit" aria-label="Send" disabled={busy} data-cursor="SEND">
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                    <path d="M4 12h15M13 6l6 6-6 6" stroke="#111" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
