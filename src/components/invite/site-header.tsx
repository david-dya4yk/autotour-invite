import Image from "next/image";
import type { JSX } from "react";

import { EVENT } from "@/lib/invite/event";

type SiteHeaderProps = Readonly<{ progress: number }>;

const BACKDROP = { background: "linear-gradient(180deg, rgba(0,0,0,.82), rgba(0,0,0,0))" };

export function SiteHeader({ progress }: SiteHeaderProps): JSX.Element {
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 flex flex-wrap items-center justify-between gap-4 px-[clamp(20px,4vw,48px)] py-4.5"
      style={BACKDROP}
    >
      <Image
        src="/images/logo.svg"
        width={226}
        height={24}
        alt="AUTOTOUR"
        priority
        unoptimized
        className="block h-6 w-auto"
      />
      <div className="flex items-center gap-2.5 font-mono text-[13px] font-normal tracking-[0.14em] text-mist uppercase">
        <span
          aria-hidden
          className="size-2 rounded-full bg-ember shadow-[0_0_10px_#ff1600] motion-safe:animate-blink"
        />
        {EVENT.date} · {EVENT.time} · {EVENT.venue}
      </div>
      <div
        aria-hidden
        className="absolute bottom-0 left-0 h-0.5 bg-ember shadow-[0_0_12px_#ff1600]"
        style={{ width: `${(progress * 100).toFixed(2)}%` }}
      />
    </header>
  );
}
