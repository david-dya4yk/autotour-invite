import { clamp01 } from "./math";

export const MARQUEE_HEIGHT = 240;

const FOOTER_HEIGHT = 110;

export type SectionLayout = Readonly<{
  intro: number;
  manifesto: number;
  marquee: number;
  program: number;
  ticket: number;
  finale: number;
  total: number;
  programStart: number;
  ticketStart: number;
  finaleStart: number;
}>;

export function sectionLayout(viewportHeight: number): SectionLayout {
  const v = viewportHeight;
  const intro = 3 * v;
  const manifesto = 2.6 * v;
  const program = 3 * v;
  const ticket = 1.2 * v;
  const finale = v;
  const programStart = intro + manifesto + MARQUEE_HEIGHT;
  const ticketStart = programStart + program;
  const finaleStart = ticketStart + ticket;
  return {
    intro,
    manifesto,
    marquee: MARQUEE_HEIGHT,
    program,
    ticket,
    finale,
    total: finaleStart + finale + FOOTER_HEIGHT,
    programStart,
    ticketStart,
    finaleStart,
  };
}

export function introProgress(scrollY: number, viewportHeight: number): number {
  return clamp01(scrollY / (2 * viewportHeight));
}

export function burnProgress(scrollY: number, viewportHeight: number): number {
  return clamp01((introProgress(scrollY, viewportHeight) - 0.03) / 0.3);
}

export function programProgress(scrollY: number, viewportHeight: number): number {
  const { programStart } = sectionLayout(viewportHeight);
  return clamp01((scrollY - programStart - 0.2 * viewportHeight) / (1.6 * viewportHeight));
}

export function cardStops(viewportHeight: number): readonly [number, number, number] {
  const base = sectionLayout(viewportHeight).programStart + 0.2 * viewportHeight;
  const span = 1.6 * viewportHeight;
  return [base, base + 0.5 * span, base + span];
}

export function coinDiameter(viewportWidth: number): number {
  return Math.min(300, viewportWidth * 0.46);
}

export function coinHalfThickness(viewportWidth: number): number {
  return Math.round(coinDiameter(viewportWidth) * 0.07);
}

export function coinDepth(progress: number): number {
  return progress < 0.45 ? progress * 220 : 99 - (progress - 0.45) * 1900;
}
