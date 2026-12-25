export type Certificate = {
  title: string;
  issuer: string;
  date?: string;
  /** A short highlight, such as a grade. */
  result?: string;
  detail: string;
  image: { src: string; width: number; height: number; alt: string };
};

const folder = "/image/certificates";

export const certificates: Certificate[] = [
  {
    title: "Programming in Java",
    issuer: "NPTEL, IIT Kharagpur",
    date: "July to October 2025",
    result: "Elite, 85%",
    detail:
      "A 12-week online course with online assignments and a proctored exam. I passed with an Elite certificate.",
    image: {
      src: `${folder}/nptel-java.jpg`,
      width: 1078,
      height: 772,
      alt: "NPTEL Elite certificate for Programming in Java, awarded to Sajal Kanti Patra with a score of 85%",
    },
  },
  {
    title: "Five AI learning modules",
    issuer: "Intel AI Global Impact Festival",
    result: "5 certificates",
    detail:
      "Short courses on generative AI, responsible AI skills, entrepreneurship with AI, AI for sports and AI for space.",
    image: {
      src: `${folder}/intel-ai-modules.jpg`,
      width: 1184,
      height: 1583,
      alt: "Five Intel AI Global Impact Festival certificates of completion awarded to Sajal Kanti Patra",
    },
  },
  {
    title: "India AI Impact Festival 2025",
    issuer: "Dr. Ambedkar International Centre, New Delhi",
    date: "17 to 18 November 2025",
    result: "Participant",
    detail:
      "Took part in a two-day festival about artificial intelligence and its impact.",
    image: {
      src: `${folder}/india-ai-impact-festival.jpg`,
      width: 706,
      height: 496,
      alt: "Certificate of participation in the India AI Impact Festival 2025",
    },
  },
  {
    title: "Smart India Hackathon",
    issuer: "Institution's Innovation Council, RCCIIT",
    date: "18 September 2025",
    result: "Participant",
    detail:
      "Took part in the hackathon held by the innovation council at my college, RCC Institute of Information Technology, Kolkata.",
    image: {
      src: `${folder}/smart-india-hackathon.jpg`,
      width: 718,
      height: 398,
      alt: "Certificate for active participation in the Smart India Hackathon, awarded to Sajal Kanti Patra",
    },
  },
];
