"use client";

import { useEffect, useRef } from "react";
import Logo from "@/components/Logo";
import { nav, site } from "@/content/site";
import "./site-header.css";

/** The logo and wordmark, top left, with links to the sections. */
export default function SiteHeader() {
  const ref = useRef<HTMLElement>(null);

  // Over the dawn sky the header is periwinkle. Once night has risen it turns pale.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      el.classList.toggle("is-night", window.scrollY > window.innerHeight * 0.42);
      el.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.9);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header ref={ref} className="site-header">
      <a className="site-brand" href="#top" aria-label={`${site.name}, back to top`}>
        <Logo className="site-logo" />
        <span className="site-wordmark">{site.name}</span>
      </a>
      <nav aria-label="Sections">
        <ul className="site-nav">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
