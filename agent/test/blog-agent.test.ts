import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";
import { parseCliArgs } from "../blog-agent.js";

const execFileAsync = promisify(execFile);

describe("parseCliArgs", () => {
  it("defaults to 5 stories, live mode", () => {
    assert.deepEqual(parseCliArgs([]), { isDryRun: false, storiesPerDigest: 5 });
  });

  it("accepts --count=8", () => {
    assert.equal(parseCliArgs(["--count=8"]).storiesPerDigest, 8);
  });

  it("accepts --count 8 (separate form)", () => {
    assert.equal(parseCliArgs(["--count", "8"]).storiesPerDigest, 8);
  });

  it("accepts --dry-run", () => {
    assert.equal(parseCliArgs(["--dry-run"]).isDryRun, true);
  });

  it("defaults to 5 for NaN, zero, negative and junk counts", () => {
    assert.equal(parseCliArgs(["--count=abc"]).storiesPerDigest, 5);
    assert.equal(parseCliArgs(["--count=0"]).storiesPerDigest, 5);
    assert.equal(parseCliArgs(["--count=-3"]).storiesPerDigest, 5);
    assert.equal(parseCliArgs(["--count=5abc"]).storiesPerDigest, 5);
    assert.equal(parseCliArgs(["--count=3.5"]).storiesPerDigest, 5);
  });

  it("caps the count at 10", () => {
    assert.equal(parseCliArgs(["--count=99"]).storiesPerDigest, 10);
  });
});

describe("blog-agent CLI (subprocess, no real keys)", () => {
  it("importing blog-agent.ts does not run the agent", async () => {
    // If main() ran on import it would call process.exit() and kill the
    // test runner. Reaching this assertion proves the import guard works.
    const mod = await import("../blog-agent.js");
    assert.equal(typeof mod.parseCliArgs, "function");
  });

  it("exits 1 with an OPENAI_API_KEY error when no key is set", async () => {
    const cleanEnv: NodeJS.ProcessEnv = { ...process.env };
    delete cleanEnv.OPENAI_API_KEY;
    delete cleanEnv.SUPABASE_URL;
    delete cleanEnv.SUPABASE_SERVICE_ROLE_KEY;
    delete cleanEnv.NEWS_API_KEY;

    const tsx = resolve(process.cwd(), "node_modules/.bin/tsx");
    const entry = resolve(process.cwd(), "blog-agent.ts");

    let code: number | undefined;
    let output = "";
    try {
      const { stdout, stderr } = await execFileAsync(
        "node",
        [tsx, entry, "--dry-run", "--count=abc"],
        { env: cleanEnv, timeout: 30_000 }
      );
      output = stdout + stderr;
    } catch (err) {
      const e = err as { code?: number; stdout?: string; stderr?: string };
      code = e.code;
      output = (e.stdout ?? "") + (e.stderr ?? "");
    }

    assert.equal(code, 1, `expected exit 1, got ${code}; output: ${output}`);
    assert.ok(
      output.includes("OPENAI_API_KEY"),
      `expected OPENAI_API_KEY error in output: ${output}`
    );
  });
});
