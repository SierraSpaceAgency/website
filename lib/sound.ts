/** The launch soundtrack, made in the browser. Nothing plays unless asked. */
export function createLaunchSound() {
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const out = ctx.createGain();
  out.gain.value = 0.5;
  out.connect(ctx.destination);

  /** A short tone for each count. The last one is higher. */
  const beep = (last = false) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = last ? 1320 : 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (last ? 0.5 : 0.16));
    osc.connect(gain).connect(out);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  };

  /** Engine roar: filtered noise that swells, then fades as the rocket leaves. */
  const roar = (seconds: number) => {
    const length = Math.ceil(ctx.sampleRate * 2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < length; i++) {
      brown = (brown + (Math.random() * 2 - 1) * 0.045) / 1.012;
      data[i] = brown * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.setValueAtTime(140, ctx.currentTime);
    low.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 1.6);
    low.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + seconds);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    noise.connect(low).connect(gain).connect(out);
    noise.start();
    noise.stop(ctx.currentTime + seconds + 0.1);
  };

  return {
    beep,
    roar,
    resume: () => ctx.resume(),
    close: () => ctx.close(),
  };
}

export type LaunchSound = NonNullable<ReturnType<typeof createLaunchSound>>;
