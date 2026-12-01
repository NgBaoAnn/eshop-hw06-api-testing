const listFields = ["id", "total_amount", "status", "created_at"];
const statusRange = (min, max) => `pm.expect(pm.response.code, "HTTP code").to.be.within(${min}, ${max});`;
const json = `const data = pm.response.json();`;
const values = value => JSON.stringify(value);
const sharedAssertions = {
  otp: `pm.response.to.have.status(200); ${json}
pm.expect(Object.keys(data).sort()).to.deep.equal(["message", "resetToken"]);
pm.expect(data.message).to.eql("Mã đặt lại mật khẩu đã được tạo");
pm.expect(typeof data.resetToken === "string" && /^\\d{6}$/.test(data.resetToken), "OTP must be exactly six digits").to.eql(true);`,
  reject: `${statusRange(400, 499)} ${json} pm.expect(data).to.be.an("object");`,
  authReject: `pm.expect(pm.response.code).to.be.oneOf([401, 403]);`,
  successMessage: `${statusRange(200, 299)} ${json}
pm.expect(data.message).to.be.a("string").and.not.empty;`,
  jsonMedia: `${statusRange(200, 299)}
pm.expect(pm.response.headers.get("Content-Type")).to.match(/^application\\/json(?:;|$)/i);`,
  orderSchema: `${statusRange(200, 299)} ${json}
pm.expect(data).to.include.all.keys(${values(listFields)});
pm.expect(data.total_amount).to.be.a("number");
pm.expect(data.status).to.be.a("string");`,
  robust: `pm.expect(pm.response.code).to.be.within(200, 499); ${json}
pm.expect(data).to.be.an("object");`,
};

export function sourceFor({ id, name, assertion, expectedOrder, ids, values: expectedValues, field, body }) {
  const check = {
    ...sharedAssertions,
    orders: `${statusRange(200, 299)} ${json}
pm.expect(data).to.be.an("array");
pm.expect(data.map(row => row.id).sort((a,b) => a-b)).to.deep.equal(${values(ids)});`,
    uniqueOrders: `${statusRange(200, 299)} ${json}
const ids = data.map(row => row.id);
pm.expect(ids.length).to.be.greaterThan(0);
pm.expect(new Set(ids).size).to.equal(ids.length);`,
    integerOrderIds: `${statusRange(200, 299)} ${json}
pm.expect(data).to.be.an("array").and.not.empty;
data.forEach(row => pm.expect(Number.isInteger(row.id)).to.eql(true));`,
    order: `${statusRange(200, 299)} ${json}
pm.expect(data).to.be.an("object").and.include(${values(expectedOrder)});`,
    newOrderInList: `${statusRange(200, 299)} ${json}
const id = Number(pm.collectionVariables.get("newOrderId"));
pm.expect(data.find(row => row.id === id)).to.include(${values(expectedOrder)});`,
    orderInList: `${statusRange(200, 299)} ${json}
const expected = ${values(expectedOrder)};
pm.expect(data.find(row => row.id === expected.id)).to.include(expected);`,
    orderValues: `${statusRange(200, 299)} ${json}
pm.expect(data.map(row => row[${values(field)}])).to.have.members(${values(expectedValues)});`,
    orderDates: `${statusRange(200, 299)} ${json}
pm.expect(data).to.be.an("array").and.not.empty;
data.forEach(row => pm.expect(row.created_at).to.match(/^\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2}$/));`,
    import: `${statusRange(200, 299)} ${json}
pm.expect(data.inserted, "observed success-count field").to.eql(${body?.products?.length});
pm.expect(data.errors, "observed error list").to.deep.equal([]);
pm.expect(data.message).to.be.a("string").and.not.empty;`,
    rowReject: `${json}
if (pm.response.code >= 400) {
  ${statusRange(400, 499)}
  pm.expect(data).to.be.an("object");
} else {
  ${statusRange(200, 299)}
  pm.expect(data.inserted, "successfully imported row count").to.eql(0);
  pm.expect(data.errors, "one error for the single invalid row").to.be.an("array").of.length(1);
  pm.expect(data.errors[0]).to.be.a("string").and.not.empty;
}`,
    rollback: `${json}
if (pm.response.code >= 400) {
  ${statusRange(400, 499)}
  pm.expect(data).to.be.an("object");
} else {
  ${statusRange(200, 299)}
  pm.expect(data.inserted, "committed row count").to.eql(0);
  pm.expect(data.errors, "one error for the single invalid row").to.be.an("array").of.length(1);
  pm.expect(data.errors[0]).to.be.a("string").and.not.empty;
}`,
  }[assertion];
  if (!check) throw new Error(`Unknown assertion for ${id}: ${assertion}`);
  return `pm.test(${values(`${id} ${name}`)}, () => {\n${check}\n});`;
}
