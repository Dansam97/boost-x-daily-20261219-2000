// Boost-X entry carrier for make.fun bounty boost-x-daily-20261219-2000.
//
// The make.fun runner mounts the bot directory (containing POSTS.json) at
// MAKEFUN_BOT_DIR (default /bot) and expects the submission payload in
// MAKEFUN_OUTPUT_DIR (default /output). This program validates POSTS.json
// and copies it to the output directory byte-for-byte. Node 22 stdlib only,
// no network access.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POSTS.json");
const targetPath = join(outputDir, "POSTS.json");

let raw: string;
try {
  raw = readFileSync(sourcePath, "utf8");
} catch (err) {
  fail(`cannot read ${sourcePath}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  fail("POSTS.json must be a JSON object");
}

const posts = (parsed as Record<string, unknown>).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail('POSTS.json must contain a non-empty "posts" array');
}

for (let i = 0; i < posts.length; i++) {
  const post: unknown = posts[i];
  if (typeof post !== "string" || post.trim() === "") {
    fail(`posts[${i}] must be a non-empty string`);
  }
  if (!post.startsWith("https://x.com/")) {
    fail(`posts[${i}] must be an X post URL starting with https://x.com/`);
  }
}

try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(targetPath, raw, "utf8");
} catch (err) {
  fail(`cannot write ${targetPath}: ${(err as Error).message}`);
}

console.log(
  `boost-x entry: copied ${posts.length} post(s) from ${sourcePath} to ${targetPath}`,
);
