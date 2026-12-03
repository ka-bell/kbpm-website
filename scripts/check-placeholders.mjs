// Warns (does not fail) while launch placeholders are still in the source.
// Runs automatically before `npm run build` via the "prebuild" script.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const CHECKS = [
  { pattern: /"\[X\]"/g, what: "case result placeholder [X]" },
  { pattern: /KvK 00000000/g, what: "placeholder KvK number" },
];
const ROOTS = ["src", "messages", "app"];
const hits = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(tsx?|json)$/.test(name)) {
      const text = readFileSync(path, "utf8");
      for (const { pattern, what } of CHECKS) {
        const count = (text.match(pattern) || []).length;
        if (count) hits.push(`  ${path}: ${count}× ${what}`);
      }
    }
  }
}
ROOTS.forEach(walk);

if (hits.length) {
  console.warn("\n⚠️  Launch placeholders still present:\n" + hits.join("\n") + "\n");
}
