import Image from "next/image";
import type { JSX } from "react";

import lava from "@/assets/lava.jpg";
import { cn } from "@/lib/cn";
import { EVENT } from "@/lib/invite/event";

type FinaleSectionProps = Readonly<{
  height: number;
  ignited: boolean;
  onToggleIgnition: () => void;
}>;

const SHADE = {
  background: "linear-gradient(180deg, #000000 0%, rgba(0,0,0,.72) 35%, rgba(0,0,0,.6) 100%)",
};

export function FinaleSection({
  height,
  ignited,
  onToggleIgnition,
}: FinaleSectionProps): JSX.Element {
  return (
    <section
      aria-label="Фінал"
      className="relative box-border overflow-hidden"
      style={{ minHeight: height }}
    >
      <Image
        src={lava}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        draggable={false}
        className="pointer-events-none object-cover transition-[filter] duration-1200 ease-in-out select-none [-webkit-touch-callout:none]"
        style={{
          filter: ignited ? "saturate(1.2) brightness(.8)" : "saturate(.2) brightness(.35)",
        }}
      />
      <div aria-hidden className="absolute inset-0" style={SHADE} />
      <div
        className="relative z-2 box-border flex flex-col items-center justify-end gap-8.5 px-5 pt-25 pb-20 text-center"
        style={{ minHeight: height }}
      >
        <h2 className="m-0 max-w-245 font-sans text-[clamp(32px,5vw,72px)] leading-[1.02] font-black tracking-[-0.02em] text-white uppercase [text-shadow:0_4px_40px_rgba(0,0,0,.9)]">
          Одна епоха завершується.
          <br />
          <span className="text-ember">Інша починається.</span>
        </h2>
        <div className="flex flex-col items-center gap-5">
          <button
            type="button"
            onClick={onToggleIgnition}
            aria-pressed={ignited}
            className={cn(
              "flex size-42 cursor-pointer flex-col items-center justify-center gap-2 rounded-full border-3 border-white font-mono text-[13px] font-medium tracking-[0.2em] text-white uppercase transition-colors duration-300 ease-in-out hover:bg-ember focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white",
              ignited ? "bg-crimson" : "bg-black/45 motion-safe:animate-ignite",
            )}
          >
            <svg
              aria-hidden
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M12 3v8" />
              <path d="M6.3 6.8a8 8 0 1 0 11.4 0" />
            </svg>
            <span>{ignited ? "Ignited" : "Ignition"}</span>
          </button>
          <p
            aria-live="polite"
            className="m-0 font-sans text-[clamp(20px,2.4vw,30px)] font-semibold text-white [text-shadow:0_2px_20px_rgba(0,0,0,.9)]"
          >
            {ignited ? `Двигун запущено. До зустрічі ${EVENT.date}!` : "Don’t miss the ignition."}
          </p>
          {ignited ? (
            <a
              href={EVENT.calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white bg-black/50 px-6.5 font-mono text-[13px] tracking-[0.18em] text-white uppercase no-underline transition-colors duration-200 ease-in-out hover:bg-white hover:text-black focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Додати в календар
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
