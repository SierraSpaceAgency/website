import { useId } from "react";

type Props = {
  className?: string;
  /** Show the engines burning. */
  lit?: boolean;
};

/** The outline of the whole rocket: every part, with no colour of its own. */
function Hull() {
  return (
    <>
      <path d="M31 94 4 124v24l27-12zM69 94 96 124v24L69 136z" />
      <rect x="4.5" y="118" width="7" height="34" rx="3.5" />
      <rect x="15.5" y="110" width="7" height="34" rx="3.5" />
      <rect x="77.5" y="110" width="7" height="34" rx="3.5" />
      <rect x="88.5" y="118" width="7" height="34" rx="3.5" />
      <path d="M30 40h40v90a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" />
      <path d="M30 60V44c0-8 2.5-15 6-21h28c3.5 6 6 13 6 21v16z" />
      <path d="M50 2 64 23H36z" />
      <path d="M36 136h28l3 11H33z" />
      <rect x="32" y="146" width="36" height="5" rx="2.5" />
    </>
  );
}

/**
 * The agency rocket, redrawn from the original pixel art.
 *
 * It stands in the valley at night, so it is drawn in full colour and then
 * shaded: a wash of night over the whole hull, a thin line of moonlight down
 * the side that faces the moon, and the glow of its own engines from below.
 * The page sets --lit from 0 (night) to 1 (engines burning).
 */
export default function Rocket({ className = "", lit = false }: Props) {
  const id = useId();
  const flame = `${id}flame`;
  const warm = `${id}warm`;
  return (
    <svg
      className={`rocket ${lit ? "is-lit" : ""} ${className}`}
      viewBox="0 0 100 236"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={flame} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.28" stopColor="#ffe46a" />
          <stop offset="0.7" stopColor="#ffb648" />
          <stop offset="1" stopColor="#ff7a45" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={warm} gradientUnits="userSpaceOnUse" x1="0" y1="152" x2="0" y2="46">
          <stop offset="0" stopColor="#ffb057" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#ff8a4c" stopOpacity="0.34" />
          <stop offset="1" stopColor="#ff7a45" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g className="rocket-flames">
        <path className="rocket-flame" d="M35 150h30c2 26-6 58-15 84-9-26-17-58-15-84z" fill={`url(#${flame})`} />
        <path className="rocket-flame rocket-flame-core" d="M42 150h16c1 18-3 36-8 52-5-16-9-34-8-52z" fill="#fffdf2" />
        <path className="rocket-flame" d="M5 150h6v40c0 6-6 6-6 0z" fill="#ffe46a" />
        <path className="rocket-flame" d="M16 142h6v32c0 6-6 6-6 0z" fill="#ffe46a" />
        <path className="rocket-flame" d="M78 142h6v32c0 6-6 6-6 0z" fill="#ffe46a" />
        <path className="rocket-flame" d="M89 150h6v40c0 6-6 6-6 0z" fill="#ffe46a" />
      </g>

      {/* Fins */}
      <path d="M31 94 4 124v24l27-12z" fill="#d94f58" />
      <path d="M69 94 96 124v24L69 136z" fill="#ff6166" />

      {/* Side boosters */}
      <rect x="4.5" y="118" width="7" height="34" rx="3.5" fill="#a4abc8" />
      <rect x="15.5" y="110" width="7" height="34" rx="3.5" fill="#b4bad5" />
      <rect x="77.5" y="110" width="7" height="34" rx="3.5" fill="#b4bad5" />
      <rect x="88.5" y="118" width="7" height="34" rx="3.5" fill="#a4abc8" />

      {/* Body */}
      <path d="M30 40h40v90a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" fill="#e6eaf7" />
      <path d="M30 40h13v96h-7a6 6 0 0 1-6-6z" fill="#c9d0e6" />
      <path d="M30 60V44c0-8 2.5-15 6-21h28c3.5 6 6 13 6 21v16z" fill="#ff6166" />
      <path d="M30 60V44c0-8 2.5-15 6-21h7v37z" fill="#d94f58" />
      <path d="M30 60h40v7H30z" fill="#bcc5df" />
      <path d="M50 2 64 23H36z" fill="#7b7d95" />
      <path d="M50 2v21H36z" fill="#66687f" />

      {/* Porthole */}
      <circle cx="50" cy="58" r="8.5" fill="#c3cae3" />
      <circle cx="50" cy="58" r="6" fill="#52566f" />
      <path d="M46.2 55.5a5 5 0 0 1 4.8-2" fill="none" stroke="#8b90ad" strokeWidth="1.2" strokeLinecap="round" />

      {/* Vents */}
      <rect x="38" y="96" width="6" height="20" rx="3" fill="#b3bbd8" />
      <rect x="47" y="96" width="6" height="20" rx="3" fill="#b3bbd8" />
      <rect x="56" y="96" width="6" height="20" rx="3" fill="#b3bbd8" />

      {/* Engine */}
      <path d="M36 136h28l3 11H33z" fill="#8f93ad" />
      <path d="M36 136h8l-2 11h-9z" fill="#777b96" />
      <rect x="32" y="146" width="36" height="5" rx="2.5" fill="#70748f" />

      {/* Night, moonlight and firelight, over the colours above. */}
      <g className="rocket-night" fill="#16204f">
        <Hull />
      </g>
      <g className="rocket-rim" fill="none" stroke="#d3d8ff" strokeWidth="1.5" strokeLinecap="round">
        <path d="M52 6.6 63.3 23.8c3.4 5.9 5.9 12.5 5.9 20.2v85.5" />
        <path d="M71.2 97.2 95 123.8" />
      </g>
      <g className="rocket-warm" fill={`url(#${warm})`}>
        <Hull />
      </g>
    </svg>
  );
}

/**
 * The launch tower. Its colours come from the stylesheet, so it can stand in
 * the dark and take the light of the engines.
 */
export function Tower({ className = "" }: { className?: string }) {
  const braces = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg className={`tower ${className}`} viewBox="0 0 96 250" aria-hidden="true" focusable="false">
      <g className="tower-brace" fill="none" strokeWidth="2.4" strokeLinecap="round">
        {braces.map((i) => (
          <path key={i} d={`M6 ${10 + i * 34}l30 34M36 ${10 + i * 34}l-30 34M6 ${10 + i * 34}h30`} />
        ))}
      </g>
      <path className="tower-frame" d="M4 6h4v244H4zM34 6h4v244h-4zM0 2h42v6H0z" />
      {/* The arms that hold the rocket until the count runs out. */}
      <g className="tower-arms tower-frame">
        <path d="M38 84h34v4H38z" />
        <path d="M38 152h30v4H38z" />
      </g>
      {/* Moonlight down the side that faces the moon. */}
      <path className="tower-rim" d="M36.8 8h1.2v242h-1.2z" />
      <g className="tower-beacon">
        <circle cx="21" cy="5" r="11" fill="#ff6166" opacity="0.16" />
        <circle cx="21" cy="5" r="6" fill="#ff6166" opacity="0.22" />
        <circle cx="21" cy="5" r="3" fill="#ff7a7e" />
      </g>
    </svg>
  );
}
