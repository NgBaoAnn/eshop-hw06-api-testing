const source = "API §1.3–1.4; SRS FR-01/FR-03";
const id = number => `TC-FR03-${String(number).padStart(3, "0")}`;
const email = number => `reset${String(number).padStart(2, "0")}@hw06.test`;
export const demoPassword = "Fixture123!";
const strong = "Fresh1!a";
const forgot = (number, name, body, assertion, partition, rationale = "") => ({
  id: id(number), fr: "FR-03", name, method: "POST", path: "/api/forgot-password",
  body, assertion, partition, source, rationale,
});
const reset = (number, name, overrides, assertion, partition, precondition = "otp", rationale = "") => ({
  id: id(number), fr: "FR-03", name, method: "POST", path: "/api/reset-password",
  body: { email: email(number), resetToken: "{{otp}}", newPassword: strong, ...overrides },
  assertion, partition, source, precondition, fixtureEmail: email(number), rationale,
});

export const fr03 = [
  forgot(1, "Registered email returns OTP and message", { email: email(1) }, "otp", "Email registered"),
  forgot(2, "Registered address with a plus tag", { email: "reset02+demo@hw06.test" }, "otp", "Email registered with plus tag"),
  forgot(3, "Email omitted", {}, "reject", "Email absent"),
  forgot(4, "Empty email", { email: "" }, "reject", "Email empty"),
  forgot(5, "Email without separator", { email: "reset05.hw06.test" }, "reject", "Email malformed"),
  forgot(6, "Email without local part", { email: "@hw06.test" }, "reject", "Email malformed"),
  forgot(7, "Email without domain", { email: "reset07@" }, "reject", "Email malformed"),
  forgot(8, "Whitespace email", { email: " " }, "reject", "Email malformed"),
  forgot(9, "Numeric email", { email: 9 }, "reject", "Email incorrect type"),
  forgot(10, "Null email", { email: null }, "reject", "Email incorrect type"),
  forgot(11, "Well-formed unregistered email", { email: "unregistered@hw06.test" }, "reject", "Email unregistered"),
  forgot(12, "Array passed instead of body object", [{ email: email(12) }], "reject", "Body incorrect type"),
  reset(13, "Eight-character password and new login", {}, "successMessage", "On-min password", "otp-and-login"),
  reset(14, "Seven-character new password", { newPassword: "Fr3sh!a" }, "reject", "Off-min password"),
  reset(15, "Nine-character password", { newPassword: "Fresh1!aa" }, "successMessage", "Inside-min password", "otp-and-login"),
  reset(16, "Password missing an uppercase letter", { newPassword: "fresh1!a" }, "reject", "Password missing uppercase"),
  reset(17, "Password missing a lowercase letter", { newPassword: "FRESH1!A" }, "reject", "Password missing lowercase"),
  reset(18, "Password missing a digit", { newPassword: "Freshx!a" }, "reject", "Password missing digit"),
  reset(19, "Password missing a special character", { newPassword: "Fresh1aa" }, "reject", "Password missing special"),
  reset(20, "Allow documented percent special character", { newPassword: "Fresh1%a" }, "successMessage", "Password allowed symbol"),
  reset(21, "Allow documented ampersand special character", { newPassword: "Fresh1&a" }, "successMessage", "Password allowed symbol"),
  reset(22, "Empty new password", { newPassword: "" }, "reject", "Password empty"),
  reset(23, "Null new password", { newPassword: null }, "reject", "Password incorrect type"),
  reset(24, "Omitted new password", { newPassword: undefined }, "reject", "Password absent"),
  reset(25, "Numeric new password", { newPassword: 12345678 }, "reject", "Password incorrect type"),
  reset(26, "Blank reset token", { resetToken: "" }, "reject", "OTP empty"),
  reset(27, "Missing reset token", { resetToken: undefined }, "reject", "OTP absent"),
  reset(28, "Reset token containing letters", { resetToken: "ABCDEF" }, "reject", "OTP wrong format"),
  reset(29, "Five-character reset token", { resetToken: "12345" }, "reject", "OTP below length"),
  reset(30, "Seven-character reset token", { resetToken: "1234567" }, "reject", "OTP above length"),
  reset(31, "No email in reset request", { email: undefined }, "reject", "Email absent"),
  reset(32, "Empty email in reset request", { email: "" }, "reject", "Email empty"),
  reset(33, "Malformed email in reset request", { email: "bad-email" }, "reject", "Email malformed"),
  reset(34, "Null email in reset request", { email: null }, "reject", "Email incorrect type"),
  reset(35, "Password with allowed dollar symbol", { newPassword: "Fresh1$a" }, "successMessage", "Password allowed symbol"),
  reset(36, "Empty top-level reset object", {}, "reject", "Required body fields absent", "empty-body", "Structural case for missing whole payload."),
  reset(37, "Reset token passed as an array", { resetToken: ["123456"] }, "reject", "OTP incorrect type"),
  forgot(38, "Boolean passed instead of email string", { email: true }, "reject", "Email incorrect type"),
  forgot(39, "Email request given an empty domain label", { email: "test@.test" }, "reject", "Email invalid domain", "SV tự thiết kế: Bổ sung ca nhãn domain rỗng (.test) mà AI bỏ sót khi chỉ thử thiếu @ hoặc thiếu toàn bộ domain; AI dừng ở các mẫu đơn giản do giới hạn prompt phân hoạch email. Expected 4xx JSON theo API §1.3 & FR-01."),
  forgot(40, "Email address passed as an object", { email: { value: email(40) } }, "reject", "Email object", "SV tự thiết kế: Bổ sung ca type confusion lồng object cho email; AI chỉ thử kiểu nguyên thủy (number, null, boolean) nên bỏ sót lỗ hổng parse object của Express body-parser. Expected 4xx JSON theo API §1.3."),
  reset(41, "New password sent as an array", { newPassword: ["Fresh1!a"] }, "reject", "Password array", "otp", "SV tự thiết kế: Bổ sung ca type confusion truyền newPassword dạng mảng; AI bỏ sót kiểm tra kiểu mảng trên mật khẩu vì chỉ tập trung độ dài và nhóm ký tự. Phát hiện FAIL (HTTP 200) trên EShop gốc. Expected 4xx JSON theo API §1.4 & FR-01."),
  reset(42, "Accept question mark as a documented special character", { newPassword: "Fresh1?a" }, "successMessage", "Password allowed symbol", "otp", "SV tự thiết kế: Bổ sung ký tự đặc biệt '?' theo danh sách FR-01 (@$!%*?&); AI chỉ lấy mẫu %, &, $ nên thiếu kiểm chứng toàn bộ tập ký tự cho phép. Expected 2xx JSON theo API §1.4 & FR-01."),
  reset(43, "Accept at sign as a documented special character", { newPassword: "Fresh1@a" }, "successMessage", "Password allowed symbol", "otp", "SV tự thiết kế: Bổ sung ký tự đặc biệt '@' theo danh sách FR-01 (@$!%*?&); AI dừng sớm sau khi sinh 3 ký tự mẫu nên bỏ sót '@'. Expected 2xx JSON theo API §1.4 & FR-01."),
];
