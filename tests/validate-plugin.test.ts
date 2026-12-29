import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";

const ROOT = new URL("..", import.meta.url).pathname;
const SCRIPT = join(ROOT, "scripts/validate-plugin.mjs");

// Git sets GIT_DIR and others for whatever it runs, such as `git rebase --exec`. Passed on,
// they would point the git commands below at the real repo and overwrite its staging area.
const env = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
);

let dir: string;
let repo: string;

/** Runs the script in the fixture repo, finding commands only through `path`. */
function validate(path: string) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT], {
    cwd: repo,
    encoding: "utf8",
    env: { ...env, PATH: path },
  });
  return { status, output: stdout + stderr };
}

/** A folder to use as the whole PATH, holding git and nothing else. */
function gitOnlyPath(): string {
  const bin = join(dir, "bin");
  mkdirSync(bin);
  const git = execFileSync("which", ["git"], { encoding: "utf8" }).trim();
  symlinkSync(git, join(bin, "git"));
  return bin;
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "validate-plugin-test-"));
  repo = join(dir, "repo");
  mkdirSync(join(repo, ".claude-plugin"), { recursive: true });
  writeFileSync(
    join(repo, ".claude-plugin/plugin.json"),
    JSON.stringify({
      name: "fixture",
      version: "1.0.0",
      description: "A plugin for testing validation.",
      author: { name: "Fixture" },
      skills: ["./skills/kept", "./skills/removed"],
    }),
  );
  for (const name of ["kept", "removed"]) {
    mkdirSync(join(repo, "skills", name), { recursive: true });
    writeFileSync(
      join(repo, "skills", name, "SKILL.md"),
      `---\nname: ${name}\ndescription: A skill for testing validation.\n---\n\nBody.\n`,
    );
  }
  execFileSync("git", ["init", "--quiet"], { cwd: repo, env });
  execFileSync("git", ["add", "."], { cwd: repo, env });
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

// The real `claude`, not a stand-in: how it treats an empty skill folder is what
// decides whether a missing skill gets through.
describe("validating with the real claude", { timeout: 60_000 }, () => {
  const path = [join(ROOT, "node_modules/.bin"), process.env.PATH].join(delimiter);

  it("passes when every listed skill exists", () => {
    const { status, output } = validate(path);
    expect(status, output).toBe(0);
  });

  it("fails and names a skill deleted without staging the deletion", () => {
    rmSync(join(repo, "skills/removed"), { recursive: true });
    const { status, output } = validate(path);
    expect(status, output).toBe(1);
    expect(output).toContain("Path not found: ./skills/removed");
  });
});

describe("when claude cannot be run", () => {
  it("says that claude wasn't found", () => {
    const { status, output } = validate(gitOnlyPath());
    expect(status).toBe(1);
    expect(output).toContain("`claude` wasn't found");
  });

  it("prints any other error", () => {
    const bin = gitOnlyPath();
    // Present but not executable, so starting it fails with something other than "not found".
    writeFileSync(join(bin, "claude"), "", { mode: 0o644 });
    const { status, output } = validate(bin);
    expect(status).toBe(1);
    expect(output).toContain("EACCES");
  });
});
