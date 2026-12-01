import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import newman from "newman";
import { cases } from "./suite.mjs";
import { outcomeFor } from "./run-outcome.mjs";
import { verifySut } from "./verify-sut.mjs";

const studentId = process.env.HW06_STUDENT_ID;
if (!/^\d+$/.test(studentId ?? "")) throw new Error("Set HW06_STUDENT_ID to your student ID.");
const variant = process.env.HW06_VARIANT ?? "upstream";
const revision = verifySut(process.env.HW06_SUT_DIR, variant);
if (new Set(cases.map(row => row.id)).size !== cases.length) throw new Error("Duplicate test case ID.");
const baseUrl = process.env.HW06_BASE_URL ?? "http://127.0.0.1:3000";
const output = resolve(process.env.HW06_RUN_DIR ?? "reports/runs");
mkdirSync(output, { recursive: true });

const collection = JSON.parse(readFileSync("postman/HW06-EShop.postman_collection.json", "utf8"));
const folders = ["Smoke", "Data-driven history sample", "FR-03 Domain", "FR-03 Flows", "FR-11 Domain", "FR-11 Flows", "FR-16 Domain", "FR-16 Flows"];
const observed = new Map();
const executionIssues = [];
const runStats = [];
let smokeFailed = false;

function run(folder) {
  const slug = folder.toLowerCase().replaceAll(" ", "-");
  return new Promise(resolveRun => {
    newman.run({
      collection,
      folder,
      ...(folder === "Data-driven history sample" ? { iterationData: "postman/data/order-history.json" } : {}),
      envVar: [{ key: "studentId", value: studentId }, { key: "baseUrl", value: baseUrl }],
      timeoutRequest: 5000,
      reporters: ["htmlextra"],
      reporter: { htmlextra: { export: resolve(output, `${slug}.html`), skipSensitiveData: true } },
    }, (error, summary) => {
      if (error) executionIssues.push({ folder, kind: "runner", message: error.message });
      resolveRun(summary);
    });
  });
}

for (const folder of folders) {
  if (smokeFailed) break;
  const errorsBefore = executionIssues.length;
  const summary = await run(folder);
  if (!summary) {
    if (folder === "Smoke") smokeFailed = true;
    continue;
  }
  const { stats, failures, executions } = summary.run;
  for (const execution of executions) {
    const title = execution.item.name;
    const id = title.match(/TC-FR(?:03|11|16)-\d{3}/)?.[0];
    if (!id) continue;
    const row = observed.get(id) ?? { id, sent: false, status: null, checks: 0, failures: [] };
    if (title.startsWith(id)) {
      row.sent = Boolean(execution.response);
      row.status = execution.response?.code ?? null;
    }
    row.checks += execution.assertions?.filter(assertion => !assertion.skipped).length ?? 0;
    observed.set(id, row);
  }
  for (const failure of failures) {
    const title = failure.source?.name ?? failure.parent?.name ?? "";
    const id = title.match(/TC-FR(?:03|11|16)-\d{3}/)?.[0];
    const issue = { folder, kind: failure.error.name, message: failure.error.message, request: title };
    if (id && observed.has(id)) observed.get(id).failures.push(issue);
    else executionIssues.push(issue);
  }
  runStats.push({ folder, requests: stats.requests.total, assertions: stats.assertions.total, failures: failures.length });
  console.log(`${folder}: ${stats.requests.total} requests, ${stats.assertions.total} assertions, ${failures.length} runner/assertion failures`);
  if (folder === "Smoke" && (failures.length || stats.requests.total !== 1 || executionIssues.length > errorsBefore)) smokeFailed = true;
}

const rows = cases.map(row => {
  const result = observed.get(row.id);
  const outcome = outcomeFor(result);
  return { id: row.id, fr: row.fr, name: row.name, outcome, httpStatus: result?.status ?? null, checks: result?.checks ?? 0, failures: result?.failures ?? [] };
});
const records = { baseUrl, variant, revision, time: new Date().toISOString(), runStats, rows, executionIssues };
writeFileSync(resolve(output, "summary.json"), JSON.stringify(records, null, 2) + "\n");
for (const fr of ["FR-03", "FR-11", "FR-16"]) {
  const selected = rows.filter(row => row.fr === fr);
  console.log(`${fr}: ${["PASS", "FAIL", "BLOCKED"].map(status => `${selected.filter(row => row.outcome === status).length} ${status}`).join(", ")}`);
}
process.exitCode = smokeFailed || executionIssues.length || rows.some(row => row.outcome !== "PASS") ? 1 : 0;
