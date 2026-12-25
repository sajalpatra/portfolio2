"use client";
import { motion } from "motion/react";

/** Section heading that rises into place the first time it is seen. */
export default function RevealHeading({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <motion.h2
      className="display text-[clamp(2rem,3.8vw,3.125rem)]"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.h2>
  );
}
