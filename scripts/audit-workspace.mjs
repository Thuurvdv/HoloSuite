import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const modules = [
  "bounty-board",
  "csi-toolkit",
  "galaxy-map",
  "cybercall",
  "holosuite-core",
  "holosuite-critical-cutin",
  "holosuite-hacking",
  "holosuite-performance-check",
  "holosuite-loot",
  "holosuite-presence",
  "security-cameras"
];

const failures = [];
const warnings = [];

for (const moduleId of modules) {
  const moduleRoot = join(root, moduleId);
  const manifestPath = join(moduleRoot, "module.json");
  const packagePath = join(moduleRoot, "package.json");
  const tokenPath = join(moduleRoot, "styles", "holosuite-tokens.css");
  const srcPath = join(moduleRoot, "src", "main.ts");

  if (!existsSync(manifestPath)) {
    failures.push(`${moduleId}: missing module.json`);
    continue;
  }

  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const esmodules = manifest.esmodules ?? [];
  const styles = manifest.styles ?? [];

  const entry = moduleId === "holosuite-loot" ? `dist/main-${manifest.version}.js`
    : moduleId === "holosuite-presence" ? "src/main.js" : "dist/main.js";
  if (!esmodules.includes(entry)) failures.push(`${moduleId}: manifest must load ${entry}`);
  const standaloneProfiler = moduleId === "holosuite-performance-check";
  const dynamicallyStyledCore = moduleId === "holosuite-core";
  if (dynamicallyStyledCore && styles.length !== 0) failures.push(`${moduleId}: manifest styles must stay empty so the CSS debugging setting can fully disable them`);
  if (!standaloneProfiler && !dynamicallyStyledCore && styles[0] !== "styles/holosuite-tokens.css") failures.push(`${moduleId}: shared tokens must be the first stylesheet`);
  if (!standaloneProfiler && !existsSync(tokenPath)) failures.push(`${moduleId}: missing synced holosuite-tokens.css`);
  if (!existsSync(packagePath)) failures.push(`${moduleId}: missing package.json`);

  if (existsSync(srcPath) && readFileSync(srcPath, "utf8").startsWith("// @ts-nocheck")) {
    warnings.push(`${moduleId}: src/main.ts still uses @ts-nocheck`);
  }
}

if (warnings.length) {
  console.warn("Workspace audit warnings:");
  for (const warning of warnings) console.warn(`- ${warning}`);
}

if (failures.length) {
  console.error("Workspace audit failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Workspace audit passed.");
