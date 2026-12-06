export const profile = {
  name: "Davina Yumna Salsabila",
  firstName: "Davina",
  shortName: "Davina",
  role: "Social Media Specialist",
  roles: ["Creator", "Storyteller", "Organizer", "Strategist"],
  tagline: "I turn ideas into scroll-stopping content, and keep the paperwork behind it running smoothly.",
  intro:
    "Hi! I'm a *Political Science* graduate from *Universitas Padjadjaran* who fell in love with *content*. Today I plan, shoot and edit Instagram and TikTok content for a *record label* in Jakarta. Before that I spent over a year at the *Indonesian House of Representatives*, plus internships at the *General Elections Commission* and the *Election Supervisory Agency*. Structure by day, creativity all day.",
  location: "Bogor – Jakarta, Indonesia",
  email: "davinaayumnas@gmail.com",
  // TODO: replace with Davina's real handles.
  socials: {
    instagram: { handle: "@davina", url: "https://www.instagram.com/" },
    tiktok: { handle: "@davina", url: "https://www.tiktok.com/" },
  },
} as const;

export type Job = {
  company: string;
  short: string;
  role: string;
  type: string;
  place: string;
  period: string;
  emoji: string;
  tint: string;
  points: string[];
  tags: string[];
};

export const experience: Job[] = [
  {
    company: "100% Production",
    short: "100percentprod",
    role: "Social Media Specialist",
    type: "Full-time",
    place: "South Jakarta",
    period: "Nov 2025 – Present",
    emoji: "🎬",
    tint: "#ff4fa3",
    points: [
      "Develop content concepts and ideas for the record label founded by Melly Goeslaw and Anto Hoed.",
      "Shoot and edit videos for Instagram and TikTok.",
      "Manage digital content production to grow engagement and strengthen the brand's social presence.",
    ],
    tags: ["Content Strategy", "Video Editing", "Instagram", "TikTok"],
  },
  {
    company: "DPR RI",
    short: "dpr_ri",
    role: "Administrative Staff",
    type: "Internship · 14 months",
    place: "South Jakarta",
    period: "Apr 2025 – Jul 2026",
    emoji: "🏛️",
    tint: "#ff7ab8",
    points: [
      "Supported the office of House Member Melly Goeslaw (A-91) with administration, document management and meeting preparation.",
      "Helped coordinate parliamentary activities, including Commission X hearings (RDP) with ministries and agencies.",
      "Supported constituency recess visits in West Java I (Bandung and Cimahi).",
    ],
    tags: ["Administration", "Coordination", "Public Policy"],
  },
  {
    company: "KPU Kota Bandung",
    short: "kpu_bandung",
    role: "Finance, General Affairs & Logistics",
    type: "Internship",
    place: "Bandung, West Java",
    period: "Sep – Dec 2024",
    emoji: "🗳️",
    tint: "#f9a8d4",
    points: [
      "Assisted with administration, document preparation and archiving at the General Elections Commission.",
      "Supported day-to-day operational needs of the subdivision.",
      "Gained first-hand insight into how government institutions work.",
    ],
    tags: ["Archiving", "Operations", "Elections"],
  },
  {
    company: "Bawaslu RI",
    short: "bawaslu_ri",
    role: "Election Monitoring Assistant",
    type: "Internship · Hybrid",
    place: "Cimahi, West Java",
    period: "Sep – Dec 2023",
    emoji: "🔍",
    tint: "#ffc8e1",
    points: [
      "Monitored each stage of the election to ensure it followed regulations and democratic principles.",
      "Identified, recorded and documented alleged violations and irregularities.",
      "Coordinated with fellow supervisors and stakeholders for a transparent, honest and accountable election.",
    ],
    tags: ["Election Oversight", "Documentation", "Teamwork"],
  },
];

export const skills = [
  "Communication",
  "Creative Thinking",
  "Content Planning & Strategy",
  "Content Creation",
  "Organizational Skills",
  "Video Editing",
  "Social Media Management",
  "Responsibility",
  "Administrative Management",
  "Digital Marketing",
  "Teamwork & Collaboration",
];

export type Story = { title: string; org: string; period: string; note: string };
export type Highlight = { label: string; emoji: string; stories: Story[] };

export const highlights: Highlight[] = [
  {
    label: "Conference",
    emoji: "🌏",
    stories: [
      {
        title: "Participant",
        org: "2nd International Conference on Politics and Democracy (ICPD)",
        period: "Apr 2025",
        note: "Joined scholars and students discussing the future of democracy.",
      },
    ],
  },
  {
    label: "Fundraising",
    emoji: "💸",
    stories: [
      {
        title: "Head of Fundraising Division",
        org: "Household Affairs Funding (Dana Usaha)",
        period: "Feb – Dec 2024",
        note: "Led the team that kept the organisation's activities funded.",
      },
      {
        title: "Expert Staff, Fundraising",
        org: "Household Affairs Funding (Dana Usaha)",
        period: "Feb – Dec 2023",
        note: "Where it all started: planning sales and sponsorship ideas.",
      },
    ],
  },
  {
    label: "Orientation",
    emoji: "📣",
    stories: [
      {
        title: "Public Relations Staff",
        org: "Political Science Student Orientation, FISIP Unpad",
        period: "Sep – Oct 2024",
        note: "Ran communications for the new-student orientation.",
      },
      {
        title: "Disciplinary Committee Staff",
        org: "Political Science Student Orientation, FISIP Unpad",
        period: "Sep – Oct 2023",
        note: "Kept the orientation running on time and in order.",
      },
    ],
  },
  {
    label: "On Stage",
    emoji: "🎤",
    stories: [
      {
        title: "Master of Ceremonies",
        org: "Political Science Student Orientation, FISIP Unpad",
        period: "Sep 2024",
        note: "Held the mic and the energy of the whole room.",
      },
    ],
  },
  {
    label: "POSWEEK",
    emoji: "🧾",
    stories: [
      {
        title: "Treasurer",
        org: "Political Science Week (POSWEEK)",
        period: "Nov 2023",
        note: "Managed the budget for the department's biggest week.",
      },
    ],
  },
];

export const education = {
  school: "Universitas Padjadjaran",
  degree: "Bachelor of Political Science",
  period: "2022 – 2026",
  gpa: "3.53",
};

export const certifications = [
  {
    title: "Negotiation Professional Certificate",
    issuer: "American Negotiation Institute",
    date: "Dec 2025",
  },
];

/** Placeholder content frames. Swap `src` for real photos in /public/images/studio. */
export const studio = [
  { src: "/images/studio/01.svg", caption: "Behind the scenes", tag: "BTS" },
  { src: "/images/studio/02.svg", caption: "Studio session", tag: "Reels" },
  { src: "/images/studio/03.svg", caption: "Music video teaser", tag: "TikTok" },
  { src: "/images/studio/04.svg", caption: "Artist spotlight", tag: "Carousel" },
  { src: "/images/studio/05.svg", caption: "Day in the life", tag: "Vlog" },
];
