import type { Certificate } from "@/data/certificates";

export type Internship = {
  title: string;
  organisation: string;
  /** Worded as on the certificate: when it was issued or completed. */
  date: string;
  /** Length of the internship, where the certificate states it. */
  duration?: string;
  intro: string;
  image: Certificate["image"];
};

const folder = "/image/certificates";

/** Newest first. */
export const internships: Internship[] = [
  {
    title: "Data Science with AI",
    organisation: "Webskitters Academy",
    date: "Certified September 2026",
    duration: "60 hours",
    intro:
      "A summer internship and industry immersion programme in data science and AI. I put it into practice by building a project on real-time object detection and tracking.",
    image: {
      src: `${folder}/webskitters-data-science.jpg`,
      width: 1072,
      height: 1546,
      alt: "Webskitters Academy certificate for the Data Science with AI summer internship, awarded to Sajal Kanti Patra",
    },
  },
  {
    title: "Generative AI and Cloud Computing",
    organisation: "IBM SkillsBuild, with AICTE and BharatCares",
    date: "Completed June 2026",
    intro:
      "An internship on generative AI and cloud computing, run on the IBM SkillsBuild learning platform. I completed the full learning plan and earned the completion certificate.",
    image: {
      src: `${folder}/ibm-skillsbuild.jpg`,
      width: 1400,
      height: 865,
      alt: "IBM SkillsBuild completion certificate for the Gen AI and Cloud Computing internship, awarded to Sajal Patra",
    },
  },
];
