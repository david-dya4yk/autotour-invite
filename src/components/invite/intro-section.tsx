import Image from "next/image";
import type { CSSProperties, JSX, RefObject } from "react";

import mascot from "@/assets/mascot.jpg";
import {
  coinDepth,
  coinDiameter,
  coinHalfThickness,
  introProgress,
  sectionLayout,
} from "@/lib/invite/layout";
import { clamp01, easeInOutCubic } from "@/lib/invite/math";
import type { MotionSnapshot } from "@/lib/invite/motion-store";

type IntroSectionProps = Readonly<{
  motion: MotionSnapshot;
  faceCanvasRef: RefObject<HTMLCanvasElement | null>;
}>;

type Glyph = Readonly<{ id: string; char: string; order: number }>;

const LAYER_COUNT = 28;
const FACE_SIZE = 640;

function glyphs(text: string, offset: number): readonly Glyph[] {
  return Array.from(text).map((char, index) => ({
    id: `${String(offset + index)}-${char}`,
    char: char === " " ? " " : char,
    order: offset + index,
  }));
}

const LINE_ONE = glyphs("AUTOTOUR:", 0);
const LINE_TWO = glyphs("BRAND NEW DAY", 9);

const BACKGROUND = {
  background: "radial-gradient(ellipse 70% 40% at 50% 30%, #2a0202 0%, #000000 70%)",
};
const HALO = {
  background:
    "radial-gradient(circle, rgba(255,22,0,.32) 0%, rgba(206,1,0,.1) 40%, rgba(0,0,0,0) 70%)",
};
const FLOOR_SHADOW = {
  background:
    "radial-gradient(ellipse at center, rgba(255,22,0,.45) 0%, rgba(120,0,0,.25) 40%, rgba(0,0,0,0) 72%)",
};
const BACK_RIM = "inset 0 0 0 6px rgba(255,255,255,.14), inset 0 -16px 30px rgba(0,0,0,.45)";
const FRONT_RIM =
  "inset 0 0 0 6px rgba(255,255,255,.2), inset 0 0 0 9px rgba(0,0,0,.18), inset 0 -18px 34px rgba(0,0,0,.42), inset 0 14px 26px rgba(255,255,255,.22)";

function coinLayers(half: number): readonly { id: string; style: CSSProperties }[] {
  return Array.from({ length: LAYER_COUNT }, (_, i) => {
    const z = -half + 0.5 + ((2 * half - 1) * i) / (LAYER_COUNT - 1);
    const middle = 1 - Math.abs(i / (LAYER_COUNT - 1) - 0.5) * 0.5;
    const rib = i % 2 === 1 ? 0.86 : 1;
    const glow = i === LAYER_COUNT - 1 ? " drop-shadow(0 0 36px rgba(238,33,36,.55))" : "";
    return {
      id: `layer-${String(i)}`,
      style: {
        transform: `translateZ(${z.toFixed(2)}px)`,
        background: "linear-gradient(180deg,#ff7a6e 0%,#e3262a 26%,#9e0b0e 62%,#3d0203 100%)",
        filter: `brightness(${(middle * rib).toFixed(2)})${glow}`,
      },
    };
  });
}

function glyphStyle(order: number, progress: number): CSSProperties {
  const lp = easeInOutCubic(clamp01((progress - 0.28 - order * 0.014) / 0.3));
  const rest = 1 - lp;
  const turn = order % 2 === 1 ? 60 : -60;
  return {
    transform: `translateZ(${String(Math.round(rest * -1500))}px) rotateY(${String(Math.round(rest * turn))}deg) translateY(${String(Math.round(rest * 60))}px)`,
    opacity: lp.toFixed(3),
  };
}

export function IntroSection({ motion, faceCanvasRef }: IntroSectionProps): JSX.Element {
  const { scrollY: y, viewportHeight: v, viewportWidth: w, pointerX, pointerY } = motion;
  const progress = introProgress(y, v);
  const rotation = -22 + easeInOutCubic(progress) * 360;
  const diameter = coinDiameter(w);
  const half = coinHalfThickness(w);
  const coinOpacity = progress < 0.62 ? 1 : Math.max(0, 1 - (progress - 0.62) / 0.3);
  const rotationRad = (rotation * Math.PI) / 180;
  const glossX = Math.round(50 - Math.sin(rotationRad) * 55);
  const glossY = Math.round(28 + pointerY * 30);
  const coinTransform = `translateZ(${String(Math.round(coinDepth(progress)))}px) rotateY(${(rotation + pointerX * 40).toFixed(1)}deg) rotateX(${(-progress * 14 - pointerY * 28 + 8).toFixed(1)}deg)`;
  const gloss = `radial-gradient(circle at ${String(glossX)}% ${String(glossY)}%, rgba(255,255,255,.55) 0%, rgba(255,255,255,.12) 28%, rgba(255,255,255,0) 52%), linear-gradient(${String(Math.round(120 + rotation))}deg, rgba(255,255,255,0) 40%, rgba(255,255,255,.18) 50%, rgba(255,255,255,0) 60%)`;

  return (
    <section
      aria-label="Вступ"
      className="relative"
      style={{ ...BACKGROUND, height: sectionLayout(v).intro }}
    >
      <div className="sticky top-0 z-2 overflow-hidden" style={{ height: v }}>
        <div
          aria-hidden
          className="absolute top-[46%] left-1/2 -mt-87.5 -ml-87.5 size-175 rounded-full motion-safe:animate-glow"
          style={HALO}
        />

        <div className="absolute inset-0 flex items-center justify-center perspective-[1100px]">
          <div
            aria-hidden
            className="flex flex-col items-center transform-3d"
            style={{ opacity: coinOpacity }}
          >
            <div className="transform-3d motion-safe:animate-float">
              <div
                className="relative transform-3d"
                style={{ width: diameter, height: diameter, transform: coinTransform }}
              >
                {coinLayers(half).map((layer) => (
                  <div
                    key={layer.id}
                    className="absolute inset-0 rounded-full"
                    style={layer.style}
                  />
                ))}
                <Image
                  src={mascot}
                  alt=""
                  fill
                  sizes="300px"
                  className="rounded-full object-cover backface-hidden"
                  style={{ transform: `rotateY(180deg) translateZ(${String(half)}px)` }}
                />
                <div
                  className="absolute inset-0 rounded-full backface-hidden"
                  style={{
                    transform: `rotateY(180deg) translateZ(${String(half + 0.5)}px)`,
                    boxShadow: BACK_RIM,
                  }}
                />
                <canvas
                  ref={faceCanvasRef}
                  width={FACE_SIZE}
                  height={FACE_SIZE}
                  className="absolute inset-0 block size-full rounded-full bg-[#ee2124] backface-hidden"
                  style={{ transform: `translateZ(${String(half)}px)` }}
                />
                <div
                  className="absolute inset-0 rounded-full backface-hidden"
                  style={{
                    transform: `translateZ(${String(half + 0.5)}px)`,
                    boxShadow: FRONT_RIM,
                  }}
                />
                <div
                  className="absolute inset-0 rounded-full mix-blend-screen backface-hidden"
                  style={{ transform: `translateZ(${String(half + 1)}px)`, background: gloss }}
                />
              </div>
            </div>
            <div
              className="mt-14 h-8.5 rounded-full blur-xs motion-safe:animate-shadow"
              style={{ ...FLOOR_SHADOW, width: diameter * 0.85 }}
            />
          </div>
        </div>

        <div
          className="absolute inset-x-0 top-[13%] flex flex-col items-center gap-3.5 px-6 text-center"
          style={{
            opacity: (1 - clamp01(progress / 0.2)).toFixed(3),
            transform: `translateY(${String(Math.round(-progress * 260))}px)`,
          }}
        >
          <p className="m-0 font-mono text-[clamp(13px,1.4vw,16px)] font-light tracking-[0.5em] text-ember uppercase">
            You are invited
          </p>
          <p className="m-0 max-w-130 font-mono text-[clamp(14px,1.4vw,17px)] leading-normal font-light text-mist">
            Одна епоха завершується. Інша починається.
          </p>
        </div>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-7 px-5 perspective-[900px]">
          <h1
            aria-label="AUTOTOUR: BRAND NEW DAY"
            className="m-0 text-center font-sans leading-[0.9] font-black tracking-[-0.02em] uppercase transform-3d"
          >
            <span
              aria-hidden
              className="block text-[clamp(32px,8vw,124px)] whitespace-nowrap text-white transform-3d"
            >
              {LINE_ONE.map((glyph) => (
                <span
                  key={glyph.id}
                  className="inline-block"
                  style={glyphStyle(glyph.order, progress)}
                >
                  {glyph.char}
                </span>
              ))}
            </span>
            <span
              aria-hidden
              className="block text-[clamp(34px,9.5vw,148px)] whitespace-nowrap text-crimson [text-shadow:0_0_60px_rgba(255,22,0,.55)] transform-3d"
            >
              {LINE_TWO.map((glyph) => (
                <span
                  key={glyph.id}
                  className="inline-block"
                  style={glyphStyle(glyph.order, progress)}
                >
                  {glyph.char}
                </span>
              ))}
            </span>
          </h1>
          <p
            className="m-0 text-center font-mono text-[clamp(12px,1.3vw,15px)] font-normal tracking-[0.28em] text-snow uppercase"
            style={{ opacity: clamp01((progress - 0.72) / 0.2).toFixed(3) }}
          >
            Презентація нового обличчя AUTO TOUR
          </p>
        </div>

        <div
          aria-hidden
          className="absolute inset-x-0 bottom-8.5 flex flex-col items-center gap-2 motion-safe:animate-hint"
          style={{ opacity: (1 - clamp01(progress / 0.12)).toFixed(3) }}
        >
          <svg width="18" height="26" viewBox="0 0 18 26" fill="none">
            <path
              d="M9 2v20M2 15l7 7 7-7"
              stroke="#ff1600"
              strokeWidth="2"
              strokeLinecap="square"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
