"use client";
import { motion } from "motion/react";
import { ArrowRight, Download, Github, Linkedin } from "lucide-react";
import dynamic from "next/dynamic";
import ScrambleText from "@/componenets/ui/ScrambleText";

// three.js is large and needs a browser, so it loads after the text is visible.
const CircuitBoard = dynamic(() => import("@/componenets/three/CircuitBoard"), {
  ssr: false,
});

const roles = [
  "Full-stack developer",
  "Mobile app developer",
  "AI and RAG developer",
];

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] as const },
});

const socials = [
  { label: "GitHub", href: "https://github.com/sajalpatra", icon: Github },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sajal-patra-975007275/",
    icon: Linkedin,
  },
];

export default function Hero() {
  return (
    <section
      id="home"
      className="relative isolate overflow-hidden lg:flex lg:min-h-svh lg:items-center"
    >
      {/* The text lets the pointer through, so the board behind it still reacts. */}
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-6 pt-32 md:px-10 lg:py-28">
        <div className="max-w-xl">
          <motion.h1
            {...rise(0)}
            className="display text-[clamp(2.75rem,5.4vw,4.75rem)]"
          >
            Sajal Kanti Patra
          </motion.h1>
          <motion.p
            {...rise(0.1)}
            className="mt-5 min-h-8 font-mono text-lg font-medium text-gold md:text-xl"
          >
            <ScrambleText phrases={roles} />
          </motion.p>
          <motion.p
            {...rise(0.18)}
            className="mt-4 max-w-md text-base leading-relaxed text-muted md:text-lg"
          >
            I build web, mobile and AI-powered products, from the database to
            the interface.
          </motion.p>

          <motion.div
            {...rise(0.26)}
            className="pointer-events-auto mt-8 flex w-fit flex-wrap items-center gap-2.5"
          >
            <a
              href="#projects"
              className="group btn btn-primary"
            >
              View projects
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="/resume.pdf"
              download
              className="btn"
            >
              Download resume
              <Download className="size-4" />
            </a>
            <div className="flex gap-2.5">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="btn size-[3.125rem] justify-center p-0 text-muted hover:text-fg"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="relative h-[24rem] sm:h-[34rem] lg:absolute lg:inset-0 lg:h-auto">
        <div className="absolute inset-0 bg-[radial-gradient(closest-side,var(--glow),transparent)] lg:left-[40%]" />
        <div className="absolute inset-0">
          <CircuitBoard />
        </div>
      </div>
    </section>
  );
}
