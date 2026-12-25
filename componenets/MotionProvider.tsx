"use client";
import { MotionConfig } from "motion/react";

/** Makes every motion component respect the visitor's reduced-motion setting. */
export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
