import { cardStops } from "./layout";
import type { MotionStore } from "./motion-store";

const SNAP_DELAY = 140;
const STEP_DELAY = 2000;
const LAST_STEP_DELAY = 1400;

export function attachCardAutoplay(store: MotionStore): () => void {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playing = false;
  let played = false;
  let stepTimer: ReturnType<typeof setTimeout> | undefined;
  let snapTimer: ReturnType<typeof setTimeout> | undefined;

  const goTo = (top: number): void => {
    window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const step = (index: number): void => {
    const stops = cardStops(store.live.viewportHeight);
    const target = stops[index];
    if (target === undefined) {
      playing = false;
      played = true;
      return;
    }
    goTo(target);
    stepTimer = setTimeout(
      () => {
        step(index + 1);
      },
      index === stops.length - 1 ? LAST_STEP_DELAY : STEP_DELAY,
    );
  };

  const stopAutoplay = (): void => {
    if (!playing) {
      return;
    }
    clearTimeout(stepTimer);
    playing = false;
    played = true;
  };

  const snap = (): void => {
    if (playing) {
      return;
    }
    const { viewportHeight: v, scrollY: y } = store.live;
    const stops = cardStops(v);
    const [first, , last] = stops;
    if (y < first - 1.2 * v) {
      played = false;
    }
    if (!reducedMotion && !played && y >= first - 0.35 * v && y <= first + 0.3 * v) {
      playing = true;
      step(0);
      return;
    }
    if (y < first - 0.35 * v || y > last + 0.15 * v) {
      return;
    }
    let nearest = first;
    for (const stop of stops) {
      if (Math.abs(stop - y) < Math.abs(nearest - y)) {
        nearest = stop;
      }
    }
    if (Math.abs(nearest - y) >= 4) {
      goTo(nearest);
    }
  };

  const onScroll = (): void => {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(snap, SNAP_DELAY);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", stopAutoplay, { passive: true });
  window.addEventListener("touchstart", stopAutoplay, { passive: true });
  window.addEventListener("keydown", stopAutoplay);

  return () => {
    clearTimeout(stepTimer);
    clearTimeout(snapTimer);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("wheel", stopAutoplay);
    window.removeEventListener("touchstart", stopAutoplay);
    window.removeEventListener("keydown", stopAutoplay);
  };
}
