/** Write the roadmap as a standalone HTML file: npx tsx scripts/roadmap-html.ts <out.html> [ar|en] */
import { writeFileSync } from "node:fs";
import { roadmapHtml } from "../src/features/roadmap/html";

const out = process.argv[2] ?? "roadmap.html";
const locale = process.argv[3] === "en" ? "en" : "ar";
writeFileSync(out, roadmapHtml(locale));
console.log("roadmap →", out);
