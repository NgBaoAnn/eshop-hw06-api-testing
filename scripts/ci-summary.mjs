import { readFileSync } from "node:fs";

const summary = JSON.parse(readFileSync("reports/runs/summary.json", "utf8"));
const { rows, variant, revision } = summary;
console.log(`## EShop Newman suite\n\n- Variant: \`${variant}\`\n- Upstream commit: \`${revision}\`\n`);
console.log("| FR | Cases | Pass | Fail | Blocked |\n| --- | ---: | ---: | ---: | ---: |");
for (const fr of ["FR-03", "FR-11", "FR-16"]) {
  const selected = rows.filter(row => row.fr === fr);
  const count = outcome => selected.filter(row => row.outcome === outcome).length;
  console.log(`| ${fr} | ${selected.length} | ${count("PASS")} | ${count("FAIL")} | ${count("BLOCKED")} |`);
}
const failures = rows.filter(row => row.outcome === "FAIL");
if (failures.length) {
  console.log("\n### Failing cases\n");
  for (const row of failures) console.log(`- \`${row.id}\` ${row.name}, HTTP ${row.httpStatus}`);
}
