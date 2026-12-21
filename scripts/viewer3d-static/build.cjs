#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/** Bundle the offline 3D viewer: node scripts/viewer3d-static/build.cjs --out <file.js> */
const path = require("path");
const esbuild = require("esbuild");
const i = process.argv.indexOf("--out");
const out = path.resolve(i > -1 ? process.argv[i + 1] : "export/viewer3d.js");
const root = path.resolve(__dirname, "../..");
esbuild
  .build({
    entryPoints: [path.join(__dirname, "entry.tsx")],
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2020",
    jsx: "automatic",
    outfile: out,
    legalComments: "none",
    define: { "process.env.NODE_ENV": '"production"' },
    alias: { "@": path.join(root, "src"), "next/image": path.join(__dirname, "image-shim.tsx") },
    logLevel: "warning",
  })
  .then(() => console.log("viewer3d bundle →", out, Math.round(require("fs").statSync(out).size / 1024), "KB"));
