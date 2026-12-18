"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const SRC = "/audio/tv-off.mp3";
const VOLUME = 0.55;
const FADE_MS = 600;

/** Floating vinyl record: click to play / pause the site's beat (loops, fades in and out). */
export default function MusicToggle() {
  const audio = useRef<HTMLAudioElement>(null);
  const fade = useRef(0);
  const [playing, setPlaying] = useState(false);

  const ramp = (to: number, done?: () => void) => {
    const a = audio.current;
    if (!a) return;
    cancelAnimationFrame(fade.current);
    const from = a.volume;
    const t0 = performance.now();
    const step = (t: number) => {
      // rAF's timestamp can be slightly earlier than t0, so clamp both ends
      const k = Math.min(1, Math.max(0, (t - t0) / FADE_MS));
      a.volume = Math.min(1, Math.max(0, from + (to - from) * k));
      if (k < 1) fade.current = requestAnimationFrame(step);
      else done?.();
    };
    fade.current = requestAnimationFrame(step);
  };

  const toggle = async () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      a.volume = 0;
      setPlaying(true); // flip straight away; the file may take a moment to start
      try {
        await a.play();
        ramp(VOLUME);
      } catch {
        setPlaying(false);
      }
    } else {
      setPlaying(false);
      ramp(0, () => a.pause());
    }
  };

  // keep the button honest if playback stops some other way (e.g. headphones unplugged)
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const off = () => setPlaying(false);
    a.addEventListener("pause", off);
    return () => {
      a.removeEventListener("pause", off);
      cancelAnimationFrame(fade.current);
    };
  }, []);

  return (
    <div className={`music ${playing ? "on" : ""}`}>
      <audio ref={audio} src={SRC} loop preload="none" />
      <span className="music-label sticker" aria-hidden>
        {playing ? (
          <>
            <span className="eq">
              <i />
              <i />
              <i />
              <i />
            </span>
            NOW PLAYING
          </>
        ) : (
          "▶ PLAY THE BEAT"
        )}
      </span>
      <button className="vinyl" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause music" : "Play music"} data-cursor={playing ? "PAUSE" : "PLAY"}>
        <span className="vinyl-disc">
          <span className="vinyl-label">
            <Image src="/zine/logo.png" alt="" width={26} height={25} />
          </span>
        </span>
      </button>
    </div>
  );
}
