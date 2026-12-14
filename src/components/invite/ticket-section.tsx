import Image from "next/image";
import { type JSX, type PointerEvent, useState } from "react";

import mascot from "@/assets/mascot.jpg";
import { EVENT } from "@/lib/invite/event";
import { sectionLayout } from "@/lib/invite/layout";
import { clamp01, easeInOutCubic } from "@/lib/invite/math";
import type { MotionSnapshot } from "@/lib/invite/motion-store";

import { Countdown } from "./countdown";

type TicketSectionProps = Readonly<{ motion: MotionSnapshot }>;

type Tilt = Readonly<{ x: number; y: number; glareX: number; glareY: number }>;

const REST: Tilt = { x: 0, y: 0, glareX: 30, glareY: 20 };

const DETAILS = [
  { id: "date", label: "Дата", value: EVENT.date },
  { id: "time", label: "Початок", value: EVENT.time },
  { id: "venue", label: "Місце", value: EVENT.venue },
] as const;

const SILVER = {
  background:
    "linear-gradient(125deg, #f4f4f4 0%, #c9c9c9 28%, #f7f7f7 52%, #a8a8a8 78%, #e6e6e6 100%)",
};
const STUB = { background: "linear-gradient(160deg, #ce0100 0%, #720606 100%)" };
const SHINE = {
  background:
    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.75) 50%, rgba(255,255,255,0) 100%)",
};

export function TicketSection({ motion }: TicketSectionProps): JSX.Element {
  const [tilt, setTilt] = useState<Tilt>(REST);
  const { scrollY: y, viewportHeight: v } = motion;
  const { ticketStart } = sectionLayout(v);
  const enter = easeInOutCubic(clamp01((y - ticketStart + 0.7 * v) / (0.6 * v)));
  const heading = easeInOutCubic(clamp01((y - ticketStart + 0.85 * v) / (0.45 * v)));

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.pointerType !== "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const fx = (event.clientX - rect.left) / rect.width;
    const fy = (event.clientY - rect.top) / rect.height;
    setTilt({
      x: (fx - 0.5) * 18,
      y: (0.5 - fy) * 14,
      glareX: Math.round(fx * 100),
      glareY: Math.round(fy * 100),
    });
  };

  const onPointerLeave = (): void => {
    setTilt(REST);
  };

  return (
    <section aria-label="Квиток" className="relative box-border" style={{ minHeight: "120svh" }}>
      <div
        className="relative z-2 box-border flex flex-col items-center justify-center gap-12 px-5 pt-30 pb-20"
        style={{ minHeight: "120svh" }}
      >
        <div
          className="flex flex-col items-center gap-2.5 text-center"
          style={{
            opacity: heading.toFixed(3),
            transform: `translateY(${String(Math.round((1 - heading) * 50))}px) scale(${(0.9 + 0.1 * heading).toFixed(3)})`,
          }}
        >
          <p className="m-0 font-sans text-[clamp(40px,9vw,128px)] leading-[0.95] font-black tracking-[-0.02em] whitespace-nowrap text-white [text-shadow:0_4px_40px_rgba(0,0,0,.8)]">
            {EVENT.date} <span className="text-crimson">|</span> {EVENT.time}
          </p>
          <p className="m-0 font-sans text-[clamp(18px,2vw,26px)] font-semibold tracking-[0.12em] text-mist uppercase">
            {EVENT.venueFull}
          </p>
        </div>

        <div className="w-[min(860px,100%)] perspective-distant">
          <div
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            className="rounded-[18px] shadow-[0_40px_90px_rgba(206,1,0,.35),0_0_0_1px_rgba(255,255,255,.12)] transition-transform duration-120 ease-out"
            style={{
              transform: `rotateX(${((1 - enter) * 55 + tilt.y).toFixed(2)}deg) rotateY(${tilt.x.toFixed(2)}deg) translateZ(${String(Math.round((1 - enter) * -200))}px)`,
            }}
          >
            <div className="relative isolate flex flex-wrap overflow-hidden rounded-[18px] [clip-path:inset(0_round_18px)]">
              <div
                className="relative box-border flex min-w-0 flex-[999_1_420px] flex-col gap-[clamp(18px,4vw,26px)] overflow-hidden px-[clamp(20px,5vw,36px)] py-[clamp(22px,5vw,34px)] text-[#0a0a0a]"
                style={SILVER}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-[-20%] left-0 w-[30%] motion-safe:animate-shine"
                  style={SHINE}
                />
                <p className="relative m-0 font-mono text-xs font-medium tracking-[0.3em] uppercase">
                  Admit one · VIP
                </p>
                <p className="relative m-0 font-sans text-[clamp(26px,3.6vw,46px)] leading-[1.05] font-black tracking-[-0.01em] wrap-anywhere uppercase">
                  Autotour: <span className="text-crimson">Brand new day</span>
                </p>
                <dl className="relative m-0 flex flex-wrap gap-x-8 gap-y-3.5">
                  {DETAILS.map((detail) => (
                    <div key={detail.id} className="flex flex-col gap-1.5">
                      <dt className="font-mono text-[11px] tracking-[0.22em] text-[#3a3a3a] uppercase">
                        {detail.label}
                      </dt>
                      <dd className="m-0 font-sans text-[clamp(18px,4.6vw,22px)] font-extrabold whitespace-nowrap">
                        {detail.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="relative m-0 font-mono text-[clamp(13px,3.6vw,15px)] leading-normal font-light text-[#1f1f1f]">
                  Прем’єра бренду · нова айдентика · кінопоказ «Месники: Сходження Доктора Дума»
                </p>
              </div>
              <div
                className="relative box-border flex flex-[1_1_200px] flex-col items-center justify-center gap-4 border-t-2 border-dashed border-white/45 px-5 py-6.5 sm:border-t-0 sm:border-l-2"
                style={STUB}
              >
                <Image
                  src={mascot}
                  alt="Маскот AUTO TOUR"
                  width={128}
                  height={128}
                  className="size-32 rounded-full object-cover shadow-[0_12px_30px_rgba(0,0,0,.45),0_0_40px_rgba(255,22,0,.35)]"
                />
                <span className="font-mono text-[13px] font-medium tracking-[0.4em] text-white uppercase">
                  Ignition
                </span>
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                style={{
                  background: `radial-gradient(circle at ${String(tilt.glareX)}% ${String(tilt.glareY)}%, rgba(255,255,255,.75) 0%, rgba(255,255,255,0) 45%)`,
                }}
              />
            </div>
          </div>
        </div>

        <Countdown />
      </div>
    </section>
  );
}
