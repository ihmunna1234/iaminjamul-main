/**
 * blog-agent.ts — Main entry point for the AI daily-digest blog agent
 *
 * Writes ONE digest per run: the most important tech + AI stories of
 * the moment, summarised and analysed.
 *
 * PAUSED by owner (Dec 2026): the GitHub workflow has no schedule
 * and this CLI is DRY-RUN BY DEFAULT — nothing is posted unless the
 * owner explicitly passes --publish. Duplicate-topic guards:
 *  - no evergreen fallback topics (no fresh news = skip the run)
 *  - topics checked against every post/story from the last 90 days,
 *    including reworded versions of the same topic
 *  - duplicates within one batch are dropped
 *  - not enough fresh stories = skip, never pad with repeats
 *
 * Usage:
 *   node blog-agent.ts                 → Dry run (preview, no save)
 *   node blog-agent.ts --publish       → Generate and save 1 digest
 *   node blog-agent.ts --count=8       → 8 stories in the digest (default 5)
 *
 * Required environment variables:
 *   OPENAI_API_KEY              → Get at https://platform.openai.com
 *   SUPABASE_URL                → From your Supabase project settings
 *   SUPABASE_SERVICE_ROLE_KEY   → From Supabase → Settings → API
 *   NEWS_API_KEY                → Get free at https://newsapi.org (required
 *                                 for fresh topics; without it the run skips)
 */

import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";

// Load .env file for local development (GitHub Actions sets secrets directly)
try {
  const envPath = resolve(process.cwd(), ".env");
  const envFile = readFileSync(envPath, "utf-8");
  for (const line of envFile.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...rest] = trimmed.split("=");
    if (key && rest.length && !process.env[key]) {
      process.env[key] = rest.join("=");
    }
  }
} catch {
  // No .env file — using system environment variables (GitHub Actions)
}

import { fetchTrendingTopics } from "./src/trends.js";
import { writeDailyDigest } from "./src/writer.js";
import {
  saveBlogPost,
  getRecentPostTitles,
  getRecentCoveredStories,
} from "./src/storage.js";
import {
  buildDigestTitle,
  digestSlotFor,
  hasDigestForSlot,
  filterAlreadyCovered,
} from "./src/digest.js";

// ─── Parse CLI flags ─────────────────────────────────────────────────────────
export interface CliOptions {
  isDryRun: boolean;
  storiesPerDigest: number;
}

/** Strict positive-integer parse: "5abc" and "3.5" are rejected. */
function parseCount(value: string | undefined): number {
  if (value === undefined || !/^\d+$/.test(value)) return 5;
  const n = parseInt(value, 10);
  if (n < 1) return 5;
  return Math.min(n, 10);
}

/**
 * Parse CLI flags. Accepts both `--count=5` and `--count 5`.
 * DRY-RUN BY DEFAULT: posting requires the explicit `--publish`
 * flag (`--dry-run` is still accepted and wins over `--publish`).
 * Exported so tests can exercise it without running the agent.
 */
export function parseCliArgs(args: string[]): CliOptions {
  const isDryRun = args.includes("--dry-run") || !args.includes("--publish");
  let countValue: string | undefined;
  const eqArg = args.find((a) => a.startsWith("--count="));
  if (eqArg) {
    countValue = eqArg.split("=")[1];
  } else {
    const idx = args.indexOf("--count");
    if (idx >= 0 && idx + 1 < args.length) countValue = args[idx + 1];
  }
  return { isDryRun, storiesPerDigest: parseCount(countValue) };
}

const CLI = parseCliArgs(process.argv.slice(2));

// ─── Helpers ─────────────────────────────────────────────────────────────────
function log(msg: string) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${msg}`);
}

function separator() {
  console.log("\n" + "─".repeat(60) + "\n");
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const now = new Date();
  const slot = digestSlotFor(now);
  const title = buildDigestTitle(now, slot);

  const { isDryRun, storiesPerDigest } = CLI;

  console.log("\n🤖  AI Daily Digest Agent Starting...");
  console.log(
    `📝  Mode: ${isDryRun ? "DRY RUN (no saves — pass --publish to post)" : "PUBLISH"}`
  );
  console.log(`📰  Digest: "${title}" (${storiesPerDigest} stories)`);
  separator();

  // Step 1: Skip if this slot's digest already exists (idempotent reruns)
  log("📚 Checking whether this digest already exists...");
  const recentTitles = await getRecentPostTitles(200);
  if (hasDigestForSlot(recentTitles, now, slot)) {
    log(`   ⏭️  "${title}" already exists — nothing to do.`);
    process.exit(0);
  }

  // Step 2: Every topic covered in the last 90 days (titles + story
  // headings, all categories) — a topic may not return next day.
  log("📚 Fetching topics covered in the last 90 days...");
  const covered = await getRecentCoveredStories(90);
  log(`   Found ${covered.length} covered topics to avoid repeating`);

  // Step 3: Fetch fresh topics (no evergreen fallbacks — see trends.ts)
  log("📰 Fetching today's trending topics...");
  const topics = await fetchTrendingTopics(30);
  log(`   Found ${topics.length} topics`);

  // Step 4: Drop already-covered and in-batch duplicate topics
  const freshTopics = filterAlreadyCovered(topics, covered);
  log(
    `   ${freshTopics.length} fresh topics after removing covered/duplicate stories`
  );
  const stories = freshTopics.slice(0, storiesPerDigest);

  if (stories.length < storiesPerDigest) {
    // Never pad a digest with repeat/evergreen topics. Skipping a
    // run is correct; posting a near-duplicate is the bug.
    log(
      `   ⏭️  Only ${stories.length}/${storiesPerDigest} fresh stories — skipping this run, nothing posted.`
    );
    process.exit(0);
  }

  separator();

  // Step 5: Write the digest (and save only with --publish)
  try {
    log(`📝 Writing the ${slot} digest (${stories.length} stories)...`);
    const post = await writeDailyDigest(stories, now);
    log(`   ✅ Generated: "${post.title}"`);
    log(`   📖 Read time: ${post.readTime} | Tags: ${post.tags.join(", ")}`);

    if (isDryRun) {
      const firstParagraph = post.content.find((s) => s.type === "paragraph");
      if (firstParagraph?.text) {
        log(`   📄 Preview: "${firstParagraph.text.slice(0, 120)}..."`);
      }
      const headings = post.content
        .filter((s) => s.type === "heading")
        .map((s) => s.text);
      log(`   📰 Stories: ${headings.join(" | ")}`);
      console.log("\n⚠️  DRY RUN — no post was saved to Supabase");
      console.log("   Pass --publish to save the digest\n");
    } else {
      log("   💾 Saving to Supabase...");
      const id = await saveBlogPost(post);
      log(`   ✅ Saved! ID: ${id}`);
      console.log("\n🎉 All done! The new digest is now live on your portfolio.\n");
    }
    process.exit(0);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    log(`   ❌ Failed: ${errorMsg}`);
    process.exit(1);
  }
}

// Only run when executed directly (e.g. `tsx blog-agent.ts`), not when
// imported — importing must never start the agent or call process.exit().
function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return fileURLToPath(import.meta.url) === resolve(entry);
}

if (isMainModule()) {
  main().catch((err) => {
    console.error("\n💥 Fatal error:", err);
    process.exit(1);
  });
}
