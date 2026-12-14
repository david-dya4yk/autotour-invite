import {
  type CSSProperties,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/cn";
import { sectionLayout } from "@/lib/invite/layout";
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

const STEP_DEG = 360 / PROGRAM.length;
const SWIPE_THRESHOLD = 40;
const AXIS_LOCK_DISTANCE = 8;

type Drag = { id: number; startX: number; startY: number; axis: "x" | "y" | null };

function wrap(index: number): number {
  return ((index % PROGRAM.length) + PROGRAM.length) % PROGRAM.length;
}

function shortestStep(from: number, to: number): number {
  const half = Math.floor(PROGRAM.length / 2);
  let delta = wrap(to - from);
  if (delta > half) {
    delta -= PROGRAM.length;
  }
  return delta;
}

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
  const [turn, setTurn] = useState(0);
  const [dragDeg, setDragDeg] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = stage.current;
    if (element === null) {
      return undefined;
    }
    const blockScroll = (event: TouchEvent): void => {
      if (drag.current?.axis === "x" && event.cancelable) {
        event.preventDefault();
      }
    };
    element.addEventListener("touchmove", blockScroll, { passive: false });
    return () => {
      element.removeEventListener("touchmove", blockScroll);
    };
  }, []);
  const cardWidth = Math.min(420, w * 0.8);
  const cardHeight = Math.min(500, v * 0.56);
  const radius = cardWidth * 0.62;
  const ringDeg = -turn * STEP_DEG + dragDeg;
  const active = wrap(turn);
  const heading = easeInOutCubic(clamp01((y - layout.programStart + 0.6 * v) / (0.5 * v)));
  const motionClass = dragging
    ? "transition-none"
    : "transition-[transform,opacity] duration-700 ease-out";

  const goTo = (index: number): void => {
    setTurn((current) => current + shortestStep(wrap(current), index));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const current = drag.current;
    if (current?.id !== event.pointerId) {
      return;
    }
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (current.axis === null) {
      if (Math.hypot(dx, dy) < AXIS_LOCK_DISTANCE) {
        return;
      }
      current.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (current.axis === "x") {
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      }
    }
    if (current.axis === "x") {
      setDragDeg(Math.max(-STEP_DEG, Math.min(STEP_DEG, (dx / cardWidth) * STEP_DEG)));
    }
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>): void => {
    const current = drag.current;
    if (current?.id !== event.pointerId) {
      return;
    }
    drag.current = null;
    if (current.axis === "x" && event.type === "pointerup") {
      const dx = event.clientX - current.startX;
      if (Math.abs(dx) > SWIPE_THRESHOLD) {
        setTurn((value) => value + (dx < 0 ? 1 : -1));
      }
    }
    setDragDeg(0);
    setDragging(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setTurn((value) => value + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setTurn((value) => value - 1);
    }
  };

  return (
    <section
      aria-label="Програма вечора"
      className="relative z-2 flex flex-col items-center justify-center gap-9 overflow-hidden py-20"
      style={{ minHeight: layout.program }}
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
        ref={stage}
        role="group"
        aria-roledescription="карусель"
        aria-label="Програма вечора, гортай вліво або вправо"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        className="relative cursor-grab touch-pan-y select-none perspective-[1400px] focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-white active:cursor-grabbing"
        style={{ width: cardWidth, height: cardHeight }}
      >
        <ol
          className={cn("absolute inset-0 m-0 list-none p-0 transform-3d", motionClass)}
          style={{
            transform: `translateZ(${String(Math.round(-radius))}px) rotateY(${ringDeg.toFixed(2)}deg)`,
          }}
        >
          {PROGRAM.map((item, index) => {
            const angle = ((index * STEP_DEG + ringDeg) * Math.PI) / 180;
            const visibility = Math.max(0, Math.cos(angle));
            const isActive = index === active;
            return (
              <li
                key={item.id}
                aria-current={isActive ? "step" : undefined}
                aria-hidden={!isActive}
                className={cn(
                  "absolute inset-0 box-border flex flex-col justify-between rounded-[22px] p-8.5 backface-hidden",
                  motionClass,
                )}
                style={{
                  ...(item.featured ? FEATURED_SURFACE : PLAIN_SURFACE),
                  transform: `rotateY(${String(index * STEP_DEG)}deg) translateZ(${String(Math.round(radius))}px) translateY(${isActive ? "-14px" : "0px"})`,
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

      <div className="flex gap-1">
        {PROGRAM.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Картка ${item.number}: ${item.label}`}
            aria-pressed={index === active}
            onClick={() => {
              goTo(index);
            }}
            className="flex h-11 cursor-pointer items-center justify-center border-0 bg-transparent px-1 focus-visible:outline-2 focus-visible:outline-white"
          >
            <span
              className={cn(
                "block h-1.5 rounded-[3px] transition-[width,background-color] duration-300 ease-in-out",
                index === active ? "w-8.5 bg-ember" : "w-2.5 bg-smoke",
              )}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
