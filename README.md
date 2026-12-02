# HW06 API Testing — EShop

Bộ kiểm thử cá nhân cho **3 API (5 backend endpoint)** thuộc 3 pool trên EShop:
- **Pool A — FR-03 (Quên & đặt lại mật khẩu):** `POST /api/forgot-password`, `POST /api/reset-password`
- **Pool B — FR-11 (Lịch sử & chi tiết đơn hàng):** `GET /api/orders/my-orders`, `GET /api/orders/:id`
- **Pool C — FR-16 (Import sản phẩm từ CSV/JSON):** `POST /api/admin/import-products`

[Repo công khai trên GitHub](https://github.com/NgBaoAnn/eshop-hw06-api-testing) · [Danh sách Issues (4 lỗi)](https://github.com/NgBaoAnn/eshop-hw06-api-testing/issues)

## Tóm tắt kết quả kiểm thử (trên EShop gốc)

- **Số API chọn:** 3 FR (5 backend endpoint)
- **Tổng số ca kiểm thử:** 129 (114 ca sinh ban đầu + 15 ca bổ sung ở lượt AI tiếp theo)
- **Thực thi:** 129 đã chạy · **108 Pass** · **21 Fail** · **0 Bị chặn**
- **Số nhóm lỗi xác nhận:** 4 nhóm lỗi (`B01`–`B04`, đã đăng trên GitHub Issues kèm ảnh)

| FR | Ca sinh ban đầu | Ca bổ sung | Đã chạy | Pass | Fail | Bị chặn |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| FR-03 | 38 | 5 | 43 | 31 | 12 | 0 |
| FR-11 | 38 | 5 | 43 | 43 | 0 | 0 |
| FR-16 | 38 | 5 | 43 | 34 | 9 | 0 |
| **Tổng** | **114** | **15** | **129** | **108** | **21** | **0** |

Định nghĩa của nhóm `039–043` được giữ nguyên. Nhật ký AI ghi nguồn của lượt bổ sung này. Nhóm kiểm tra phòng vệ riêng chạy trên baseline đã sửa và đạt 5/5. [Bằng chứng bảo mật](reports/security-controls.md) · [AI Audit](reports/ai-audit.md)

Một ca nghiệp vụ có thể gồm nhiều request (setup / request chính / verify) và assertion. [Lượt chạy gốc trên GitHub Actions](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611952186)

## Tính năng Postman & Newman đã sử dụng

- Postman Workspace cá nhân và Postman Desktop Console (xác minh header `X-Student-Id`)
- Postman Collection v2.1 (`postman/HW06-EShop.postman_collection.json`) với phân cấp Folder (`Smoke`, `FR-03/11/16 Domain`, `FR-03/11/16 Flows`, `Data-driven history sample`)
- Environment (`postman/local.postman_environment.json`) và Collection Variables (`baseUrl`, `studentId`, `token_*`, `otp`, `newOrderId`, `baseline_*`)
- Global Pre-request Script gắn header `X-Student-Id` cho mọi request, Bearer Token Auth và Chai Test Scripts
- Data-driven Collection Runner với tệp dữ liệu `postman/data/order-history.json`
- Newman `6.2.3` + `newman-reporter-htmlextra` `1.23.1`

## Tái chạy cục bộ

Dùng Node.js 22, cài dependencies bằng `npm ci`. Trong terminal thứ nhất, chạy `bash scripts/start-sut.sh .sut/eshop`. Trong terminal thứ hai, chạy:

```sh
read -r HW06_STUDENT_ID
export HW06_STUDENT_ID
export HW06_SUT_DIR=.sut/eshop
node scripts/seed-hw06.mjs
npm run build:collection
npm run test:api
```

## Hồ sơ nộp bài

- Báo cáo chính: [reports/hw06.md](reports/hw06.md) · [reports/hw06.pdf](reports/hw06.pdf)
- Ma trận test case & Audit từng ca: [test-cases/HW06-test-cases.xlsx](test-cases/HW06-test-cases.xlsx) · [reports/case-review.md](reports/case-review.md)
- Báo cáo CI/CD: [reports/ci-cd.md](reports/ci-cd.md) · [reports/ci-cd.pdf](reports/ci-cd.pdf) ([Lượt xanh](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611810963) · [Lượt đỏ](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611952226))
- Báo cáo lỗi & GitHub Issues: [reports/bugs.md](reports/bugs.md) · [reports/bugs.pdf](reports/bugs.pdf)
- AI Audit Report: [reports/ai-audit.md](reports/ai-audit.md) · [reports/ai-audit.pdf](reports/ai-audit.pdf)
- AI Critique (200–300 từ): [reports/ai-critique.md](reports/ai-critique.md) · [reports/ai-critique.pdf](reports/ai-critique.pdf)
- Thiết kế AI Test Generator (G9.5): [generator/design.md](generator/design.md) · sơ đồ Mermaid trong tài liệu thiết kế và PNG trong ZIP · [generator/generator_pseudocode.py](generator/generator_pseudocode.py)
- Git commit log: `git-log.txt` trong ZIP · [Lịch sử commit](https://github.com/NgBaoAnn/eshop-hw06-api-testing/commits/main)
- Báo cáo Newman HTML trong ZIP: `reports/newman/` (`upstream`, `ci-green`, `ci-red`, `upstream-local-review`)

## Bảng tự chấm (Self-Assessment)

| STT | Tiêu chí | Điểm tối đa | Điểm tự chấm |
| --- | --- | ---: | ---: |
| 1 | API 1 (`FR-03`) — full pipeline (generate + audit + extend + execute + bugs) | 30 | 30 |
| 2 | API 2 (`FR-11`) — full pipeline (generate + audit + extend + execute + bugs) | 30 | 30 |
| 3 | API 3 (`FR-16`) — full pipeline (generate + audit + extend + execute + bugs) | 30 | 30 |
| 4 | Agent Skills / AI-driven test generator (sơ đồ + pseudocode + kiểm chứng thiết kế) | 10 | 10 |
| | **Tổng** | **100** | **100** |
