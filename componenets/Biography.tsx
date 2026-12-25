"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin } from "lucide-react";
import Image from "next/image";
import { Fragment, useEffect, useRef } from "react";
import RevealHeading from "@/componenets/ui/RevealHeading";

gsap.registerPlugin(ScrollTrigger);

const bio = [
  { text: "I'm a software engineer who loves building" },
  { text: "scalable web apps", marked: true },
  { text: "and exploring" },
  { text: "AI and machine learning.", marked: true },
  { text: "I'm studying for a B.Tech in Computer Science, and I spend my time on" },
  { text: "full-stack development,", marked: true },
  { text: "DSA and personal projects. My long-term goal is to become an AI/ML expert and create digital products that make a real difference." },
];

const education = [
  {
    period: "2023 to present",
    title: "B.Tech in Computer Science and Engineering",
    place: "RCC Institute of Information Technology, Kolkata",
    result: "CGPA 8.46",
  },
  {
    period: "2020 to 2022",
    title: "Higher Secondary, science",
    place: "Kalaberia Prasanna Kumar High School, Purba Medinipur",
    result: "92%",
  },
];

export default function Biography() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // The paragraph lights up word by word as it is scrolled into view.
      gsap.fromTo(
        "[data-word]",
        { opacity: 0.28 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-bio]",
            start: "top 82%",
            end: "bottom 60%",
            scrub: 0.4,
          },
        },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="about"
      className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28"
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <RevealHeading>About me</RevealHeading>
          <figure className="card mt-8 max-w-xs overflow-hidden">
            <Image
              src="/image/profile.jpeg"
              alt="Portrait of Sajal Kanti Patra"
              width={1086}
              height={1448}
              sizes="20rem"
              className="aspect-[1/1.1] w-full object-cover object-top"
            />
            <figcaption className="space-y-1.5 px-5 py-4">
              <p className="flex items-center gap-2 text-muted">
                <MapPin className="size-4" />
                Kolkata, India
              </p>
              <p className="flex items-center gap-2 font-medium">
                <span className="mx-1 size-2 rounded-full bg-accent" />
                Available for projects
              </p>
            </figcaption>
          </figure>
        </div>
        <div>
          <p
            data-bio
            className="text-xl leading-relaxed md:text-2xl md:leading-relaxed"
          >
            {bio.map(({ text, marked }, part) => (
              <Fragment key={part}>
                <span className={marked ? "marked" : undefined}>
                  {text.split(" ").map((word, i) => (
                    <span key={i} data-word>
                      {i > 0 && " "}
                      {word}
                    </span>
                  ))}
                </span>{" "}
              </Fragment>
            ))}
          </p>

          <h3 className="display mt-12 text-2xl">Education</h3>
          <ul className="card mt-5 overflow-hidden">
            {education.map((item) => (
              <li
                key={item.title}
                className="grid gap-x-6 gap-y-1 border-line px-5 py-5 not-last:border-b sm:grid-cols-[8.5rem_1fr_auto] md:px-7"
              >
                <p className="text-muted">{item.period}</p>
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-muted">{item.place}</p>
                </div>
                <p className="font-semibold text-gold">{item.result}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
