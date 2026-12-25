"use client";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

const frame = "bg-canvas p-5 sm:p-7";

/* ---------------------------------- MessMate --------------------------------- */

const people = [
  { name: "Asha", x: 55, y: 56 },
  { name: "Ravi", x: 245, y: 56 },
  { name: "Neel", x: 245, y: 244 },
  { name: "Mira", x: 55, y: 244 },
];

type Debt = { from: number; to: number; amount: number };

// Both sets leave everyone with the same balance:
// Asha +300, Ravi +200, Neel -300, Mira -200.
const before: Debt[] = [
  { from: 1, to: 0, amount: 100 },
  { from: 2, to: 0, amount: 200 },
  { from: 2, to: 1, amount: 200 },
  { from: 3, to: 1, amount: 100 },
  { from: 3, to: 2, amount: 100 },
];
const after: Debt[] = [
  { from: 2, to: 0, amount: 300 },
  { from: 3, to: 1, amount: 200 },
];

/** Debts between four people collapsing into the fewest payments. */
export function SettleVisual() {
  const [settled, setSettled] = useState(false);
  const arrow = useId();
  const debts = settled ? after : before;

  return (
    <div className="px-5 pb-6 pt-5">
      <p className="text-center text-xl font-semibold" aria-live="polite">
        {settled ? "2 payments settle it" : "5 debts to pay back"}
      </p>
      <svg
        viewBox="0 0 300 300"
        className="mt-3 w-full"
        role="img"
        aria-label={debts
          .map((d) => `${people[d.from].name} pays ${people[d.to].name} ₹${d.amount}`)
          .join(", ")}
      >
        <defs>
          <marker id={arrow} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 10 5 0 10z" fill="var(--color-accent-soft)" />
          </marker>
        </defs>
        {debts.map((debt) => {
          const a = people[debt.from];
          const b = people[debt.to];
          const length = Math.hypot(b.x - a.x, b.y - a.y);
          const ux = (b.x - a.x) / length;
          const uy = (b.y - a.y) / length;
          // Diagonals cross in the middle, so their labels sit off-centre.
          const at = ux && uy ? 0.3 : 0.5;
          const lx = a.x + (b.x - a.x) * at;
          const ly = a.y + (b.y - a.y) * at;
          return (
            <g key={`${settled}-${debt.from}-${debt.to}`}>
              <motion.line
                x1={a.x + ux * 40}
                y1={a.y + uy * 40}
                x2={b.x - ux * 46}
                y2={b.y - uy * 46}
                stroke="var(--color-accent-soft)"
                strokeWidth={settled ? 3.5 : 2}
                markerEnd={`url(#${arrow})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              />
              <rect x={lx - 31} y={ly - 15} width="62" height="30" rx="15" fill="var(--color-raised)" />
              <text x={lx} y={ly + 6} textAnchor="middle" fontSize="17" fontWeight="600" fill="var(--color-fg)">
                ₹{debt.amount}
              </text>
            </g>
          );
        })}
        {people.map((p) => (
          <g key={p.name}>
            <circle cx={p.x} cy={p.y} r="34" fill="var(--color-raised)" stroke="var(--color-accent-soft)" strokeWidth="1.5" />
            <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="17" fontWeight="600" fill="var(--color-fg)">
              {p.name}
            </text>
          </g>
        ))}
      </svg>
      <button
        type="button"
        onClick={() => setSettled((s) => !s)}
        className="btn btn-primary mt-4 w-full justify-center"
      >
        {settled ? "Start over" : "Settle up"}
      </button>
    </div>
  );
}

/* --------------------------------- StudentOps -------------------------------- */

const startingClasses = [1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1].map(Boolean);

/** Toggle classes and see how many more are needed to reach 75%. */
export function AttendanceVisual() {
  const [classes, setClasses] = useState(startingClasses);
  const total = classes.length;
  const present = classes.filter(Boolean).length;
  const share = present / total;
  // Smallest n with (present + n) / (total + n) >= 3/4.
  const needed = Math.max(0, 3 * total - 4 * present);
  const onTrack = needed === 0;

  return (
    <div className={frame}>
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <div className="relative size-40 shrink-0 sm:size-44">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-raised)" strokeWidth="14" />
            <motion.circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              strokeWidth="14"
              strokeLinecap={present ? "round" : "butt"}
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: share }}
              className={`transition-[stroke] duration-300 ${onTrack ? "stroke-accent-soft" : "stroke-gilt"}`}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
            />
          </svg>
          <p className="absolute inset-0 grid place-items-center text-4xl font-semibold">
            {Math.round(share * 100)}%
          </p>
        </div>
        <div className="text-center sm:text-left" aria-live="polite">
          <p className="text-xl font-semibold leading-tight">
            {onTrack
              ? "You're at 75% or above"
              : `Attend the next ${needed} ${needed === 1 ? "class" : "classes"} to reach 75%`}
          </p>
          <p className="mt-2 text-muted">
            {present} of {total} classes attended
          </p>
        </div>
      </div>
      <p className="mt-7 font-medium">Press a class to change it</p>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {classes.map((attended, i) => (
          <motion.button
            key={i}
            type="button"
            aria-pressed={attended}
            aria-label={`Class ${i + 1}, ${attended ? "present" : "absent"}`}
            whileTap={{ scale: 0.88 }}
            onClick={() =>
              setClasses((prev) => prev.map((c, j) => (j === i ? !c : c)))
            }
            className={`h-12 rounded-lg font-medium transition-colors ${
              attended ? "bg-accent text-on-accent" : "bg-raised text-muted hover:bg-line"
            }`}
          >
            {attended ? "P" : "A"}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- VisionGuard -------------------------------- */

const LINE_X = 300;
const ROAD_END = 620;
const vehicles = [
  { id: 1, label: "car", y: 86, w: 74, h: 34, speed: 95, start: 40, color: "#6fe0b0" },
  { id: 2, label: "truck", y: 146, w: 112, h: 42, speed: 62, start: 190, color: "#f0b95b" },
  { id: 3, label: "bike", y: 214, w: 42, h: 20, speed: 125, start: -60, color: "#d5e4dc" },
];

/**
 * A drawn road where every vehicle that crosses the line is counted. The scene
 * is footage, so it keeps its own colours in both themes.
 */
export function TrackingVisual() {
  const root = useRef<HTMLDivElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);
  const inView = useInView(root, { amount: 0.3 });
  const still = useReducedMotion();
  const positions = useRef(vehicles.map((v) => v.start));
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView || still) return;
    let frameId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      vehicles.forEach((v, i) => {
        const previous = positions.current[i];
        let next = previous + v.speed * dt;
        const centre = v.w / 2;
        if (previous + centre < LINE_X && next + centre >= LINE_X) {
          setCount((c) => c + 1);
        }
        if (next > ROAD_END) next = -v.w - 30;
        positions.current[i] = next;
        groups.current[i]?.setAttribute("transform", `translate(${next} ${v.y})`);
      });
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, still]);

  return (
    <div ref={root} className={frame}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-xl font-semibold">Crossed the line</p>
        <motion.p
          key={count}
          initial={{ scale: 1.25 }}
          animate={{ scale: 1 }}
          className="text-4xl font-semibold tabular-nums"
        >
          {count}
        </motion.p>
      </div>
      <svg
        viewBox="0 0 560 290"
        className="mt-4 w-full rounded-xl"
        role="img"
        aria-label="Drawn example: vehicles in labelled boxes cross a counting line on a road"
      >
        <rect width="560" height="290" fill="#1b2b25" />
        <rect y="60" width="560" height="190" fill="#121e1a" />
        {[127, 197].map((y) => (
          <line key={y} x1="0" x2="560" y1={y} y2={y} stroke="#587367" strokeWidth="3" strokeDasharray="26 20" />
        ))}
        <line x1={LINE_X} x2={LINE_X} y1="42" y2="268" stroke="#edf5f0" strokeWidth="3" strokeLinecap="round" />
        {vehicles.map((v, i) => (
          <g
            key={v.id}
            ref={(el) => {
              groups.current[i] = el;
            }}
            transform={`translate(${v.start} ${v.y})`}
          >
            <rect width={v.w} height={v.h} rx="9" fill={v.color} />
            <rect x={v.w * 0.66} y="5" width={v.w * 0.16} height={v.h - 10} rx="3" fill="#0c1411" opacity="0.75" />
            <rect x="-8" y="-7" width={v.w + 16} height={v.h + 14} fill="none" stroke={v.color} strokeWidth="2.5" />
            <rect x="-9" y="-27" width="66" height="21" fill={v.color} />
            <text x="-3" y="-11" fontSize="15" fontWeight="700" fill="#0c1411">
              {v.label} {v.id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
