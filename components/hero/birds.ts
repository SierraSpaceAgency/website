/* The birds of the valley: how one is drawn, and where the ones in the trees
   are hiding. Positions are in scene units, of which the valley is 2000 wide. */

/** The launch sends this to the window when the rocket reaches the valley. */
export const LANDED_EVENT = "ssa:landed";

const n = (v: number) => v.toFixed(2);

/** One wing. up and tip run from -1 (down) to 1 (up); the tip trails a little. */
function wing(side: number, up: number, tip: number, reach: number) {
  const inner = 0.12 + 0.78 * up;
  const outer = inner - 0.42 + 0.5 * (tip - up) - 0.22 * up;
  const sx = side * 1.1;
  const sy = -0.5;
  const ex = sx + side * 6.2 * reach * Math.cos(inner);
  const ey = sy - 6.2 * reach * Math.sin(inner);
  const tx = ex + side * 7.8 * reach * Math.cos(outer);
  const ty = ey - 7.8 * reach * Math.sin(outer);
  const top = `${n(ex)} ${n(ey - 1.7)}`;
  const under = `${n(ex - side * 0.6)} ${n(ey + 1.5)}`;
  // Both wings are drawn the same way round, so they join the body cleanly.
  return side < 0
    ? `M${n(sx)} ${n(sy - 1.2)}Q${top} ${n(tx)} ${n(ty)}Q${under} ${n(sx)} ${n(sy + 1.5)}Z`
    : `M${n(tx)} ${n(ty)}Q${top} ${n(sx)} ${n(sy - 1.2)}L${n(sx)} ${n(sy + 1.5)}Q${under} ${n(tx)} ${n(ty)}Z`;
}

/**
 * A bird in flight, heading right. up is where the wings are, from -1 (down)
 * to 1 (up), and tip is the same for the wing tips, which follow a moment later.
 */
export function bird(up: number, tip: number) {
  const body = "M4.2 -.4Q2.6 -2.1 -.2 -1.9Q-2.4 -1.7 -5.4 -.5L-5.8 .7Q-2 2.1 1.4 1.8Q3.4 1.5 4.2 -.4Z";
  // The wing nearer the way it is going looks a little shorter.
  return body + wing(-1, up, tip, 1) + wing(1, up, tip, 0.84);
}

/**
 * The birds that scatter when the rocket arrives. Each starts in a tree and
 * leaves toward one side: dir -1 is left, 1 is right. rise is how far it
 * climbs, speed and size vary them, and delay staggers the takeoff in seconds.
 */
export const FLOCK = [
  // The lone tree.
  { x: 1318, y: 508, dir: 1, rise: 150, speed: 1.0, size: 1.37, delay: 0 },
  { x: 1376, y: 486, dir: 1, rise: 84, speed: 1.22, size: 1.1, delay: 0.1 },
  { x: 1262, y: 498, dir: -1, rise: 176, speed: 1.06, size: 1.23, delay: 0.17 },
  { x: 1226, y: 548, dir: -1, rise: 70, speed: 1.28, size: 1.01, delay: 0.31 },
  // The pines along the valley.
  { x: 1092, y: 646, dir: -1, rise: 214, speed: 0.96, size: 1.62, delay: 0.05 },
  { x: 642, y: 602, dir: -1, rise: 150, speed: 1.1, size: 1.56, delay: 0.24 },
  { x: 1580, y: 506, dir: 1, rise: 120, speed: 1.12, size: 1.76, delay: 0.38 },
  // The flat-topped tree.
  { x: 790, y: 642, dir: -1, rise: 110, speed: 1.2, size: 1.1, delay: 0.14 },
];
