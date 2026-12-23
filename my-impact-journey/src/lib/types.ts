/** Content model. One registry drives the edit forms, validation, detail pages and exports. Safe on client and server. */

export type FieldKind = "text" | "long" | "list" | "number" | "percent" | "date" | "select" | "url" | "rows";
export type Column = { key: string; label: string; kind?: "text" | "long" | "number" | "percent" | "check" | "select"; options?: string[] };
export type Field = {
  key: string;
  label: string;
  kind: FieldKind;
  group: string;
  options?: string[];
  /** Options the administrator can extend (stored in settings). */
  optionList?: "categories" | "departments" | "themes";
  help?: string;
  when?: { key: string; is: string[] };
  columns?: Column[];
  max?: number;
};
export type Slot = { key: string; label: string; accept: "image" | "video" | "any"; when?: { key: string; is: string[] } };
export type TypeDef = {
  key: RecordType;
  one: string;
  many: string;
  titleLabel: string;
  yearly: boolean;
  about: string;
  fields: Field[];
  slots: Slot[];
  linkTo: { type: RecordType; label: string }[];
};

export const RECORD_TYPES = ["kpi", "area", "project", "recognition", "equipment", "skill", "objective", "initiative", "development", "journal", "pillar", "criterion"] as const;
export type RecordType = (typeof RECORD_TYPES)[number];

export const PROJECT_STATUS = ["Concept", "Planned", "In Progress", "Pilot", "Completed", "Live", "On Hold"];
export const DONE_STATUS = ["Completed", "Live"];
export const GOAL_STATUS = ["Not started", "In progress", "Achieved", "On hold"];
export const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
export const QUARTER_MONTHS: Record<string, string> = { Q1: "January–March", Q2: "April–June", Q3: "July–September", Q4: "October–December" };
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const PROJECT_FORMATS = ["Digital platform", "Media project", "Event", "Training", "General project"];
export const AREA_KINDS = ["Finance process", "Digital platforms", "Media", "Events", "Training", "Recognition", "General"];

export const DEFAULT_LISTS = {
  categories: ["Digital Innovation", "Media & Communications", "Event Management", "Training & Knowledge Sharing", "Financial Support", "Operations"],
  departments: ["Technical Operations"],
  themes: ["Digital transformation", "Operational improvement", "Asset management", "Facility process improvement", "Employee engagement", "Omantel Heritage initiatives", "Media and communications", "Professional development"],
};
export type Lists = typeof DEFAULT_LISTS;

const EVIDENCE: Slot = { key: "evidence", label: "Evidence (PDF, Excel, email, screenshots)", accept: "any" };
const GALLERY: Slot = { key: "gallery", label: "Photographs", accept: "image" };
const VIDEO: Slot = { key: "video", label: "Videos", accept: "video" };
const f = (group: string, key: string, label: string, kind: FieldKind, more: Partial<Field> = {}): Field => ({ group, key, label, kind, ...more });
const platform = { key: "format", is: ["Digital platform"] };
const media = { key: "format", is: ["Media project"] };
const event = { key: "format", is: ["Event"] };
const training = { key: "format", is: ["Training"] };

export const TYPES: Record<RecordType, TypeDef> = {
  kpi: {
    key: "kpi", one: "KPI", many: "Official KPIs", titleLabel: "KPI title", yearly: true,
    about: "Official objectives assigned and approved by management. Weights for a year must total 100%.",
    fields: [
      f("Objective", "objective", "Official objective", "long"),
      f("Objective", "weight", "Weight (%)", "percent", { max: 100 }),
      f("Objective", "target", "Target", "text"),
      f("Objective", "baseline", "Baseline", "text"),
      f("Objective", "measurement", "Measurement method", "text"),
      f("Objective", "deadline", "Deadline", "date"),
      f("Result", "achievement", "Achievement (%)", "percent", { max: 1000, help: "Enter only the figure shown in the official system." }),
      f("Result", "achievementSource", "Where this figure comes from", "text"),
      f("Result", "actual", "Actual achievement", "long"),
      f("Result", "progress", "Progress (%)", "percent", { max: 100 }),
      f("Indicators", "indicators", "Performance indicators", "rows", {
        help: "The target-versus-actual chart includes only rows ticked as verified.",
        columns: [
          { key: "title", label: "Indicator" }, { key: "target", label: "Target", kind: "number" }, { key: "actual", label: "Actual", kind: "number" },
          { key: "unit", label: "Unit" }, { key: "verified", label: "Verified", kind: "check" },
        ],
      }),
      f("My role", "contribution", "My individual contribution", "long"),
      f("My role", "responsibilities", "Responsibilities", "list"),
      f("My role", "challenges", "Challenges addressed", "list"),
      f("My role", "actions", "Actions taken", "list"),
      f("Value", "value", "Business value", "long"),
      f("Value", "results", "Measurable results", "list", { help: "Record only results you can support with evidence." }),
      f("Value", "feedback", "Management feedback", "long"),
      f("Quarterly updates", "quarters", "Quarterly updates", "rows", {
        columns: [{ key: "quarter", label: "Quarter", kind: "select", options: QUARTERS }, { key: "progress", label: "Progress (%)", kind: "percent" }, { key: "update", label: "Update", kind: "long" }],
      }),
    ],
    slots: [{ key: "screenshot", label: "Supporting screenshots", accept: "image" }, EVIDENCE, { key: "email", label: "Related email evidence", accept: "any" }],
    linkTo: [{ type: "project", label: "Related projects" }],
  },
  area: {
    key: "area", one: "Contribution area", many: "Beyond My KPIs", titleLabel: "Area title", yearly: true,
    about: "Contributions beyond assigned responsibilities. Link projects to an area to show them there.",
    fields: [
      f("Overview", "kind", "Page layout", "select", { options: AREA_KINDS }),
      f("Overview", "summary", "Contribution summary", "long"),
      f("Overview", "covers", "What it covers", "list"),
      f("Overview", "responsibilities", "My responsibilities", "list"),
      f("Overview", "accountability", "Financial accountability", "long", { when: { key: "kind", is: ["Finance process"] } }),
      f("Overview", "people", "Verified number of trainees supported", "number", { when: { key: "kind", is: ["Training"] } }),
      f("Overview", "feedback", "Feedback", "long"),
      f("Process", "steps", "Process steps", "rows", { columns: [{ key: "title", label: "Step" }, { key: "detail", label: "Detail", kind: "long" }] }),
      f("Links", "published", "Published content links", "rows", { columns: [{ key: "title", label: "Title" }, { key: "url", label: "Link" }] }),
    ],
    slots: [
      GALLERY, VIDEO,
      { key: "before", label: "Before editing", accept: "image", when: { key: "kind", is: ["Media"] } },
      { key: "after", label: "After editing", accept: "image", when: { key: "kind", is: ["Media"] } },
      { key: "behind", label: "Behind the scenes", accept: "image", when: { key: "kind", is: ["Media"] } },
      EVIDENCE,
    ],
    linkTo: [{ type: "project", label: "Projects shown in this area" }, { type: "recognition", label: "Related recognition" }],
  },
  project: {
    key: "project", one: "Project", many: "Projects", titleLabel: "Project title", yearly: true,
    about: "Platforms, media projects, events, training and more. Add each once, then link it wherever it belongs.",
    fields: [
      f("Overview", "format", "Type of project", "select", { options: PROJECT_FORMATS }),
      f("Overview", "category", "Category", "select", { optionList: "categories" }),
      f("Overview", "department", "Department", "select", { optionList: "departments" }),
      f("Overview", "status", "Project status", "select", { options: PROJECT_STATUS }),
      f("Overview", "start", "Start date", "date"),
      f("Overview", "end", "Completion date", "date"),
      f("Overview", "objective", "Objective or purpose", "long"),
      f("Overview", "need", "Business need", "long", { when: platform }),
      f("My role", "contribution", "My contribution", "long"),
      f("My role", "responsibilities", "My individual responsibilities", "list"),
      f("Delivery", "planning", "Planning", "long", { when: event }),
      f("Delivery", "coordination", "Coordination", "long", { when: event }),
      f("Delivery", "concept", "Creative concept", "long", { when: event }),
      f("Delivery", "execution", "Execution", "long", { when: event }),
      f("Delivery", "features", "Main features", "list", { when: platform }),
      f("Delivery", "output", "Final output", "long", { when: media }),
      f("Delivery", "relatedTo", "Related event or department", "text", { when: media }),
      f("Delivery", "people", "Verified number of trainees supported", "number", { when: training }),
      f("Delivery", "challenges", "Challenges", "list"),
      f("Delivery", "actions", "Actions taken", "list"),
      f("Delivery", "deliverables", "Deliverables", "list"),
      f("Value", "impact", "Verified business impact", "long", { help: "Record only impact you can support with evidence." }),
      f("Value", "future", "Future enhancements", "list"),
      f("Value", "feedback", "Feedback", "long"),
      f("Value", "recognition", "Recognition received", "text", { when: event }),
      f("Links", "url", "Live platform or published link", "url"),
      f("Links", "demoUrl", "Recorded demonstration link", "url", { help: "YouTube, Vimeo or Microsoft Stream. You can also upload a video below." }),
    ],
    slots: [
      { key: "screenshot", label: "Laptop screenshots", accept: "image", when: platform },
      { key: "mobile", label: "Mobile screenshots", accept: "image", when: platform },
      GALLERY, VIDEO,
      { key: "before", label: "Before editing", accept: "image", when: media },
      { key: "after", label: "After editing", accept: "image", when: media },
      { key: "behind", label: "Behind the scenes", accept: "image", when: media },
      EVIDENCE,
    ],
    linkTo: [{ type: "area", label: "Contribution areas" }, { type: "kpi", label: "Related KPIs" }, { type: "skill", label: "Skills applied" }, { type: "recognition", label: "Recognition" }],
  },
  recognition: {
    key: "recognition", one: "Recognition", many: "Recognition", titleLabel: "Recognition title", yearly: true,
    about: "Certificates and appreciation. Upload the original certificate image.",
    fields: [
      f("Details", "organisation", "Awarding organisation", "text"),
      f("Details", "date", "Date", "date"),
      f("Details", "reason", "Reason for recognition", "long"),
    ],
    slots: [{ key: "certificate", label: "Original certificate", accept: "any" }, EVIDENCE],
    linkTo: [{ type: "project", label: "Related projects" }, { type: "area", label: "Related contributions" }],
  },
  equipment: {
    key: "equipment", one: "Equipment", many: "Equipment", titleLabel: "Equipment name", yearly: false,
    about: "Photography and video equipment behind your creative work.",
    fields: [
      f("Details", "kind", "Type", "select", { options: ["Camera", "Lens", "Lighting", "Tripod", "Gimbal", "Microphone", "Accessory"] }),
      f("Details", "purpose", "Purpose", "long"),
      f("Details", "ownership", "Ownership", "select", { options: ["Personally owned", "Company provided", "Borrowed or rented"] }),
      f("Details", "skills", "Skills developed", "list"),
    ],
    slots: [{ key: "gallery", label: "Equipment photographs", accept: "image" }, { key: "produced", label: "Content produced with it", accept: "any" }],
    linkTo: [{ type: "project", label: "Related projects" }],
  },
  skill: {
    key: "skill", one: "Skill", many: "Professional skills", titleLabel: "Skill", yearly: false,
    about: "Link each skill to the projects and KPIs that prove it.",
    fields: [f("Details", "summary", "How I apply this skill", "long")],
    slots: [EVIDENCE],
    linkTo: [{ type: "project", label: "Projects that show it" }, { type: "kpi", label: "KPIs that show it" }, { type: "area", label: "Contributions that show it" }],
  },
  objective: {
    key: "objective", one: "Personal objective", many: "My objectives", titleLabel: "Objective title", yearly: true,
    about: "Professional objectives beyond the official KPIs.",
    fields: [
      f("Details", "purpose", "Purpose", "long"),
      f("Details", "contribution", "Expected contribution", "long"),
      f("Details", "deliverables", "Proposed deliverables", "list"),
      f("Details", "measure", "Success measurement", "long"),
      f("Tracking", "due", "Target date", "date"),
      f("Tracking", "progress", "Progress (%)", "percent", { max: 100 }),
      f("Tracking", "status", "Status", "select", { options: GOAL_STATUS }),
    ],
    slots: [EVIDENCE],
    linkTo: [{ type: "project", label: "Related projects" }],
  },
  initiative: {
    key: "initiative", one: "Initiative", many: "Innovation roadmap", titleLabel: "Project name", yearly: true,
    about: "Quarter-by-quarter plan. Planned work is always shown differently from completed work.",
    fields: [
      f("Plan", "quarter", "Quarter", "select", { options: QUARTERS }),
      f("Plan", "theme", "Theme", "select", { optionList: "themes" }),
      f("Plan", "status", "Current stage", "select", { options: PROJECT_STATUS }),
      f("Plan", "due", "Target completion", "date"),
      f("Plan", "progress", "Progress (%)", "percent", { max: 100 }),
      f("Details", "deliverables", "Proposed deliverables", "list"),
      f("Details", "value", "Expected business value", "long"),
      f("Details", "support", "Required support", "long"),
    ],
    slots: [EVIDENCE],
    linkTo: [{ type: "project", label: "Project record" }],
  },
  development: {
    key: "development", one: "Development goal", many: "Professional development", titleLabel: "Skill, course or certification", yearly: true,
    about: "Skills, courses and certifications. Upload the certificate when you finish.",
    fields: [
      f("Details", "kind", "Type", "select", { options: ["Skill to develop", "Training course", "Professional certification", "Technical learning", "Leadership development", "Digital innovation capability"] }),
      f("Details", "provider", "Provider", "text"),
      f("Details", "goal", "Target", "long"),
      f("Tracking", "due", "Target date", "date"),
      f("Tracking", "progress", "Progress (%)", "percent", { max: 100 }),
      f("Tracking", "status", "Status", "select", { options: GOAL_STATUS }),
    ],
    slots: [{ key: "certificate", label: "Certificate", accept: "any" }],
    linkTo: [{ type: "skill", label: "Skills it develops" }],
  },
  journal: {
    key: "journal", one: "Journal entry", many: "Monthly journal", titleLabel: "Headline for the month", yearly: true,
    about: "Record each month as it happens. Monthly and quarterly summaries are built from these entries.",
    fields: [
      f("Month", "month", "Month", "select", { options: MONTHS }),
      f("Month", "accomplishments", "Monthly accomplishments", "list"),
      f("Month", "activities", "Completed activities", "list"),
      f("Month", "extra", "Additional responsibilities", "list"),
      f("Month", "milestones", "Projects and milestones", "list"),
      f("Reflection", "challenges", "Challenges", "list"),
      f("Reflection", "lessons", "Lessons learned", "list"),
      f("KPI progress", "kpis", "KPI progress", "rows", { columns: [{ key: "title", label: "KPI" }, { key: "progress", label: "Progress (%)", kind: "percent" }, { key: "note", label: "Note" }] }),
    ],
    slots: [EVIDENCE],
    linkTo: [{ type: "project", label: "Related projects" }],
  },
  pillar: {
    key: "pillar", one: "Theme", many: "Beyond Expectations", titleLabel: "Theme", yearly: true,
    about: "Connect real evidence to each theme in the executive summary.",
    fields: [f("Details", "statement", "What the evidence shows", "long")],
    slots: [],
    linkTo: [{ type: "kpi", label: "KPIs" }, { type: "area", label: "Contributions" }, { type: "project", label: "Projects" }, { type: "recognition", label: "Recognition" }],
  },
  criterion: {
    key: "criterion", one: "Assessment criterion", many: "Official assessment criteria", titleLabel: "Criterion", yearly: true,
    about: "Add the official Outstanding criteria once management provides them, then link your evidence.",
    fields: [f("Details", "definition", "Official wording", "long"), f("Details", "source", "Source document", "text"), f("Details", "response", "How my evidence responds", "long")],
    slots: [EVIDENCE],
    linkTo: [{ type: "kpi", label: "KPIs" }, { type: "area", label: "Contributions" }, { type: "project", label: "Projects" }, { type: "recognition", label: "Recognition" }],
  },
};

export type Data = Record<string, unknown>;
export type FileAccess = "private" | "manager" | "local";
export type FileKind = "image" | "video" | "pdf" | "sheet" | "document";
export type FileView = { id: string; recordId: string | null; slot: string; name: string; kind: FileKind; mime: string; size: number; width: number | null; height: number | null; caption: string; access: FileAccess; position: number };
export type Rec = { id: string; type: RecordType; year: number | null; title: string; data: Data; position: number; visible: boolean; updatedAt: string; files: FileView[]; links: string[] };

export const SECTIONS = [
  { key: "kpis", label: "Official KPIs" },
  { key: "areas", label: "Beyond My KPIs" },
  { key: "behind", label: "Behind the Impact" },
  { key: "objectives", label: "Personal objectives" },
  { key: "roadmap", label: "Innovation roadmap" },
  { key: "development", label: "Professional development" },
  { key: "journal", label: "Monthly journal" },
  { key: "summary", label: "Executive summary" },
] as const;
export type SectionKey = (typeof SECTIONS)[number]["key"];

export const COUNT_SOURCES = {
  manual: "Typed value", kpis: "Count of KPIs", indicators: "Count of KPI indicators", areas: "Count of contribution areas", platforms: "Count of digital platforms",
  recognitions: "Count of recognitions", projects: "Count of projects", objectives: "Count of objectives", initiatives: "Count of initiatives", development: "Count of development goals",
} as const;
export type CountSource = keyof typeof COUNT_SOURCES;
export type Highlight = { source: CountSource; value: number; suffix: string; label: string };
export type YearData = { title: string; homeLabel: string; subtitle: string; intro: string; sections: { key: SectionKey; on: boolean }[]; highlights: Highlight[]; kpiNote: string; kpiEmpty: string; commitments: string[] };
export type Year = { year: number; visible: boolean; data: YearData };

export const str = (d: Data, k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");
export const num = (d: Data, k: string) => (typeof d[k] === "number" ? (d[k] as number) : null);
export const list = (d: Data, k: string) => (Array.isArray(d[k]) ? (d[k] as unknown[]).filter((x): x is string => typeof x === "string" && !!x) : []);
export const rows = (d: Data, k: string) => (Array.isArray(d[k]) ? (d[k] as unknown[]).filter((x): x is Data => !!x && typeof x === "object") : []);
export const isEmpty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
export const applies = (w: { key: string; is: string[] } | undefined, d: Data) => !w || w.is.includes(String(d[w.key] ?? ""));
export const safeUrl = (u: string) => (/^https?:\/\/[^\s]+$/i.test(u) ? u : "");
export const fmtDate = (s: string) => {
  const d = new Date(`${s}T00:00:00Z`);
  return s && !isNaN(+d) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
};
/** Keeps family-name particles with the name that follows: "Al Name" never splits across lines. */
export const keepName = (s: string) => s.replace(/\b(Al|El|Bin|Bint|Abu) /g, "$1\u00a0");
export const fmtSize = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
