# Kiểm chứng bổ sung các kiểm soát bảo mật

Ngày 02/12/2026. Các kiểm tra dùng bản EShop ghim SHA `85af3ba875c88283615e22cb108f13e2fccaf0e9` có áp dụng patch CI. Script xác minh patch, khởi tạo lại SQLite demo và chỉ lắng nghe trên địa chỉ loopback. Mọi request có header `X-Student-Id` lấy từ môi trường. Báo cáo TAP chỉ ghi HTTP status và kết quả assertion. [Bằng chứng chạy local](evidence/baseline-controls.tap) · [Script](../scripts/check-baseline-controls.mjs)

| Mã | Kiểm soát | Quan sát từ lượt chạy |
| --- | --- | --- |
| CTRL-FR03-01 | Vô hiệu hóa OTP sau reset thành công | HTTP 200 khi reset và khi đăng nhập lại bằng mật khẩu mới. Bản ghi fixture đã xóa OTP và thời hạn. |
| CTRL-FR03-02 | OTP hết hạn | Mã mới có thời hạn trong tương lai. Sau khi đặt thời hạn đã qua trong fixture của chính tài khoản đó, reset trả 400 và mật khẩu cũ vẫn đăng nhập được. |
| CTRL-FR11-01 | Chủ đơn xem chi tiết | Tài khoản fixture xem đơn của chính mình. HTTP 200 với đúng mã đơn, trạng thái và tổng tiền. |
| CTRL-FR11-02 | Xác thực trước khi truy cập chi tiết đơn | Request chưa xác thực với ID fixture chưa cấp trả 401. Phản hồi chỉ chứa trường lỗi. |
| CTRL-FR16-01 | Kiểm tra vai trò trước validation import | Cùng lô rỗng, user thường nhận 403 và admin nhận 400. Số sản phẩm trước/sau bằng nhau. |

**Kết quả trên baseline: 5/5 pass.** Đây là nhóm kiểm chứng bổ sung, được chạy bằng Node test runner. Thống kê Newman 129 ca và hai lượt minh họa trước đó dùng các artifact đã lưu.

## Phạm vi xác minh

- Điều kiện OTP phải thuộc email yêu cầu và việc giới hạn truy vấn chi tiết đơn theo chủ sở hữu được đối chiếu trong patch. Bằng chứng runtime ở bảng trên dùng tài khoản và đơn fixture do suite kiểm soát.
- Trên EShop gốc, các nhận xét về hết hạn OTP, quyền xem chi tiết và vai trò import được ghi ở mức rà soát kiểm soát trong mã. Kết quả pass ở đây chỉ áp dụng cho baseline đã sửa.
- Phạm vi nêu trên bao phủ bằng chứng thực thi bổ sung cho SEC-02, SEC-03 và SEC-07. [SRS EShop](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/README.md)
