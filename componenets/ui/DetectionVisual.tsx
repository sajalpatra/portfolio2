"use client";
import gsap from "gsap";
import { useInView } from "motion/react";
import { RotateCcw } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef } from "react";

/* All positions below are pixels in the screenshot. */
const WIDTH = 1201;
const HEIGHT = 690;
const road = { x: 17, y: 59, width: 866, height: 487 };
const startButton = { x: 150, y: 573, width: 114, height: 32 };
const vehicles = [
  { label: "car 1", x: 577, y: 73, width: 70, height: 68, color: "#2dd4bf", tag: 66 },
  { label: "truck 2", x: 489, y: 226, width: 152, height: 202, color: "#f5a623", tag: 90 },
];

/** The four corners of a box, drawn like a camera's focus marks. */
const corners = (x: number, y: number, w: number, h: number) => {
  const c = Math.min(w, h) * 0.26;
  return [
    `M${x} ${y + c}V${y}H${x + c}`,
    `M${x + w - c} ${y}H${x + w}V${y + c}`,
    `M${x + w} ${y + h - c}V${y + h}H${x + w - c}`,
    `M${x + c} ${y + h}H${x}V${y + h - c}`,
  ].join("");
};

/**
 * The real VisionGuard screen with a short example run drawn over it: the
 * view moves in on the road, both vehicles are found, and the count goes up.
 * The markup is the finished state, so it also works without the animation.
 */
export function DetectionVisual({ active }: { active: boolean }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<SVGTextElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const inView = useInView(root, { amount: 0.5 });

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const setCount = (value: number) => () => {
        if (count.current) count.current.textContent = String(value);
      };
      const tl = gsap.timeline({ paused: true });
      timeline.current = tl;

      tl.set("[data-view]", { scale: 1, transformOrigin: "47% 21%" })
        .set("[data-box], [data-tag], [data-scan], [data-press], [data-replay]", {
          autoAlpha: 0,
        })
        .call(setCount(0))
        // Start Analysis is pressed.
        .fromTo(
          "[data-press]",
          { autoAlpha: 0, scale: 1.25, transformOrigin: "50% 50%" },
          { autoAlpha: 1, scale: 1, duration: 0.35, ease: "power2.out" },
          0.5,
        )
        .to("[data-press]", { autoAlpha: 0, duration: 0.4 }, 1)
        // The view moves in and a scan line passes over the road.
        .to("[data-view]", { scale: 1.5, duration: 1.1, ease: "power2.inOut" }, 1.1)
        .set("[data-scan]", { autoAlpha: 1, y: 0 }, 1.6)
        .to("[data-scan]", { y: road.height, duration: 1.7, ease: "none" }, 1.6)
        .to("[data-scan]", { autoAlpha: 0, duration: 0.2 }, 3.1);

      gsap.utils.toArray<SVGGElement>("[data-box]").forEach((box, i) => {
        const at = 1.95 + i * 0.7;
        tl.fromTo(
          box,
          { autoAlpha: 0, scale: 1.45, transformOrigin: "50% 50%" },
          { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" },
          at,
        )
          .fromTo(
            `[data-tag="${i}"]`,
            { autoAlpha: 0, y: 8 },
            { autoAlpha: 1, y: 0, duration: 0.25 },
            at + 0.35,
          )
          .call(setCount(i + 1), [], at + 0.35);
      });

      // Back out to the whole screen, where the total has changed.
      tl.to("[data-view]", { scale: 1, duration: 1, ease: "power2.inOut" }, 4.3)
        .fromTo(
          "[data-count]",
          { scale: 1 },
          {
            scale: 1.6,
            transformOrigin: "50% 50%",
            duration: 0.25,
            repeat: 1,
            yoyo: true,
          },
          5.2,
        )
        .to("[data-replay]", { autoAlpha: 1, duration: 0.3 }, 5.7);

      return () => {
        timeline.current = null;
        setCount(vehicles.length)();
      };
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (active && inView) timeline.current?.restart();
    else timeline.current?.pause();
  }, [active, inView]);

  return (
    <div ref={root} className="relative overflow-hidden bg-[#1d1e22]">
      <div data-view className="relative">
        <Image
          src="/image/visionguard.webp"
          alt="VisionGuard screen with a road video, detection statistics, traffic flow and alerts"
          width={WIDTH}
          height={HEIGHT}
          sizes="(min-width: 1024px) 66rem, 138vw"
          className="w-full"
        />
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="absolute inset-0 size-full"
          role="img"
          aria-label="Example of an analysis: a car and a truck are found and counted"
        >
          <defs>
            <linearGradient id={`${id}scan`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2dd4bf" stopOpacity="0" />
              <stop offset="1" stopColor="#2dd4bf" stopOpacity="0.4" />
            </linearGradient>
            <clipPath id={`${id}road`}>
              <rect {...road} />
            </clipPath>
          </defs>

          <rect
            data-press
            {...startButton}
            rx="6"
            fill="#ffffff"
            fillOpacity="0.3"
            stroke="#ffffff"
            strokeWidth="3"
            style={{ visibility: "hidden" }}
          />

          <g clipPath={`url(#${id}road)`}>
            <g data-scan style={{ visibility: "hidden" }}>
              <rect
                x={road.x}
                y={road.y - 90}
                width={road.width}
                height="90"
                fill={`url(#${id}scan)`}
              />
              <rect x={road.x} y={road.y - 2} width={road.width} height="3" fill="#2dd4bf" />
            </g>
          </g>

          {vehicles.map(({ label, x, y, width, height, color, tag }, i) => (
            <g key={label}>
              <g data-box>
                <rect x={x} y={y} width={width} height={height} fill={color} fillOpacity="0.14" />
                <path
                  d={corners(x, y, width, height)}
                  fill="none"
                  stroke={color}
                  strokeWidth="4"
                  strokeLinecap="square"
                />
              </g>
              <g data-tag={i}>
                <rect x={x + width + 8} y={y - 2} width={tag} height="30" rx="4" fill={color} />
                <text
                  x={x + width + 8 + tag / 2}
                  y={y + 20}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="700"
                  fill="#0b1210"
                >
                  {label}
                </text>
              </g>
            </g>
          ))}

          {/* Covers the zero in the screenshot. */}
          <rect x="908" y="108" width="30" height="28" fill="#25262c" />
          <text
            ref={count}
            data-count
            x="920"
            y="130"
            textAnchor="middle"
            fontSize="23"
            fontWeight="700"
            fill="#2dd4bf"
            className="font-mono"
          >
            {vehicles.length}
          </text>
        </svg>
      </div>

      <button
        type="button"
        data-replay
        onClick={() => timeline.current?.restart()}
        aria-label="Play the analysis again"
        className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-lg bg-accent text-on-accent transition-colors hover:bg-accent-hover motion-reduce:hidden"
      >
        <RotateCcw className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
