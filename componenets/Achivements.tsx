"use client";
import { motion } from "motion/react";
import { BrainCircuit, Maximize2 } from "lucide-react";
import Image from "next/image";
import { useCertificateDialog } from "@/componenets/ui/CertificateDialog";
import RevealHeading from "@/componenets/ui/RevealHeading";
import { certificates } from "@/data/certificates";

const appear = (delay: number) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, delay },
});

export default function Achievements() {
  const [show, dialog] = useCertificateDialog(certificates[0]);

  return (
    <section
      id="achievements"
      className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28"
    >
      <RevealHeading>Achievements</RevealHeading>

      <ul className="mt-10 grid gap-5 md:grid-cols-2">
        {certificates.map((certificate, i) => {
          const { title, issuer, date, result, detail, image } = certificate;
          const isTall = image.height > image.width;
          return (
            <motion.li
              key={title}
              {...appear((i % 2) * 0.08)}
              className="card card-lift group overflow-hidden"
            >
              <button
                type="button"
                onClick={() => show(certificate)}
                aria-label={`View the certificate: ${title}`}
                className="relative block aspect-[7/5] w-full cursor-zoom-in overflow-hidden border-b border-line bg-white -outline-offset-4"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 768px) 38rem, 92vw"
                  className={`transition-transform duration-500 group-hover:scale-[1.03] ${
                    isTall ? "object-cover object-top" : "object-contain"
                  }`}
                />
                <span className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-lg bg-accent text-on-accent">
                  <Maximize2 className="size-5" aria-hidden="true" />
                </span>
              </button>
              <div className="p-6 md:p-7">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <h3 className="text-xl font-semibold tracking-tight">
                    {title}
                  </h3>
                  {result && (
                    <p className="font-medium text-gold">{result}</p>
                  )}
                </div>
                <p className="mt-1 text-muted">
                  {issuer}
                  {date && <span className="block">{date}</span>}
                </p>
                <p className="mt-4 leading-relaxed">{detail}</p>
              </div>
            </motion.li>
          );
        })}
      </ul>

      <motion.div
        {...appear(0)}
        className="card mt-5 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:gap-6 md:p-7"
      >
        <BrainCircuit className="size-8 shrink-0 text-gold" strokeWidth={1.5} />
        <div>
          <h3 className="text-xl font-semibold tracking-tight">
            AI project recognition
          </h3>
          <p className="mt-1 leading-relaxed text-muted">
            AI-powered application featured in a college tech fest showcase.
          </p>
        </div>
      </motion.div>

      {dialog}
    </section>
  );
}
