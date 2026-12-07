/**
 * blog-agent.ts — Main entry point for the AI daily-digest blog agent
 *
 * Writes ONE digest per run: the most important tech + AI stories of
 * the moment, summarised and analysed. Runs 3 times a day
 * (08:00, 14:00, 20:00 UTC) so each digest covers fresh news.
 *
 * Usage:
 *   node blog-agent.ts                 → Generate and save 1 digest
 *   node blog-agent.ts --dry-run       → Generate but don't save (preview only)
 *   node blog-agent.ts --count=8       → 8 stories in the digest (default 5)
 *
 * Required environment variables:
 *   OPENAI_API_KEY              → Get at https://platform.openai.com
 *   SUPABASE_URL                → From your Supabase project settings
 *   SUPABASE_SERVICE_ROLE_KEY   → From Supabase → Settings → API
 *   NEWS_API_KEY                → Get free at https://newsapi.org (optional)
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
  getTodayDigestStories,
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
 * Exported so tests can exercise it without running the agent.
 */
export function parseCliArgs(args: string[]): CliOptions {
  const isDryRun = args.includes("--dry-run");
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
  console.log(`📝  Mode: ${isDryRun ? "DRY RUN (no saves)" : "LIVE"}`);
  console.log(`📰  Digest: "${title}" (${storiesPerDigest} stories)`);
  separator();

  // Step 1: Skip if this slot's digest already exists (idempotent reruns)
  log("📚 Checking whether this digest already exists...");
  const recentTitles = await getRecentPostTitles(30);
  if (hasDigestForSlot(recentTitles, now, slot)) {
    log(`   ⏭️  "${title}" already exists — nothing to do.`);
    process.exit(0);
  }

  // Step 2: Stories already covered by today's earlier digests
  log("📚 Fetching stories covered by today's earlier digests...");
  const coveredToday = await getTodayDigestStories();
  log(`   Found ${coveredToday.length} stories already covered today`);

  // Step 3: Fetch the day's topics
  log("📰 Fetching today's trending topics...");
  const topics = await fetchTrendingTopics(30);
  log(`   Found ${topics.length} topics`);

  // Step 4: Drop stories already covered today, take the top fresh ones
  const freshTopics = filterAlreadyCovered(topics, coveredToday);
  log(
    `   ${freshTopics.length} fresh topics after removing already-covered stories`
  );
  const stories = freshTopics.slice(0, storiesPerDigest);

  if (stories.length === 0) {
    log("   ❌ No fresh stories left for this digest.");
    process.exit(1);
  }

  separator();

  // Step 5: Write the digest (and save unless this is a dry run)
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
      console.log("   Remove --dry-run flag to save the digest\n");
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
