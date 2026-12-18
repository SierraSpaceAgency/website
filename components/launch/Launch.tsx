"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Stars from "@/components/Stars";
import Layer from "@/components/hero/Layer";
import Rocket, { Tower } from "@/components/launch/Rocket";
import { fly } from "@/components/launch/flight";
import { createNight } from "@/components/launch/night";
import { LANDED_EVENT } from "@/components/hero/birds";
import { createLaunchSound, type LaunchSound } from "@/lib/sound";
import { useReducedMotion } from "@/lib/hooks";
import { launch, site } from "@/content/site";
import "../hero/scene.css";
import "./launch.css";

type Phase = "ready" | "counting" | "flying" | "gone";

const TICK_MS = 1000;
const mailto = `mailto:${site.email}?subject=Launch`;

/**
 * The email address, in case no email window opened. It sits at the top of
 * the screen until it is dismissed with its button or the Escape key.
 */
function Notice({ onDismiss }: { onDismiss: () => void }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Bring the keyboard to the notice, without moving the page.
    box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(timer.current);
    };
  }, [onDismiss]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // Older browsers, or a page without clipboard permission.
      const field = document.createElement("textarea");
      field.value = site.email;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div ref={box} className="launch-notice" role="status" tabIndex={-1}>
      <p className="launch-notice-text">
        {launch.fallback} <a href={mailto}>{site.email}</a>
      </p>
      <div className="launch-notice-actions">
        <button type="button" className="notice-button" onClick={copy}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
            <path d="M10.5 3.5v-1a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h1" />
          </svg>
          {launch.copy}
          <span className={`notice-tip ${copied ? "is-on" : ""}`}>{copied ? launch.copied : ""}</span>
        </button>
        <button type="button" className="notice-button notice-dismiss" onClick={onDismiss}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="m4 4 8 8m0-8-8 8" />
          </svg>
          {launch.dismiss}
        </button>
      </div>
    </div>
  );
}

export default function Launch() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("ready");
  const [count, setCount] = useState(3);
  const [sound, setSound] = useState(false);
  const [notice, setNotice] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const backLand = useRef<HTMLDivElement>(null);
  const backDark = useRef<HTMLCanvasElement>(null);
  const backLit = useRef<HTMLCanvasElement>(null);
  const backBox = useRef<HTMLDivElement>(null);
  const siteBox = useRef<HTMLDivElement>(null);
  const trees = useRef<HTMLDivElement>(null);
  const frontDark = useRef<HTMLCanvasElement>(null);
  const frontLit = useRef<HTMLCanvasElement>(null);
  const frontBox = useRef<HTMLDivElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const audio = useRef<LaunchSound | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const again = useRef<HTMLButtonElement>(null);

  // The rocket has gone: show the address and open an email.
  const land = useCallback(() => {
    setPhase("gone");
    setNotice(true);
    window.location.href = mailto;
  }, []);

  // Closing the notice hands the keyboard to the nearest sensible thing:
  // the launch button if it is on screen, otherwise the top of the page.
  const dismiss = useCallback(() => {
    setNotice(false);
    const button = again.current;
    const box = button?.getBoundingClientRect();
    const near = box && box.top < window.innerHeight && box.bottom > 0;
    const next = near ? button : document.querySelector<HTMLElement>(".site-brand");
    next?.focus({ preventScroll: true });
  }, []);

  // Paint the valley: once, and again when the window changes size.
  useEffect(() => {
    const parts = {
      land: backLand.current,
      landDark: backDark.current,
      landLit: backLit.current,
      landBox: backBox.current,
      trees: trees.current,
      treesDark: frontDark.current,
      treesLit: frontLit.current,
      treesBox: frontBox.current,
    };
    const { land, landDark, landLit, landBox, trees: front, treesDark, treesLit, treesBox } = parts;
    if (!stage.current || !land || !landDark || !landLit || !landBox || !front || !treesDark || !treesLit || !treesBox) return;
    const night = createNight({ land, landDark, landLit, landBox, trees: front, treesDark, treesLit, treesBox });
    const watch = new ResizeObserver(night.paint);
    watch.observe(stage.current);
    return () => {
      watch.disconnect();
      night.stop();
    };
  }, []);

  // The count: three, two, one, then the engines.
  useEffect(() => {
    if (phase !== "counting") return;
    audio.current?.beep(false);
    const timer = setInterval(() => {
      setCount((n) => {
        if (n > 1) audio.current?.beep(n === 2);
        return n - 1;
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "counting" || count > 0) return;
    const next = setTimeout(() => setPhase("flying"), 0);
    return () => clearTimeout(next);
  }, [phase, count]);

  // The flight.
  useEffect(() => {
    if (phase !== "flying") return;
    const shake = [backLand.current, siteBox.current, trees.current].filter((el) => el !== null);
    if (reduced || !canvas.current || !flyer.current || !pad.current) {
      // No motion wanted: the rocket simply goes, and the email opens.
      const timer = setTimeout(land, 900);
      return () => clearTimeout(timer);
    }
    audio.current?.roar(6);
    stop.current = fly({
      canvas: canvas.current,
      rocket: flyer.current,
      pad: pad.current,
      shake,
      // The birds in the hero's trees take off as the rocket comes through.
      onLand: () => window.dispatchEvent(new Event(LANDED_EVENT)),
      onDone: land,
    });
    return () => stop.current?.();
  }, [phase, reduced, land]);

  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );

  const initiate = () => {
    if (phase !== "ready") return;
    if (sound) {
      audio.current ??= createLaunchSound();
      audio.current?.resume();
    }
    setCount(3);
    setPhase("counting");
  };

  const reset = () => {
    setNotice(false);
    setCount(3);
    setPhase("ready");
  };

  const busy = phase === "counting" || phase === "flying";
  const status =
    phase === "counting" ? String(count) : phase === "flying" ? launch.liftoff : "";

  return (
    <section id="launch" className={`launch is-${phase}`} aria-labelledby="launch-title">
      <div ref={stage} className="launch-stage">
        <div className="launch-sky" />
        <Stars className="launch-stars" count={240} seed={41} />
        <div className="launch-moon" aria-hidden="true" />

        {/* The valley behind the rocket, painted from the pictures below. */}
        <div ref={backLand} className="launch-land" aria-hidden="true">
          <canvas ref={backDark} />
          <canvas ref={backLit} className="launch-light" />
        </div>
        <div ref={backBox} className="scene launch-scene scene-sources" aria-hidden="true">
          <div className="scene-group scene-land">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small decorative glow */}
            <img className="scene-glow" src="/scene/hero/glow-1280.webp" width={1920} height={960} alt="" loading="lazy" decoding="async" />
            <Layer name="far" />
          </div>
          <div className="scene-group scene-land">
            <Layer name="mid" />
          </div>
        </div>

        {/* The rocket stands in a clearing, behind the nearest trees. */}
        <div className="scene launch-set" aria-hidden="true">
          <div ref={siteBox} className="launch-site">
            <div className="launch-pad" />
            <Tower className="launch-tower" />
            <div ref={pad} className="launch-rocket">
              <Rocket />
            </div>
          </div>
        </div>

        <p className="launch-count" aria-hidden="true">
          {phase === "counting" && count > 0 ? <span key={count}>{count}</span> : null}
        </p>

        <div className="wrap launch-copy">
          <p className="eyebrow">
            <b>03</b> {launch.label}
          </p>
          <p className="lede launch-intro">{launch.intro}</p>
          <h2 id="launch-title" className="title">
            {launch.title}
          </h2>

          {phase === "gone" ? (
            <div className="launch-controls">
              <button ref={again} type="button" className="launch-button launch-again" onClick={reset}>
                <span>{launch.again}</span>
                <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                  <path d="M10 16V4M5 9l5-5 5 5" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="launch-controls">
              <button type="button" className="launch-button" onClick={initiate} disabled={busy}>
                <span>{launch.button}</span>
                <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                  <path d="M10 16V4M5 9l5-5 5 5" />
                </svg>
              </button>
              <button
                type="button"
                className="launch-sound"
                aria-pressed={sound}
                onClick={() => setSound((on) => !on)}
                disabled={busy}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                  <path d="M3 8v4h3l4 3.5v-11L6 8z" />
                  {sound ? <path d="M13 7.5a3.5 3.5 0 0 1 0 5M15 5.5a6.5 6.5 0 0 1 0 9" /> : <path d="m13.5 8 4 4m0-4-4 4" />}
                </svg>
                {sound ? launch.soundOn : launch.soundOff}
              </button>
            </div>
          )}
        </div>
        <p className="visually-hidden" role="status">
          {status}
        </p>

      </div>

      {/* The flying rocket and its fire, fixed to the screen. */}
      <div className="flight" aria-hidden="true">
        <canvas ref={canvas} />
        <div ref={flyer} className="flight-rocket">
          <Rocket lit />
        </div>
      </div>

      {/* The trees in front of the clearing. They sit above the flight, so the
          rocket and its smoke rise from behind them. */}
      <div className="launch-front" aria-hidden="true">
        <div ref={trees} className="launch-trees">
          <canvas ref={frontDark} />
          <canvas ref={frontLit} className="launch-light" />
        </div>
        <div ref={frontBox} className="scene launch-scene scene-sources">
          <div className="scene-group scene-land">
            <Layer name="near" />
          </div>
          <div className="scene-group scene-land">
            <Layer name="floor" />
            <div className="scene-ground" />
          </div>
        </div>
      </div>

      <footer className="launch-foot">
        <p>{site.name}</p>
        <p>{site.location}</p>
        <p>
          <a href={mailto}>{site.email}</a>
        </p>
      </footer>

      {notice ? <Notice onDismiss={dismiss} /> : null}
    </section>
  );
}
