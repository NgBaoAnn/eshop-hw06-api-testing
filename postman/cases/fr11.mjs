const source = "API §4.4–4.5; SRS FR-10/FR-11, SEC-02";
const state = ["pending", "confirmed", "shipping", "delivered", "canceled"];
const list = (number, name, role, partition, fields = {}) => ({
  id: `TC-FR11-${String(number).padStart(3, "0")}`, fr: "FR-11", name,
  method: "GET", path: "/api/orders/my-orders", role, assertion: "orders",
  partition, source, ...fields,
});
const detail = (number, name, orderId, partition, fields = {}) => ({
  id: `TC-FR11-${String(number).padStart(3, "0")}`, fr: "FR-11", name,
  method: "GET", path: `/api/orders/${orderId}`, role: "a", assertion: "order",
  partition, source, ...fields,
});
const ownA = [71001, 71002, 71003, 71004, 71005, 71007];
const missing = (number, label, orderId, partition) => detail(number, label, orderId, partition, { assertion: "reject" });

export const fr11 = [
  list(1, "A sees exactly the seeded orders assigned to A", "a", "List with multiple orders", { ids: ownA }),
  list(2, "B sees their single order", "b", "List with one order", { ids: [71006] }),
  list(3, "C has an empty list", "c", "List with zero orders", { ids: [] }),
  list(4, "List request without a bearer token is denied", undefined, "JWT absent", { assertion: "authReject" }),
  list(5, "List request with a malformed bearer value is denied", "malformed", "JWT malformed", { assertion: "authReject" }),
  ...state.map((status, i) => detail(6 + i, `Owner detail shows ${status}`, 71001 + i, `State ${status}`, {
    expectedOrder: { id: 71001 + i, status, total_amount: 101000 + i * 1000 },
  })),
  detail(11, "B can open their own order", 71006, "Owner B", { role: "b", expectedOrder: { id: 71006, status: "pending", total_amount: 206000 } }),
  detail(12, "Shows the order date recorded on purchase", 71006, "Date of known fixture", { role: "b", expectedOrder: { id: 71006, created_at: "2026-11-20 10:00:00" } }),
  missing(13, "Zero order ID", "0", "ID at zero"),
  missing(14, "Negative order ID", "-1", "ID negative"),
  missing(15, "Fractional order ID", "0.5", "ID fractional"),
  missing(16, "Alphabetic order ID", "order", "ID nonnumeric"),
  missing(17, "Mixed alphanumeric order ID", "12abc", "ID mixed"),
  missing(18, "Positive unused ID", "79999", "ID valid form, not found"),
  missing(19, "Unused minimum positive ID", "1", "ID min candidate, not found"),
  missing(20, "ID exceeds signed 64-bit integer", "9223372036854775808", "ID overflow candidate"),
  missing(21, "Whitespace path value", "%20", "ID blank"),
  missing(22, "Literal null path value", "null", "ID null-like"),
  missing(23, "Literal undefined path value", "undefined", "ID undefined-like"),
  list(24, "All owned orders have unique order IDs", "a", "Identity invariant", { assertion: "uniqueOrders" }),
  list(25, "A list agrees with independently seeded totals", "a", "List amount projection", { assertion: "orderValues", field: "total_amount", values: [101000, 102000, 103000, 104000, 105000, 107000] }),
  list(26, "A list includes all five business states", "a", "List state projection", { assertion: "orderValues", field: "status", values: [...state, "pending"] }),
  list(27, "A list returns valid order timestamps", "a", "List date schema", { assertion: "orderDates" }),
  detail(28, "Valid transition appears in detail", 71007, "Pending to confirmed", { precondition: "confirm-order", expectedOrder: { id: 71007, status: "confirmed", total_amount: 107000 } }),
  list(29, "Valid transition appears in list", "a", "List reflects transition", { assertion: "orderInList", expectedOrder: { id: 71007, status: "confirmed", total_amount: 107000 } }),
  detail(30, "Repeated detail read preserves its original status", 71005, "Read-only detail", { precondition: "repeat-detail", expectedOrder: { id: 71005, status: "canceled" } }),
  list(31, "Repeated list read preserves all six IDs", "a", "Read-only list", { precondition: "repeat-list", ids: ownA }),
  list(32, "Admin without seeded orders has an empty personal list", "admin", "Admin personal view", { ids: [] }),
  detail(33, "Unknown query parameter leaves an owned detail unchanged", "71002?unused=1", "Unspecified query extension", { expectedOrder: { id: 71002, status: "confirmed" }, exploratory: true }),
  list(34, "User without orders sees no orders with optional query", "c", "Unspecified query extension", { path: "/api/orders/my-orders?unused=1", ids: [], exploratory: true }),
  list(35, "B history has JSON response media type", "b", "Content-Type contract", { assertion: "jsonMedia" }),
  detail(36, "Owned detail has JSON response media type", 71006, "Content-Type contract", { role: "b", assertion: "jsonMedia" }),
  detail(37, "Detail response keeps status as a string and amount as a number", 71003, "Detail schema", { assertion: "orderSchema" }),
  list(38, "List stores order IDs as integers", "a", "List ID type", { assertion: "integerOrderIds" }),
  list(39, "B list includes the independently seeded order date", "b", "List date projection", { assertion: "orderValues", field: "created_at", values: ["2026-11-20 10:00:00"], rationale: "SV tự thiết kế: Bổ sung kiểm chứng trường ngày đặt (created_at) trên danh sách đơn của user B; AI chỉ kiểm tra ngày ở endpoint chi tiết (:id) cho user B nên bỏ sót kiểm chứng đồng bộ danh sách. Expected 2xx khớp fixture theo API §4.4 & FR-11." }),
  detail(40, "Cancellation is visible in detail for the owner", 71007, "Confirmed to canceled", { precondition: "cancel-order", expectedOrder: { id: 71007, status: "canceled" }, rationale: "SV tự thiết kế: Bổ sung kiểm tra chuyển trạng thái confirmed -> canceled (FR-10) qua PUT cancel rồi đọc lại GET /api/orders/:id; AI chỉ dừng ở pending -> confirmed nên bỏ sót nhánh hủy đơn. Expected 2xx status='canceled' theo API §4.5–4.6 & FR-10/11." }),
  list(41, "Cancellation is visible in the owner's list", "a", "List reflects cancellation", { assertion: "orderInList", expectedOrder: { id: 71007, status: "canceled" }, precondition: "late-flow", rationale: "SV tự thiết kế: Bổ sung kiểm chứng trạng thái 'canceled' sau khi hủy đơn phản ánh đúng trong GET /api/orders/my-orders; AI bỏ sót kiểm tra nhất quán chéo giữa detail và list cho nhánh hủy. Expected 2xx theo API §4.4 & FR-10/11." }),
  detail(42, "Newly placed order can be read by its owner", "{{newOrderId}}", "New order detail", { role: "a", precondition: "create-order", expectedOrder: { status: "pending", total_amount: 112000 }, rationale: "SV tự thiết kế: Bổ sung luồng tạo đơn mới qua POST /api/checkout rồi đọc ngay bằng GET /api/orders/:id; AI chỉ đọc các đơn seed sẵn (71001–71007) nên bỏ sót đơn sinh runtime. Expected 2xx status='pending' theo API §4.3, §4.5 & FR-11." }),
  list(43, "Newly placed order appears in owner's history", "a", "New order in list", { assertion: "newOrderInList", precondition: "late-flow", expectedOrder: { status: "pending", total_amount: 112000 }, rationale: "SV tự thiết kế: Bổ sung kiểm chứng đơn mới tạo qua checkout xuất hiện ngay trong lịch sử GET /api/orders/my-orders của đúng chủ sở hữu; AI bỏ sót luồng end-to-end tạo mới -> liệt kê. Expected 2xx theo API §4.4 & FR-11." }),
];
