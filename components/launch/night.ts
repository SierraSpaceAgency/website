/* Paints the launch valley: the land behind the rocket and the trees in front
   of it, each as it is at night and as it is with the engines' light on it.

   These are the hero's own layers. Stacked as separate pictures they are too
   much for a big, sharp screen to hold while something moves over them, and
   pieces blink out. A canvas is one surface, so it cannot break into pieces.

   Everything is worked out here, pixel by pixel, once (and again only when
   the window changes size): the night, and the warm light. The page then only
   fades the lit picture in over the dark one. No filters or blend modes are
   left for the browser to do while the rocket flies, so every browser shows
   the same thing, at the same speed. */

import { LAYERS, type LayerName } from "@/components/hero/Layer";

export type Night = {
  /** Paint again soon: after a picture arrives, or the window changes size. */
  paint: () => void;
  /** Stop listening for pictures. */
  stop: () => void;
};

export type NightParts = {
  /** The land behind the rocket: its frame, its two canvases, and its pictures. */
  land: HTMLElement;
  landDark: HTMLCanvasElement;
  landLit: HTMLCanvasElement;
  landBox: HTMLElement;
  /** The trees in front of it, the same way. */
  trees: HTMLElement;
  treesDark: HTMLCanvasElement;
  treesLit: HTMLCanvasElement;
  treesBox: HTMLElement;
};

/* ---- The night: the same picture, darker, cooler and a little greyer. ---- */

type Matrix = [number, number, number, number, number, number, number, number, number];

const times = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
  a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
  a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
  a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
  a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
  a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
  a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
];

const saturate = (s: number): Matrix => [
  0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
  0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
  0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
];

const hue = (degrees: number): Matrix => {
  const c = Math.cos((degrees * Math.PI) / 180);
  const s = Math.sin((degrees * Math.PI) / 180);
  return [
    0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
  ];
};

const BRIGHT = 0.42;
const CONTRAST = 1.05;
/** Brightness, then saturation, then hue, then contrast. */
const NIGHT: Matrix = times(hue(-22), saturate(0.9)).map((v) => v * BRIGHT * CONTRAST) as Matrix;
const NIGHT_OFFSET = 255 * (0.5 - 0.5 * CONTRAST);
/** The same night as a stylesheet filter, for a browser that will not let the picture be read. */
const NIGHT_FILTER = "brightness(0.42) saturate(0.9) hue-rotate(-22deg) contrast(1.05)";

/** Turns a block of pixels to night, in place. */
function darken(d: Uint8ClampedArray) {
  const [a, b, c, e, f, g, h, i, j] = NIGHT;
  for (let p = 0; p < d.length; p += 4) {
    if (d[p + 3] === 0) continue;
    const r = d[p];
    const gr = d[p + 1];
    const bl = d[p + 2];
    d[p] = a * r + b * gr + c * bl + NIGHT_OFFSET;
    d[p + 1] = e * r + f * gr + g * bl + NIGHT_OFFSET;
    d[p + 2] = h * r + i * gr + j * bl + NIGHT_OFFSET;
  }
}

/* ---- The light of the engines, on the scene's 2000 x 1000 grid. ---- */

/** A stop: how far out (0 to 1), then red, green, blue and strength. */
type Stop = [number, number, number, number, number];
type Glow = { x: number; y: number; rx: number; ry: number; stops: Stop[] };

/** On the mountains and the sky: a wide warm wash, and a hot heart at the pad. */
const LAND_LIGHT: Glow[] = [
  { x: 993.6, y: 752, rx: 800, ry: 520, stops: [[0, 232, 150, 92, 0.86], [0.58, 214, 122, 86, 0.44], [1, 190, 100, 80, 0]] },
  { x: 993.6, y: 744, rx: 312, ry: 204, stops: [[0, 255, 196, 120, 0.8], [1, 255, 170, 100, 0]] },
];
/** On the trees around the clearing. */
const TREE_LIGHT: Glow[] = [
  { x: 994, y: 745.6, rx: 368, ry: 161.2, stops: [[0, 255, 190, 118, 0.82], [0.46, 236, 150, 96, 0.44], [1, 200, 120, 90, 0]] },
];
/** The part of the grid each light can reach. */
const LAND_REACH = { x: 190, y: 228, w: 1610, h: 772 };
const TREE_REACH = { x: 622, y: 580, w: 744, h: 330 };

/** The night sky behind the mountains, top to bottom on the grid, for the glow in the air. */
const SKY: [number, number, number, number][] = [
  [100, 13, 16, 40],
  [320, 26, 28, 72],
  [460, 47, 44, 102],
  [540, 71, 64, 126],
];

const STEPS = 1024;

/** A glow as a table from the middle outwards: red, green, blue (each times strength) and strength. */
function table(glow: Glow) {
  const t = new Float32Array((STEPS + 1) * 4);
  for (let n = 0; n <= STEPS; n++) {
    // The table is indexed by distance squared, which saves a square root per pixel.
    const d = Math.sqrt(n / STEPS);
    let k = 0;
    while (k < glow.stops.length - 2 && d > glow.stops[k + 1][0]) k++;
    const from = glow.stops[k];
    const to = glow.stops[k + 1];
    const f = Math.min(1, Math.max(0, (d - from[0]) / (to[0] - from[0])));
    const strength = from[4] + (to[4] - from[4]) * f;
    for (let ch = 0; ch < 3; ch++) {
      const a = (from[ch + 1] / 255) * from[4];
      const b = (to[ch + 1] / 255) * to[4];
      t[n * 4 + ch] = a + (b - a) * f;
    }
    t[n * 4 + 3] = strength;
  }
  return t;
}

type Light = { glows: Glow[]; tables: Float32Array[] };
const light = (glows: Glow[]): Light => ({ glows, tables: glows.map(table) });

/** Light on a colour: it brightens what is there and warms it, so the valley keeps its colour. */
const lift = (base: number, glow: number) => (glow >= 0.996 ? 255 : Math.min(255, base / (1 - glow)));

/** The light at one place on the grid: its colour, then its strength, written into `out`. */
function lightAt({ glows, tables }: Light, u: number, v: number, out: Float32Array, at: number) {
  // Add up the glows, the last one on top.
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 0;
  for (let n = 0; n < glows.length; n++) {
    const glow = glows[n];
    const dx = (u - glow.x) / glow.rx;
    const dy = (v - glow.y) / glow.ry;
    const far = dx * dx + dy * dy;
    if (far >= 1) continue;
    const t = tables[n];
    const i = Math.round(far * STEPS) * 4;
    const keep = 1 - t[i + 3];
    r = t[i] + r * keep;
    g = t[i + 1] + g * keep;
    b = t[i + 2] + b * keep;
    a = t[i + 3] + a * keep;
  }
  out[at] = a > 0 ? r / a : 0;
  out[at + 1] = a > 0 ? g / a : 0;
  out[at + 2] = a > 0 ? b / a : 0;
  out[at + 3] = a;
}

/** The light is smooth, so it is worked out every few pixels along a row and drawn straight between. */
const EVERY = 8;

/**
 * Lights a block of night pixels, in place. Where the light does not reach,
 * the pixels are cleared.
 *
 * @param d the pixels
 * @param w how many across
 * @param ox, oy where the block's first pixel is on the grid
 * @param step grid units per pixel
 */
function brighten(d: Uint8ClampedArray, w: number, ox: number, oy: number, step: number, source: Light) {
  const rows = d.length / 4 / w;
  const posts = Math.ceil(w / EVERY) + 1;
  const row = new Float32Array(posts * 4);
  for (let py = 0; py < rows; py++) {
    const v = oy + py * step;
    for (let n = 0; n < posts; n++) lightAt(source, ox + n * EVERY * step, v, row, n * 4);
    let p = py * w * 4;
    for (let px = 0; px < w; px++, p += 4) {
      if (d[p + 3] === 0) continue;
      const n = (px >> 3) * 4;
      const f = (px & 7) / EVERY;
      const la = row[n + 3] + (row[n + 7] - row[n + 3]) * f;
      if (la < 0.002) {
        d[p + 3] = 0;
        continue;
      }
      const lr = row[n] + (row[n + 4] - row[n]) * f;
      const lg = row[n + 1] + (row[n + 5] - row[n + 1]) * f;
      const lb = row[n + 2] + (row[n + 6] - row[n + 2]) * f;
      d[p] += la * (lift(d[p], lr) - d[p]);
      d[p + 1] += la * (lift(d[p + 1], lg) - d[p + 1]);
      d[p + 2] += la * (lift(d[p + 2], lb) - d[p + 2]);
    }
  }
}

const LAND = light(LAND_LIGHT);
const TREES = light(TREE_LIGHT);

/** Grid units per pixel of the glow in the air. It is soft, so it can be small. */
const AIR = 4;
let air: HTMLCanvasElement | null = null;

/** The glow in the air behind the mountains: the night sky with the same light on it. */
function glowInAir() {
  if (air) return air;
  const w = Math.ceil(LAND_REACH.w / AIR);
  const h = Math.ceil(LAND_REACH.h / AIR);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) return null;
  const picture = g.createImageData(w, h);
  const d = picture.data;
  const at = new Float32Array(4);
  for (let py = 0; py < h; py++) {
    const v = LAND_REACH.y + (py + 0.5) * AIR;
    // The colour of the sky at this height.
    let k = 0;
    while (k < SKY.length - 2 && v > SKY[k + 1][0]) k++;
    const f = Math.min(1, Math.max(0, (v - SKY[k][0]) / (SKY[k + 1][0] - SKY[k][0])));
    const sr = SKY[k][1] + (SKY[k + 1][1] - SKY[k][1]) * f;
    const sg = SKY[k][2] + (SKY[k + 1][2] - SKY[k][2]) * f;
    const sb = SKY[k][3] + (SKY[k + 1][3] - SKY[k][3]) * f;
    for (let px = 0; px < w; px++) {
      lightAt(LAND, LAND_REACH.x + (px + 0.5) * AIR, v, at, 0);
      const p = (py * w + px) * 4;
      d[p] = lift(sr, at[0]);
      d[p + 1] = lift(sg, at[1]);
      d[p + 2] = lift(sb, at[2]);
      d[p + 3] = at[3] * 255;
    }
  }
  g.putImageData(picture, 0, 0);
  air = canvas;
  return canvas;
}

type Picture = { name: LayerName; img: HTMLImageElement };

const loaded = (img: HTMLImageElement | null): img is HTMLImageElement =>
  Boolean(img && img.complete && img.naturalWidth > 0);

/** The widest any of the pictures is. Painting the valley larger than this only costs time. */
const WIDEST = 4320;

function pictures(box: HTMLElement) {
  const found: Picture[] = [];
  for (const picture of box.querySelectorAll<HTMLElement>("[data-layer]")) {
    const img = picture.querySelector("img");
    const name = picture.dataset.layer as LayerName | undefined;
    if (img && name && name in LAYERS) found.push({ name, img });
  }
  return found;
}

/** These canvases are painted once and read back, never animated. */
const context = (canvas: HTMLCanvasElement) => canvas.getContext("2d", { willReadFrequently: true });

export function createNight(parts: NightParts): Night {
  const land = context(parts.landDark);
  const landLit = context(parts.landLit);
  const trees = context(parts.treesDark);
  const treesLit = context(parts.treesLit);
  const landPictures = pictures(parts.landBox);
  const treePictures = pictures(parts.treesBox);
  const glow = parts.landBox.querySelector<HTMLImageElement>(".scene-glow");
  const floor = getComputedStyle(parts.treesBox).getPropertyValue("--floor").trim() || "#1d1b21";
  /** A spare canvas to work on. */
  const spare = document.createElement("canvas");
  const all = [...landPictures, ...treePictures].map((p) => p.img);
  if (glow) all.push(glow);

  /** Sizes a canvas to its frame and says where the grid sits on it. */
  const fit = (canvas: HTMLCanvasElement, frame: HTMLElement, box: HTMLElement) => {
    // Two canvas pixels per screen pixel is as sharp as this art gets, and
    // on a very large screen the pictures themselves run out first.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, WIDEST / Math.max(1, box.offsetWidth));
    const width = Math.round(frame.clientWidth * dpr);
    const height = Math.round(frame.clientHeight * dpr);
    if (!width || !height) return null;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    return {
      width,
      height,
      dpr,
      /** Canvas pixels per grid unit, and where the grid's corner is. */
      k: (box.offsetWidth / 2000) * dpr,
      x: Math.round((box.offsetLeft - frame.offsetLeft) * dpr),
      y: Math.round((box.offsetTop - frame.offsetTop) * dpr),
    };
  };

  /** Where a part of the grid falls on a canvas, in whole pixels, kept inside it. */
  const reach = (at: { width: number; height: number; k: number; x: number; y: number }, r: { x: number; y: number; w: number; h: number }) => {
    const x = Math.max(0, Math.floor(at.x + r.x * at.k));
    const y = Math.max(0, Math.floor(at.y + r.y * at.k));
    const right = Math.min(at.width, Math.ceil(at.x + (r.x + r.w) * at.k));
    const bottom = Math.min(at.height, Math.ceil(at.y + (r.y + r.h) * at.k));
    return right > x && bottom > y ? { x, y, w: right - x, h: bottom - y } : null;
  };

  /** Lays a lit canvas exactly over its part of the dark one. */
  const place = (canvas: HTMLCanvasElement, r: { x: number; y: number; w: number; h: number }, dpr: number) => {
    canvas.width = r.w;
    canvas.height = r.h;
    canvas.style.left = `${r.x / dpr}px`;
    canvas.style.top = `${r.y / dpr}px`;
    canvas.style.width = `${r.w / dpr}px`;
    canvas.style.height = `${r.h / dpr}px`;
  };

  const paintLand = () => {
    if (!land || !landLit) return;
    const at = fit(parts.landDark, parts.land, parts.landBox);
    if (!at) return;
    land.setTransform(1, 0, 0, 1, 0, 0);
    land.clearRect(0, 0, at.width, at.height);
    // From here on, draw on the scene's 2000 x 1000 grid.
    land.setTransform(at.k, 0, 0, at.k, at.x, at.y);
    if (loaded(glow)) {
      land.globalAlpha = 0.34;
      land.drawImage(glow, 0, 0, 2000, 1000);
      land.globalAlpha = 1;
    }
    for (const { name, img } of landPictures) {
      if (loaded(img)) land.drawImage(img, 0, LAYERS[name].y, 2000, LAYERS[name].h);
    }

    const whole = reach(at, { x: 0, y: 0, w: 2000, h: 1000 });
    if (!whole) return;
    const dark = land.getImageData(whole.x, whole.y, whole.w, whole.h);
    darken(dark.data);
    land.putImageData(dark, whole.x, whole.y);

    // The same land with the light on it, over a glow in the air behind it.
    const r = reach(at, LAND_REACH);
    const g = spare.getContext("2d", { willReadFrequently: true });
    const glowing = glowInAir();
    if (!r || !g || !glowing) return;
    const lit = land.getImageData(r.x, r.y, r.w, r.h);
    brighten(lit.data, r.w, (r.x - at.x) / at.k, (r.y - at.y) / at.k, 1 / at.k, LAND);
    spare.width = r.w;
    spare.height = r.h;
    g.putImageData(lit, 0, 0);
    place(parts.landLit, r, at.dpr);
    landLit.setTransform(at.k, 0, 0, at.k, at.x - r.x, at.y - r.y);
    landLit.drawImage(glowing, LAND_REACH.x, LAND_REACH.y, LAND_REACH.w, LAND_REACH.h);
    landLit.setTransform(1, 0, 0, 1, 0, 0);
    landLit.drawImage(spare, 0, 0);
    spare.width = 0;
  };

  const paintTrees = () => {
    if (!trees || !treesLit) return;
    const at = fit(parts.treesDark, parts.trees, parts.treesBox);
    if (!at) return;
    trees.setTransform(1, 0, 0, 1, 0, 0);
    trees.clearRect(0, 0, at.width, at.height);
    trees.setTransform(at.k, 0, 0, at.k, at.x, at.y);
    for (const { name, img } of treePictures) {
      if (loaded(img)) trees.drawImage(img, 0, LAYERS[name].y, 2000, LAYERS[name].h);
    }
    // The dark earth under the last layer.
    trees.fillStyle = floor;
    trees.fillRect(-200, 999, 2400, 500);

    const whole = reach(at, { x: -200, y: 0, w: 2400, h: 1500 });
    if (!whole) return;
    const dark = trees.getImageData(whole.x, whole.y, whole.w, whole.h);
    darken(dark.data);
    trees.putImageData(dark, whole.x, whole.y);

    // The light falls on the nearest trees, less the darker ones standing in
    // front of them, so nothing spills onto the forest floor.
    const r = reach(at, TREE_REACH);
    const near = treePictures.find((p) => p.name === "near");
    const front = treePictures.find((p) => p.name === "floor");
    const g = spare.getContext("2d", { willReadFrequently: true });
    if (!r || !g || !near || !front || !loaded(near.img) || !loaded(front.img)) return;
    spare.width = r.w;
    spare.height = r.h;
    g.setTransform(at.k, 0, 0, at.k, at.x - r.x, at.y - r.y);
    g.drawImage(near.img, 0, LAYERS.near.y, 2000, LAYERS.near.h);
    g.globalCompositeOperation = "destination-out";
    g.drawImage(front.img, 0, LAYERS.floor.y, 2000, LAYERS.floor.h);
    g.globalCompositeOperation = "source-over";
    const lit = g.getImageData(0, 0, r.w, r.h);
    darken(lit.data);
    brighten(lit.data, r.w, (r.x - at.x) / at.k, (r.y - at.y) / at.k, 1 / at.k, TREES);
    place(parts.treesLit, r, at.dpr);
    treesLit.putImageData(lit, 0, 0);
    spare.width = 0;
  };

  /* Each canvas is painted once all of its pictures have arrived (or failed),
     and again only if the window has changed. The two are painted in separate
     turns, so the page is never held up for long. */
  const settled = (list: (HTMLImageElement | null)[]) => list.every((img) => !img || img.complete);
  const made = (frame: HTMLElement, box: HTMLElement, list: (HTMLImageElement | null)[]) =>
    [
      frame.clientWidth,
      frame.clientHeight,
      box.offsetWidth,
      box.offsetLeft - frame.offsetLeft,
      box.offsetTop - frame.offsetTop,
      window.devicePixelRatio,
      ...list.map((img) => (loaded(img) ? img.currentSrc : "")),
    ].join("|");

  const landFrom = [...landPictures.map((p) => p.img), glow];
  const treesFrom = treePictures.map((p) => p.img);
  let landMade = "";
  let treesMade = "";
  let unreadable = false;
  let next: ReturnType<typeof setTimeout> | undefined;

  const attempt = (work: () => void) => {
    try {
      work();
    } catch {
      // The pictures could not be read back. Leave them as drawn, let the
      // stylesheet darken them, and go without the light.
      unreadable = true;
      parts.landDark.style.filter = NIGHT_FILTER;
      parts.treesDark.style.filter = NIGHT_FILTER;
    }
  };

  /** Has the pictures unpacked ahead of time, off to one side, so painting them is quick. */
  const ready = (list: (HTMLImageElement | null)[]) =>
    Promise.all(list.filter(loaded).map((img) => (img.decode ? img.decode().catch(() => undefined) : undefined)));

  let stopped = false;
  const paintNow = () => {
    if (unreadable || stopped) return;
    if (settled(landFrom)) {
      const from = made(parts.land, parts.landBox, landFrom);
      if (from !== landMade) {
        landMade = from;
        void ready(landFrom).then(() => {
          if (!stopped && !unreadable && from === landMade) attempt(paintLand);
        });
      }
    }
    if (settled(treesFrom)) {
      const from = made(parts.trees, parts.treesBox, treesFrom);
      if (from !== treesMade) {
        treesMade = from;
        void ready(treesFrom).then(() => {
          clearTimeout(next);
          // A turn of its own, after the land.
          next = setTimeout(() => {
            if (!stopped && !unreadable && from === treesMade) attempt(paintTrees);
          }, 0);
        });
      }
    }
  };

  // Several pictures often arrive together, and a window is resized in many
  // small steps: paint once, a moment after the last of them.
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const soon = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paintNow);
  };
  const paint = () => {
    clearTimeout(timer);
    timer = setTimeout(soon, 140);
  };

  // The pictures load when the page comes near them.
  for (const img of all) {
    img.addEventListener("load", soon);
    img.addEventListener("error", soon);
  }
  paintNow();

  return {
    paint,
    stop: () => {
      stopped = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(next);
      for (const img of all) {
        img.removeEventListener("load", soon);
        img.removeEventListener("error", soon);
      }
    },
  };
}
