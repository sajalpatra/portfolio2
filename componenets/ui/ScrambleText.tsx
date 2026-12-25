"use client";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrambleTextPlugin);

/** Cycles through phrases, each one decoding out of random characters. */
export default function ScrambleText({ phrases }: { phrases: string[] }) {
  const target = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ repeat: -1, delay: 2 });
      [...phrases.slice(1), phrases[0]].forEach((text) => {
        timeline.to(target.current, {
          duration: 1.1,
          ease: "none",
          scrambleText: { text, chars: "01<>/{}[]=+*#", speed: 0.6 },
        });
        timeline.to({}, { duration: 2.2 });
      });
    });
    return () => mm.revert();
  }, [phrases]);

  return (
    <>
      <span className="sr-only">{phrases.join(", ")}</span>
      <span ref={target} aria-hidden="true">
        {phrases[0]}
      </span>
    </>
  );
}
