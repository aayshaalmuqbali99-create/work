// Runs the platform on this computer only: http://localhost:4310, not reachable from other devices.
import { spawnSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
const env = { ...process.env, IMPACT_LOCAL: "1", NODE_ENV: "production", DATABASE_URL: "", S3_BUCKET: "", VERCEL: "" };
const port = process.env.PORT || "4310";
const next = "node_modules/next/dist/bin/next";
if (!existsSync(".next/BUILD_ID") || process.argv.includes("--rebuild")) {
  console.log("Preparing the platform (first time only, about a minute)…");
  const b = spawnSync(process.execPath, [next, "build"], { env, stdio: "inherit" });
  if (b.status) process.exit(b.status);
}
console.log(`\nOpen http://localhost:${port} in your browser. Press Ctrl+C here to stop.\n`);
spawn(process.execPath, [next, "start", "-H", "127.0.0.1", "-p", port], { env, stdio: "inherit" });
