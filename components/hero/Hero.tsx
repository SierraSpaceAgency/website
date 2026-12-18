"use client";

import { useEffect, useRef } from "react";
import Stars from "@/components/Stars";
import Layer, { LAYERS, type LayerName } from "@/components/hero/Layer";
import { createValley } from "@/components/hero/valley";
import { LANDED_EVENT } from "@/components/hero/birds";
import { useReducedMotion } from "@/lib/hooks";
import { site } from "@/content/site";
import "./scene.css";
import "./hero.css";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const now = () => performance.now() / 1000;

/* Where the pointer has pulled the valley to, and when the birds last took
   off. It is kept outside the component so the valley holds its place if the
   component is ever set up again. */
const memory = { x: 0, y: 0, targetX: 0, targetY: 0, startled: -100 };

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const motion = useRef(memory);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    const canvas = el?.querySelector<HTMLCanvasElement>(".hero-canvas");
    const box = el?.querySelector<HTMLElement>(".hero-scene");
    if (!el || !canvas || !box) return;

    const valley = createValley(canvas, box, reduced);
    const m = motion.current;
    let vh = window.innerHeight;
    let progress = 0;
    let dusk = 0;
    let frame = 0;
    let away = false;
    let gone = false;

    const paint = (still: boolean) =>
      valley.draw({ x: m.x, y: m.y, progress, dusk, t: now(), startled: m.startled, still });

    const tick = () => {
      frame = 0;
      m.x += (m.targetX - m.x) * 0.06;
      m.y += (m.targetY - m.y) * 0.06;
      // Close enough: stop easing, so the layers can rest on whole pixels.
      const still = Math.abs(m.targetX - m.x) < 0.002 && Math.abs(m.targetY - m.y) < 0.002;
      if (still) {
        m.x = m.targetX;
        m.y = m.targetY;
      }
      paint(still);
      if (!away && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const run = () => {
      if (gone) return;
      if (reduced) paint(true);
      else if (!frame) frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      progress = clamp(window.scrollY / vh, 0, 1.2);
      dusk = smooth(clamp(progress / 0.95, 0, 1));
      el.style.setProperty("--dusk", dusk.toFixed(3));
      el.classList.toggle("is-dusk", dusk > 0.004);
      away = window.scrollY > vh * 1.15;
      el.classList.toggle("is-away", away);
      run();
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      m.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      m.targetY = (e.clientY / vh) * 2 - 1;
    };

    const onResize = () => {
      vh = window.innerHeight;
      valley.measure();
      onScroll();
    };

    // The rocket has come up through the page: the birds take off.
    const onLanded = () => {
      if (reduced) return;
      m.startled = now();
      run();
    };

    onResize();
    // The valley fades in once its pictures are in.
    valley.ready.then(() => {
      if (gone) return;
      el.classList.add("is-ready");
      run();
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener(LANDED_EVENT, onLanded);
    document.addEventListener("visibilitychange", run);
    if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener(LANDED_EVENT, onLanded);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [reduced]);

  return (
    <section id="top" ref={root} className="hero" aria-label={site.name}>
      <h1 className="visually-hidden">{site.name}</h1>

      <div className="hero-sky" />
      <div className="hero-sky hero-sky-dusk" />
      <Stars className="hero-stars" count={130} seed={11} />

      {/* The valley is painted here, from the pictures below. */}
      <canvas className="hero-canvas" aria-hidden="true" />

      {/* The pictures the canvas paints from. They are laid out but not shown,
          except where there is no script to paint them. */}
      <div className="scene hero-scene scene-sources" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small decorative glow */}
        <img className="scene-glow" src="/scene/hero/glow-1280.webp" width={1920} height={960} alt="" decoding="async" />
        {(Object.keys(LAYERS) as LayerName[]).map((name) => (
          <Layer key={name} name={name} eager />
        ))}
      </div>
      <noscript>
        <style>{".scene-sources{visibility:visible}"}</style>
      </noscript>

      <div className="hero-foot">
        <p className="hero-line">{site.description}</p>
        <a className="hero-cue" href="#work">
          <span>Scroll</span>
          <i aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
