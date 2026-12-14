import { at, createRandom } from "./math";

const SIZE = 640;
const EDGE = 0.045;
const SOFT = 0.012;
const OCTAVES = [
  { cells: 6, weight: 0.55 },
  { cells: 14, weight: 0.3 },
  { cells: 34, weight: 0.15 },
] as const;

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (ctx === null) {
    throw new Error("Canvas 2D context is not available");
  }
  return ctx;
}

function offscreen(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  return { canvas, ctx: context2d(canvas) };
}

function buildBurnField(): Float32Array {
  const random = createRandom(11);
  const grids = OCTAVES.map(({ cells, weight }) => {
    const grid = new Float32Array((cells + 1) * (cells + 1));
    for (let i = 0; i < grid.length; i++) {
      grid[i] = random();
    }
    return { cells, weight, grid };
  });
  const field = new Float32Array(SIZE * SIZE);
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let noise = 0;
      for (const { cells, weight, grid } of grids) {
        const fx = (x / SIZE) * cells;
        const fy = (y / SIZE) * cells;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        let tx = fx - ix;
        let ty = fy - iy;
        tx = tx * tx * (3 - 2 * tx);
        ty = ty * ty * (3 - 2 * ty);
        const row = cells + 1;
        const a = at(grid, iy * row + ix);
        const b = at(grid, iy * row + ix + 1);
        const c = at(grid, (iy + 1) * row + ix);
        const d = at(grid, (iy + 1) * row + ix + 1);
        noise += weight * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty);
      }
      const dx = x / SIZE - 0.18;
      const dy = y / SIZE - 0.95;
      const value = (Math.sqrt(dx * dx + dy * dy) / 1.25) * 0.62 + noise * 0.38;
      field[y * SIZE + x] = value;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  for (let i = 0; i < field.length; i++) {
    field[i] = (at(field, i) - min) / (max - min);
  }
  return field;
}

function maskAlpha(value: number): number {
  if (value <= 0) {
    return 0;
  }
  if (value >= SOFT) {
    return 255;
  }
  return Math.round((value / SOFT) * 255);
}

export function burnThreshold(progress: number): number {
  return -0.08 + progress * 1.18;
}

export class CoinFace {
  readonly size = SIZE;
  readonly field = buildBurnField();

  private readonly logo = new Image();
  private readonly mascot = new Image();
  private readonly logoLayer = offscreen();
  private readonly maskLayer = offscreen();
  private readonly fxLayer = offscreen();
  private readonly maskData: ImageData;
  private readonly fxData: ImageData;
  private loaded = 0;
  private lastProgress = -1;
  private lastPaint = 0;

  constructor(logoSrc: string, mascotSrc: string) {
    this.maskData = this.maskLayer.ctx.createImageData(SIZE, SIZE);
    this.fxData = this.fxLayer.ctx.createImageData(SIZE, SIZE);
    const onLoad = (): void => {
      this.loaded += 1;
      this.lastProgress = -1;
    };
    this.logo.addEventListener("load", onLoad, { once: true });
    this.mascot.addEventListener("load", onLoad, { once: true });
    this.logo.src = logoSrc;
    this.mascot.src = mascotSrc;
  }

  get ready(): boolean {
    return this.loaded >= 2;
  }

  draw(canvas: HTMLCanvasElement, timestamp: number, progress: number): void {
    if (!this.ready) {
      return;
    }
    const burning = progress > 0 && progress < 1;
    if (progress === this.lastProgress && !(burning && timestamp - this.lastPaint > 60)) {
      return;
    }
    this.lastProgress = progress;
    this.lastPaint = timestamp;

    const threshold = burnThreshold(progress);
    const flicker = 0.85 + 0.15 * Math.sin(timestamp / 70);
    const mask = this.maskData.data;
    const fx = this.fxData.data;
    const { field } = this;

    for (let i = 0; i < SIZE * SIZE; i++) {
      const v = at(field, i) - threshold;
      const j = i * 4;
      mask[j + 3] = maskAlpha(v);
      if (v > -SOFT && v < EDGE) {
        const q = (v + SOFT) / (EDGE + SOFT);
        fx[j] = 255;
        fx[j + 1] = Math.round((210 - q * 190) * flicker);
        fx[j + 2] = Math.round(Math.max(0, 120 - q * 260));
        fx[j + 3] = Math.round(255 * (1 - q * 0.35));
      } else if (v >= EDGE && v < EDGE * 3) {
        fx[j] = 24;
        fx[j + 1] = 4;
        fx[j + 2] = 2;
        fx[j + 3] = Math.round(220 * (1 - (v - EDGE) / (EDGE * 2)));
      } else {
        fx[j + 3] = 0;
      }
    }

    this.maskLayer.ctx.putImageData(this.maskData, 0, 0);
    this.fxLayer.ctx.putImageData(this.fxData, 0, 0);

    const logoCtx = this.logoLayer.ctx;
    logoCtx.globalCompositeOperation = "source-over";
    logoCtx.clearRect(0, 0, SIZE, SIZE);
    logoCtx.drawImage(this.logo, 0, 0, SIZE, SIZE);
    logoCtx.globalCompositeOperation = "destination-in";
    logoCtx.drawImage(this.maskLayer.canvas, 0, 0);
    logoCtx.globalCompositeOperation = "source-over";

    const ctx = context2d(canvas);
    ctx.save();
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.beginPath();
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(this.mascot, 0, 0, SIZE, SIZE);
    ctx.drawImage(this.logoLayer.canvas, 0, 0);
    if (burning) {
      ctx.drawImage(this.fxLayer.canvas, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      ctx.filter = "blur(10px)";
      ctx.globalAlpha = 0.9 * flicker;
      ctx.drawImage(this.fxLayer.canvas, 0, 0);
      ctx.filter = "none";
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();
  }
}
