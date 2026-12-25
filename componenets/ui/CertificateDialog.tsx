"use client";
import { X } from "lucide-react";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import type { Certificate } from "@/data/certificates";

type Shown = Pick<Certificate, "title" | "image">;

/** Returns a function that enlarges a certificate, and the dialog to render. */
export function useCertificateDialog(initial: Shown) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(initial);

  const show = useCallback((certificate: Shown) => {
    setOpen(certificate);
    dialog.current?.showModal();
  }, []);

  const element = (
    <dialog
      ref={dialog}
      aria-label={open.title}
      // A click on the dialog itself, not its content, is on the backdrop.
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="certificate m-auto max-h-[92svh] w-fit max-w-[min(64rem,94vw)] overflow-auto overscroll-contain rounded-2xl border border-line bg-surface text-fg"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface py-3 pl-5 pr-3">
        <p className="font-semibold">{open.title}</p>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close"
          className="grid size-11 shrink-0 place-items-center rounded-lg transition-colors hover:bg-raised"
        >
          <X className="size-5" />
        </button>
      </div>
      <Image
        key={open.image.src}
        src={open.image.src}
        alt={open.image.alt}
        width={open.image.width}
        height={open.image.height}
        sizes="(min-width: 1024px) 64rem, 94vw"
        className="h-auto w-[64rem] max-w-full bg-white"
      />
    </dialog>
  );

  return [show, element] as const;
}
