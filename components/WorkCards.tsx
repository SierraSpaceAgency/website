"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion } from "@/lib/hooks";
import { work } from "@/content/site";

/** The client names are written as one word in the content file. */
const spaced = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1 $2");
const two = (n: number) => String(n).padStart(2, "0");

/* Seven icons: one in the middle and six around it, like a home screen
   pulled into orbit. Each pair is a direction from the centre. */
const ORBIT = [
  [0, 0],
  ...[-90, -30, 30, 90, 150, 210].map((deg) => [
    +Math.cos((deg * Math.PI) / 180).toFixed(4),
    +Math.sin((deg * Math.PI) / 180).toFixed(4),
  ]),
];

/** An app icon, or the name set in type where there is no icon yet. */
function Tile({ name, icon }: { name: string; icon?: string }) {
  if (icon) {
    return <Image className="work-icon" src={`/clients/${icon}.png`} alt="" width={200} height={200} sizes="100px" />;
  }
  const words = name.split(" ");
  const longest = Math.max(...words.map((w) => w.length));
  return (
    <span className="work-icon work-wordmark" style={{ fontSize: `${Math.min(17, 96 / longest).toFixed(1)}px` }} aria-hidden="true">
      {words.map((word) => (
        <span key={word}>{word}</span>
      ))}
    </span>
  );
}

/** The work, one card at a time. */
export default function WorkCards() {
  const slides = [...work.featured.map((item) => ({ ...item, icons: [] as string[] })), { ...work.more, text: "", icon: "" }];
  const count = slides.length;

  const [show, setShow] = useState({ index: 0, last: -1, dir: 1 });
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [seen, setSeen] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reduced = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const go = (to: number, dir: number) =>
    setShow((now) => {
      const index = ((to % count) + count) % count;
      return index === now.index ? now : { index, last: now.index, dir };
    });
  const step = (dir: number) => setShow((now) => ({ index: (now.index + dir + count) % count, last: now.index, dir }));

  // The cards only turn by themselves while the whole card is on screen, or
  // as much of it as the screen can hold. Until then the first card waits.
  useEffect(() => {
    const el = card.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const steps = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver(
      ([entry]) => {
        const room = entry.rootBounds ? entry.rootBounds.height / entry.boundingClientRect.height : 1;
        setSeen(entry.isIntersecting && entry.intersectionRatio >= Math.min(0.995, room * 0.9));
      },
      { threshold: [...steps, 0.995] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const waiting = hover || focus || !seen || stopped || reduced;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
  };

  // A sideways swipe on a touch screen turns the card.
  const onPointerDown = (e: PointerEvent) => {
    drag.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const from = drag.current;
    drag.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  };

  return (
    <div
      className={`work-show ${waiting ? "is-waiting" : ""}`}
      role="group"
      aria-roledescription="carousel"
      aria-labelledby="work-lead"
      style={{ "--dir": show.dir } as CSSProperties}
      onKeyDown={onKeyDown}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
    >
      <h3 id="work-lead" className="work-lead">
        {work.leadIn}
      </h3>

      <div ref={card} className="work-card">
        <div
          id="work-slides"
          className="work-slides"
          aria-live={waiting ? "polite" : "off"}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (drag.current = null)}
        >
          {slides.map((slide, i) => {
            const active = i === show.index;
            return (
              <article
                key={slide.name}
                className={`work-slide ${active ? "is-active" : i === show.last ? "is-leaving" : ""}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${count}`}
                inert={!active}
              >
                <div className="work-slide-text">
                  <p className="work-count" aria-hidden="true">
                    <b>{two(i + 1)}</b> / {two(count)}
                  </p>
                  <h4 className="work-name">{slide.name}</h4>
                  {slide.text ? <p className="work-text">{slide.text}</p> : null}
                </div>

                <div className={`work-stage ${slide.icons.length ? "is-cluster" : ""}`}>
                  <span className="work-orbit" aria-hidden="true" />
                  <span className="work-orbit work-orbit-wide" aria-hidden="true" />
                  {slide.icons.length ? (
                    <ul className="work-cluster">
                      {slide.icons.map((icon, k) => (
                        <li key={icon} style={{ "--x": ORBIT[k][0], "--y": ORBIT[k][1], "--k": k } as CSSProperties}>
                          <Image src={`/clients/${icon}.png`} alt={spaced(icon)} width={200} height={200} sizes="80px" />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Tile name={slide.name} icon={slide.icon} />
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="work-bar">
          <ol className="work-ticks">
            {slides.map((slide, i) => (
              <li key={slide.name}>
                <button
                  type="button"
                  className={i === show.index ? "is-active" : i < show.index ? "is-done" : ""}
                  aria-label={slide.name}
                  aria-current={i === show.index ? "true" : undefined}
                  aria-controls="work-slides"
                  onClick={() => go(i, i > show.index ? 1 : -1)}
                >
                  <i onAnimationEnd={() => step(1)} />
                </button>
              </li>
            ))}
          </ol>

          <div className="work-controls">
            <button
              type="button"
              className="work-button work-toggle"
              aria-label={stopped ? work.play : work.pause}
              onClick={() => setStopped((on) => !on)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                {stopped ? <path d="M7.5 5.5v9l7-4.5z" /> : <path d="M7.5 5.5v9M12.5 5.5v9" />}
              </svg>
            </button>
            <button type="button" className="work-button" aria-label={work.previous} aria-controls="work-slides" onClick={() => step(-1)}>
              <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path d="M11.5 5.5 7 10l4.5 4.5" />
              </svg>
            </button>
            <button type="button" className="work-button" aria-label={work.next} aria-controls="work-slides" onClick={() => step(1)}>
              <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path d="M8.5 5.5 13 10l-4.5 4.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
