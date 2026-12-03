"use client";

/* The scene art here is small decorative sprites that are sized and animated
   by CSS, so plain <img> tags are used on purpose. */
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { launch, site } from "@/content/site";
import "./launch.css";

// How long each countdown number stays up. Matches the CSS animation.
const TICK_MS = 1400;

export default function Launch() {
  const [countdownActive, setCountdownActive] = useState(false);
  const [countdownNumber, setCountdownNumber] = useState<number | null>(null);
  const [animationKey, setAnimationKey] = useState(0);
  const [launching, setLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const showNumber = (number: number) => {
    setCountdownNumber(number);
    setAnimationKey((key) => key + 1);
  };

  const blastOff = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setLaunching(true);
  };

  const handleInitiateClick = () => {
    if (countdownActive) return;

    setCountdownActive(true);
    showNumber(3);
    later(() => showNumber(2), TICK_MS);
    later(() => showNumber(1), TICK_MS * 2);
    later(() => setCountdownNumber(null), TICK_MS * 3);
    later(blastOff, TICK_MS * 3 + 700);
    later(() => {
      setCountdownActive(false);
      setAnimationKey(0);
    }, TICK_MS * 3 + 1700);
  };

  // When the rocket has left the screen, open an email and show the fallback.
  const handleRocketGone = () => {
    setLaunching(false);
    window.location.href = `mailto:${site.email}?subject=Launch`;
    later(() => setLaunched(true), 1000);
  };

  const flashTooltip = () => {
    setShowTooltip(true);
    later(() => setShowTooltip(false), 2000);
  };

  const handleCopyClick = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // Fallback for browsers without clipboard access
      const textArea = document.createElement("textarea");
      textArea.value = site.email;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
    flashTooltip();
  };

  const counting = countdownActive && countdownNumber !== null;
  const fade = countdownActive
    ? "launch-sequence-hidden"
    : "launch-sequence-visible";

  return (
    <>
      <section className="LaunchPage">
        <main className="LaunchPageMainContent">
          <img
            className="LaunchPageGradientImage"
            src="/scene/black-gradient.png"
            alt=""
          />
          <p className={`LaunchPageMainContentTitle ${fade}`}>{launch.intro}</p>
          <p
            className={`LaunchPageMainContentText TitleText ${
              counting ? "countdown-active" : ""
            }`}
            key={animationKey}
          >
            {counting ? countdownNumber : countdownActive ? " " : launch.title}
          </p>
          <div
            className={`ContentScroller ${fade}`}
            onClick={handleInitiateClick}
          >
            <p className="ContentScrollerTitle">{launch.button}</p>
            <img
              className="ContentScrollerImage"
              src="/scene/arrow-launch.png"
              alt=""
            />
          </div>
          {launched ? (
            <div className={`LaunchedEmail ${fade}`}>
              <p>
                If your browser blocked the email window, you can email us at{" "}
                <a href={`mailto:${site.email}`} className="LaunchedEmailLink">
                  {site.email}
                </a>
                <button
                  className="CopyButton"
                  onClick={handleCopyClick}
                  title="Copy email to clipboard"
                >
                  <svg
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="currentColor"
                  >
                    <path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z" />
                    <path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z" />
                  </svg>
                  {showTooltip && (
                    <span className="CopyTooltip">Copied to clipboard!</span>
                  )}
                </button>
              </p>
            </div>
          ) : null}
        </main>
        <img
          className="LaunchPageMountainRange"
          src="/scene/night-mountains.png"
          alt=""
        />
      </section>

      <img
        className="RocketBoosterImage"
        src="/scene/launch-dock.png"
        alt=""
      />
      <img
        className={`RocketImage ${launching ? "hidden" : ""}`}
        src="/scene/rocket-ship-still.png"
        alt=""
      />
      <img
        className={`RocketImageLaunch ${
          launching ? "animate-blast-off" : "hidden"
        }`}
        src="/scene/rocket-ship-launch.png"
        alt=""
        onAnimationEnd={handleRocketGone}
      />
    </>
  );
}
