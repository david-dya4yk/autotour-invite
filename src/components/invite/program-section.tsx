import type { CSSProperties, JSX } from "react";

import { cn } from "@/lib/cn";
import { programProgress, sectionLayout } from "@/lib/invite/layout";
import { clamp01, easeInOutCubic } from "@/lib/invite/math";
import type { MotionSnapshot } from "@/lib/invite/motion-store";

type ProgramSectionProps = Readonly<{ motion: MotionSnapshot }>;

type ProgramItem = Readonly<{
  id: string;
  number: string;
  label: string;
  title: string;
  description: string;
  featured: boolean;
}>;

const PROGRAM: readonly ProgramItem[] = [
  {
    id: "premiere",
    number: "01",
    label: "Прем’єра",
    title: "Прем’єра нового бренду",
    description: "Вечір, після якого все зміниться.",
    featured: false,
  },
  {
    id: "identity",
    number: "02",
    label: "Айдентика",
    title: "Знайомство з новою айдентикою",
    description: "Побач першим, яким тепер буде AUTO TOUR.",
    featured: false,
  },
  {
    id: "screening",
    number: "03",
    label: "Кінопоказ",
    title: "Спеціальний кінопоказ «Месники: Сходження Доктора Дума»",
    description: "Вечір завершиться на великому екрані.",
    featured: true,
  },
];

const FEATURED_SURFACE: CSSProperties = {
  background: "linear-gradient(160deg,#ff1600 0%,#ce0100 45%,#720606 100%)",
  boxShadow: "0 30px 80px rgba(206,1,0,.45)",
};

const PLAIN_SURFACE: CSSProperties = {
  background: "linear-gradient(160deg,rgba(26,26,26,.92) 0%,rgba(11,11,11,.95) 100%)",
  border: "1px solid rgba(255,255,255,.14)",
  boxShadow: "0 30px 80px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.08)",
};

export function ProgramSection({ motion }: ProgramSectionProps): JSX.Element {
  const { scrollY: y, viewportHeight: v, viewportWidth: w } = motion;
  const layout = sectionLayout(v);
  const progress = programProgress(y, v);
  const ringDeg = -easeInOutCubic(progress) * 240;
  const cardWidth = Math.min(420, w * 0.8);
  const cardHeight = Math.min(500, v * 0.56);
  const radius = cardWidth * 0.62;
  const active = Math.round(progress * 2);
  const heading = easeInOutCubic(clamp01((y - layout.programStart + 0.6 * v) / (0.5 * v)));

  return (
    <section aria-label="Програма вечора" className="relative" style={{ height: layout.program }}>
      <div
        className="sticky top-0 z-2 flex flex-col items-center justify-center gap-9 overflow-hidden"
        style={{ height: v }}
      >
        <div
          className="flex flex-col items-center gap-2.5 px-5 text-center"
          style={{
            opacity: heading.toFixed(3),
            transform: `translateY(${String(Math.round((1 - heading) * 40))}px)`,
          }}
        >
          <h2 className="m-0 font-sans text-[clamp(34px,5vw,64px)] font-black tracking-[-0.01em] text-white uppercase">
            На тебе чекає
          </h2>
        </div>

        <div
          className="relative perspective-[1400px]"
          style={{ width: cardWidth, height: cardHeight }}
        >
          <ol
            className="absolute inset-0 m-0 list-none p-0 transform-3d"
            style={{
              transform: `translateZ(${String(Math.round(-radius))}px) rotateY(${ringDeg.toFixed(2)}deg)`,
            }}
          >
            {PROGRAM.map((item, index) => {
              const angle = ((index * 120 + ringDeg) * Math.PI) / 180;
              const visibility = Math.max(0, Math.cos(angle));
              const lift = index === active ? -14 : 0;
              return (
                <li
                  key={item.id}
                  className="absolute inset-0 box-border flex flex-col justify-between rounded-[22px] p-8.5 backface-hidden"
                  style={{
                    ...(item.featured ? FEATURED_SURFACE : PLAIN_SURFACE),
                    transform: `rotateY(${String(index * 120)}deg) translateZ(${String(Math.round(radius))}px) translateY(${String(lift)}px)`,
                    opacity: (0.15 + 0.85 * visibility).toFixed(3),
                  }}
                >
                  <span
                    className={cn(
                      "font-sans text-[clamp(64px,7vw,96px)] leading-[0.8] font-black",
                      item.featured ? "text-white" : "text-crimson",
                    )}
                  >
                    {item.number}
                  </span>
                  <div className="flex flex-col gap-3.5">
                    <p
                      className={cn(
                        "m-0 font-mono text-xs tracking-[0.26em] uppercase",
                        item.featured ? "text-[#ffd9d4]" : "text-ember",
                      )}
                    >
                      {item.label}
                    </p>
                    <h3 className="m-0 font-sans text-[clamp(24px,2.6vw,34px)] leading-[1.12] font-extrabold text-white">
                      {item.title}
                    </h3>
                    <p
                      className={cn(
                        "m-0 font-mono text-sm/normal font-light",
                        item.featured ? "text-[#ffe5e1]" : "text-[#bdbdbd]",
                      )}
                    >
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div aria-hidden className="flex gap-2.5">
          {PROGRAM.map((item, index) => (
            <span
              key={item.id}
              className={cn(
                "block h-1.5 rounded-[3px] transition-[width,background-color] duration-300 ease-in-out",
                index === active ? "w-8.5 bg-ember" : "w-2.5 bg-smoke",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
