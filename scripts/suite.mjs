import { readFileSync } from "node:fs";
import { requestItem } from "./build-collection.mjs";
import { sourceFor } from "./assertions.mjs";
import { fr03, demoPassword } from "../postman/cases/fr03.mjs";
import { fr11 } from "../postman/cases/fr11.mjs";
import { fr16 } from "../postman/cases/fr16.mjs";

const originalPasswordChecks = new Set([14, 16, 17, 18, 19, 22, 23, 24, 25, 41]);
const userEmails = { a: "a@hw06.test", b: "b@hw06.test", c: "c@hw06.test", admin: "admin@eshop.com" };
function itemForLogin(role) {
  return requestItem({
    name: `SETUP login ${role}`, method: "POST", path: "/api/login",
    body: { email: userEmails[role], password: role === "admin" ? "Admin123!" : demoPassword },
    pre: `pm.collectionVariables.unset("token_${role}");`,
    tests: `pm.test("SETUP ${role} fixture login", () => {
  pm.response.to.have.status(200);
  const token = pm.response.json().token;
  pm.expect(token).to.be.a("string").and.not.empty;
  pm.collectionVariables.set("token_${role}", token);
});`
  });
}

function otpSetup(row) {
  return requestItem({
    name: `SETUP OTP for ${row.id}`, method: "POST", path: "/api/forgot-password", body: { email: row.fixtureEmail },
    pre: 'pm.collectionVariables.unset("otp");',
    tests: `pm.test("SETUP issue OTP for ${row.id}", () => {
  pm.response.to.have.status(200);
  const token = pm.response.json().resetToken;
  pm.expect(typeof token === "string" && token.length > 0, "fixture OTP is available").to.eql(true);
  pm.collectionVariables.set("otp", token);
});`
  });
}

function loginCheck(row, password, label, pass) {
  return requestItem({
    name: `VERIFY ${label} for ${row.id}`, method: "POST", path: "/api/login",
    body: { email: row.fixtureEmail, password },
    tests: pass
      ? `pm.test("${row.id} ${label}", () => { pm.response.to.have.status(200); pm.expect(pm.response.json().token).to.be.a("string"); });`
      : `pm.test("${row.id} ${label}", () => { pm.expect(pm.response.code).to.be.within(400, 499); });`,
  });
}

function orderSetup(row) {
  if (row.precondition === "cancel-order") {
    return requestItem({
      name: `SETUP cancel confirmed fixture for ${row.id}`, method: "PUT",
      path: "/api/orders/71007/cancel", role: "a",
      tests: 'pm.test("SETUP cancel accepted", () => pm.expect(pm.response.code).to.be.within(200, 299));'
    });
  }
  if (row.precondition === "create-order") {
    return requestItem({
      name: `SETUP place fixture order for ${row.id}`, method: "POST", path: "/api/checkout",
      role: "a", body: { total_amount: 112000, shipping_address: "1 HW06 Test Street" },
      pre: 'pm.collectionVariables.unset("newOrderId");',
      tests: 'pm.test("SETUP order created", () => { pm.response.to.have.status(200); const id = pm.response.json().orderId; pm.expect(id).to.be.a("number"); pm.collectionVariables.set("newOrderId", String(id)); });'
    });
  }
  if (row.precondition === "confirm-order") {
    return requestItem({
      name: `SETUP confirm fixture for ${row.id}`, method: "PUT", path: "/api/admin/orders/71007/status", role: "admin", body: { status: "confirmed" },
      tests: 'pm.test("SETUP transition accepted", () => { pm.expect(pm.response.code).to.be.within(200, 299); });'
    });
  }
  if (["repeat-detail", "repeat-list"].includes(row.precondition)) {
    return requestItem({
      name: `SETUP initial read for ${row.id}`, method: "GET", path: row.path, role: row.role,
      tests: 'pm.test("SETUP first read succeeded", () => pm.response.to.have.status(200));'
    });
  }
  return null;
}

function productRead(row, kind) {
  const path = "/api/products";
  if (kind === "snapshot") {
    return requestItem({
      name: `SETUP product snapshot for ${row.id}`, path,
      tests: `pm.test("SETUP baseline for ${row.id}", () => {
  pm.response.to.have.status(200);
  const ids = pm.response.json().map(row => row.id).sort((a,b) => a-b);
  pm.collectionVariables.set("baseline_${row.id}", JSON.stringify(ids));
});`
    });
  }
  const fields = row.body?.products ?? [];
  const compare = kind === "persist"
    ? `const expected = ${JSON.stringify(fields)};
const before = new Set(JSON.parse(pm.collectionVariables.get("baseline_${row.id}")));
const created = data.filter(row => !before.has(row.id));
pm.expect(created.length, "persisted products").to.eql(expected.length);
expected.forEach(want => pm.expect(created.find(actual => actual.name === want.name)).to.include(want));`
    : `const ids = data.map(row => row.id).sort((a,b) => a-b);
pm.expect(ids, "persisted product IDs").to.deep.equal(JSON.parse(pm.collectionVariables.get("baseline_${row.id}")));`;
  return requestItem({
    name: `VERIFY ${kind} for ${row.id}`, path,
    tests: `pm.test("${row.id} database effect through product list", () => {
  pm.response.to.have.status(200);
  const data = pm.response.json();
  ${compare}
});`,
  });
}

function itemsForCase(row) {
  const setup = [];
  const verify = [];
  let body = row.precondition === "empty-body" ? {} : row.body;
  let pre;
  if (row.precondition?.startsWith("otp")) {
    setup.push(otpSetup(row));
    pre = 'if (!pm.collectionVariables.get("otp")) pm.execution.skipRequest();';
    if (row.precondition === "otp-and-login") {
      verify.push(loginCheck(row, row.body.newPassword, "new password works", true));
      verify.push(loginCheck(row, demoPassword, "old password rejected", false));
    }
    if (originalPasswordChecks.has(Number(row.id.split("-").at(-1)))) {
      verify.push(loginCheck(row, demoPassword, "original password unchanged", true));
    }
  }
  if (row.fr === "FR-11") {
    const readSetup = orderSetup(row);
    if (readSetup) setup.push(readSetup);
    if (row.role === "malformed") pre = 'pm.collectionVariables.set("token_malformed", "not-a-jwt");';
  }
  if (row.fr === "FR-16" && row.assertion !== "robust") {
    setup.push(productRead(row, "snapshot"));
    verify.push(productRead(row, row.assertion === "import" ? "persist" : "no change"));
  }
  if (row.role && userEmails[row.role]) {
    const authReady = `if (!pm.collectionVariables.get("token_${row.role}")) pm.execution.skipRequest();`;
    pre = [pre, authReady].filter(Boolean).join("\n");
  }
  return [...setup, requestItem({ ...row, name: `${row.id} ${row.name}`, body, pre, tests: sourceFor(row) }), ...verify];
}

export const student = JSON.parse(readFileSync(new URL("../postman/cases/student.json", import.meta.url), "utf8"));
export const cases = [...fr03, ...fr11, ...fr16, ...student];

const contractFolders = ["FR-03", "FR-11", "FR-16"].map(fr => {
  const group = cases.filter(row => row.fr === fr);
  const flowCase = row => row.precondition === "otp-and-login"
    || ["confirm-order", "repeat-detail", "repeat-list", "cancel-order", "create-order", "late-flow"].includes(row.precondition)
    || row.assertion === "rollback" || row.id === "TC-FR11-029";
  const domain = group.filter(row => !flowCase(row));
  const flows = group.filter(flowCase);
  const getLogins = rows => [...new Set([
    ...rows.map(row => row.role).filter(role => userEmails[role]),
    ...rows.filter(row => row.precondition === "confirm-order").map(() => "admin")
  ])].map(itemForLogin);
  return {
    name: fr,
    item: [
      { name: `${fr} Domain`, item: [...getLogins(domain), ...domain.flatMap(itemsForCase)] },
      { name: `${fr} Flows`, item: [...getLogins(flows), ...flows.flatMap(itemsForCase)] },
    ],
  };
});

const dataHistory = {
  name: "Data-driven history sample",
  item: [
    requestItem({
      name: "DATA sign in as fixture owner", method: "POST", path: "/api/login",
      body: { email: "{{email}}", password: demoPassword },
      pre: 'pm.collectionVariables.unset("token_data");',
      tests: 'pm.test("DATA fixture login works", () => { pm.response.to.have.status(200); const token = pm.response.json().token; pm.expect(token).to.be.a("string"); pm.collectionVariables.set("token_data", token); });',
    }),
    requestItem({
      name: "DATA check expected order IDs", path: "/api/orders/my-orders", role: "data",
      tests: 'pm.test("DATA expected owner order IDs", () => { pm.response.to.have.status(200); const expected = pm.iterationData.get("expectedIds"); pm.expect(pm.response.json().map(row => row.id).sort((a,b) => a-b)).to.deep.equal(expected); });',
    }),
  ],
};
export const folders = [...contractFolders, dataHistory];
