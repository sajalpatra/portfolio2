import { Lock } from "lucide-react";

/** Browser window. `beam` adds a light that travels around the border. */
export function BrowserFrame({
  title,
  secure,
  beam,
  children,
}: {
  title: string;
  /** Shows a padlock, for projects that are live on the web. */
  secure: boolean;
  beam: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative w-full rounded-2xl border border-line bg-canvas shadow-(--shadow-frame) ${beam ? "beam" : ""}`}
    >
      <div className="overflow-hidden rounded-[inherit]">
        <div className="flex items-center gap-4 border-b border-line bg-raised px-4 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
          </div>
          <p className="mx-auto flex min-w-0 max-w-[70%] items-center gap-2 rounded-md bg-canvas px-4 py-1.5 text-sm text-muted">
            {secure && <Lock className="size-3 shrink-0" aria-hidden="true" />}
            <span className="truncate">{title}</span>
          </p>
          <span className="w-10" />
        </div>
        {children}
      </div>
    </div>
  );
}

export function PhoneFrame({
  beam,
  screenshot = false,
  children,
}: {
  beam: boolean;
  /** A full-height capture: it brings its own status bar and must fit the pinned stage. */
  screenshot?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[19rem] ${screenshot ? "rounded-[2.25rem] stack:max-w-[min(19rem,34svh)]" : "rounded-[2.75rem]"} border border-line bg-raised p-2 shadow-(--shadow-frame) ${beam ? "beam" : ""}`}
    >
      <div className={`overflow-hidden bg-canvas ${screenshot ? "rounded-[1.75rem]" : "rounded-[2.25rem]"}`}>
        {!screenshot && (
          <div className="flex justify-center pt-3" aria-hidden="true">
            <span className="h-5 w-20 rounded-full bg-raised" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
