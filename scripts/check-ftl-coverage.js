#!/usr/bin/env node

/**
 * Report Fluent .ftl locale files that contain a blank value (`Key = `
 * with nothing after it). Fluent treats this as invalid syntax, not an
 * empty string, so the message is silently dropped rather than rendered
 * empty — the app's [currentLanguage, "se"] fallback chain then serves
 * Northern Sámi text for that key instead of the selected language.
 *
 * Usage:
 *   node scripts/check-ftl-coverage.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { FluentResource } from "@fluent/bundle";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCALES_DIR = path.join(__dirname, "..", "src", "locales");

const files = fs.readdirSync(LOCALES_DIR).filter((f) => f.endsWith(".ftl"));
let anyGaps = false;

for (const file of files) {
  const src = fs.readFileSync(path.join(LOCALES_DIR, file), "utf8");
  const resource = new FluentResource(src);
  const parsedIds = new Set(resource.body.map((entry) => entry.id));

  const sourceKeys = [...src.matchAll(/^([A-Za-z][A-Za-z0-9_-]*)\s*=/gm)].map(
    (m) => m[1],
  );
  const blank = sourceKeys.filter((key) => !parsedIds.has(key));

  if (blank.length > 0) {
    anyGaps = true;
    console.log(`${file}: ${blank.length} blank/dropped key(s)`);
    for (const key of blank) console.log(`  - ${key}`);
  }
}

if (!anyGaps) {
  console.log("No blank or dropped keys found in any locale file.");
}
