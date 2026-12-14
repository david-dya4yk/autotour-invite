import { burnThreshold, type CoinFace } from "./coin-face";
import { burnProgress, coinDepth, coinDiameter, coinHalfThickness, introProgress } from "./layout";
import { at, createRandom, easeInOutCubic } from "./math";

const CAPACITY = 2600;
const PERSPECTIVE = 1100;
const EMIT_PER_FRAME = 46;
const COLORS = ["#fff1b8", "#ffb020", "#ff4d00", "#c00a00", "#6b6b6b"] as const;
const ASH_BUCKET = 4;

export type EmberInput = Readonly<{
  timestamp: number;
  scrollY: number;
  viewportHeight: number;
  viewportWidth: number;
  pointerX: number;
  pointerY: number;
  reducedMotion: boolean;
}>;

type Vec3 = readonly [number, number, number];

function bucketFor(life: number, ash: boolean): number {
  if (ash) {
    return ASH_BUCKET;
  }
  if (life > 0.75) {
    return 0;
  }
  if (life > 0.45) {
    return 1;
  }
  return life > 0.2 ? 2 : 3;
}

export class EmberSystem {
  private readonly x = new Float32Array(CAPACITY);
  private readonly y = new Float32Array(CAPACITY);
  private readonly z = new Float32Array(CAPACITY);
  private readonly vx = new Float32Array(CAPACITY);
  private readonly vy = new Float32Array(CAPACITY);
  private readonly vz = new Float32Array(CAPACITY);
  private readonly life = new Float32Array(CAPACITY);
  private readonly maxLife = new Float32Array(CAPACITY);
  private readonly size = new Float32Array(CAPACITY);
  private readonly ash = new Uint8Array(CAPACITY);
  private readonly random = createRandom(3);
  private count = 0;
  private last = 0;

  constructor(private readonly face: CoinFace) {}

  draw(ctx: CanvasRenderingContext2D, input: EmberInput): void {
    const dt = this.last === 0 ? 0.016 : Math.min(0.05, (input.timestamp - this.last) / 1000);
    this.last = input.timestamp;
    if (input.reducedMotion) {
      this.count = 0;
      return;
    }
    this.emit(input);
    if (this.count === 0) {
      return;
    }
    this.render(ctx, input, dt);
  }

  private emit(input: EmberInput): void {
    const { scrollY, viewportHeight: v, viewportWidth: w, pointerX, pointerY } = input;
    const progress = burnProgress(scrollY, v);
    if (progress <= 0 || progress >= 1 || !this.face.ready) {
      return;
    }
    const intro = introProgress(scrollY, v);
    const rotY = ((-22 + easeInOutCubic(intro) * 360 + pointerX * 40) * Math.PI) / 180;
    const rotX = ((-intro * 14 - pointerY * 28 + 8) * Math.PI) / 180;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const pose = (px: number, py: number, pz: number): Vec3 => {
      const y1 = py * cosX - pz * sinX;
      const z1 = py * sinX + pz * cosX;
      return [px * cosY + z1 * sinY, y1, -px * sinY + z1 * cosY];
    };
    const diameter = coinDiameter(w);
    const half = coinHalfThickness(w);
    const depth = coinDepth(intro);
    const centerY = v / 2 - 45;
    const threshold = burnThreshold(progress);
    const { field, size } = this.face;
    const normal = pose(0, 0, 1);
    const rnd = this.random;

    let made = 0;
    let tries = 0;
    while (made < EMIT_PER_FRAME && tries < EMIT_PER_FRAME * 40 && this.count < CAPACITY) {
      tries += 1;
      const ix = Math.floor(rnd() * size);
      const iy = Math.floor(rnd() * size);
      const u = ix / size - 0.5;
      const t = iy / size - 0.5;
      if (u * u + t * t > 0.25) {
        continue;
      }
      const edge = at(field, iy * size + ix) - threshold;
      if (edge < -0.02 || edge > 0.05) {
        continue;
      }
      const [ox, oy, oz] = pose(u * diameter, t * diameter, half + 2);
      const i = this.count;
      this.count += 1;
      this.x[i] = w / 2 + ox;
      this.y[i] = centerY + oy;
      this.z[i] = depth + oz;
      const speed = 70 + rnd() * 190;
      const isAsh = rnd() < 0.22;
      this.vx[i] = normal[0] * speed + (rnd() - 0.5) * 140;
      this.vy[i] = normal[1] * speed - 60 - rnd() * 120;
      this.vz[i] = normal[2] * speed + (rnd() - 0.3) * 160;
      const lifetime = (isAsh ? 1.6 : 0.7) + rnd() * 1.3;
      this.maxLife[i] = lifetime;
      this.life[i] = lifetime;
      this.size[i] = isAsh ? 1.6 + rnd() * 2.2 : 1 + rnd() * 2.6;
      this.ash[i] = isAsh ? 1 : 0;
      made += 1;
    }
  }

  private remove(index: number): void {
    this.count -= 1;
    const last = this.count;
    for (const list of [
      this.x,
      this.y,
      this.z,
      this.vx,
      this.vy,
      this.vz,
      this.life,
      this.maxLife,
      this.size,
      this.ash,
    ]) {
      list[index] = at(list, last);
    }
  }

  private render(ctx: CanvasRenderingContext2D, input: EmberInput, dt: number): void {
    const originX = input.viewportWidth / 2;
    const originY = input.viewportHeight / 2;
    const buckets: number[][] = [[], [], [], [], []];
    const time = input.timestamp / 1000;
    const drag = Math.pow(0.35, dt);

    for (let j = 0; j < this.count; j++) {
      const remaining = at(this.life, j) - dt;
      this.life[j] = remaining;
      if (remaining <= 0) {
        this.remove(j);
        j -= 1;
        continue;
      }
      const isAsh = at(this.ash, j) === 1;
      const lift = isAsh ? -40 : -150;
      const vx = at(this.vx, j) * drag + Math.sin(time * 3 + j) * 60 * dt;
      const vy = at(this.vy, j) * drag + lift * dt;
      const vz = at(this.vz, j) * drag;
      this.vx[j] = vx;
      this.vy[j] = vy;
      this.vz[j] = vz;
      const x = at(this.x, j) + vx * dt;
      const y = at(this.y, j) + vy * dt;
      const z = at(this.z, j) + vz * dt;
      this.x[j] = x;
      this.y[j] = y;
      this.z[j] = z;
      if (z > PERSPECTIVE - 60) {
        continue;
      }
      const k = PERSPECTIVE / (PERSPECTIVE - z);
      const f = remaining / at(this.maxLife, j);
      const size = at(this.size, j) * k * (isAsh ? 1 : 0.5 + f * 0.8);
      const alpha = isAsh ? f * 0.45 : Math.min(1, f * 1.6);
      buckets[bucketFor(f, isAsh)]?.push(
        originX + (x - originX) * k,
        originY + (y - originY) * k,
        size,
        alpha,
      );
    }

    for (const [index, color] of COLORS.entries()) {
      const bucket = buckets[index];
      if (bucket === undefined || bucket.length === 0) {
        continue;
      }
      ctx.globalCompositeOperation = index === ASH_BUCKET ? "source-over" : "lighter";
      ctx.fillStyle = color;
      for (let q = 0; q < bucket.length; q += 4) {
        const bx = at(bucket, q);
        const by = at(bucket, q + 1);
        const size = at(bucket, q + 2);
        const alpha = at(bucket, q + 3);
        ctx.globalAlpha = alpha;
        ctx.fillRect(bx - size / 2, by - size / 2, size, size);
        if (index < 2 && size > 2.2) {
          ctx.globalAlpha = alpha * 0.25;
          ctx.fillRect(bx - size * 1.5, by - size * 1.5, size * 3, size * 3);
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}
