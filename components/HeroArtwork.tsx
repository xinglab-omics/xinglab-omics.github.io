"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { SiteImage } from "@/components/SiteImage";

const BEACONS = [
  { cx: 185, cy: 590, color: "#8f1d22", delay: "0s" },
  { cx: 525, cy: 405, color: "#4f6d8c", delay: "1.6s" },
  { cx: 735, cy: 255, color: "#5a786d", delay: "3.1s" }
];

const SIGNAL_ARC = "M 135,645 C 305,610 415,470 540,380 C 655,295 750,245 845,195";

export function HeroArtwork() {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType === "touch" || !stageRef.current) return;
    const { clientX, clientY } = e;
    if (frameRef.current) return;
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = 0;
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return;
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      setOffset({ x: -(nx * 14), y: -(ny * 10) });
    });
  };

  const handlePointerLeave = () => {
    window.cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="hero-art-stage pointer-events-auto mix-blend-multiply will-change-transform"
      style={{
        opacity: "var(--hero-art-opacity, 1)",
        transform:
          "translate3d(var(--hero-art-x, 0px), var(--hero-art-y, 0px), 0) scale(var(--hero-art-scale, 1))"
      }}
    >
      <figure
        className="hero-art-figure relative"
        style={{
          transform: !reduceMotion
            ? `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`
            : "none",
          transition: "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <div className={`relative ${!reduceMotion ? "hero-living-float" : ""}`}>
          <SiteImage
            src="/images/hero/hero-constellation.png"
            alt="Editorial ink-and-watercolor illustration flowing from spectral repository discs and chromatographic MS/MS waves through a neural-network lattice into small-molecule structures."
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1280px) 920px, (min-width: 1024px) 58vw, 94vw"
            className="block h-auto w-full select-none object-contain"
          />

          {!reduceMotion ? (
            <svg
              viewBox="0 0 1000 750"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <g fill="none">
                <path
                  d={SIGNAL_ARC}
                  stroke="#8f1d22"
                  strokeOpacity="0.12"
                  strokeWidth="1.2"
                  strokeDasharray="3 6"
                />
                <circle r="3.2" fill="#8f1d22" fillOpacity="0.65">
                  <animateMotion dur="7.5s" repeatCount="indefinite" path={SIGNAL_ARC} />
                </circle>
                <circle r="2.6" fill="#4f6d8c" fillOpacity="0.55">
                  <animateMotion dur="9.2s" begin="3.4s" repeatCount="indefinite" path={SIGNAL_ARC} />
                </circle>
              </g>

              {BEACONS.map((b, idx) => (
                <g key={idx} transform={`translate(${b.cx} ${b.cy})`}>
                  <circle
                    r="14"
                    fill="none"
                    stroke={b.color}
                    strokeWidth="1.4"
                    className="hero-beacon-ring"
                    style={{ animationDelay: b.delay }}
                  />
                  <circle r="2.8" fill={b.color} fillOpacity="0.55" />
                </g>
              ))}
            </svg>
          ) : null}
        </div>
      </figure>
    </div>
  );
}
