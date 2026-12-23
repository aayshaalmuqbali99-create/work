import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });
const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "data/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Every image is a private, signed-in-only file: it must not go through the public image optimiser.
  { rules: { "@next/next/no-img-element": "off" } },
];
export default config;
