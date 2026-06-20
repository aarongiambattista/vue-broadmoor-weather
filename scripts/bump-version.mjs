#!/usr/bin/env node
// Bumps the Android app version in android/app/build.gradle.
//
// Usage:
//   node scripts/bump-version.mjs              -> versionCode +1, versionName patch +1 (1.0.1 -> 1.0.2)
//   node scripts/bump-version.mjs 1.3.0        -> versionCode +1, versionName set to 1.3.0
//   node scripts/bump-version.mjs --code-only  -> versionCode +1, versionName unchanged
//
// Android requires versionCode to strictly increase for every update installed
// over a previous one; versionName is the human-facing label.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const gradlePath = join(root, 'android', 'app', 'build.gradle');

let g;
try {
  g = readFileSync(gradlePath, 'utf8');
} catch {
  console.error(`Could not read ${gradlePath} — has the android platform been added?`);
  process.exit(1);
}

const codeMatch = g.match(/versionCode\s+(\d+)/);
if (!codeMatch) {
  console.error('versionCode not found in build.gradle');
  process.exit(1);
}
const newCode = parseInt(codeMatch[1], 10) + 1;
g = g.replace(/versionCode\s+\d+/, `versionCode ${newCode}`);

const arg = process.argv[2];
const codeOnly = arg === '--code-only';
let newName = null;

if (!codeOnly) {
  if (arg) {
    newName = arg;
  } else {
    const nameMatch = g.match(/versionName\s+"([^"]+)"/);
    const cur = nameMatch ? nameMatch[1] : '1.0.0';
    const parts = cur.split('.').map((n) => parseInt(n, 10) || 0);
    while (parts.length < 3) parts.push(0);
    parts[2] += 1;
    newName = parts.join('.');
  }
  g = g.replace(/versionName\s+"[^"]+"/, `versionName "${newName}"`);
}

writeFileSync(gradlePath, g);
console.log(
  `Bumped to versionCode ${newCode}` + (newName ? `, versionName "${newName}"` : ' (versionName unchanged)'),
);
