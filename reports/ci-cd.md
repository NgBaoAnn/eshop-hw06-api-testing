# CI/CD cho HW06 API Testing

Workflow `.github/workflows/hw06-api.yml` chạy trên Ubuntu với Node.js 22. Mỗi job kiểm tra bộ sinh collection, checkout EShop tại SHA `85af3ba875c88283615e22cb108f13e2fccaf0e9`, tạo SQLite từ đầu, khởi tạo fixture và chạy Newman trên `http://127.0.0.1:3000`. Header lấy MSSV từ repository secret. Bước `always()` giữ lại HTML, JSON và log backend cho cả job thành công và thất bại. [Workflow](https://github.com/NgBaoAnn/eshop-hw06-api-testing/blob/main/.github/workflows/hw06-api.yml)

| Lượt | Commit của test repo | Bản SUT | Pass | Fail | Kết quả |
| --- | --- | --- | ---: | ---: | --- |
| Xanh | `9c3ad2e` | EShop gốc + patch CI | 129 | 0 | [Actions #1](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611810963) |
| Đỏ minh họa | `08db8cb` | Cùng bản có patch; nhánh `ci/one-failure` | 128 | 1 | [Actions #3](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611952226) |
| Đối chiếu lỗi thật | `9c3ad2e` | EShop gốc | 108 | 21 | [Actions #2](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611952186) |

Commit đỏ cố ý đổi giờ trong đúng một assertion của `TC-FR11-012`, từ 10:00 thành 11:00. Actual vẫn là giờ fixture ban đầu. SUT và các ca còn lại giống lượt xanh. Báo cáo JSON xác nhận có một ca fail, 128 ca pass và 0 lỗi hạ tầng. Nhánh chính chứa expected gốc. [Diff commit minh họa](https://github.com/NgBaoAnn/eshop-hw06-api-testing/commit/08db8cb68a1a3108abac715364b875b4f496f03b)

Patch minh họa sửa cấp OTP, kiểm tra mật khẩu mới, ràng buộc chủ sở hữu, kiểm tra vai trò admin và tính nguyên tử của import. Hạn OTP 15 phút là lựa chọn của bản minh họa, vì SRS không cho một con số cụ thể. Chạy với input `upstream` để tái hiện kết quả trên bản được phát trong đề. [Patch minh họa](https://github.com/NgBaoAnn/eshop-hw06-api-testing/blob/main/patches/ci-baseline.patch)

Workflow hiện có thêm bước chạy 5 kiểm tra phòng vệ trên baseline sau khi Newman hoàn thành. Bước này ghi artifact `baseline-controls.tap`. Hai lượt minh họa trong bảng được lưu theo đúng commit đã chạy. [Kiểm chứng bổ sung](security-controls.md)

![GitHub Actions báo Success cho lượt xanh](evidence/ci-green.jpg)

![GitHub Actions báo Failure cho lượt đỏ](evidence/ci-red.jpg)
