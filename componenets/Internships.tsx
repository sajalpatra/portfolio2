"use client";
import { motion } from "motion/react";
import { Maximize2 } from "lucide-react";
import Image from "next/image";
import { useCertificateDialog } from "@/componenets/ui/CertificateDialog";
import RevealHeading from "@/componenets/ui/RevealHeading";
import { internships } from "@/data/internships";

export default function Internships() {
  const [show, dialog] = useCertificateDialog(internships[0]);

  return (
    <section
      id="internships"
      className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28"
    >
      <RevealHeading>Internships</RevealHeading>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        In 2026 I completed two internships in AI. One covered data science and
        computer vision, the other generative AI and the cloud.
      </p>

      <ul className="mt-10 space-y-5">
        {internships.map((internship) => {
          const { title, organisation, date, duration, intro, image } =
            internship;
          return (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55 }}
              className="card card-lift group grid gap-x-10 gap-y-6 p-5 md:grid-cols-[1fr_17rem] md:items-center md:p-7"
            >
              <div>
                <p className="flex flex-wrap gap-x-5 gap-y-1 font-medium text-gold">
                  <span>{date}</span>
                  {duration && <span>{duration}</span>}
                </p>
                <h3 className="display mt-2 text-2xl">{title}</h3>
                <p className="mt-1.5 font-medium text-muted">{organisation}</p>
                <p className="mt-4 max-w-xl leading-relaxed">{intro}</p>
              </div>
              <button
                type="button"
                onClick={() => show(internship)}
                aria-label={`View the certificate: ${title}`}
                className="relative block aspect-[8/5] w-full cursor-zoom-in overflow-hidden rounded-xl border border-line"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 768px) 17rem, 90vw"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-2.5 right-2.5 grid size-9 place-items-center rounded-lg bg-accent text-on-accent">
                  <Maximize2 className="size-4" aria-hidden="true" />
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      {dialog}
    </section>
  );
}
