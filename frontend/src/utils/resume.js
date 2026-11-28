export const emptyResume = (user) => ({
  title: "Untitled resume",
  template: "modern",
  full_name: user?.name || "",
  email: user?.email || "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  summary: "",
  education: [],
  experience: [],
  projects: [],
  skills: [],
  certifications: [],
});

export const blankEntry = {
  education: { institution: "", degree: "", field_of_study: "", start_date: "", end_date: "", grade: "" },
  experience: { company: "", job_title: "", start_date: "", end_date: "", description: "" },
  projects: { title: "", description: "", technologies: "", url: "" },
  skills: { name: "", category: "" },
  certifications: { name: "", issuer: "", date: "" },
};

// Keeps only the fields the API accepts (drops id, created_at, updated_at).
export function toPayload(resume) {
  const { id, created_at, updated_at, ...rest } = resume;
  return rest;
}

export function formatDate(iso) {
  if (!iso) return "";
  const date = new Date(iso.endsWith("Z") || iso.includes("+") ? iso : `${iso}Z`);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const minute = 60000;
  if (diff < minute) return "Just now";
  if (diff < 60 * minute) return `${Math.floor(diff / minute)} min ago`;
  if (diff < 24 * 60 * minute) return `${Math.floor(diff / (60 * minute))} hr ago`;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export const TEMPLATES = [
  { id: "modern", name: "Modern Professional", note: "Sans-serif with an accent sidebar rule" },
  { id: "classic", name: "Classic Professional", note: "Serif, single column, traditional" },
];

export const hasText = (v) => Boolean(v && v.trim());
export const cleanUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
export const dateRange = (start, end) => [start, end].filter(hasText).join(" – ");
