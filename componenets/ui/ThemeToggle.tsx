"use client";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

/** The script in app/layout.tsx sets this attribute before the first paint. */
const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};

/** Switches between the light and dark theme and remembers the choice. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, currentTheme, () => "dark");

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the theme still changes for this visit.
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === "light"}
      aria-label="Light theme"
      title={theme === "light" ? "Switch to dark" : "Switch to light"}
      onClick={toggle}
      className={`relative flex h-11 w-[4.75rem] shrink-0 items-center justify-between rounded-full border border-line bg-raised px-3 text-muted transition-colors hover:border-accent-soft ${className}`}
    >
      {/* The knob follows the attribute, so it is right before React loads. */}
      <span className="absolute left-1 top-1/2 size-8.5 -translate-y-1/2 rounded-full bg-accent shadow-(--shadow-button) transition-[left] duration-300 light:left-[calc(100%-2.375rem)]" />
      <Moon className="relative size-4 text-on-accent light:text-muted" />
      <Sun className="relative size-4 light:text-on-accent" />
    </button>
  );
}
