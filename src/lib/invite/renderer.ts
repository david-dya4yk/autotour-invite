import { CoinFace } from "./coin-face";
import { EmberSystem } from "./embers";
import { burnProgress, sectionLayout } from "./layout";
import { clamp01 } from "./math";
import type { MotionStore } from "./motion-store";
import {
  buildParticleField,
  drawParticleScene,
  type Keyframe,
  type ParticleField,
} from "./particles";

export type RendererAssets = Readonly<{ coinLogo: string; mascot: string }>;

function keyframes(v: number): readonly [Keyframe, Keyframe, ...Keyframe[]] {
  const layout = sectionLayout(v);
  return [
    { at: 0, shape: "vortex", cy: 0.5, scale: 1, alpha: 1, tilt: 0.32, rot: 0 },
    { at: 0.7 * v, shape: "vortex", cy: 0.5, scale: 1, alpha: 1, tilt: 0.32, rot: 0 },
    { at: 2 * v, shape: "sphere", cy: 0.5, scale: 0.95, alpha: 0.9, tilt: 0.35, rot: 0.8 },
    { at: 3.15 * v, shape: "car", cy: 0.33, scale: 1, alpha: 1, tilt: 0.16, rot: -0.55 },
    {
      at: layout.intro + layout.manifesto - v,
      shape: "car",
      cy: 0.33,
      scale: 1,
      alpha: 1,
      tilt: 0.12,
      rot: 0.75,
    },
    {
      at: layout.programStart + 0.35 * v,
      shape: "stars",
      cy: 0.5,
      scale: 1,
      alpha: 0.45,
      tilt: 0.05,
      rot: 1.6,
    },
    {
      at: layout.finaleStart - 1.1 * v,
      shape: "stars",
      cy: 0.5,
      scale: 1,
      alpha: 0.45,
      tilt: 0.05,
      rot: 2.2,
    },
    {
      at: layout.finaleStart - 0.05 * v,
      shape: "car",
      cy: 0.36,
      scale: 0.92,
      alpha: 0.95,
      tilt: 0.14,
      rot: -0.6,
    },
  ];
}

function segmentAt(
  frames: readonly [Keyframe, Keyframe, ...Keyframe[]],
  y: number,
): { from: Keyframe; to: Keyframe; t: number } {
  for (let i = 0; i < frames.length - 1; i++) {
    const from = frames[i];
    const to = frames[i + 1];
    if (from !== undefined && to !== undefined && y < to.at) {
      return { from, to, t: Math.max(0, (y - from.at) / (to.at - from.at)) };
    }
  }
  const from = frames[frames.length - 2] ?? frames[0];
  const to = frames[frames.length - 1] ?? frames[1];
  return { from, to, t: 1 };
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (ctx === null) {
    throw new Error("Canvas 2D context is not available");
  }
  return ctx;
}

export class InviteRenderer {
  private readonly field: ParticleField = buildParticleField();
  private readonly face: CoinFace;
  private readonly embers: EmberSystem;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  private frame = 0;
  private ignitedAt: number | null = null;

  constructor(
    private readonly particlesCanvas: HTMLCanvasElement,
    private readonly faceCanvas: HTMLCanvasElement,
    private readonly store: MotionStore,
    assets: RendererAssets,
  ) {
    this.ctx = context2d(particlesCanvas);
    this.face = new CoinFace(assets.coinLogo, assets.mascot);
    this.embers = new EmberSystem(this.face);
  }

  start(): void {
    const loop = (timestamp: number): void => {
      this.render(timestamp);
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private render(timestamp: number): void {
    const { live } = this.store;
    const { scrollY: y, viewportHeight: v, viewportWidth: w } = live;
    const reduced = this.reducedMotion.matches;

    this.face.draw(this.faceCanvas, timestamp, burnProgress(y, v));

    const dpr = Math.min(window.devicePixelRatio, 1.5);
    const width = Math.round(w * dpr);
    const height = Math.round(live.canvasHeight * dpr);
    const canvas = this.particlesCanvas;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const seconds = timestamp / 1000;
    const time = reduced ? 0 : seconds;
    if (!live.ignited) {
      this.ignitedAt = null;
    } else {
      this.ignitedAt ??= seconds;
    }
    const ignition = this.ignitedAt === null ? 0 : Math.min(1, (seconds - this.ignitedAt) / 1.2);

    const { ctx } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, live.canvasHeight);

    const segment = segmentAt(keyframes(v), y);
    drawParticleScene(ctx, this.field, {
      ...segment,
      viewportHeight: v,
      viewportWidth: w,
      canvasHeight: live.canvasHeight,
      time,
      ignition,
      ignited: live.ignited,
      pointerX: live.pointerX,
      pointerY: live.pointerY,
      client: live.client,
      roadAlpha: 1 - clamp01((y / (2 * v) - 0.5) / 0.35),
      roadOffset: time * 7 + (y / v) * 12,
    });

    this.embers.draw(ctx, {
      timestamp,
      scrollY: y,
      viewportHeight: v,
      viewportWidth: w,
      pointerX: live.pointerX,
      pointerY: live.pointerY,
      reducedMotion: reduced,
    });

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}
