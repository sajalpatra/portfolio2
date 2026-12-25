"use client";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { BrowserFrame, PhoneFrame } from "@/componenets/ui/DeviceFrames";
import { DetectionVisual } from "@/componenets/ui/DetectionVisual";
import { DiffusionVisual } from "@/componenets/ui/DiffusionVisual";
import {
  AttendanceVisual,
  SettleVisual,
} from "@/componenets/ui/ProjectVisuals";
import RevealHeading from "@/componenets/ui/RevealHeading";
import { moreProjects, projects, type Project } from "@/data/projects";

/** The project inside the device it runs on. */
function Device({ project, beam }: { project: Project; beam: boolean }) {
  const { visual } = project;
  if (visual.kind === "settle") {
    return (
      <PhoneFrame beam={beam}>
        <SettleVisual />
      </PhoneFrame>
    );
  }
  if (visual.kind === "phone") {
    return (
      <PhoneFrame beam={beam} screenshot>
        <Image
          src={visual.src}
          alt={visual.alt}
          width={visual.width}
          height={visual.height}
          sizes="19rem"
          className="w-full"
        />
      </PhoneFrame>
    );
  }
  // Only a live site gets its address in the bar, not a link to the code.
  const site =
    visual.kind === "screenshot"
      ? project.links.find((link) => !link.href.includes("github.com"))?.href
      : undefined;
  return (
    <BrowserFrame
      title={site ? new URL(site).hostname : project.title}
      secure={Boolean(site)}
      beam={beam}
    >
      {visual.kind === "attendance" && <AttendanceVisual />}
      {visual.kind === "detection" && <DetectionVisual active={beam} />}
      {visual.kind === "diffusion" && <DiffusionVisual active={beam} />}
      {visual.kind === "screenshot" && (
        <>
          <Image
            src={visual.src}
            alt={visual.alt}
            width={visual.width}
            height={visual.height}
            sizes="(min-width: 1024px) 44rem, 92vw"
            className={`w-full ${visual.lightSrc ? "light:hidden" : ""}`}
          />
          {visual.lightSrc && (
            <Image
              src={visual.lightSrc}
              alt={visual.alt}
              width={visual.width}
              height={visual.height}
              sizes="(min-width: 1024px) 44rem, 92vw"
              className="hidden w-full light:block"
            />
          )}
        </>
      )}
    </BrowserFrame>
  );
}

const poses = {
  past: { opacity: 0, y: -140, rotateX: 32, scale: 0.88, filter: "blur(10px)" },
  active: { opacity: 1, y: 0, rotateX: 0, scale: 1, filter: "blur(0px)" },
  next: { opacity: 0, y: 180, rotateX: -38, scale: 0.88, filter: "blur(10px)" },
};

/**
 * Pinned beside the text. The device of the current project swings into place
 * while the previous one folds away, and it leans towards the pointer.
 */
function Stage({ active }: { active: number }) {
  const spring = { stiffness: 140, damping: 18 };
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);
  const still = useReducedMotion();

  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - box.left) / box.width - 0.5) * 9);
    rotateX.set(((e.clientY - box.top) / box.height - 0.5) * -7);
  };
  const settle = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      onPointerMove={lean}
      onPointerLeave={settle}
      className="sticky top-[7.5svh] hidden h-[85svh] items-center [perspective:1500px] stack:flex"
    >
      <div className="absolute inset-x-0 top-1/2 h-[70%] -translate-y-1/2 bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
      <motion.div
        style={{ rotateX, rotateY }}
        className="relative grid w-full [transform-style:preserve-3d]"
      >
        {projects.map((project, i) => {
          const pose = i === active ? "active" : i < active ? "past" : "next";
          return (
            <motion.div
              key={project.title}
              inert={i !== active}
              initial={false}
              animate={pose}
              variants={poses}
              transition={{
                type: "spring",
                stiffness: 95,
                damping: 19,
                opacity: { duration: 0.35 },
                filter: { duration: 0.4 },
              }}
              className="col-start-1 row-start-1 self-center"
            >
              <Device project={project} beam={i === active} />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

/** Used where nothing is pinned: the device tips up as it scrolls into view. */
function InlineDevice({ project }: { project: Project }) {
  const target = useRef<HTMLDivElement>(null);
  // Decided after loading, so the server and the browser start out the same.
  const [tilts, setTilts] = useState(false);
  useEffect(() => {
    setTilts(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "center center"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 0.9], [28, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.9], [0.9, 1]);
  return (
    <div ref={target} className="relative [perspective:1100px] stack:hidden">
      <motion.div style={tilts ? { rotateX, scale } : undefined}>
        <Device project={project} beam />
      </motion.div>
    </div>
  );
}

function ProjectText({ project, active }: { project: Project; active: boolean }) {
  return (
    <div
      className={`transition-opacity duration-500 ${active ? "" : "stack:opacity-25"}`}
    >
      {project.credit && (
        <p className="mb-2 font-medium text-gold">{project.credit}</p>
      )}
      <h3 className="display text-3xl xl:text-4xl">{project.title}</h3>
      <p className="mt-3 text-lg leading-relaxed">{project.summary}</p>
      <motion.ul
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.5 }}
        transition={{ staggerChildren: 0.09, delayChildren: 0.1 }}
        className="mt-6 space-y-2.5 text-muted"
      >
        {project.highlights.map((highlight) => (
          <motion.li
            key={highlight}
            variants={{ hidden: { opacity: 0, x: -14 }, shown: { opacity: 1, x: 0 } }}
            transition={{ duration: 0.45 }}
            className="flex gap-3 leading-snug"
          >
            <Check className="mt-0.5 size-5 shrink-0 text-accent-soft" />
            {highlight}
          </motion.li>
        ))}
      </motion.ul>
      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Built with">
        {project.stack.map((tech) => (
          <li
            key={tech}
            className="chip text-sm"
          >
            {tech}
          </li>
        ))}
      </ul>
      {project.links.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          {project.links.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={
                i === 0
                  ? "group btn btn-primary"
                  : "py-2 font-medium text-muted underline underline-offset-4 transition-colors hover:text-fg"
              }
            >
              {link.label}
              {i === 0 && (
                <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              )}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Projects() {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: list,
    offset: ["start center", "end center"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  // The project crossing the middle of the screen is the active one.
  useEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(items.indexOf(entry.target));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="projects"
      className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28"
    >
      <RevealHeading>Projects</RevealHeading>

      <div className="relative mt-14 stack:mt-0 stack:grid stack:grid-cols-[0.8fr_1.2fr] stack:gap-14 xl:gap-20">
        <div className="relative">
          {/* A line that fills up as the projects go by. */}
          <div
            aria-hidden="true"
            className="absolute inset-y-[14svh] left-0 hidden w-0.5 overflow-hidden rounded-full bg-line stack:block"
          >
            <motion.div
              style={{ scaleY: progress }}
              className="size-full origin-top bg-linear-to-b from-accent to-gilt"
            />
          </div>
          <ul ref={list} className="space-y-24 stack:space-y-0">
            {projects.map((project, i) => (
              <li
                key={project.title}
                className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center stack:flex stack:min-h-[85svh] stack:py-8 stack:pl-9"
              >
                <ProjectText project={project} active={i === active} />
                <InlineDevice project={project} />
              </li>
            ))}
          </ul>
        </div>
        <Stage active={active} />
      </div>

      <div className="mt-20">
        <h3 className="display text-2xl">
          More on GitHub
        </h3>
        <ul className="card mt-6 overflow-hidden">
          {moreProjects.map((project) => (
            <li key={project.title} className="border-line not-last:border-b">
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block -outline-offset-2"
              >
                <span className="grid items-center gap-x-8 gap-y-1 px-5 py-5 transition-colors duration-200 group-hover:bg-raised md:px-7 md:grid-cols-[1fr_1.2fr_auto]">
                  <span className="text-lg font-semibold">{project.title}</span>
                  <span className="text-muted transition-colors group-hover:text-fg">
                    {project.detail}
                  </span>
                  <ArrowUpRight className="hidden size-5 text-muted transition-colors group-hover:text-accent-soft md:block" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
