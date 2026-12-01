export function outcomeFor(result) {
  if (!result?.sent || !result.checks || result.failures.some(issue => issue.request.startsWith("SETUP "))) {
    return "BLOCKED";
  }
  return result.failures.length ? "FAIL" : "PASS";
}
