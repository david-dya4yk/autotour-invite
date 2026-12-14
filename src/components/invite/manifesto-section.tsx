import type { JSX } from "react";

import { sectionLayout } from "@/lib/invite/layout";
import { clamp01 } from "@/lib/invite/math";
import type { MotionSnapshot } from "@/lib/invite/motion-store";

type ManifestoSectionProps = Readonly<{ motion: MotionSnapshot }>;

const HIGHLIGHT_FROM = 4;

const WORDS = "Деякі зміни неможливо приховати. Їх потрібно побачити на власні очі."
  .split(" ")
  .map((text, index, all) => ({
    id: `${String(index)}-${text}`,
    text,
    threshold: (index + 0.5) / all.length,
    accent: index >= HIGHLIGHT_FROM,
  }));

const BACKGROUND = {
  background: "radial-gradient(ellipse 60% 45% at 50% 40%, #1a0101 0%, #000000 75%)",
};

export function ManifestoSection({ motion }: ManifestoSectionProps): JSX.Element {
  const { scrollY: y, viewportHeight: v } = motion;
  const reveal = clamp01((y - 3 * v) / (1.4 * v));
  const sub = clamp01((reveal - 0.85) / 0.15);

  return (
    <section
      aria-label="Маніфест"
      className="relative"
      style={{ ...BACKGROUND, height: sectionLayout(v).manifesto }}
    >
      <div
        className="sticky top-0 z-2 box-border flex flex-col justify-end px-[clamp(20px,6vw,96px)] pb-[clamp(40px,8vh,90px)]"
        style={{ height: v }}
      >
        <div className="flex max-w-275 flex-col gap-6">
          <p className="m-0 flex flex-wrap gap-x-[0.26em] font-sans text-[clamp(28px,4.2vw,60px)] leading-[1.08] font-extrabold tracking-[-0.02em] [text-shadow:0_2px_30px_rgba(0,0,0,.9)]">
            {WORDS.map((word) => {
              const lit = word.threshold <= reveal;
              const litColor = word.accent ? "#ff1600" : "#ffffff";
              return (
                <span
                  key={word.id}
                  className="inline-block transition-[color,transform] duration-350 ease-in-out"
                  style={{
                    color: lit ? litColor : "#4a4a4a",
                    transform: `translateY(${lit ? "0" : "8px"})`,
                  }}
                >
                  {word.text}
                </span>
              );
            })}
          </p>
          <p
            className="m-0 max-w-160 font-mono text-[clamp(16px,1.4vw,19px)] leading-[1.6] font-light text-mist [text-shadow:0_2px_20px_rgba(0,0,0,.9)]"
            style={{
              opacity: sub.toFixed(3),
              transform: `translateY(${String(Math.round((1 - sub) * 20))}px)`,
            }}
          >
            Запрошуємо тебе стати частиною особливого вечора — презентації нового обличчя AUTO TOUR.
          </p>
        </div>
      </div>
    </section>
  );
}
