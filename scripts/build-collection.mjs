import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const preRequest = [
  "const studentId = pm.variables.get('studentId');",
  "if (!/^\\d+$/.test(String(studentId || ''))) { pm.execution.skipRequest(); throw new Error('Set studentId before running the collection'); }",
  "pm.request.headers.upsert({ key: 'X-Student-Id', value: String(studentId) });",
  "if (pm.variables.get('showStudentId') === 'true') console.info('X-Student-Id:', studentId);"
];

function script(event, source) {
  return { listen: event, script: { type: "text/javascript", exec: source.split("\n") } };
}

export function requestItem({ name, path, method = "GET", role, body, pre, tests }) {
  const request = {
    method,
    auth: role ? { type: "bearer", bearer: [{ key: "token", value: `{{token_${role}}}`, type: "string" }] } : { type: "noauth" },
    header: [],
    url: { raw: `{{baseUrl}}${path}`, host: ["{{baseUrl}}"], path: path.slice(1).split("/") },
  };
  if (Buffer.isBuffer(body) || typeof body === "string" || body !== undefined) {
    request.header.push({ key: "Content-Type", value: "application/json" });
    request.body = { mode: "raw", raw: typeof body === "string" ? body : JSON.stringify(body, null, 2), options: { raw: { language: "json" } } };
  }
  return { name, request, event: [...(pre ? [script("prerequest", pre)] : []), ...(tests ? [script("test", tests)] : [])] };
}

const smoke = requestItem({
  name: "SMOKE Read category fixture",
  path: "/api/categories",
  tests: "pm.test('SMOKE category list is available', () => { pm.response.to.have.status(200); pm.expect(pm.response.json()).to.be.an('array'); });"
});

export function buildCollection(folders) {
  return {
    info: {
      name: "HW06 EShop API Testing",
      description: "SUT 85af3ba875c88283615e22cb108f13e2fccaf0e9. Set the studentId variable before running.",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    variable: [
      { key: "baseUrl", value: "http://127.0.0.1:3000" },
      { key: "studentId", value: "" },
      { key: "showStudentId", value: "false" },
    ],
    event: [script("prerequest", preRequest.join("\n"))],
    item: [{ name: "Smoke", item: [smoke] }, ...folders],
  };
}

const output = new URL("../postman/HW06-EShop.postman_collection.json", import.meta.url);
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const moduleUrl = new URL("./suite.mjs", import.meta.url);
  let folders = [];
  try {
    readFileSync(moduleUrl);
    ({ folders } = await import(moduleUrl));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  writeFileSync(output, JSON.stringify(buildCollection(folders), null, 2) + "\n");
}
