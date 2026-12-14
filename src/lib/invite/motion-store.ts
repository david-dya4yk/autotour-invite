const FALLBACK_HEIGHT = 900;
const FALLBACK_WIDTH = 1440;
const POINTER_TRACK_LIMIT = 2.2;

export type MotionSnapshot = Readonly<{
  scrollY: number;
  viewportHeight: number;
  viewportWidth: number;
  pointerX: number;
  pointerY: number;
}>;

export type MotionLive = {
  scrollY: number;
  viewportHeight: number;
  viewportWidth: number;
  canvasHeight: number;
  pointerX: number;
  pointerY: number;
  client: { x: number; y: number } | null;
  ignited: boolean;
};

const SERVER_SNAPSHOT: MotionSnapshot = {
  scrollY: 0,
  viewportHeight: FALLBACK_HEIGHT,
  viewportWidth: FALLBACK_WIDTH,
  pointerX: 0,
  pointerY: 0,
};

function measureViewport(unit: "svh" | "lvh"): number {
  const probe = document.createElement("div");
  probe.style.cssText = `position:fixed;top:0;left:0;width:0;height:100${unit};visibility:hidden;pointer-events:none`;
  document.body.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height > 0 ? height : window.innerHeight;
}

export class MotionStore {
  readonly live: MotionLive = {
    ...SERVER_SNAPSHOT,
    canvasHeight: FALLBACK_HEIGHT,
    client: null,
    ignited: false,
  };

  private snapshot: MotionSnapshot = SERVER_SNAPSHOT;
  private readonly listeners = new Set<() => void>();
  private frame = 0;
  private detach: (() => void) | null = null;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    if (this.listeners.size === 1) {
      this.detach = this.attach();
    }
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0 && this.detach !== null) {
        this.detach();
        this.detach = null;
      }
    };
  };

  readonly getSnapshot = (): MotionSnapshot => this.snapshot;

  readonly getServerSnapshot = (): MotionSnapshot => SERVER_SNAPSHOT;

  setIgnited(ignited: boolean): void {
    this.live.ignited = ignited;
  }

  private attach(): () => void {
    const onScroll = (): void => {
      this.live.scrollY = window.scrollY;
      this.schedule();
    };
    const onResize = (): void => {
      const { live } = this;
      const viewportHeight = measureViewport("svh");
      const canvasHeight = measureViewport("lvh");
      const viewportWidth = window.innerWidth;
      if (
        viewportHeight === live.viewportHeight &&
        canvasHeight === live.canvasHeight &&
        viewportWidth === live.viewportWidth
      ) {
        return;
      }
      live.viewportHeight = viewportHeight;
      live.canvasHeight = canvasHeight;
      live.viewportWidth = viewportWidth;
      this.schedule();
    };
    const onPointerMove = (event: PointerEvent): void => {
      if (event.pointerType !== "mouse") {
        return;
      }
      const { live } = this;
      live.client = { x: event.clientX, y: event.clientY };
      live.pointerX = event.clientX / Math.max(1, live.viewportWidth) - 0.5;
      live.pointerY = event.clientY / Math.max(1, live.viewportHeight) - 0.5;
      if (live.scrollY < POINTER_TRACK_LIMIT * live.viewportHeight) {
        this.schedule();
      }
    };
    const onPointerLeave = (): void => {
      this.live.client = null;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    onResize();
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    };
  }

  private schedule(): void {
    if (this.frame !== 0) {
      return;
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      const { scrollY, viewportHeight, viewportWidth, pointerX, pointerY } = this.live;
      this.snapshot = { scrollY, viewportHeight, viewportWidth, pointerX, pointerY };
      for (const listener of this.listeners) {
        listener();
      }
    });
  }
}

export const motionStore = new MotionStore();
