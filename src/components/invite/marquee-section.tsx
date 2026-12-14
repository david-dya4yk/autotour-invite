import type { JSX } from "react";

import { EVENT } from "@/lib/invite/event";
import { MARQUEE_HEIGHT } from "@/lib/invite/layout";

const PRIMARY = `Don’t miss the ignition — ${EVENT.date} — ${EVENT.time} — ${EVENT.venue} — ${EVENT.title} — `;
const SECONDARY = "Одна епоха завершується · Інша починається · You are invited · ";

export function MarqueeSection(): JSX.Element {
  return (
    <section
      aria-hidden
      className="relative z-2 flex flex-col justify-center gap-4.5 overflow-hidden"
      style={{ height: MARQUEE_HEIGHT }}
    >
      <div className="scale-105 -rotate-3 bg-crimson py-3.5 shadow-[0_10px_40px_rgba(206,1,0,.45)]">
        <div className="flex w-max font-sans text-[34px] font-black tracking-[0.02em] whitespace-nowrap text-white uppercase motion-safe:animate-marquee">
          <span className="pr-10">{PRIMARY}</span>
          <span className="pr-10">{PRIMARY}</span>
        </div>
      </div>
      <div className="scale-105 rotate-2 border-y border-white/25 bg-black/70 py-2.5">
        <div className="flex w-max font-mono text-lg font-normal tracking-[0.3em] whitespace-nowrap text-mist uppercase motion-safe:animate-marquee-reverse">
          <span className="pr-10">{SECONDARY}</span>
          <span className="pr-10">{SECONDARY}</span>
        </div>
      </div>
    </section>
  );
}
