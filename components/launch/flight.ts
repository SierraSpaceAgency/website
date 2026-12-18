/* The flight itself: the rocket climbs, the page follows it to the top, and
   fire and smoke are drawn on a canvas that covers the screen. Like the
   valley, the smoke is flat shapes with clean edges: rounded puffs in a few
   tones of the scene's own colours, lit warm where they are near the flame. */

type Particle = {
  kind: "fire" | "smoke" | "spark";
  x: number;
  /** Position on the page, not the screen, so smoke stays where it was made. */
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  grow: number;
  spin: number;
  /** Which tone to use: 0 is the darkest, at the back. */
  tone: number;
};

export type FlightParts = {
  /** The full-screen canvas for fire and smoke. */
  canvas: HTMLCanvasElement;
  /** The flying rocket, fixed to the screen. */
  rocket: HTMLElement;
  /** The rocket on the pad, used for the starting position. */
  pad: HTMLElement;
  /** What shakes while the rocket is near the ground, and takes the light of
      the engines: the land, the pad, the trees. */
  shake: HTMLElement[];
  /** Called as the page arrives back at the top. */
  onLand: () => void;
  /** Called once the rocket has left the screen. */
  onDone: () => void;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeInOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

type Rgb = [number, number, number];

/* Smoke, from the shadowed back of the plume to its pale top: first as it is
   in the night air, then as it is with the engine's light on it. */
const COOL: Rgb[] = [
  [58, 62, 116],
  [104, 110, 170],
  [150, 156, 210],
  [200, 205, 238],
];
const WARM: Rgb[] = [
  [150, 86, 102],
  [232, 142, 110],
  [255, 184, 130],
  [255, 222, 176],
];
const FIRE = ["#ff7a4d", "#ffab4f", "#ffd76a", "#fff6d4"];

const mix = (a: Rgb, b: Rgb, t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

export function fly({ canvas, rocket, pad, shake: shaking, onLand, onDone }: FlightParts) {
  /* The light of the engines: --fire is the light on the valley, which fades
     as the rocket leaves, and --lit is the light on the rocket itself, which
     stays. They are set only on the few things that are lit. Set on the whole
     screen, every star in the sky would be worked out again on every frame. */
  const lights = [...shaking, rocket];
  const g = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  const resize = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
  };
  resize();

  const box = pad.getBoundingClientRect();
  const width = box.width;
  const height = box.height;
  const left = box.left;
  const padTop = box.top;
  /* The engine bell sits 64% of the way down the drawing; the rest is flame. */
  const nozzle = height * 0.64;
  const holdTop = vh * 0.3;
  const startScroll = window.scrollY;
  const scrollTime = clamp(2.3 + startScroll / 5200, 2.4, 3.8);
  const LIFT = 0.85; // seconds of fire before the rocket moves
  const SCROLL = 1.55; // when the page starts to follow
  const scrollEnd = SCROLL + scrollTime;
  const exitTime = 0.95;
  // The rocket is gone a little before the email opens, so the valley has a moment.
  const doneAt = scrollEnd + exitTime + 0.75;
  const end = doneAt + 1.2;

  const particles: Particle[] = [];
  const groundY = padTop + window.scrollY + nozzle + height * 0.04;
  let frame = 0;
  /* The flight runs on the clock, not on a count of frames: it takes the same
     time on a slow machine as on a fast one. A slow machine draws fewer
     frames; it never tells the story more slowly. */
  let began = performance.now();
  let hiddenAt = 0;
  let t = 0;
  let stopped = false;
  /** Where the flame is on the screen, and how hard it burns, for the light. */
  const flame = { x: 0, y: 0, power: 0 };
  /** Where the engine was on the page a frame ago. */
  let trail: { x: number; y: number } | null = null;

  rocket.style.width = `${width}px`;
  rocket.style.height = `${height}px`;
  rocket.style.left = `${left}px`;
  rocket.style.top = "0px";
  rocket.style.opacity = "1";
  document.documentElement.classList.add("is-launching");

  const emit = (top: number, tilt: number, dt: number) => {
    const nx = left + width / 2 + tilt * 1.2;
    const ny = top + nozzle + window.scrollY;
    const power = clamp(t / 0.5, 0.25, 1);
    const k = width / 90;
    // A slow frame stands for more time, so it makes more fire and smoke.
    const rate = clamp(dt * 60, 0.5, 6);
    flame.x = nx;
    flame.y = top + nozzle + height * 0.12;
    flame.power = power;

    // A knot of fire at the tip of the flame.
    const fireCount = Math.round(rand(2, 4) * power * rate);
    for (let i = 0; i < fireCount; i++) {
      particles.push({
        kind: "fire",
        x: nx + rand(-7, 7) * k,
        y: ny + rand(6, 22) * k,
        vx: rand(-40, 40) * k,
        vy: rand(300, 600) * k * power,
        age: 0,
        life: rand(0.12, 0.3),
        size: rand(7, 15) * k,
        grow: 0,
        spin: 0,
        tone: Math.floor(rand(0, 4)),
      });
    }
    // On the pad the smoke pours out and piles up. In the air it thins to a
    // pale trail that tapers away behind the rocket.
    const onPad = t < LIFT + 0.9;
    // A slow frame covers more ground, so it lays more smoke, spread back along
    // the way the engine has come: the trail has no gaps on a slow device.
    const smokeCount = onPad ? Math.round(rand(1.1, 2.4) * rate) : Math.round(rand(0.9, 1.9) * rate * clamp(1.25 / k, 1, 1.8));
    const fromX = trail ? trail.x : nx;
    const fromY = trail ? trail.y : ny;
    trail = { x: nx, y: ny };
    for (let i = 0; i < smokeCount; i++) {
      const back = onPad ? 0 : Math.random();
      // Dark puffs are the big ones at the back; the pale ones are small and ride on top.
      const tone = onPad ? Math.min(3, Math.floor(Math.pow(Math.random(), 1.25) * 4)) : 1 + Math.min(2, Math.floor(Math.random() * 3));
      particles.push({
        kind: "smoke",
        x: nx + (fromX - nx) * back + rand(-9, 9) * k,
        y: ny + (fromY - ny) * back + rand(20, 56) * k,
        vx: rand(-60, 60) * k,
        vy: rand(170, 400) * k,
        age: 0,
        life: onPad ? rand(2.2, 3.9) : rand(1.1, 2.0),
        // A small rocket still needs a trail thick enough to read as one line.
        size: onPad ? rand(8, 14) * (1.3 - tone * 0.2) * k : rand(10, 17) * (1.25 - tone * 0.15) * Math.max(k, 1.25),
        grow: (onPad ? rand(10, 21) * (1.3 - tone * 0.18) : rand(3, 9)) * k,
        spin: rand(-1, 1),
        tone,
      });
    }
    if (Math.random() < 0.5) {
      particles.push({
        kind: "spark",
        x: nx + rand(-8, 8) * k,
        y: ny,
        vx: rand(-160, 160) * k,
        vy: rand(240, 620) * k,
        age: 0,
        life: rand(0.4, 0.9),
        size: rand(1.4, 2.8) * k,
        grow: 0,
        spin: 0,
        tone: 0,
      });
    }
  };

  const step = (dt: number) => {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      const drag = p.kind === "smoke" ? 1.9 : p.kind === "fire" ? 1.2 : 0.6;
      p.vx -= p.vx * drag * dt;
      p.vy -= p.vy * drag * dt;
      if (p.kind === "smoke") {
        p.vy -= 26 * dt; // smoke is warm and drifts up
        p.vx += Math.sin(p.age * 3 + p.spin * 6) * 46 * dt; // and curls as it goes
      }
      if (p.kind === "spark") p.vy += 500 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // Exhaust hits the ground and rolls outward along it.
      if (p.y > groundY && p.kind !== "spark") {
        // The dark puffs at the back climb highest, so over the tree tops the
        // cloud has a shadowed rim and a pale, lit heart.
        const back = 3 - p.tone;
        p.y = groundY - rand(0, 10) - (p.kind === "smoke" ? back * rand(4, 12) : 0);
        p.x += rand(-18, 18);
        const push = (p.kind === "smoke" ? rand(140, 700) : rand(80, 240)) * (Math.random() < 0.5 ? -1 : 1);
        p.vx += push;
        // It billows up as well as out.
        p.vy = p.kind === "smoke" ? -rand(14, 60) - back * rand(14, 44) : -Math.abs(p.vy) * 0.08;
        p.grow *= 1.7;
      }
      p.size += p.grow * dt;
    }
  };

  const disc = (x: number, y: number, r: number) => {
    if (!g || r < 0.5) return;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };

  const draw = () => {
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);
    const sy = window.scrollY;
    const reach = 320 * (width / 90);

    // Smoke, back to front: each puff is one flat colour and keeps a clean
    // edge. It swells as it rolls out, then shrinks away to nothing.
    for (let tone = 0; tone < 4; tone++) {
      for (const p of particles) {
        if (p.kind !== "smoke" || p.tone !== tone) continue;
        const y = p.y - sy;
        if (y < -240 || y > vh + 240) continue;
        const f = p.age / p.life;
        const swell = Math.min(1, 0.5 + f / 0.12);
        const fade = Math.pow(clamp((1 - f) / 0.42, 0, 1), 0.7);
        const far = Math.hypot(p.x - flame.x, y - flame.y) / reach;
        const light = clamp(1.15 - far, 0, 1) * flame.power * clamp(1.3 - p.age * 0.55, 0.25, 1);
        g.fillStyle = mix(COOL[tone], WARM[tone], light);
        disc(p.x, y, p.size * swell * fade);
      }
    }

    // Fire: flat discs too, hottest in the middle and drawn last.
    for (let tone = 0; tone < 4; tone++) {
      g.fillStyle = FIRE[tone];
      for (const p of particles) {
        if (p.kind !== "fire" || p.tone !== tone) continue;
        const y = p.y - sy;
        if (y < -200 || y > vh + 200) continue;
        const f = p.age / p.life;
        disc(p.x, y, p.size * (1 - f * f) * (1 - tone * 0.16));
      }
    }
    g.fillStyle = "#ffe9a8";
    for (const p of particles) {
      if (p.kind !== "spark") continue;
      const y = p.y - sy;
      if (y < -200 || y > vh + 200) continue;
      g.globalAlpha = 1 - p.age / p.life;
      g.fillRect(p.x, y, p.size, p.size * 2.4);
    }
    g.globalAlpha = 1;
  };

  const finish = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibility);
    document.documentElement.classList.remove("is-launching");
    for (const el of shaking) el.style.transform = "";
    for (const el of lights) {
      el.style.removeProperty("--fire");
      el.style.removeProperty("--lit");
    }
    rocket.style.opacity = "0";
    if (g) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  let landed = false;
  let told = false;
  let litNow = "";
  let fireNow = "";
  const tick = () => {
    const now = (performance.now() - began) / 1000;
    // The smoke moves by the time that has really passed, up to a point: after
    // a long stall it would only fly apart.
    const dt = clamp(now - t, 0, 0.25);
    t = Math.max(t, now);

    // Where the rocket is on the screen.
    let top = padTop;
    if (t > LIFT) {
      const rise = clamp((t - LIFT) / 1.9, 0, 1);
      // The pad scrolls away under it, so measure from where the pad is now.
      const padNow = padTop + (startScroll - window.scrollY);
      top = Math.min(padNow, padTop + (holdTop - padTop) * rise * rise * (3 - 2 * rise));
      if (rise < 1) top = Math.min(top, padNow - height * 0.9 * rise * rise);
    }
    if (t > scrollEnd) {
      const out = (t - scrollEnd) / exitTime;
      top = holdTop - out * out * (holdTop + height * 1.4);
    }
    const tilt = t > LIFT ? Math.sin(t * 2.2) * 1.4 + Math.sin(t * 5.1) * 0.5 : 0;
    const jitter = t < scrollEnd ? rand(-1, 1) * clamp(1.6 - t * 0.3, 0.5, 1.6) : 0;
    rocket.style.transform = `translate3d(${jitter.toFixed(2)}px, ${top.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg)`;

    // The page follows the rocket up.
    if (t > SCROLL && startScroll > 0) {
      const f = easeInOut(clamp((t - SCROLL) / scrollTime, 0, 1));
      window.scrollTo(0, Math.round(startScroll * (1 - f)));
    }

    // The ground shakes while the rocket is near it.
    const shake = clamp(1 - t / 2.1, 0, 1) * clamp(t / 0.25, 0, 1);
    const shaken = shake > 0.01 ? `translate3d(${(rand(-1, 1) * 7 * shake).toFixed(1)}px, ${(rand(-1, 1) * 5 * shake).toFixed(1)}px, 0)` : "";
    for (const el of shaking) el.style.transform = shaken;
    const lit = clamp(t / 0.45, 0, 1).toFixed(3);
    const fire = (clamp(t / 0.45, 0, 1) * clamp(1 - (t - 1.3) / 1.7, 0, 1)).toFixed(3);
    if (lit !== litNow || fire !== fireNow) {
      litNow = lit;
      fireNow = fire;
      for (const el of lights) {
        el.style.setProperty("--lit", lit);
        el.style.setProperty("--fire", fire);
      }
    }

    if (top > -height * 1.2) emit(top, tilt, dt);
    else flame.power = 0;
    // Small steps keep the smoke rolling the same way whatever the frame rate.
    for (let left = dt; left > 0.0001; left -= 1 / 30) step(Math.min(left, 1 / 30));
    draw();

    if (t > scrollEnd - 0.25 && !landed) {
      landed = true;
      onLand();
    }
    if (t > doneAt && !told) {
      told = true;
      onDone();
    }
    if (t < end) frame = requestAnimationFrame(tick);
    else finish();
  };

  // A tab that is put away stops the clock, and picks the flight up where it was.
  function onVisibility() {
    if (document.hidden) hiddenAt = performance.now();
    else if (hiddenAt) {
      began += performance.now() - hiddenAt;
      hiddenAt = 0;
    }
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibility);
  frame = requestAnimationFrame(tick);
  return finish;
}
