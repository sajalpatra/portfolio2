export type ProjectVisual =
  | {
      kind: "screenshot";
      src: string;
      /** The same screen for visitors who use the light theme. */
      lightSrc?: string;
      width: number;
      height: number;
      alt: string;
    }
  | { kind: "phone"; src: string; width: number; height: number; alt: string }
  | { kind: "settle" }
  | { kind: "attendance" }
  | { kind: "detection" }
  | { kind: "diffusion" };

export type Project = {
  title: string;
  /** Set when the project was built with others. */
  credit?: "Team project";
  summary: string;
  highlights: string[];
  stack: string[];
  links: { label: string; href: string }[];
  visual: ProjectVisual;
};

export const projects: Project[] = [
  {
    title: "StudentOps",
    summary:
      "One college workspace for attendance, assignments, notices and placements.",
    highlights: [
      "Separate views for students, teachers, admins and placement officers",
      "Shows how many classes you need to get back to 75%",
      "Attendance corrections keep a history of every change",
    ],
    stack: ["Next.js 16", "React 19", "Prisma", "PostgreSQL", "Zod"],
    links: [{ label: "View the code", href: "https://github.com/sajalpatra/StudentOps" }],
    visual: {
      kind: "screenshot",
      src: "/image/studentops-dark.webp",
      lightSrc: "/image/studentops-light.webp",
      width: 2040,
      height: 1032,
      alt: "StudentOps student dashboard showing 83% overall attendance, attendance by subject and assignments due",
    },
  },
  {
    title: "VisionGuard AI",
    credit: "Team project",
    summary:
      "Follows people and vehicles in video, counts them and raises alerts live in the browser.",
    highlights: [
      "Works on uploaded videos or a live camera",
      "Counting lines and zones you drag into place",
      "Alerts for speeding, wrong-way driving and crowding",
    ],
    stack: ["Python", "YOLO", "FastAPI", "Celery", "Redis"],
    links: [],
    visual: { kind: "detection" },
  },
  {
    title: "Diffusion Model",
    summary:
      "A bioinformatics research prototype that generates extra samples of rare classes in unbalanced data.",
    highlights: [
      "A TabDDPM built in PyTorch for numerical and categorical columns",
      "Conditioned on the class, so it can generate only the rare one",
      "Compares generated and original data with statistical tests",
    ],
    stack: ["Python", "PyTorch", "scikit-learn", "pandas", "SciPy"],
    links: [],
    visual: { kind: "diffusion" },
  },
  {
    title: "ClassPilot",
    credit: "Team project",
    summary:
      "An AI tutor that answers from a teacher's own notes and course material.",
    highlights: [
      "Retrieval-augmented answers based on uploaded course documents",
      "Tutor replies stream in as they are written",
      "Separate course and tutor pages for each class",
    ],
    stack: ["Next.js", "TypeScript", "Convex", "RAG"],
    links: [{ label: "Open ClassPilot", href: "https://frosthacks-localhost.vercel.app/" }],
    visual: {
      kind: "screenshot",
      src: "/image/classpilot.jpeg",
      width: 1600,
      height: 827,
      alt: "ClassPilot home page with the headline Learn Smarter with Your Personal AI Tutor",
    },
  },
  {
    title: "CivicApp",
    summary:
      "Citizens report local problems from their phone, and the city handles them on a live dashboard.",
    highlights: [
      "Reports work offline and carry their GPS location",
      "Duplicates are caught by comparing photos and distance",
      "Each issue gets an automatic priority score",
    ],
    stack: ["React Native", "Next.js", "Supabase", "Clerk", "AWS S3"],
    links: [
      { label: "Open the dashboard", href: "https://civic-web-opfg.vercel.app/" },
      { label: "Dashboard code", href: "https://github.com/sajalpatra/civic-web" },
      { label: "Mobile app code", href: "https://github.com/sajalpatra/civic-app-2-" },
    ],
    visual: {
      kind: "screenshot",
      src: "/image/image.png",
      width: 1920,
      height: 900,
      alt: "CivicApp dashboard showing report totals, reports over time and issue categories",
    },
  },
  {
    title: "MessMate",
    credit: "Team project",
    summary:
      "A mobile app that splits shared costs between roommates and travel groups.",
    highlights: [
      "A greedy algorithm settles every debt in fewer payments",
      "Equal, custom and weighted splits, with several payers per expense",
      "Changes sync live between phones, with push notifications",
    ],
    stack: ["React Native", "Expo", "Supabase", "NativeWind", "Reanimated"],
    links: [],
    visual: {
      kind: "phone",
      src: "/image/messmate.jpeg",
      width: 718,
      height: 1600,
      alt: "MessMate rooms screen with buttons to create or join a room and a card for a room called My Home with 2 members",
    },
  },
  {
    title: "Expense Tracker AI",
    summary:
      "A personal finance app with budgets, spending trends and AI-powered tips.",
    highlights: [
      "Budget alerts that turn from green to yellow to red",
      "Six-month trends and month-over-month comparison",
      "Search, filters and CSV export",
    ],
    stack: ["Next.js", "Prisma", "PostgreSQL", "Clerk", "Recharts"],
    links: [{ label: "Open Expense Tracker", href: "https://my-app-e887.vercel.app/" }],
    visual: {
      kind: "screenshot",
      src: "/image/expence.png",
      width: 1875,
      height: 880,
      alt: "Expense Tracker home page with the headline Take Control of Your Finances",
    },
  },
];

export const moreProjects = [
  {
    title: "Collaborative code editor",
    detail: "Edit the same file together in real time, using Yjs and Monaco.",
    href: "https://github.com/sajalpatra/colaborativeEditor",
  },
  {
    title: "VocBooster",
    detail: "Learn vocabulary with spaced repetition and AI-written stories.",
    href: "https://github.com/sajalpatra/AI-Vocabulary-Coach",
  },
  {
    title: "Gamified college learning",
    detail: "XP, streaks, leaderboards and mentor chat for students.",
    href: "https://github.com/sajalpatra/game-class",
  },
];
