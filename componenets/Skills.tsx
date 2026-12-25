"use client";
import { motion } from "motion/react";
import {
  BrainCircuit,
  Code2,
  Database,
  Monitor,
  Server,
  Smartphone,
  Wrench,
} from "lucide-react";
import RevealHeading from "@/componenets/ui/RevealHeading";

const groups = [
  {
    title: "Frontend",
    icon: Monitor,
    items: ["React", "Next.js", "Tailwind CSS", "Chakra UI", "Bootstrap", "Aceternity UI", "HTML", "CSS"],
  },
  {
    title: "Backend",
    icon: Server,
    items: ["Node.js", "Express", "Socket.IO", "REST APIs", "Prisma", "Supabase", "Firebase", "Convex"],
  },
  {
    title: "Mobile",
    icon: Smartphone,
    items: ["React Native", "Expo", "NativeWind"],
  },
  {
    title: "AI",
    icon: BrainCircuit,
    items: ["LangChain", "Vercel AI SDK", "Hugging Face", "Retrieval-augmented generation"],
  },
  {
    title: "Databases",
    icon: Database,
    items: ["PostgreSQL", "MongoDB", "MySQL", "SQLite", "Redis"],
  },
  {
    title: "Languages",
    icon: Code2,
    items: ["TypeScript", "JavaScript", "Python", "Java", "C"],
  },
  {
    title: "Tools",
    icon: Wrench,
    items: ["Git", "GitHub", "Vercel", "Netlify", "Postman", "VS Code", "Claude Code"],
  },
];

export default function Skills() {
  return (
    <section
      id="skills"
      className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28"
    >
      <RevealHeading>Skills</RevealHeading>
      <ul className="card mt-10 overflow-hidden">
        {groups.map(({ title, icon: Icon, items }) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5 }}
            className="group grid gap-4 border-line px-5 py-5 transition-colors duration-200 not-last:border-b hover:bg-raised/50 md:grid-cols-[13rem_1fr] md:items-center md:px-7"
          >
            <h3 className="flex items-center gap-3 text-lg font-semibold">
              <Icon
                className="size-5 text-accent-soft"
                strokeWidth={1.75}
              />
              {title}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {items.map((item) => (
                <li
                  key={item}
                  className="chip"
                >
                  {item}
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
