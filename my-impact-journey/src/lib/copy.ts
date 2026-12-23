/** Every headline and sentence on the platform. Defaults live here; edits are stored in settings ("Text" in My Workspace). */
export const COPY = {
  "Identity": {
    platform: "My Impact Journey",
    name: "Your Name",
    organisation: "Omantel",
    department: "Technical Operations",
    tagline: "Performance. Innovation. Growth.",
    role: "Professional Performance & Development Portfolio",
    statement: "Delivering results. Driving innovation. Creating lasting impact.",
  },
  "Home": {
    btnExplore: "Explore My Journey",
    btnPresent: "Start Executive Presentation",
    homeYears: "Choose a year",
    approvalNote: "Displayed achievement is subject to final management approval.",
    closing: "Performance is what we deliver. Impact is what we leave behind.",
  },
  "Year sections": {
    kpisTitle: "Official KPI Performance",
    kpisSub: "Objectives assigned and approved by management.",
    areasTitle: "Beyond My KPIs",
    areasSub: "Taking ownership beyond assigned responsibilities.",
    behindTitle: "Behind the Impact",
    behindSub: "Investing in my capabilities.",
    objectivesTitle: "My Personal Objectives",
    objectivesSub: "Professional goals I am setting beyond official KPIs.",
    roadmapTitle: "Innovation Roadmap",
    roadmapSub: "What I plan to build, quarter by quarter.",
    developmentTitle: "Professional Development Plan",
    developmentSub: "The capabilities I am building next.",
    journalTitle: "Monthly Performance Journal",
    journalSub: "The year, recorded as it happens.",
    summaryTitle: "Executive Summary",
    summarySub: "The year on one page.",
  },
  "Behind the Impact": {
    equipmentTitle: "The equipment behind the work",
    equipmentEmpty: "Equipment photographs and details will appear here.",
    skillsTitle: "Skills, connected to evidence",
  },
  "Empty states": {
    objectivesEmpty: "Personal objectives will appear here once they are set.",
    roadmapEmpty: "No initiatives planned for this quarter yet.",
    developmentEmpty: "Development goals will appear here once they are set.",
    journalEmpty: "Nothing recorded for this month yet.",
  },
  "Executive summary": {
    beyondTitle: "Beyond Expectations",
    beyondSub: "Evidence, connected to what matters.",
    criteriaEmpty: "Official Outstanding assessment criteria will be added when provided by management.",
    ratingNote: "This summary does not claim a final rating. The final rating is decided by management.",
    commitmentsTitle: "Future commitments",
  },
  "Project library": {
    libraryTitle: "Project Library",
    librarySub: "Every project, in one place.",
  },
} as const;
type Groups = typeof COPY;
export type CopyKey = { [G in keyof Groups]: keyof Groups[G] }[keyof Groups] & string;
export type Copy = Record<CopyKey, string>;
export const DEFAULT_COPY = Object.assign({}, ...Object.values(COPY)) as Copy;
/** Longest accepted value; anything not in DEFAULT_COPY is ignored on save. */
export const COPY_MAX = 600;
