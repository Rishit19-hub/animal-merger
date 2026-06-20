import type { CatAnimation } from "@/lib/types";

// A hand-built pixel-art cat drawn with SVG rects (crisp edges, no assets).
// The whole body plays a transient animation; the tail wags continuously.
// Eyes turn into happy "^ ^" arcs whenever the cat is reacting positively.

const ANIM_CLASS: Record<CatAnimation, string> = {
  idle: "anim-idle",
  happy: "anim-happy",
  purr: "anim-purr",
  jump: "anim-jump",
  eat: "anim-eat",
  play: "anim-play",
};

const HAPPY_STATES: CatAnimation[] = ["happy", "purr", "jump", "eat", "play"];

// Palette
const FUR = "#e8a25c";
const FUR_DARK = "#cf8845";
const CREAM = "#fbe9cf";
const PINK = "#f0a9b8";
const DARK = "#4a3f35";

export function PixelCat({
  animation = "idle",
  size = 160,
  className = "",
}: {
  animation?: CatAnimation;
  size?: number;
  className?: string;
}) {
  const happy = HAPPY_STATES.includes(animation);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={`pixelated ${ANIM_CLASS[animation]} ${className}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Pixel cat"
    >
      {/* Tail (wags continuously) */}
      <g className="tail-wag" style={{ transformOrigin: "13px 11px" }}>
        <rect x="13" y="9" width="1" height="1" fill={FUR} />
        <rect x="14" y="8" width="1" height="1" fill={FUR} />
        <rect x="14" y="9" width="1" height="1" fill={FUR_DARK} />
      </g>

      {/* Ears */}
      <rect x="3" y="2" width="2" height="2" fill={FUR} />
      <rect x="11" y="2" width="2" height="2" fill={FUR} />
      <rect x="4" y="3" width="1" height="1" fill={PINK} />
      <rect x="11" y="3" width="1" height="1" fill={PINK} />

      {/* Head */}
      <rect x="3" y="4" width="10" height="5" fill={FUR} />
      <rect x="3" y="4" width="10" height="1" fill={FUR_DARK} />

      {/* Cheeks / muzzle */}
      <rect x="6" y="7" width="4" height="2" fill={CREAM} />

      {/* Eyes */}
      {happy ? (
        <>
          <rect x="5" y="6" width="1" height="1" fill={DARK} />
          <rect x="4" y="5" width="1" height="1" fill={DARK} />
          <rect x="6" y="5" width="1" height="1" fill={DARK} />
          <rect x="10" y="6" width="1" height="1" fill={DARK} />
          <rect x="9" y="5" width="1" height="1" fill={DARK} />
          <rect x="11" y="5" width="1" height="1" fill={DARK} />
        </>
      ) : (
        <>
          <rect x="5" y="5" width="1" height="2" fill={DARK} />
          <rect x="10" y="5" width="1" height="2" fill={DARK} />
        </>
      )}

      {/* Nose + mouth */}
      <rect x="8" y="7" width="1" height="1" fill={PINK} />

      {/* Whiskers */}
      <rect x="2" y="6" width="1" height="1" fill={FUR_DARK} />
      <rect x="13" y="6" width="1" height="1" fill={FUR_DARK} />

      {/* Body */}
      <rect x="4" y="9" width="8" height="4" fill={FUR} />
      <rect x="6" y="10" width="4" height="3" fill={CREAM} />
      <rect x="4" y="9" width="8" height="1" fill={FUR_DARK} />

      {/* Paws */}
      <rect x="5" y="13" width="2" height="1" fill={CREAM} />
      <rect x="9" y="13" width="2" height="1" fill={CREAM} />
    </svg>
  );
}
