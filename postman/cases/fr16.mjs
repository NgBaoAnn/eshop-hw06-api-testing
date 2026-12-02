const source = "API §6.3; SRS FR-16 and SEC-02/03; FR-15 where applicable";
function product(number, fields = {}, suffix = "") {
  return { name: `HW06-FR16-${number}${suffix}`, price: 10000, description: "Sample description", imageUrl: "", category_id: 1, ...fields };
}
function test(number, name, body, assertion, partition, options = {}) {
  return {
    id: `TC-FR16-${String(number).padStart(3, "0")}`, fr: "FR-16", name,
    method: "POST", path: "/api/admin/import-products", role: "admin",
    body, assertion, partition, source, ...options,
  };
}
function single(number, name, fields, assertion, partition, options = {}) {
  return test(number, name, { products: [product(number, fields)] }, assertion, partition, options);
}
function mixed(number, name, rows, partition, options = {}) {
  return test(number, name, { products: rows }, "rollback", partition, options);
}

export const fr16 = [
  single(1, "Import a single valid product", {}, "import", "Batch on-min"),
  test(2, "Import two valid products", { products: [product(2, {}, "-A"), product(2, {}, "-B")] }, "import", "Batch interior"),
  test(3, "Products field absent", {}, "reject", "Batch absent"),
  test(4, "Products array is empty", { products: [] }, "reject", "Batch off-min"),
  test(5, "Products is an object", { products: product(5) }, "reject", "Batch incorrect type"),
  test(6, "Products is a string", { products: "products" }, "reject", "Batch incorrect type"),
  test(7, "Products is null", { products: null }, "reject", "Batch incorrect type"),
  test(8, "Whole body is an array", [product(8)], "reject", "Body incorrect type"),
  single(9, "Empty name", { name: "" }, "rowReject", "Name off-min"),
  single(10, "Missing name", { name: undefined }, "rowReject", "Name absent"),
  single(11, "Null name", { name: null }, "rowReject", "Name incorrect type"),
  single(12, "One-character product name", { name: "Z" }, "import", "Name on-min"),
  single(13, "Unicode product name", { name: "HW06-Điện thoại mẫu" }, "import", "Name Unicode"),
  single(14, "Zero price", { price: 0 }, "rowReject", "Price off-min"),
  single(15, "One VND price", { price: 1 }, "import", "Price on-min"),
  single(16, "Negative price", { price: -1 }, "rowReject", "Price below min"),
  single(17, "Missing price", { price: undefined }, "rowReject", "Price absent"),
  single(18, "Null price", { price: null }, "rowReject", "Price incorrect type"),
  single(19, "Nonnumeric price", { price: "free" }, "rowReject", "Price incorrect type"),
  single(20, "Numeric string price", { price: "10000" }, "robust", "Price coercion gap", { exploratory: true }),
  single(21, "0.5 fractional price", { price: 0.5 }, "robust", "Price fractional gap", { exploratory: true }),
  single(22, "Description with comma after CSV parsing", { description: "Đỏ, xanh" }, "import", "Description comma"),
  single(23, "Description with literal quotes after CSV parsing", { description: 'Ghi chú "mẫu"' }, "import", "Description quotes"),
  single(24, "Description with two lines after CSV parsing", { description: "Dòng 1\nDòng 2" }, "import", "Description newline"),
  single(25, "Unicode description", { description: "Mô tả tiếng Việt có dấu" }, "import", "Description Unicode"),
  single(26, "Empty description", { description: "" }, "import", "Description empty"),
  single(27, "Image URL provided", { imageUrl: "https://example.invalid/test-image.png" }, "import", "Image URI"),
  single(28, "Image URL explicitly empty", { imageUrl: "" }, "import", "Image empty"),
  single(29, "Existing category other than default", { category_id: 2 }, "import", "Category exists"),
  single(30, "Missing category", { category_id: undefined }, "robust", "Category presence gap", { exploratory: true }),
  single(31, "Unknown category ID", { category_id: 79999 }, "robust", "Category existence gap", { exploratory: true }),
  single(32, "Request without bearer credentials", {}, "authReject", "JWT absent", { role: undefined }),
  mixed(33, "Reject entire batch when the middle row has an empty name", [product(33, {}, "-A"), product(33, { name: "" }), product(33, {}, "-C")], "Invalid row in middle"),
  mixed(34, "Reject entire batch when the last price is zero", [product(34, {}, "-A"), product(34, { price: 0 }, "-B")], "Invalid price in final row"),
  test(35, "Report all lines successful for three valid products", { products: [product(35, {}, "-A"), product(35, {}, "-B"), product(35, {}, "-C")] }, "import", "Batch three rows"),
  test(36, "Products is a number", { products: 16 }, "reject", "Batch incorrect type"),
  test(37, "Products is false", { products: false }, "reject", "Batch incorrect type"),
  single(38, "Whitespace-only name", { name: " " }, "robust", "Name trim gap", { exploratory: true }),
  mixed(39, "Reject entire batch when the first row has an empty name", [product(39, { name: "" }), product(39, {}, "-B")], "Invalid row first", { rationale: "SV tự thiết kế: Bổ sung ca dòng đầu tiên của lô bị rỗng tên để kiểm tra rollback toàn lô; AI chỉ kiểm tra dòng sai ở giữa (033) và cuối (034), bỏ sót biên vị trí đầu lô. Phát hiện FAIL xác nhận lỗi không rollback B02. Expected inserted=0 & DB không đổi theo API §6.3 & FR-16." }),
  single(40, "Boolean price", { price: true }, "rowReject", "Price incorrect type", { rationale: "SV tự thiết kế: Bổ sung ca type confusion truyền price=true; AI chỉ thử null và chuỗi chữ 'free', bỏ sót đặc thù JavaScript ép kiểu true > 0 thành hợp lệ. Phát hiện FAIL (HTTP 200, lưu vào DB) thuộc lỗi B01. Expected inserted=0 theo API §6.3 & FR-16." }),
  single(41, "Commas in product names after CSV parsing", { name: "HW06-Set tặng, màu đỏ" }, "import", "Name comma", { rationale: "SV tự thiết kế: Bổ sung kiểm tra dấu phẩy RFC 4180 ngay trong trường name; AI chỉ thử dấu phẩy ở description (022) nên bỏ sót trường tên bắt buộc. Expected 2xx, inserted=1 & đọc lại khớp tên theo API §6.3 & FR-16." }),
  test(42, "Ten valid product rows persist with a correct success count", { products: Array.from({ length: 10 }, (_, i) => product(42, {}, `-${i + 1}`)) }, "import", "Larger valid batch", { rationale: "SV tự thiết kế: Bổ sung lô 10 sản phẩm hợp lệ để kiểm chứng xử lý batch lớn và độ chính xác bộ đếm inserted; AI chỉ thử lô tối đa 3 dòng nên bỏ sót kiểm chứng mở rộng quy mô lô. Expected 2xx, inserted=10 theo API §6.3 & FR-16." }),
  single(43, "Optional description omitted from a valid row", { description: undefined }, "import", "Description absent", { rationale: "SV tự thiết kế: Bổ sung ca bỏ trống trường tùy chọn description để kiểm chứng fallback mặc định; AI chỉ thử description='' chứ chưa thử thiếu hẳn key description. Expected 2xx, inserted=1 theo API §6.3 & FR-16." }),
];
