export function formatKes(amount: number): string {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

export function formatTimeEat(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period} EAT`;
}

export function formatTimeShort(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

export function generateTimeSlots(
  startTime = "08:30",
  endTime = "17:00",
  intervalMinutes = 30
): string[] {
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  let current = sh * 60 + sm;
  const end = eh * 60 + em;
  const slots: string[] = [];

  while (current + intervalMinutes <= end) {
    // Skip lunch break 13:00-14:00
    if (current < 13 * 60 || current >= 14 * 60) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
    current += intervalMinutes;
  }
  return slots;
}

export function getTodayEat(): string {
  const now = new Date();
  const eatOffset = 3 * 60; // UTC+3
  const eatDate = new Date(
    now.getTime() + (eatOffset + now.getTimezoneOffset()) * 60000
  );
  const y = eatDate.getFullYear();
  const m = String(eatDate.getMonth() + 1).padStart(2, "0");
  const d = String(eatDate.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysEat(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function formatDateFriendly(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-KE", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const CLINIC_INFO = {
  name: "CarePoint Outpatient Clinic",
  shortName: "CarePoint Clinic",
  tagline: "Quality Healthcare, Made Easier.",
  location: "Plot 42, Argwings Kodhek Road, Kilimani, Nairobi, Kenya",
  phone: "+254 700 000 120 (Demo Line)",
  emergencyNote:
    "For life-threatening emergencies, please visit the nearest hospital casualty department or call Kenya Emergency Services (999 / 112).",
  email: "reception@carepoint-demo.co.ke",
  hours: [
    { day: "Monday – Friday", time: "8:00 AM – 6:00 PM EAT" },
    { day: "Saturday", time: "8:30 AM – 4:00 PM EAT" },
    { day: "Sunday & Public Holidays", time: "9:00 AM – 1:00 PM EAT (Urgent Outpatient Only)" },
  ],
  disclaimer:
    "Academic HCI Demonstration Prototype — Fictional clinic data only. Not a live medical service. Do not submit real patient or medical records.",
};

export const DEMO_ACCOUNTS = [
  {
    role: "patient",
    label: "Patient Account",
    email: "patient.demo@carepoint.example",
    password: "DemoUser123!",
    name: "Amina Mwangi (Demo Patient)",
  },
  {
    role: "receptionist",
    label: "Receptionist",
    email: "reception.demo@carepoint.example",
    password: "DemoUser123!",
    name: "Grace Wambui (Demo Receptionist)",
  },
  {
    role: "doctor",
    label: "Doctor",
    email: "doctor.demo@carepoint.example",
    password: "DemoUser123!",
    name: "Dr. Wanjiku Mwangi (Demo)",
  },
  {
    role: "admin",
    label: "Administrator",
    email: "admin.demo@carepoint.example",
    password: "DemoUser123!",
    name: "Samuel Kiprop (Demo Admin)",
  },
];

export const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-teal-50 text-teal-800 border-teal-200",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-rose-50 text-rose-800 border-rose-200",
  },
};

export const PROJECT_META = {
  groupName: "CarePoint HCI Group",
  course: "Human-Computer Interaction — Semester Group Project",
  term: "December 2026",
  githubUrl: "https://github.com/MboshaMark/clinic",
  liveUrl: "https://clinic-lyart-eight.vercel.app",
  reportDocxUrl: "/docs/CarePoint-HCI-Project-Report.docx",
  presentationPptxUrl: "/docs/CarePoint-HCI-Final-Presentation.pptx",
  reportDownloadName: "CarePoint_HCI_Report.docx",
  presentationDownloadName: "CarePoint_HCI_Presentation.pptx",
  reportViewUrl:
    "https://docs.google.com/document/d/e/2PACX-1vTply5DYT_Pb4BLIY0RoswGTdDizQvTPnnI8V_vtvTCXXNPKOKwk1YvNrFbd4JFWAaDiElwICOuRb-S/pub",
  presentationViewUrl:
    "https://docs.google.com/presentation/d/e/2PACX-1vSWOnofkhkZkifLFeeuoi8hen5MA4DQ_9_Rm-o6ufGzW77iX7fPxjo61054ujVJuASpFldydwJQHio9/pub?start=false&loop=false&delayms=3000",
};

export const DEFAULT_HCI_TEAM = [
  {
    slug: "member-1",
    displayName: "Mark Mbosha",
    roleTitle: "HCI Research Lead & UX Analyst",
    studentIdPlaceholder: "SCT221-0252/2023",
    emailPlaceholder: "markmbosha@gmail.com",
    profileLinkPlaceholder: "https://github.com/MboshaMark/clinic",
    responsibilities:
      "Problem discovery, stakeholders, personas, journey map, and system requirements specification.",
    bio: "Led Part 2 contextual research, user and stakeholder analysis, illustrative personas, current-state journey mapping, and the 15 prioritized requirements.",
    avatarColor: "#0284C7",
    initials: "MM",
    avatarImage: "/images/IMAGES/mark-mbosha.jpeg",
  },
  {
    slug: "member-2",
    displayName: "Fuad Mohamed",
    roleTitle: "Interaction Designer & Information Architect",
    studentIdPlaceholder: "SCT2210-0226/2023",
    emailPlaceholder: "fuadmohamed6554@gmail.com",
    profileLinkPlaceholder: "https://github.com/MboshaMark/clinic",
    responsibilities:
      "Design alternatives, low-fidelity wireframes, task analysis, and HCI comparison matrix.",
    bio: "Designed the three interaction alternatives in Part 3, structured the 7-step booking task flow, and authored the HCI principles comparison matrix.",
    avatarColor: "#0D9488",
    initials: "FM",
    avatarImage: "/images/IMAGES/fuad-mohamed.jpeg",
  },
  {
    slug: "member-3",
    displayName: "Jonathan Njuki",
    roleTitle: "Full-Stack Prototype Developer",
    studentIdPlaceholder: "SCT221-0376/2023",
    emailPlaceholder: "njuki.jonathan.254@gmail.com",
    profileLinkPlaceholder: "https://github.com/MboshaMark/clinic",
    responsibilities:
      "7-step booking flow, role-based dashboards, validation, and PostgreSQL data layer.",
    bio: "Implemented the interactive Next.js and TypeScript booking prototype, four role dashboards, double-booking prevention, and Drizzle/PostgreSQL schema.",
    avatarColor: "#0F766E",
    initials: "JN",
    avatarImage: "/images/IMAGES/jonathan-njuki.jpeg",
  },
];

export function resolveHciTeamMember<
  T extends {
    slug: string;
    displayName: string;
    roleTitle: string;
    studentIdPlaceholder: string;
    emailPlaceholder: string;
    profileLinkPlaceholder: string;
    responsibilities: string;
    bio: string;
    avatarColor: string;
    initials: string;
  },
>(member: T): T & { avatarImage?: string } {
  const fallback = DEFAULT_HCI_TEAM.find((d) => d.slug === member.slug);
  const isPlaceholder =
    member.displayName.startsWith("[Team Member") ||
    member.studentIdPlaceholder.startsWith("[Student ID");
  if (!isPlaceholder) {
    // Always inject avatarImage from the fallback even when other fields are real
    return { ...member, avatarImage: fallback?.avatarImage };
  }
  return fallback ? { ...member, ...fallback } : member;
}

export const HCI_DELIVERABLES = [
  {
    part: 1,
    slug: "/hci/part-1",
    shortTitle: "Part 1",
    title: "Project Home & Team Identity",
    subtitle: "Group identity, problem overview, objectives & member profiles",
  },
  {
    part: 2,
    slug: "/hci/part-2",
    shortTitle: "Part 2",
    title: "Investigating the Problem Domain",
    subtitle: "User research, personas, journey map & 14+ prioritized requirements",
  },
  {
    part: 3,
    slug: "/hci/part-3",
    shortTitle: "Part 3",
    title: "Design Alternatives",
    subtitle: "3 wireframe alternatives evaluated with HCI comparison matrix",
  },
  {
    part: 4,
    slug: "/hci/part-4",
    shortTitle: "Part 4",
    title: "Prototype & Evaluation Plan",
    subtitle: "Interactive prototype flows, error recovery & Activity 5 test plan",
  },
  {
    part: 5,
    slug: "/hci/part-5",
    shortTitle: "Part 5",
    title: "Evaluation Documentation",
    subtitle: "Editable actual evaluation logbook (no fabricated findings)",
  },
  {
    part: 6,
    slug: "/hci/part-6",
    shortTitle: "Part 6",
    title: "Final Presentation",
    subtitle: "Complete slide-deck presentation view & printable report summary",
  },
];
