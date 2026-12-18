/* Paints the valley onto one canvas, the size of the screen.

   The valley used to be a stack of very large moving pictures, one per depth.
   On a big, sharp screen the browser could not keep them all in memory while
   they moved, and pieces of the picture blinked out. One canvas cannot do
   that: every frame is drawn whole, back to front, and shown whole.

   Everything is placed on the scene's 2000 x 1000 grid. Each depth is shifted
   a little by the pointer and by scrolling, and whatever stands on a layer is
   drawn with that layer, so a figure never slides off its ground. */

import { LAYERS, type LayerName } from "@/components/hero/Layer";
import { CREW_PATHS, GIRL_PATH, KID_PATH } from "@/components/hero/figures";
import { bird, FLOCK } from "@/components/hero/birds";

/* How far each depth moves. x and y are pixels at the edge of the screen for
   the pointer; lift is how much of the screen height it rises as you scroll. */
const DEPTH = {
  clouds: { x: 2, y: 1, lift: 0.01 },
  far: { x: 3.5, y: 1.5, lift: 0.025 },
  mid: { x: 7, y: 3, lift: 0.05 },
  near: { x: 11, y: 4.5, lift: 0.075 },
  floor: { x: 15, y: 6, lift: 0.1 },
  firs: { x: 22, y: 9, lift: 0.15 },
} as const;

type Depth = keyof typeof DEPTH;

/* The two birds that cross the sky. Distances are in scene units. A crossing
   takes about 13 seconds on a desktop. */
const SKY = { every: 34, speed: 128, lead: 3.2 };

/** The far-off swing. Angles are in degrees; the girl was drawn mid-swing. */
const SWING = { x: 1424, y: 529.6, size: 0.36, amplitude: 8, period: 5.6, drawnTilt: 12.3, still: 5 };

/** Where the kid sits on his ledge, and how big he is drawn. */
const KID = { x: 1218.6, y: 637.9, size: 0.84 };

/* The people far off, at work around the valley. Each stands on the far
   ridge line and takes a colour close to its ground, so it is found rather
   than announced. x and y are where the feet are; a person is 14 units tall. */
const CREW: { shape: keyof typeof CREW_PATHS; x: number; y: number; size: number; flip?: boolean; colour: string }[] = [
  // Someone painting at an easel on the shoulder of the foothill, and a
  // friend sitting a little way down the slope.
  { shape: "easel", x: 1011.6, y: 578.2, size: 0.14, colour: "#7d80b6" },
  { shape: "reach", x: 1016.8, y: 579.6, size: 0.14, colour: "#7d80b6" },
  { shape: "sit", x: 1030, y: 585.4, size: 0.14, colour: "#7d80b6" },
  // Two people talking something over on the eastern ridge.
  { shape: "stand", x: 1745.2, y: 486.9, size: 0.14, colour: "#8576b2" },
  { shape: "reach", x: 1749, y: 487, size: 0.13, flip: true, colour: "#8576b2" },
  // Someone walking up the western ridge.
  { shape: "walk", x: 322, y: 501.5, size: 0.14, colour: "#8780b4" },
];

const COLOUR = {
  kid: "#414978",
  swing: "#4f5794",
  bird: "#575d93",
  flock: "#3f4572",
  screen: "rgba(255, 244, 214, 0.9)",
  // Dusk: what the land fades toward as the light goes.
  dusk: "10, 9, 28",
  haze: ["214, 204, 244", "196, 194, 240", "214, 204, 244"],
};

const TURN = Math.PI / 180;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

/** Wing position over time: a run of beats, then a short glide. */
function beat(t: number) {
  const cycle = 2.9;
  const s = ((t % cycle) + cycle) % cycle;
  const flapping = smooth(clamp(s / 0.2, 0, 1)) * (1 - smooth(clamp((s - 2.0) / 0.3, 0, 1)));
  const phase = s * Math.PI * 2 * 3.4;
  const glide = 0.34;
  return [glide + flapping * (Math.sin(phase) - glide), glide + flapping * (Math.sin(phase - 0.7) - glide)];
}

/** What one frame looks like. */
export type View = {
  /** Where the pointer has pulled the scene, from -1 to 1 each way. */
  x: number;
  y: number;
  /** How far the page has scrolled, in screens. */
  progress: number;
  /** How far the day has faded, from 0 to 1. */
  dusk: number;
  /** The time, in seconds. */
  t: number;
  /** When the birds in the trees last took off, in the same seconds. */
  startled: number;
  /** Nothing is being pulled, so the layers can sit on whole pixels. */
  still: boolean;
};

export type Valley = {
  /** Settles once every picture has loaded. */
  ready: Promise<void>;
  /** Call when the screen changes size. */
  measure: () => void;
  draw: (view: View) => void;
};

/**
 * @param canvas where to paint; it covers the hero
 * @param box the scene's box, holding the pictures to paint from
 * @param reduced true when the visitor has asked for less motion
 */
export function createValley(canvas: HTMLCanvasElement, box: HTMLElement, reduced: boolean): Valley {
  const g = canvas.getContext("2d");
  const names = Object.keys(LAYERS) as LayerName[];
  const pictures = new Map<LayerName, HTMLImageElement>();
  for (const name of names) {
    const img = box.querySelector<HTMLImageElement>(`[data-layer="${name}"] img`);
    if (img) pictures.set(name, img);
  }
  const glow = box.querySelector<HTMLImageElement>(".scene-glow");
  const floor = getComputedStyle(box).getPropertyValue("--floor").trim() || "#1d1b21";

  const crewShapes = new Map(Object.entries(CREW_PATHS).map(([name, d]) => [name, new Path2D(d)]));
  const kid = new Path2D(KID_PATH);
  const girl = new Path2D(GIRL_PATH);
  const ropes = new Path2D("M76.07 -83.64 49.1 41.2M81.66 -83.64 55 41.2");
  const screen = new Path2D("M8.3 24.6 13.9 35");

  const sources = [...pictures.values(), ...(glow ? [glow] : [])];
  const ready = Promise.all(sources.map((img) => img.decode().catch(() => undefined))).then(() => undefined);
  const loaded = (img: HTMLImageElement | null | undefined): img is HTMLImageElement =>
    Boolean(img && img.complete && img.naturalWidth > 0);

  let dpr = 1;
  let width = 0;
  let height = 0;
  let left = 0;
  let top = 0;
  let unit = 1; // screen pixels per scene unit
  let scale = 1;
  let vh = 0;

  const measure = () => {
    // Two canvas pixels per screen pixel is as sharp as this art gets.
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.round(canvas.clientWidth * dpr);
    height = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    left = box.offsetLeft;
    top = box.offsetTop;
    unit = box.offsetWidth / 2000;
    scale = clamp(window.innerWidth / 1440, 0.5, 1.6);
    vh = window.innerHeight;
  };

  const draw = (v: View) => {
    if (!g || !width || !height) return;
    const k = unit * dpr;

    /** From here on, draw in scene units at this depth. */
    const at = (name: Depth | null, shiftX = 0, shiftY = 0) => {
      const d = name ? DEPTH[name] : { x: 0, y: 0, lift: 0 };
      let x = (left - v.x * d.x * scale) * dpr + shiftX * k;
      let y = (top - v.y * d.y * scale - v.progress * vh * d.lift) * dpr + shiftY * k;
      if (v.still) {
        x = Math.round(x);
        y = Math.round(y);
      }
      g.setTransform(k, 0, 0, k, x, y);
    };

    const picture = (name: LayerName) => {
      const img = pictures.get(name);
      if (loaded(img)) g.drawImage(img, 0, LAYERS[name].y, 2000, LAYERS[name].h);
    };

    /** A veil of mist that wanders along the valley. */
    const haze = () => {
      const fade = 1 - v.dusk * 0.7;
      const p = reduced ? 0.5 : 0.5 - 0.5 * Math.cos((Math.PI * v.t) / 64);
      // The mist's own box: wider than the scene, a band across its middle.
      const x0 = -240 + (p - 0.5) * 248;
      const y0 = 550 - p * 9.6;
      const puffs = [
        [0.22, 0.46, 0.26, 0.58, 0.3],
        [0.66, 0.6, 0.32, 0.52, 0.26],
        [0.88, 0.4, 0.18, 0.44, 0.2],
      ];
      puffs.forEach(([cx, cy, rx, ry, alpha], i) => {
        g.save();
        g.translate(x0 + cx * 2480, y0 + cy * 240);
        g.scale(rx * 2480, ry * 240);
        const paint = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        paint.addColorStop(0, `rgba(${COLOUR.haze[i]}, ${alpha * fade})`);
        paint.addColorStop(0.72, `rgba(${COLOUR.haze[i]}, 0)`);
        g.fillStyle = paint;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
      });
    };

    /** The people far off in the valley. They keep still. */
    const crew = () => {
      for (const c of CREW) {
        const shape = crewShapes.get(c.shape);
        if (!shape) continue;
        g.save();
        g.translate(c.x, c.y);
        g.scale(c.flip ? -c.size : c.size, c.size);
        g.fillStyle = c.colour;
        g.fill(shape);
        g.restore();
      }
    };

    /** The two birds in the sky. */
    const skyBirds = () => {
      const clock = v.t + SKY.lead;
      const pass = Math.floor(clock / SKY.every);
      const u = clock - pass * SKY.every;
      const eastward = pass % 2 === 0;
      g.fillStyle = COLOUR.bird;
      for (let i = 0; i < 2; i++) {
        // The second bird trails the first, and only flies on every other pass.
        const along = -130 + (u - i * 0.8) * SKY.speed;
        if (!reduced && !(along > -130 && along < 2130 && (i === 0 || eastward))) continue;
        const bx = reduced ? 690 - i * 74 : eastward ? along : 2000 - along;
        const base = eastward || reduced ? 316 + i * 22 : 268;
        const by = base - 30 * Math.sin((bx - 200) / 520) + (reduced ? 0 : 4 * Math.sin(v.t * 0.9 + i * 2));
        const [up, tip] = reduced ? [0.7 - i * 0.3, 0.9 - i * 0.5] : beat(v.t + i * 0.83 + pass);
        const size = 1 - i * 0.18;
        g.save();
        g.translate(bx, by);
        g.scale(eastward || reduced ? size : -size, size);
        g.rotate((-3 + 4 * Math.cos((bx - 200) / 520)) * TURN);
        g.fill(new Path2D(bird(up, tip)));
        g.restore();
      }
    };

    /** The birds that burst out of the trees when the rocket arrives. */
    const flock = () => {
      const since = v.t - v.startled;
      if (reduced || since < 0 || since > 6) return;
      g.fillStyle = COLOUR.flock;
      FLOCK.forEach((f, i) => {
        const s = since - f.delay;
        if (s < 0 || s > 5) return;
        // Fast out of the branches, then easing into a steady climb.
        const pace = 640 * f.speed;
        const run = pace * (0.42 * s + 0.58 * 0.55 * (1 - Math.exp(-s / 0.55)));
        const bx = f.x + f.dir * run;
        const by = f.y - f.rise * (1 - Math.exp(-s / 1.1)) - 20 * s + 5 * Math.sin(s * 5 + i * 1.7);
        const climb = (f.rise / 1.1) * Math.exp(-s / 1.1) + 20;
        const speed = pace * (0.42 + 0.58 * Math.exp(-s / 0.55));
        const phase = s * Math.PI * 2 * (6.6 - 1.4 * clamp(s / 2, 0, 1)) + i * 2.1;
        const grow = smooth(clamp(s / 0.16, 0, 1)) * f.size;
        if (grow < 0.02) return;
        g.save();
        g.translate(bx, by);
        g.scale(f.dir * grow, grow);
        g.rotate(-Math.atan2(climb, speed));
        g.fill(new Path2D(bird(Math.sin(phase), Math.sin(phase - 0.7))));
        g.restore();
      });
    };

    /** A girl on a rope swing, hung from a bough of the lone tree. */
    const swing = () => {
      // A long rope, so a slow arc.
      const theta = reduced
        ? SWING.still
        : (SWING.amplitude + 0.8 * Math.sin(v.t / 9)) * Math.sin((v.t / SWING.period) * Math.PI * 2);
      g.save();
      g.translate(SWING.x, SWING.y);
      g.rotate((theta - SWING.drawnTilt) * TURN);
      g.scale(SWING.size, SWING.size);
      g.translate(-78.87, 83.64);
      g.strokeStyle = COLOUR.swing;
      g.lineWidth = 1.25;
      g.lineCap = "round";
      g.stroke(ropes);
      g.beginPath();
      g.rect(0, 41, 88, 76);
      g.clip();
      g.fillStyle = COLOUR.swing;
      g.fill(girl, "evenodd");
      g.restore();
    };

    /** The kid on the ledge. He idly kicks his feet. */
    const kidOnLedge = () => {
      const kick = reduced ? 0 : 4.5 * Math.sin(v.t * 1.35) + 1.5 * Math.sin(v.t * 2.9 + 1);
      g.save();
      g.translate(KID.x, KID.y);
      g.scale(KID.size, KID.size);
      g.fillStyle = COLOUR.kid;
      // His legs hang over the edge of the rock.
      g.save();
      g.translate(16.6, 41.6);
      g.rotate(kick * TURN);
      g.translate(-16.6, -41.6);
      g.beginPath();
      g.rect(-6, 40.6, 24.4, 30);
      g.clip();
      g.fill(kid, "evenodd");
      g.restore();
      // The rest of him.
      g.beginPath();
      g.rect(0, 0, 39.6, 41.3);
      g.clip();
      g.fill(kid, "evenodd");
      g.restore();
    };

    /** His laptop lights him more as the day fades. Drawn last, so dusk does not dim it. */
    const laptop = () => {
      const flicker = reduced ? 0 : 0.05 * Math.sin(v.t * 5.3) + 0.04 * Math.sin(v.t * 13.7);
      g.save();
      g.translate(KID.x, KID.y);
      g.scale(KID.size, KID.size);
      const paint = g.createRadialGradient(16.5, 23, 0, 16.5, 23, 15);
      paint.addColorStop(0, "rgba(255, 246, 220, 0.95)");
      paint.addColorStop(0.35, "rgba(255, 233, 196, 0.42)");
      paint.addColorStop(1, "rgba(255, 226, 184, 0)");
      g.globalAlpha = clamp(0.42 + 0.5 * v.dusk + flicker, 0, 1);
      g.fillStyle = paint;
      g.fillRect(1.5, 8, 30, 30);
      g.globalAlpha = 1;
      g.strokeStyle = COLOUR.screen;
      g.lineWidth = 0.6;
      g.lineCap = "round";
      g.stroke(screen);
      g.restore();
    };

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, width, height);

    // The land, back to front.
    at("far");
    if (loaded(glow)) {
      g.globalAlpha = 1 - v.dusk * 0.45;
      g.drawImage(glow, 0, 0, 2000, 1000);
      g.globalAlpha = 1;
    }
    picture("far");
    crew();
    at(null);
    haze();
    at("far");
    skyBirds();
    at("mid");
    picture("mid");
    swing();
    at("near");
    picture("near");
    kidOnLedge();
    at("floor");
    picture("floor");
    // Keeps the bottom edge dark when the front layers lift.
    g.fillStyle = floor;
    g.fillRect(-100, 999, 2200, 400);
    at("firs");
    picture("firs");
    flock();

    // The land darkens as the light goes. Only what is already painted is dimmed.
    if (v.dusk > 0.004) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = `rgba(${COLOUR.dusk}, ${(v.dusk * 0.52).toFixed(3)})`;
      g.fillRect(0, 0, width, height);
      g.globalCompositeOperation = "source-over";
    }

    at("near");
    laptop();

    // The clouds go in last, behind everything already there.
    const drift = reduced ? 0 : -12 + 48 * (1 - Math.abs(((v.t / 180) % 2) - 1));
    g.globalCompositeOperation = "destination-over";
    g.globalAlpha = 1 - v.dusk * 0.6;
    at("clouds", drift, 0);
    picture("clouds");
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };

  measure();
  return { ready, measure, draw };
}
