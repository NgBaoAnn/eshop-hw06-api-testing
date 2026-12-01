import assert from "node:assert/strict";
import { test } from "node:test";
import { outcomeFor } from "../scripts/run-outcome.mjs";

test("a failed setup cannot be recorded as an executed product test", () => {
  const result = { sent: true, checks: 2, failures: [{ request: "SETUP issue OTP for TC-FR03-013" }] };
  assert.equal(outcomeFor(result), "BLOCKED");
});

test("attributes only target and post-condition failures to the test case", () => {
  const result = { sent: true, checks: 2, failures: [{ request: "VERIFY no change for TC-FR16-014" }] };
  assert.equal(outcomeFor(result), "FAIL");
  assert.equal(outcomeFor({ ...result, failures: [] }), "PASS");
});
