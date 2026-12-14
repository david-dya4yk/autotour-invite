import { at, clamp01, createRandom, easeInOutCubic, sign } from "./math";

const COUNT = 5200;
const ROAD_COUNT = 2600;
const ROAD_LENGTH = 33;
const DEPTH = 7;
const REPEL_RADIUS = 120;
const CAR_X0 = -2.34;
const CAR_X1 = 2.36;
const CAR_CENTER_Y = 0.72;
const WHEEL_X = [-1.42, 1.45] as const;
const WHEEL_RADIUS = 0.36;
const ARCH_RADIUS = 0.47;
const ROOF_X = [-2.34, -2.31, -2.0, -1.1, -0.5, 0.15, 0.9, 1.55, 2.1, 2.33, 2.36];
const ROOF_Y = [0.36, 0.72, 0.9, 1.0, 1.06, 1.38, 1.36, 1.12, 1.02, 0.95, 0.42];
const WINDOW_X = [-0.5, 0.15, 0.9, 1.5, -0.5];
const WINDOW_Y = [1.06, 1.36, 1.34, 1.1, 1.06];
const ROOF_LINES = [-0.92, -0.55, -0.2, 0.2, 0.55, 0.92];
const SIDE_LINES = [0.18, 0.5, 0.82];
const ROAD_PALETTE = ["#f2f2f2", "#8a8a8a", "#ff1600"] as const;
const HEAD_LIGHTS = [
  { x: -2.33, y: 0.08, z: -0.66, rgb: "255,255,255" },
  { x: -2.33, y: 0.08, z: 0.66, rgb: "255,255,255" },
  { x: 2.36, y: 0.19, z: -0.6, rgb: "238,33,36" },
  { x: 2.36, y: 0.19, z: 0.6, rgb: "238,33,36" },
] as const;

export type ShapeId = "vortex" | "sphere" | "car" | "stars";

export type Keyframe = Readonly<{
  at: number;
  shape: ShapeId;
  cy: number;
  scale: number;
  alpha: number;
  tilt: number;
  rot: number;
}>;

export type ParticleField = Readonly<{
  sphere: Float32Array;
  car: Float32Array;
  stars: Float32Array;
  angle: Float32Array;
  radius: Float32Array;
  height: Float32Array;
  speed: Float32Array;
  delay: Float32Array;
  color: Uint8Array;
  twinkle: Float32Array;
  buffer: Float32Array;
  road: Float32Array;
  roadColor: Uint8Array;
}>;

export type SceneFrame = Readonly<{
  from: Keyframe;
  to: Keyframe;
  t: number;
  viewportHeight: number;
  viewportWidth: number;
  canvasHeight: number;
  time: number;
  ignition: number;
  ignited: boolean;
  pointerX: number;
  pointerY: number;
  client: Readonly<{ x: number; y: number }> | null;
  roadAlpha: number;
  roadOffset: number;
}>;

function roofY(x: number): number {
  if (x <= at(ROOF_X, 0)) {
    return at(ROOF_Y, 0);
  }
  for (let i = 0; i < ROOF_X.length - 1; i++) {
    const ax = at(ROOF_X, i);
    const bx = at(ROOF_X, i + 1);
    if (x >= ax && x <= bx) {
      const span = bx - ax;
      const t = span === 0 ? 0 : (x - ax) / span;
      return at(ROOF_Y, i) + (at(ROOF_Y, i + 1) - at(ROOF_Y, i)) * t;
    }
  }
  return at(ROOF_Y, ROOF_Y.length - 1);
}

function floorY(x: number): number {
  let bottom = 0.22;
  for (const wheel of WHEEL_X) {
    const dx = x - wheel;
    if (Math.abs(dx) < ARCH_RADIUS) {
      bottom = Math.max(bottom, 0.36 + Math.sqrt(ARCH_RADIUS * ARCH_RADIUS - dx * dx));
    }
  }
  return bottom;
}

function halfWidth(x: number, y: number): number {
  let width = 0.95;
  if (x < -1.9) {
    width *= 1 - ((-1.9 - x) / 0.46) * 0.22;
  }
  if (x > 2.0) {
    width *= 1 - ((x - 2.0) / 0.36) * 0.2;
  }
  if (y > 1.04) {
    width *= 1 - ((y - 1.04) / 0.34) * 0.24;
  }
  return width;
}

function put(list: Float32Array, index: number, x: number, y: number, z: number): void {
  list[index * 3] = x;
  list[index * 3 + 1] = y;
  list[index * 3 + 2] = z;
}

type CarPoint = { x: number; y: number; z: number; color: number };

function carPoint(rnd: () => number, kind: number, baseColor: number): CarPoint {
  if (kind < 0.34) {
    const station = Math.floor(rnd() * 58);
    const x = CAR_X0 + 0.03 + (CAR_X1 - CAR_X0 - 0.06) * (station / 57);
    const top = roofY(x);
    const bottom = floorY(x);
    const segment = rnd();
    if (segment < 0.18) {
      return { x, y: bottom, z: (rnd() * 2 - 1) * halfWidth(x, bottom), color: baseColor };
    }
    if (segment < 0.62) {
      const y = bottom + (top - bottom) * rnd();
      return { x, y, z: (segment < 0.4 ? -1 : 1) * halfWidth(x, y), color: baseColor };
    }
    const f = rnd() * 2 - 1;
    return { x, y: top + 0.05 * (1 - f * f), z: f * halfWidth(x, top), color: baseColor };
  }
  if (kind < 0.6) {
    const x = CAR_X0 + (CAR_X1 - CAR_X0) * rnd();
    const line = rnd();
    const top = roofY(x);
    const bottom = floorY(x);
    if (line < 0.5) {
      const f = at(ROOF_LINES, Math.floor(rnd() * 6));
      return { x, y: top + 0.05 * (1 - f * f), z: f * halfWidth(x, top), color: baseColor };
    }
    const y = bottom + (top - bottom) * at(SIDE_LINES, Math.floor(rnd() * 3));
    return { x, y, z: sign(rnd) * halfWidth(x, y), color: baseColor };
  }
  if (kind < 0.8) {
    const wheel = rnd() < 0.5 ? WHEEL_X[0] : WHEEL_X[1];
    const side = sign(rnd);
    const part = rnd();
    let angle = rnd() * Math.PI * 2;
    let radius: number;
    let z: number;
    let color = 2;
    if (part < 0.55) {
      radius = WHEEL_RADIUS - rnd() * 0.05;
      z = side * (0.86 + rnd() * 0.12);
      color = 1;
    } else if (part < 0.75) {
      radius = 0.24 + rnd() * 0.02;
      z = side * 0.97;
    } else {
      const spoke = Math.floor(rnd() * 5);
      angle = (spoke * Math.PI * 2) / 5 + (rnd() - 0.5) * 0.12;
      radius = 0.04 + rnd() * 0.2;
      z = side * 0.98;
    }
    return {
      x: wheel + Math.cos(angle) * radius,
      y: 0.36 + Math.sin(angle) * radius,
      z,
      color,
    };
  }
  if (kind < 0.9) {
    if (rnd() < 0.6) {
      const segment = Math.floor(rnd() * 4);
      const t = rnd();
      const x = at(WINDOW_X, segment) + (at(WINDOW_X, segment + 1) - at(WINDOW_X, segment)) * t;
      const y = at(WINDOW_Y, segment) + (at(WINDOW_Y, segment + 1) - at(WINDOW_Y, segment)) * t;
      return { x, y, z: sign(rnd) * halfWidth(x, y) * 0.99, color: 0 };
    }
    const u = rnd();
    const x = -0.5 + 0.65 * u;
    const y = 1.06 + 0.32 * u;
    return { x, y, z: (rnd() * 2 - 1) * halfWidth(x, y), color: 0 };
  }
  if (kind < 0.96) {
    if (rnd() < 0.55) {
      const x = -2.31 + rnd() * 0.08;
      const y = 0.76 + rnd() * 0.08;
      return { x, y, z: sign(rnd) * (0.5 + rnd() * 0.32), color: 0 };
    }
    const x = 2.33 + rnd() * 0.03;
    const y = 0.88 + rnd() * 0.06;
    return { x, y, z: (rnd() * 2 - 1) * 0.86, color: 2 };
  }
  const x = CAR_X0 + (CAR_X1 - CAR_X0) * rnd();
  const top = roofY(x);
  const bottom = floorY(x);
  const y = bottom + (top - bottom) * rnd();
  return { x, y, z: (rnd() * 2 - 1) * halfWidth(x, y), color: baseColor };
}

export function buildParticleField(): ParticleField {
  const rnd = createRandom(7);
  const gauss = (): number => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const sphere = new Float32Array(COUNT * 3);
  const car = new Float32Array(COUNT * 3);
  const stars = new Float32Array(COUNT * 3);
  const angle = new Float32Array(COUNT);
  const radius = new Float32Array(COUNT);
  const height = new Float32Array(COUNT);
  const speed = new Float32Array(COUNT);
  const delay = new Float32Array(COUNT);
  const color = new Uint8Array(COUNT);
  const twinkle = new Float32Array(COUNT);

  for (let i = 0; i < COUNT; i++) {
    const kind = rnd();
    const baseColor = rnd() < 0.7 ? 1 : 0;
    const point = carPoint(rnd, kind, baseColor);
    put(car, i, point.x, point.y - CAR_CENTER_Y, point.z);
    color[i] = point.color;

    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(2 * rnd() - 1);
    const r = 1.8 + Math.pow(rnd(), 0.6) * 1.9;
    put(
      sphere,
      i,
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) * 0.8,
      r * Math.sin(phi) * Math.sin(theta),
    );

    const sx = (rnd() - 0.5) * 17;
    const sy = (rnd() - 0.5) * 9.5;
    const sz = (rnd() - 0.5) * 9;
    put(stars, i, sx, sy, sz);

    angle[i] = rnd() * Math.PI * 2;
    radius[i] = 2.25 + gauss() * 0.38;
    height[i] = gauss() * 0.22;
    speed[i] = 0.18 + rnd() * 0.3;
    delay[i] = rnd();
    twinkle[i] = rnd() * 6.28;
  }

  const road = new Float32Array(ROAD_COUNT * 3);
  const roadColor = new Uint8Array(ROAD_COUNT);
  for (let i = 0; i < ROAD_COUNT; i++) {
    const type = rnd();
    let z = rnd() * ROAD_LENGTH;
    let x: number;
    let c: number;
    if (type < 0.5) {
      x = sign(rnd) * (1.75 + (rnd() - 0.5) * 0.07);
      c = 2;
    } else if (type < 0.78) {
      x = (rnd() - 0.5) * 0.09;
      c = 0;
      z = Math.floor(z / 3) * 3 + rnd() * 1.4;
    } else {
      x = (rnd() * 2 - 1) * 1.65;
      c = 1;
    }
    put(road, i, x, (rnd() - 0.5) * 0.03, z);
    roadColor[i] = c;
  }

  return {
    sphere,
    car,
    stars,
    angle,
    radius,
    height,
    speed,
    delay,
    color,
    twinkle,
    buffer: new Float32Array(COUNT * 4),
    road,
    roadColor,
  };
}

function shapePoints(field: ParticleField, shape: ShapeId): Float32Array | null {
  switch (shape) {
    case "sphere":
      return field.sphere;
    case "car":
      return field.car;
    case "stars":
      return field.stars;
    case "vortex":
      return null;
  }
}

function silverTone(ignition: number, carWeight: number): string {
  if (ignition <= 0 || carWeight <= 0.3) {
    return "#9a9a9a";
  }
  const r = Math.round(154 + 101 * ignition);
  const g = Math.round(154 - 120 * ignition);
  const b = Math.round(154 - 140 * ignition);
  return `rgb(${String(r)},${String(g)},${String(b)})`;
}

export function drawParticleScene(
  ctx: CanvasRenderingContext2D,
  field: ParticleField,
  frame: SceneFrame,
): void {
  const { from, to, t, viewportHeight: v, viewportWidth: w, time, ignition, ignited } = frame;
  const e = easeInOutCubic(t);
  const lerp = (a: number, b: number): number => a + (b - a) * e;
  const centerYFactor = lerp(from.cy, to.cy);
  const scale = lerp(from.scale, to.scale);
  let alpha = lerp(from.alpha, to.alpha);
  const tilt = lerp(from.tilt, to.tilt) + frame.pointerY * 0.18;
  const rot = lerp(from.rot, to.rot) + Math.sin(time * 0.25) * 0.12 + frame.pointerX * 0.5;
  const carWeight = (from.shape === "car" ? 1 - e : 0) + (to.shape === "car" ? e : 0);
  if (ignited && carWeight > 0.3) {
    alpha = Math.min(1, alpha + 0.3 * ignition);
  }
  const unit = (Math.min(w, v * 1.7) / 6.2) * scale;
  const focal = unit * DEPTH;
  const cx = w / 2;
  const cy = v * centerYFactor;
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const pointsA = shapePoints(field, from.shape);
  const pointsB = shapePoints(field, to.shape);
  const same = from.shape === to.shape;
  const shake = ignited && carWeight > 0.5 ? 0.006 : 0;
  const { buffer, angle, radius, height, speed, delay, twinkle } = field;
  const pointer = frame.client;
  const sizeFactor = w < 600 ? 0.8 : 1;

  for (let i = 0; i < field.color.length; i++) {
    const tw = at(twinkle, i);
    let ax: number;
    let ay: number;
    let az: number;
    if (pointsA === null) {
      const a = at(angle, i) + time * at(speed, i);
      ax = Math.cos(a) * at(radius, i);
      ay = at(height, i);
      az = Math.sin(a) * at(radius, i);
    } else {
      ax = at(pointsA, i * 3);
      ay = at(pointsA, i * 3 + 1);
      az = at(pointsA, i * 3 + 2);
    }
    let px = ax;
    let py = ay;
    let pz = az;
    if (!same) {
      let bx: number;
      let by: number;
      let bz: number;
      if (pointsB === null) {
        const a = at(angle, i) + time * at(speed, i);
        bx = Math.cos(a) * at(radius, i);
        by = at(height, i);
        bz = Math.sin(a) * at(radius, i);
      } else {
        bx = at(pointsB, i * 3);
        by = at(pointsB, i * 3 + 1);
        bz = at(pointsB, i * 3 + 2);
      }
      const ti = easeInOutCubic(clamp01(t * 1.6 - at(delay, i) * 0.6));
      const swirl = Math.sin(ti * Math.PI) * 0.6;
      px = ax + (bx - ax) * ti + Math.sin(tw + time) * swirl;
      py = ay + (by - ay) * ti + Math.cos(tw * 1.3 + time) * swirl;
      pz = az + (bz - az) * ti;
    }
    if (from.shape === "stars" && same) {
      px += Math.sin(time * 0.1 + tw) * 0.15;
    }
    py += Math.sin(time * 1.3 + tw) * 0.012;
    if (shake > 0) {
      py += Math.sin(time * 60 + i) * shake;
    }
    const rx = px * cosR + pz * sinR;
    const rz0 = -px * sinR + pz * cosR;
    const ry = py * cosT - rz0 * sinT;
    const rz = py * sinT + rz0 * cosT;
    const zz = DEPTH + rz;
    if (zz < 0.5) {
      buffer[i * 4 + 3] = 0;
      continue;
    }
    const k = focal / zz;
    let sx = cx + rx * k;
    let sy = cy - ry * k;
    if (pointer !== null) {
      const dx = sx - pointer.x;
      const dy = sy - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < REPEL_RADIUS * REPEL_RADIUS) {
        const d = d2 > 0 ? Math.sqrt(d2) : 1;
        const push = (1 - d / REPEL_RADIUS) * 34;
        sx += (dx / d) * push;
        sy += (dy / d) * push;
      }
    }
    const depth = clamp01((DEPTH + 3 - zz) / 6);
    buffer[i * 4] = sx;
    buffer[i * 4 + 1] = sy;
    buffer[i * 4 + 2] = (0.7 + depth * 1.5) * (k / unit) * sizeFactor;
    buffer[i * 4 + 3] = alpha * (0.3 + 0.7 * depth) * (0.75 + 0.25 * Math.sin(time * 2 + tw));
  }

  ctx.globalCompositeOperation = "lighter";
  const palette = ["#f2f2f2", silverTone(ignition, carWeight), "#ee2124"];
  for (const [c, fill] of palette.entries()) {
    ctx.fillStyle = fill;
    for (let j = 0; j < field.color.length; j++) {
      if (field.color[j] !== c) {
        continue;
      }
      const a = at(buffer, j * 4 + 3);
      if (a <= 0.01) {
        continue;
      }
      const size = at(buffer, j * 4 + 2);
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillRect(at(buffer, j * 4) - size / 2, at(buffer, j * 4 + 1) - size / 2, size, size);
    }
  }

  if (frame.roadAlpha > 0.01) {
    drawRoad(ctx, field, frame, cx, frame.pointerX);
  }

  if (carWeight > 0.7) {
    const power = (ignited ? 0.55 + 0.45 * ignition : 0.22) * ((carWeight - 0.7) / 0.3);
    for (const [index, light] of HEAD_LIGHTS.entries()) {
      const qx = light.x * cosR + light.z * sinR;
      const qz0 = -light.x * sinR + light.z * cosR;
      const qy = light.y * cosT - qz0 * sinT;
      const qz = light.y * sinT + qz0 * cosT;
      const k = focal / (DEPTH + qz);
      const gx = cx + qx * k;
      const gy = cy - qy * k;
      const glow = unit * (index < 2 ? 0.55 : 0.4) * (1 + 0.6 * ignition);
      const gradient = ctx.createRadialGradient(gx, gy, 0, gx, gy, glow);
      gradient.addColorStop(0, `rgba(${light.rgb},${(0.9 * power).toFixed(3)})`);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = gradient;
      ctx.fillRect(gx - glow, gy - glow, glow * 2, glow * 2);
    }
  }
}

function drawRoad(
  ctx: CanvasRenderingContext2D,
  field: ParticleField,
  frame: SceneFrame,
  cx: number,
  pointerX: number,
): void {
  const { viewportHeight: v, viewportWidth: w, roadOffset, roadAlpha } = frame;
  const horizon = v * 0.5;
  const focal = (Math.min(w, v * 1.7) / 6.2) * DEPTH;
  const { road, roadColor } = field;
  for (const [c, fill] of ROAD_PALETTE.entries()) {
    ctx.fillStyle = fill;
    for (let q = 0; q < roadColor.length; q++) {
      if (roadColor[q] !== c) {
        continue;
      }
      const zr =
        ((((at(road, q * 3 + 2) - roadOffset) % ROAD_LENGTH) + ROAD_LENGTH) % ROAD_LENGTH) - 5;
      const zq = DEPTH + zr;
      if (zq < 0.7) {
        continue;
      }
      const k = focal / zq;
      const sx = cx + at(road, q * 3) * k + pointerX * -40 * ((k / focal) * 7);
      const sy = horizon + (1.3 + at(road, q * 3 + 1)) * k;
      if (sy > frame.canvasHeight + 10) {
        continue;
      }
      const fade = Math.min(1, (27 - zr) / 12) * Math.min(1, (zq - 0.7) / 1.5);
      const size = (c === 2 ? 2.2 : 1.6) * Math.max(0.6, (k / (focal / 7)) * 0.9);
      ctx.globalAlpha = clamp01(fade * roadAlpha * (c === 1 ? 0.35 : 0.95));
      ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
    }
  }
}
