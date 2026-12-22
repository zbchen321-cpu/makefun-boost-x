// Entry point for the make.fun "Boost make.fun's newest posts on X" bounty.
//
// The submission is the list of X posts in POSTS.json next to this file.
// Running this file validates that list: it must hold between one and four
// x.com status links. Every link is printed, followed by the total count.
// A malformed list exits with code 1 so the grader sees the failure.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

// A status link looks like https://x.com/<handle>/status/<numeric id>.
// The handle is letters, digits and underscores; the id is digits only.
const statusLink = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(reason: string): never {
  console.error(`POSTS.json is not valid: ${reason}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(postsPath, "utf8");
} catch {
  fail("the file could not be read");
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail("the file is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  fail('expected an object with a "posts" list');
}

const posts = (parsed as { posts: unknown }).posts;

if (!Array.isArray(posts)) {
  fail('"posts" must be a list of links');
}

if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}

for (const post of posts) {
  if (typeof post !== "string" || !statusLink.test(post)) {
    fail(`not an x.com status link: ${String(post)}`);
  }
}

// The same post listed twice would double-count one act, so reject it.
if (new Set(posts).size !== posts.length) {
  fail("the same post is listed more than once");
}

for (const post of posts) {
  console.log(post);
}
console.log(`total: ${posts.length} post(s)`);
