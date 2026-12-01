# HW06 API Testing — EShop

Bộ kiểm thử cho FR-03 quên và đặt lại mật khẩu, FR-11 lọc lịch sử và xem chi tiết đơn, FR-16 nhập sản phẩm từ dữ liệu CSV. Phạm vi có ba FR và năm endpoint. [Repo công khai](https://github.com/NgBaoAnn/eshop-hw06-api-testing)

## Kết quả trên EShop gốc

| FR | Ca AI tạo | Ca SV tự thêm | Đã chạy | Pass | Fail | Bị chặn |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| FR-03 | 43 | 0 | 43 | 31 | 12 | 0 |
| FR-11 | 43 | 0 | 43 | 43 | 0 | 0 |
| FR-16 | 43 | 0 | 43 | 34 | 9 | 0 |
| Tổng | 129 | 0 | 129 | 108 | 21 | 0 |

Bốn nhóm lỗi xác nhận bằng Newman. Bảng gồm 114 ca thiết kế ban đầu và 15 ca AI bổ sung. Một ca có thể có nhiều request hoặc assertion. [Lượt chạy gốc](https://github.com/NgBaoAnn/eshop-hw06-api-testing/actions/runs/46611952186) · [Danh sách issue](https://github.com/NgBaoAnn/eshop-hw06-api-testing/issues)

## Tái chạy

Dùng Node.js 22, cài test dependencies bằng `npm ci`. Trong terminal thứ nhất, chạy `bash scripts/start-sut.sh .sut/eshop`. Trong terminal thứ hai, chạy các lệnh sau sau khi SUT sẵn sàng. Điền MSSV qua biến môi trường của shell cục bộ.

```sh
read -r HW06_STUDENT_ID
export HW06_STUDENT_ID
export HW06_SUT_DIR=.sut/eshop
node scripts/seed-hw06.mjs
npm run build:collection
npm run test:api
```

Newman đọc `HW06_STUDENT_ID` và ghi HTML cùng JSON vào `reports/runs/`. `test:api` thoát mã 1 nếu có ca fail. Lệnh seed dùng cho bản EShop demo dùng riêng cho suite.

## Hồ sơ

- [Báo cáo chính](reports/hw06.md)
- [Ma trận Excel](test-cases/HW06-test-cases.xlsx) và [rà soát từng ca](reports/case-review.md)
- [Báo cáo CI/CD](reports/ci-cd.md) và [báo cáo lỗi](reports/bugs.md)
- [AI Audit](reports/ai-audit.md) và [bản nháp AI Critique](reports/ai-critique.md)
- [Yêu cầu thiết kế test generator](generator/design.md)

## Bảng tự chấm

| Tiêu chí | Điểm tối đa | Điểm tự chấm |
| --- | ---: | --- |
| API 1 FR-03 | 30 | Chờ sinh viên |
| API 2 FR-11 | 30 | Chờ sinh viên |
| API 3 FR-16 | 30 | Chờ sinh viên |
| Thiết kế AI test generator | 10 | Chờ sinh viên |
| Tổng | 100 | Chờ sinh viên |

Bản hiện tại còn chờ rà soát cá nhân, các ca sinh viên tự thiết kế, AI Critique cá nhân và sơ đồ do sinh viên tự vẽ.
