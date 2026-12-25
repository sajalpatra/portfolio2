"use client";
import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const WIDTH = 560;
const HEIGHT = 290;

/* The project's own noise schedule: 1000 steps, beta from 0.0001 to 0.02. */
const STEPS = 1000;
const signalLeft = (() => {
  const values = [1];
  for (let t = 0; t < STEPS; t++) {
    const beta = 0.0001 + ((0.02 - 0.0001) * t) / (STEPS - 1);
    values.push(values[t] * (1 - beta));
  }
  return values;
})();

type Point = [x: number, y: number];

/** Repeatable randomness, so the server and the browser draw the same dots. */
function createNormal(seed: number) {
  let state = seed;
  const uniform = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  return () =>
    Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
}

const normal = createNormal(42);
const cloud = (count: number, centre: (i: number) => Point, spread: number) =>
  Array.from({ length: count }, (_, i): Point => {
    const [x, y] = centre(i / count);
    return [x + normal() * spread, y + normal() * spread];
  });

/** The rare class lies along an arc on the right. */
const arc = (share: number): Point => {
  const angle = -1.25 + share * 2.5;
  return [0.95 + Math.cos(angle) * 0.85, Math.sin(angle) * 1.45];
};

const common = [
  ...cloud(110, () => [-1.5, -0.55], 0.42),
  ...cloud(70, () => [-0.85, 0.95], 0.34),
];
const rare = cloud(14, arc, 0.1);
const target = cloud(90, arc, 0.13);
const noise = target.map((): Point => [normal(), normal()]);

const toScreen = ([x, y]: Point): Point => [
  Math.round((WIDTH / 2 + x * 112) * 10) / 10,
  Math.round((HEIGHT / 2 + y * 72) * 10) / 10,
];

function Dots({ points, radius, fill }: { points: Point[]; radius: number; fill: string }) {
  return points.map((point, i) => {
    const [cx, cy] = toScreen(point);
    return <circle key={i} cx={cx} cy={cy} r={radius} fill={fill} />;
  });
}

/** Noise turning, step by step, into new samples of the rare class. */
export function DiffusionVisual({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const inView = useInView(root, { amount: 0.5 });
  const still = useReducedMotion();
  const [step, setStep] = useState(STEPS);

  const play = () => {
    run.current?.stop();
    if (still) {
      setStep(0);
      return;
    }
    run.current = animate(STEPS, 0, {
      duration: 4.5,
      ease: "easeInOut",
      onUpdate: (value) => setStep(Math.round(value)),
    });
  };

  useEffect(() => {
    if (!inView || !active) return;
    if (still) {
      setStep(0);
      return;
    }
    run.current = animate(STEPS, 0, {
      duration: 4.5,
      delay: 0.7,
      ease: "easeInOut",
      onUpdate: (value) => setStep(Math.round(value)),
    });
    return () => run.current?.stop();
  }, [inView, active, still]);

  const signal = Math.sqrt(signalLeft[step]);
  const noisy = Math.sqrt(1 - signalLeft[step]);
  const generated = target.map(
    ([x, y], i): Point => [
      x * signal + noise[i][0] * noisy,
      y * signal + noise[i][1] * noisy,
    ],
  );

  return (
    <div ref={root} className="bg-canvas p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="text-xl font-semibold tabular-nums">
          {step === 0 ? "New samples ready" : `Removing noise, step ${step}`}
        </p>
        <button
          type="button"
          onClick={play}
          className="btn btn-primary py-2"
        >
          Generate again
        </button>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mt-4 w-full rounded-xl bg-surface stack:max-h-[36svh]"
        role="img"
        aria-label="Drawn example: random dots gather into the shape of the rare class"
      >
        <Dots points={common} radius={3.2} fill="var(--color-dim)" />
        <Dots points={generated} radius={3.6} fill="var(--color-gilt)" />
        <Dots points={rare} radius={5} fill="var(--color-accent-soft)" />
      </svg>

      <input
        type="range"
        min={0}
        max={STEPS}
        value={STEPS - step}
        onChange={(e) => {
          run.current?.stop();
          setStep(STEPS - Number(e.target.value));
        }}
        aria-label="Denoising progress"
        aria-valuetext={`${step} steps left`}
        className="mt-4 h-6 w-full cursor-pointer accent-accent"
      />
      <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-muted">
        {[
          ["var(--color-dim)", "Common class"],
          ["var(--color-accent-soft)", "Rare class"],
          ["var(--color-gilt)", "Generated"],
        ].map(([color, label]) => (
          <li key={label} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
