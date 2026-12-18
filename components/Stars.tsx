import { seeded } from "@/lib/random";
import "./stars.css";

type Props = {
  /** How many stars to draw. */
  count?: number;
  /** Change this to get a different sky. */
  seed?: number;
  className?: string;
};

/** A field of stars. A few of them twinkle. */
export default function Stars({ count = 160, seed = 7, className = "" }: Props) {
  const next = seeded(seed);
  const stars = Array.from({ length: count }, (_, i) => {
    const size = next();
    return {
      i,
      x: +(next() * 1600).toFixed(1),
      y: +(next() * 900).toFixed(1),
      r: +(0.35 + size * size * 1.25).toFixed(2),
      o: +(0.35 + next() * 0.65).toFixed(2),
      twinkle: next() < 0.16,
      delay: +(next() * 6).toFixed(1),
    };
  });
  return (
    <svg
      className={`stars ${className}`}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {stars.map((s) => (
        <circle
          key={s.i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          opacity={s.o}
          className={s.twinkle ? "stars-twinkle" : undefined}
          style={s.twinkle ? { animationDelay: `-${s.delay}s` } : undefined}
        />
      ))}
    </svg>
  );
}
