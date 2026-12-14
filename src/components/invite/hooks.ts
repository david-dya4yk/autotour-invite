import { useSyncExternalStore } from "react";

import { type MotionSnapshot, motionStore } from "@/lib/invite/motion-store";

export function useMotion(): MotionSnapshot {
  return useSyncExternalStore(
    motionStore.subscribe,
    motionStore.getSnapshot,
    motionStore.getServerSnapshot,
  );
}

function subscribeClock(onTick: () => void): () => void {
  const id = setInterval(onTick, 1000);
  return () => {
    clearInterval(id);
  };
}

function clockSnapshot(): number {
  return Math.floor(Date.now() / 1000) * 1000;
}

function serverClockSnapshot(): null {
  return null;
}

export function useNow(): number | null {
  return useSyncExternalStore(subscribeClock, clockSnapshot, serverClockSnapshot);
}
