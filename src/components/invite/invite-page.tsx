"use client";

import { type JSX, useCallback, useEffect, useRef, useState } from "react";

import coinLogo from "@/assets/coin-logo.png";
import mascot from "@/assets/mascot.jpg";
import { attachCardAutoplay } from "@/lib/invite/card-autoplay";
import { sectionLayout } from "@/lib/invite/layout";
import { clamp01 } from "@/lib/invite/math";
import { motionStore } from "@/lib/invite/motion-store";
import { InviteRenderer } from "@/lib/invite/renderer";

import { FinaleSection } from "./finale-section";
import { useMotion } from "./hooks";
import { IntroSection } from "./intro-section";
import { ManifestoSection } from "./manifesto-section";
import { MarqueeSection } from "./marquee-section";
import { ProgramSection } from "./program-section";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { TicketSection } from "./ticket-section";

export function InvitePage(): JSX.Element {
  const motion = useMotion();
  const particlesRef = useRef<HTMLCanvasElement>(null);
  const faceRef = useRef<HTMLCanvasElement>(null);
  const [ignited, setIgnited] = useState(false);

  useEffect(() => {
    motionStore.setIgnited(ignited);
  }, [ignited]);

  useEffect(() => {
    const particles = particlesRef.current;
    const face = faceRef.current;
    if (particles === null || face === null) {
      return undefined;
    }
    const renderer = new InviteRenderer(particles, face, motionStore, {
      coinLogo: coinLogo.src,
      mascot: mascot.src,
    });
    renderer.start();
    return () => {
      renderer.stop();
    };
  }, []);

  useEffect(() => attachCardAutoplay(motionStore), []);

  const toggleIgnition = useCallback(() => {
    setIgnited((value) => !value);
  }, []);

  const { viewportHeight: v, scrollY: y } = motion;
  const layout = sectionLayout(v);
  const progress = clamp01(y / Math.max(1, layout.total - v));

  return (
    <main className="relative w-full overflow-x-clip bg-black font-mono font-light text-snow">
      <canvas
        ref={particlesRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-1 block w-full"
        style={{ height: v }}
      />
      <SiteHeader progress={progress} />
      <IntroSection motion={motion} faceCanvasRef={faceRef} />
      <ManifestoSection motion={motion} />
      <MarqueeSection />
      <ProgramSection motion={motion} />
      <TicketSection motion={motion} />
      <FinaleSection height={layout.finale} ignited={ignited} onToggleIgnition={toggleIgnition} />
      <SiteFooter />
    </main>
  );
}
