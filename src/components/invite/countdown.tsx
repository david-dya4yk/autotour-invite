import type { JSX } from "react";

import { EVENT } from "@/lib/invite/event";

import { useNow } from "./hooks";

const DAY = 86_400_000;
const HOUR = 3_600_000;
const MINUTE = 60_000;
const SECOND = 1000;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function units(remaining: number | null): readonly { id: string; value: string; label: string }[] {
  const format = (size: number, modulo: number): string =>
    remaining === null ? "--" : pad(Math.floor(remaining / size) % modulo);
  return [
    { id: "days", value: format(DAY, Number.POSITIVE_INFINITY), label: "днів" },
    { id: "hours", value: format(HOUR, 24), label: "годин" },
    { id: "minutes", value: format(MINUTE, 60), label: "хвилин" },
    { id: "seconds", value: format(SECOND, 60), label: "секунд" },
  ];
}

export function Countdown(): JSX.Element {
  const now = useNow();
  const remaining = now === null ? null : Math.max(0, EVENT.startsAt - now);

  return (
    <div
      role="timer"
      aria-label="Зворотний відлік до 22 грудня, 19:00"
      className="grid w-full max-w-[474px] grid-cols-4 gap-2 sm:w-auto sm:gap-3.5"
    >
      {remaining === 0 ? (
        <p className="col-span-4 m-0 text-center font-sans text-[28px] font-extrabold text-ember uppercase">
          Запалювання вже почалось
        </p>
      ) : (
        units(remaining).map((unit) => (
          <div
            key={unit.id}
            className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl border border-white/16 bg-black/60 py-3.5 backdrop-blur-[6px] sm:w-27 sm:py-4.5"
          >
            <span className="font-sans text-[clamp(28px,8vw,40px)] leading-none font-black text-white tabular-nums">
              {unit.value}
            </span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-ash uppercase sm:text-[11px] sm:tracking-[0.22em]">
              {unit.label}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
