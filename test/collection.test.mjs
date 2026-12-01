import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCollection } from "../scripts/build-collection.mjs";

test("builds an anonymous, read-only smoke request for the demo host", () => {
  const collection = buildCollection([]);
  const smoke = collection.item.find(folder => folder.name === "Smoke").item[0];
  assert.equal(smoke.request.method, "GET");
  assert.equal(smoke.request.url.raw, "{{baseUrl}}/api/categories");
  assert.deepEqual(smoke.request.auth, { type: "noauth" });
  assert.equal(collection.variable.find(variable => variable.key === "baseUrl").value, "http://127.0.0.1:3000");
});
