export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function at(list: ArrayLike<number>, index: number): number {
  return list[index] ?? 0;
}

export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function sign(random: () => number): number {
  return random() < 0.5 ? -1 : 1;
}

export function px(value: number): string {
  return `${String(Math.round(value * 10) / 10)}px`;
}
