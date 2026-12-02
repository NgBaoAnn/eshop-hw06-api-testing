import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { cases, folders, student } from "./suite.mjs";

const reviewPath = "reports/case-review.md";
const studentIds = new Set(student.map(row => row.id));
const isStudentCase = row => studentIds.has(row.id) || Number(row.id.split("-").at(-1)) > 38;
const savedDecisions = new Map();
if (existsSync(reviewPath)) {
  for (const line of readFileSync(reviewPath, "utf8").split("\n")) {
    const cells = line.split(/(?<!\\)\|/).map(cell => cell.trim());
    if (/^TC-FR(?:03|11|16)-\d{3}$/.test(cells[1] ?? "")) {
      savedDecisions.set(cells[1], cells.at(-2)?.replaceAll("\\|", "|") ?? "");
    }
  }
}

const caseFolder = new Map(folders.flatMap(group =>
  (group.item ?? []).flatMap(folder => (folder.item ?? [])
    .filter(item => /^TC-FR(?:03|11|16)-\d{3}/.test(item.name))
    .map(item => [item.name.split(" ")[0], folder.name.toLowerCase().replaceAll(" ", "-")]))
));

const result = JSON.parse(readFileSync("reports/runs/summary.json", "utf8"));
const byId = Object.fromEntries(result.rows.map(row => [row.id, row]));
const specs = {
  "FR-03": {
    2: ["INVALID", "Lặp lại ca 001 với một địa chỉ fixture tương đương. Đã thay bằng địa chỉ đã đăng ký có dấu cộng."],
    36: ["INCOMPLETE", "Ca mô tả body rỗng. Builder gửi {} và xác minh lỗi 4xx JSON."],
  },
  "FR-11": {
    19: ["INCOMPLETE", "ID 1 chỉ là ứng viên biên dương, không suy ra giới hạn API. Fixture không có đơn ID 1."],
    20: ["INCOMPLETE", "Giới hạn 64-bit là ứng viên độ bền, API spec không công bố giới hạn."],
    33: ["INCOMPLETE", "Query dư chưa có đặc tả. Gắn nhãn exploratory."],
    34: ["INCOMPLETE", "Query dư chưa có đặc tả. Gắn nhãn exploratory."],
  },
  "FR-16": {
    20: ["INCOMPLETE", "Spec chưa nói rõ coercion. Chỉ kiểm tra 2xx/4xx JSON và ghi hành vi quan sát được."],
    21: ["INCOMPLETE", "Spec chưa công bố đơn vị nhỏ nhất. Gắn nhãn exploratory."],
    30: ["INCOMPLETE", "FR-15 yêu cầu danh mục khi CRUD. Phạm vi import cần xác nhận."],
    31: ["INCOMPLETE", "Tính hợp lệ của danh mục với import cần xác nhận. Giữ như ca khảo sát."],
    38: ["INCOMPLETE", "Spec không quy định trim với tên chỉ có khoảng trắng."],
  },
};
const statusSpec = {
  otp: "200, đúng hai trường, OTP sáu chữ số",
  reject: "4xx và JSON; status chính xác chưa có trong spec",
  authReject: "401/403; SEC-02 yêu cầu từ chối",
  successMessage: "2xx, JSON có message; trạng thái thành công chính xác chưa có trong spec",
  order: "2xx và dữ liệu đơn khớp fixture",
  orders: "2xx, array có tập ID đúng theo fixture",
  jsonMedia: "2xx và Content-Type JSON",
  import: "2xx, số nhập = cỡ lô, không có lỗi, đọc lại hàng đã lưu",
  rowReject: "2xx/4xx, báo cáo có đúng một lý do lỗi và số nhập 0, không lưu sản phẩm",
  rollback: "2xx/4xx, báo cáo có lý do lỗi và số nhập 0, dữ liệu giữ nguyên",
  robust: "2xx/4xx JSON; dựa trên hành vi độ bền, cần xác nhận contract",
};
const lines = [
  "# Rà soát ca kiểm thử HW06", "",
  "Cột rà soát AI là đề xuất kỹ thuật. Cột quyết định SV để bạn xác nhận hoặc sửa từng ca theo đặc tả.",
  "Mỗi ca bổ sung của bạn cần có ID riêng, dữ liệu đầu vào cụ thể, expected có nguồn và lý do vì sao bộ ca hiện tại bỏ sót.",
  "", "Nguồn: đặc tả EShop API và SRS tại bản 85af3ba875c88283615e22cb108f13e2fccaf0e9.", "",
];
const cell = input => String(input ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");
for (const fr of ["FR-03", "FR-11", "FR-16"]) {
  lines.push(`## ${fr}`, "",
    "| ID | Mục tiêu và lớp đầu vào | Expected | Rà soát AI | Lý do AI | Newman | Quyết định SV |",
    "| --- | --- | --- | --- | --- | --- | --- |");
  for (const row of cases.filter(row => row.fr === fr)) {
    const suffix = Number(row.id.split("-").at(-1));
    const [label, why] = isStudentCase(row) ? ["SV tự thiết kế", row.rationale ?? ""] : specs[fr][suffix] ?? ["VALID", `Ca có expected theo ${row.source}; các giá trị fixture được kiểm tra riêng.`];
    const actual = byId[row.id];
    lines.push(`| ${[row.id, `${row.name} (${row.partition})`, statusSpec[row.assertion] ?? "2xx và thuộc tính theo fixture", label, why, actual?.outcome ?? "CHƯA CHẠY", savedDecisions.get(row.id) ?? ""].map(cell).join(" | ")} |`);
  }
  lines.push("");
}
writeFileSync(reviewPath, lines.join("\n"));
writeFileSync("reports/runs/case-manifest.json", JSON.stringify(cases.map(row => {
  const suffix = Number(row.id.split("-").at(-1));
  const [audit, rationale] = isStudentCase(row) ? ["SV", row.rationale ?? ""] : specs[row.fr][suffix] ?? ["VALID", `Expected theo ${row.source}; dữ liệu fixture được xác minh độc lập.`];
  return { ...row, authority: isStudentCase(row) ? "SV" : "AI", studentDecision: savedDecisions.get(row.id) ?? "", folder: caseFolder.get(row.id), audit, rationale, expected: statusSpec[row.assertion] ?? "2xx và thuộc tính theo fixture" };
}), null, 2) + "\n");
