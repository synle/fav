import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const BASHRC_CLONE_URL = "https://github.com/synle/bashrc.git";

function referencedBashrcPaths(source) {
  const matches = source.matchAll(/\$\{BASHRC_RAW_BASE_URL\}\/([A-Za-z0-9._/-]+)/g);
  return [...new Set([...matches].map((match) => match[1]))].sort();
}

describe("bashrc raw file references", () => {
  test("every referenced bashrc file exists at latest main", () => {
    const paths = referencedBashrcPaths(
      readFileSync(new URL("./index.js", import.meta.url), "utf8"),
    );
    expect(paths).toMatchInlineSnapshot(`
        [
          "docs/android/rvx-youtube-music.txt",
          "docs/android/rvx-youtube-video.txt",
          "docs/android/sponsorblock.json",
          "software/metadata/ip-address.config",
        ]
      `);
    const folder = mkdtempSync(join(tmpdir(), "fav-bashrc-"));
    try {
      execFileSync("git", ["clone", "--depth", "1", "--quiet", BASHRC_CLONE_URL, folder], {
        encoding: "utf8",
        timeout: 60000,
        stdio: ["ignore", "pipe", "pipe"],
      });
      const missing = paths.filter((rel) => !existsSync(join(folder, rel)));
      expect(missing).toEqual([]);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 60000);
});
