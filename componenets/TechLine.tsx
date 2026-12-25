"use client";
import {
  IconBrandBootstrap,
  IconBrandFirebase,
  IconBrandGit,
  IconBrandGithub,
  IconBrandHtml5,
  IconBrandJavascript,
  IconBrandMongodb,
  IconBrandMysql,
  IconBrandNextjs,
  IconBrandNodejs,
  IconBrandPrisma,
  IconBrandPython,
  IconBrandReact,
  IconBrandReactNative,
  IconBrandSupabase,
  IconBrandTailwind,
  IconBrandTypescript,
  IconBrandVercel,
} from "@tabler/icons-react";
import gsap from "gsap";
import { useEffect, useRef } from "react";

const rows = [
  [
    { name: "Next.js", icon: IconBrandNextjs },
    { name: "React", icon: IconBrandReact },
    { name: "TypeScript", icon: IconBrandTypescript },
    { name: "Node.js", icon: IconBrandNodejs },
    { name: "Tailwind CSS", icon: IconBrandTailwind },
    { name: "Supabase", icon: IconBrandSupabase },
    { name: "Python", icon: IconBrandPython },
    { name: "Prisma", icon: IconBrandPrisma },
    { name: "Vercel", icon: IconBrandVercel },
  ],
  [
    { name: "React Native", icon: IconBrandReactNative },
    { name: "JavaScript", icon: IconBrandJavascript },
    { name: "MongoDB", icon: IconBrandMongodb },
    { name: "MySQL", icon: IconBrandMysql },
    { name: "Firebase", icon: IconBrandFirebase },
    { name: "Git", icon: IconBrandGit },
    { name: "GitHub", icon: IconBrandGithub },
    { name: "HTML5", icon: IconBrandHtml5 },
    { name: "Bootstrap", icon: IconBrandBootstrap },
  ],
];

/** Two rows of technology logos drifting in opposite directions. */
export default function TechLine() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const loops = gsap.utils
        .toArray<HTMLElement>("[data-track]")
        .map((track, i) =>
          gsap.fromTo(
            track,
            { xPercent: i % 2 ? -50 : 0 },
            {
              xPercent: i % 2 ? 0 : -50,
              duration: 48,
              ease: "none",
              repeat: -1,
            },
          ),
        );
      const speed = (timeScale: number) => () =>
        loops.forEach((loop) =>
          gsap.to(loop, { timeScale, duration: 0.6, overwrite: true }),
        );
      const slowDown = speed(0);
      const resume = speed(1);
      section.addEventListener("pointerenter", slowDown);
      section.addEventListener("pointerleave", resume);
      return () => {
        section.removeEventListener("pointerenter", slowDown);
        section.removeEventListener("pointerleave", resume);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      aria-label="Technologies I use"
      className="border-y border-line bg-raised/40 py-8 md:py-10"
    >
      <div className="fade-x space-y-3 overflow-hidden">
        {rows.map((row, i) => (
          <div key={i} data-track className="flex w-max">
            {/* The second half is a copy, so the loop has no visible seam. */}
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1}
                className="flex shrink-0 gap-3 pr-3"
              >
                {row.map(({ name, icon: Icon }) => (
                  <li
                    key={name}
                    className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 font-medium shadow-(--shadow-rest) text-muted transition-colors hover:border-accent-soft/60 hover:text-fg"
                  >
                    <Icon
                      className="size-6 transition-colors group-hover:text-accent-soft"
                      stroke={1.5}
                    />
                    <span className="whitespace-nowrap">{name}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
