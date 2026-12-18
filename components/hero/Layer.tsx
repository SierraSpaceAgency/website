/* The valley is painted in layers. Each one is a transparent picture placed
   on a 2000 x 1000 grid, so the page can move them apart for depth. */

export const LAYERS = {
  clouds: { y: 399.31, h: 160.42, widths: [1920, 3840] },
  // The far ridge is soft with distance, so it stops a size short of the rest.
  far: { y: 384.38, h: 615.62, widths: [1280, 1920, 2880] },
  mid: { y: 410.76, h: 589.24, widths: [1280, 1920, 2880, 4320] },
  near: { y: 503.47, h: 496.53, widths: [1280, 1920, 2880, 4320] },
  floor: { y: 402.78, h: 597.22, widths: [1280, 1920, 2880, 4320] },
  firs: { y: 428.12, h: 334.03, widths: [1280, 1920, 2880, 4320] },
} as const;

export type LayerName = keyof typeof LAYERS;

/** How wide the scene is drawn, for each shape of screen. */
export const SCENE_SIZES =
  "(max-aspect-ratio: 3/4) 390vw, (max-aspect-ratio: 1/1) 200vw, (max-aspect-ratio: 16/10) 126vw, 114vw";

type Props = {
  name: LayerName;
  /** Load straight away. Only the hero asks for this. */
  eager?: boolean;
  sizes?: string;
};

export default function Layer({ name, eager = false, sizes = SCENE_SIZES }: Props) {
  const { y, h, widths } = LAYERS[name];
  const set = (ext: string, list: readonly number[]) =>
    list.map((w) => `/scene/hero/${name}-${w}.${ext} ${w}w`).join(", ");
  // Phones never need the largest files.
  const small = widths.filter((w) => w <= 1920);
  return (
    <picture className="layer" data-layer={name} style={{ top: `${y / 10}%` }}>
      <source media="(max-width: 600px)" type="image/avif" srcSet={set("avif", small)} sizes={sizes} />
      <source media="(max-width: 600px)" type="image/webp" srcSet={set("webp", small)} sizes={sizes} />
      <source type="image/avif" srcSet={set("avif", widths)} sizes={sizes} />
      <img
        src={`/scene/hero/${name}-1920.webp`}
        srcSet={set("webp", widths)}
        sizes={sizes}
        width={2000}
        height={Math.round(h)}
        alt=""
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        draggable={false}
      />
    </picture>
  );
}
