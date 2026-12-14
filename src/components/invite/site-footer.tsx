import Image from "next/image";
import type { JSX } from "react";

import { EVENT } from "@/lib/invite/event";

export function SiteFooter(): JSX.Element {
  return (
    <footer className="relative z-2 flex flex-wrap items-center justify-between gap-4.5 border-t border-white/10 bg-black px-[clamp(20px,4vw,48px)] py-9">
      <Image
        src="/images/logo.svg"
        width={264}
        height={28}
        alt="AUTOTOUR"
        unoptimized
        className="block h-7 w-auto"
      />
      <p className="m-0 font-mono text-xs tracking-[0.2em] text-ash uppercase">
        Don’t miss the ignition · {EVENT.date} · {EVENT.time}
      </p>
    </footer>
  );
}
