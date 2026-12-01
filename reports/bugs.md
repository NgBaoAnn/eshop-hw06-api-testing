# Bug report trên EShop gốc

Các bằng chứng lấy từ bản EShop SHA `85af3ba875c88283615e22cb108f13e2fccaf0e9` và dữ liệu fixture. Đếm bốn nhóm lỗi theo hành vi. Một lỗi có thể làm nhiều ca fail. [Lượt gốc](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611952186)

| ID | Yêu cầu | Minh chứng đại diện | Kỳ vọng | Kết quả thực tế |
| --- | --- | --- | --- | --- |
| B01 | FR-16, giá dương | `TC-FR16-014` | Giá bằng 0 bị từ chối và không có dòng lưu | HTTP 200, báo đã nhập 1 dòng. Đọc lại danh sách thấy có sản phẩm mới. |
| B02 | FR-16, nguyên tử | `TC-FR16-033` | Một dòng sai làm cả lô ghi 0 dòng | HTTP 200, báo đã nhập 2 dòng của lô 3 dòng. Đọc lại xác nhận 2 dòng lưu. |
| B03 | FR-03, SEC-07 | `TC-FR03-001`, `TC-FR03-002` | Mã đặt lại trong demo gồm 6 chữ số | HTTP 200, assertion định dạng mã fail. |
| B04 | FR-03, FR-01 | `TC-FR03-014` | Từ chối mật khẩu dưới 8 ký tự và giữ mật khẩu hiện tại | HTTP 200. Lần kiểm tra sau đó xác nhận mật khẩu cũ không còn dùng được với fixture. |

## Đăng trên GitHub

- **B01.** [Issue #1](https://github.com/NgBaoAnn/eshop-hw06-api-testing/issues/1) · [Ảnh Newman](evidence/fr16-price.jpg)
- **B02.** [Issue #2](https://github.com/NgBaoAnn/eshop-hw06-api-testing/issues/2) · [Ảnh Newman](evidence/fr16-rollback.jpg)
- **B03.** [Issue #3](https://github.com/NgBaoAnn/eshop-hw06-api-testing/issues/3) · [Ảnh Newman](evidence/fr03-otp.jpg)
- **B04.** [Issue #4](https://github.com/NgBaoAnn/eshop-hw06-api-testing/issues/4) · [Ảnh Newman](evidence/fr03-password.jpg)

FR-11 pass trong phạm vi thực thi. Rà soát định tính cho thấy cần kiểm tra thêm việc áp dụng cơ chế xác thực và đối chiếu quyền sở hữu ở API chi tiết. Với FR-16, cần kiểm tra thêm điều kiện vai trò admin. Đây là nhận xét rà soát kiểm soát, được ghi riêng với lỗi đã xác nhận qua Newman.
