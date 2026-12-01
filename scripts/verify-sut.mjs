import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const revision = "85af3ba875c88283615e22cb108f13e2fccaf0e9";

export function verifySut(directory, variant) {
  if (!directory) throw new Error("Set HW06_SUT_DIR to the disposable EShop checkout.");
  if (!["upstream", "ci-baseline"].includes(variant)) throw new Error(`Unrecognized EShop variant: ${variant}`);
  const git = (...args) => execFileSync("git", ["-C", directory, ...args], { encoding: "utf8" });
  if (git("rev-parse", "HEAD").trim() !== revision) throw new Error("Unexpected EShop revision.");
  const diff = git("diff", "--no-ext-diff", "--no-color", "HEAD", "--", ".", ":(exclude)backend/database.sqlite");
  const expected = variant === "ci-baseline" ? readFileSync(new URL("../patches/ci-baseline.patch", import.meta.url), "utf8") : "";
  if (diff !== expected) throw new Error(`Tracked EShop code does not match declared variant: ${variant}`);
  return revision;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  verifySut(process.argv[2], process.argv[3] ?? "upstream");
}
