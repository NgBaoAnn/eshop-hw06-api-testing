# HW06 EShop API Testing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hoàn thành bài HW06 cá nhân cho FR-03, FR-11 và FR-16, từ thiết kế test theo đặc tả đến chạy tự động, báo cáo và đóng gói bài nộp.

**Architecture:** Dùng một Postman collection với ba thư mục kiểm thử độc lập và một bộ dữ liệu mẫu có thể khởi tạo lại. Mỗi test case có ID liên kết Excel, assertion Newman, audit và bằng chứng. Cùng collection chạy trên máy cá nhân và GitHub Actions với SQLite riêng cho từng lượt chạy.

**Tech Stack:** EShop Node.js ≥18, Express, SQLite, Postman Collection v2.1, Newman với HTML reporter, GitHub Actions, Excel và Markdown/PDF. Phiên bản công cụ được chốt trong lockfile khi triển khai. [EShop Setup Guide](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/setup_guide.md) · [Newman](https://github.com/postmanlabs/newman#reporters)

**Spec:** [Đề HW06, §§5–17](../../../2026.HW06.API%20Testing_En.pdf) · [Đặc tả API EShop](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md) · [FR và SEC trong SRS](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/README.md)

## Global Constraints

- Bài cá nhân. Nhóm phân một FR từ mỗi pool A, B, C. Cách tính trong kế hoạch là **3 FR = 3 API được chọn, với 5 endpoint backend**. Hai endpoint cùng FR được tính chung. Kiểm tra lại cách tính nếu Moodle hoặc giảng viên có hướng dẫn bổ sung.
- Mỗi FR đi đủ năm bước generate → human audit → extend → execute → report bugs. Mục tiêu **≥35 ca AI/FR**, yêu cầu **≥5 ca tự thiết kế/FR** sau audit. Tổng mục tiêu **≥105 ca AI + ≥15 ca tự thiết kế**. Giữ số lượng ca AI thô, ca cuối sau audit và ca thực thi thành các số đếm riêng. Bù ca AI bị loại hoặc trùng nếu số ca cuối dưới mục tiêu.
- AI hỗ trợ từng bước phân tích đầu vào, EP/BVA, trạng thái, bảo mật và schema. Bạn tự viết prompt, rà từng ca và ghi lý do `VALID` / `INVALID` / `INCOMPLETE`. Ghi nguyên prompt và output, công cụ, ngày giờ của mỗi lượt, gồm lượt lập kế hoạch này. Mỗi pha generate, audit, extend, execute có commit riêng cho từng FR.
- Mọi request gửi tới SUT trong suite, kể cả setup và xác minh dữ liệu, mang `X-Student-Id: {StudentID}`. Ảnh Postman Console, log Newman và ảnh CI phải lấy từ lượt chạy thật. Dùng tài khoản và dữ liệu mẫu trên instance của bài. Tự đưa ra quyết định thiết kế và tự vẽ sơ đồ test generator.
- Deadline xem ở link nộp Moodle. Dự trù **10 giờ** theo đề. Rubric có **30 điểm mỗi API** và **10 điểm thiết kế test generator**. [Đề HW06, §§1, 5–7, 9–15](../../../2026.HW06.API%20Testing_En.pdf)

## Review Focus

| Điều kiện cần kiểm tra | Tiêu chí đối chiếu | Task |
| --- | --- | --- |
| OTP đã dùng hoặc hết hạn | Reset bị từ chối và mật khẩu hiện tại vẫn đăng nhập được. Dùng ngưỡng thời gian có nguồn. | 2 |
| Trạng thái đơn thay đổi giữa hai lần GET | Danh sách và chi tiết của chủ đơn cùng phản ánh trạng thái mới, ID và tổng tiền khớp fixture. | 3 |
| Owner và user khác có đơn riêng trên cùng fixture | Mỗi user chỉ thấy đơn thuộc mình và phản hồi lỗi không chứa dữ liệu đơn. | 3 |
| Một dòng giữa lô import sai | Sau request, truy vấn danh sách không thấy bất kỳ sản phẩm nào thuộc lô. Đối chiếu cả thông tin lỗi. | 4 |
| Dữ liệu chạy lại và hai kết quả CI | Fixture sạch cho mỗi lượt chạy. CI lưu được cả báo cáo pass và báo cáo của lượt có đúng một ca fail. | 1, 5 |

## Phạm vi và mẫu hồ sơ

| Pool | Chức năng | Endpoint được chấm trong kế hoạch |
| --- | --- | --- |
| A | FR-03 Quên/đặt lại mật khẩu | `POST /api/forgot-password`, `POST /api/reset-password` |
| B | FR-11 Xem đơn hàng | `GET /api/orders/my-orders`, `GET /api/orders/:id` |
| C | FR-16 Import CSV | `POST /api/admin/import-products` với `Content-Type: application/json` và body `{ "products": [...] }` |

Mỗi ca có ID `TC-FR03-NNN`, `TC-FR11-NNN` hoặc `TC-FR16-NNN`. Bảng Excel có mã ca, endpoint, nguồn AI/tự thiết kế, điều khoản đặc tả, partition/biên/trạng thái, tiền điều kiện, request, expected status/body/tác động, nhãn audit và lý do, kết quả thực tế, trạng thái chạy và link bằng chứng. Một ca nhiều request hoặc assertion vẫn tính một lần. Giữ một ca nhiều bước cho mỗi luồng nghiệp vụ và tách các ca có kết quả kỳ vọng độc lập.

Với mỗi FR, dùng bốn lượt AI theo thứ tự trong `reports/ai-audit.md`: (1) trích trường, kiểu, nguồn và khoảng trống đặc tả, (2) lập EP/BVA với một đầu vào sai mỗi ca, (3) mô hình hóa trạng thái và kiểm tra phòng vệ theo SEC liên quan, (4) rà schema, khử trùng và gắn ID cho các ca. Dùng SRS và API spec làm nguồn cho expected. Với nội dung đặc tả chưa quy định như status body lỗi, tên trường response hoặc hạn OTP cụ thể, ghi `Spec gap` và nguồn cần xác nhận. Ghi kết quả chạy thử vào `Actual`. Với SEC-01 và SEC-05, rà các kiểm soát lưu mật khẩu và truy vấn tham số bằng review mã/fixture khi cần. Ghi phạm vi SEC-01–SEC-07 cho từng FR, lý do nếu thuộc UI hoặc chức năng khác, ví dụ SEC-04 khi render và SEC-06 khi cập nhật hồ sơ.

## File Structure

| Đường dẫn dự kiến trong repo bài làm | Trách nhiệm |
| --- | --- |
| `postman/HW06-EShop.postman_collection.json` và `postman/local.postman_environment.json` | Collection v2.1, thư mục `Smoke`, `FR-03`, `FR-11`, `FR-16` và environment mẫu trống thông tin cá nhân. Mỗi FR có hai thư mục con mang tên duy nhất, ví dụ `FR-03 Domain` và `FR-03 Flows`. |
| `postman/data/fr03.json`, `postman/data/fr11.json`, `postman/data/fr16.json` | Bộ input độc lập chạy theo dữ liệu qua folder tương ứng |
| `scripts/seed-hw06.mjs`, `scripts/run-hw06.mjs`, `package.json`, `package-lock.json` | Fixture bổ sung cho SQLite demo, một lệnh chạy toàn suite dùng ở local và CI, phiên bản công cụ |
| `test-cases/HW06-test-cases.xlsx` | Ba sheet FR và sheet Summary, liên kết ID với báo cáo Newman |
| `.github/workflows/hw06-api.yml` | Chạy Newman trên GitHub Actions và lưu artifact cả khi job fail |
| `reports/{hw06,ai-audit,ai-critique,ci-cd,bugs}.md` và `reports/evidence/` | Báo cáo, audit, critique, CI/CD, bug report và minh chứng thật |
| `reports/newman/`, `generator/design.md`, `generator/diagram.png`, `README.md`, `git-log.txt` | HTML Newman, pseudocode, sơ đồ do bạn tự vẽ, tự chấm và nhật ký commit |

## Task 1 — Dựng SUT và chạy smoke test · 1 giờ

**Đầu ra kiểm chứng:** `Smoke` chạy được ở local và xuất HTML cho đúng hostname.

- [ ] Xem lại bài giảng API Testing, kiểm tra nhóm đã phân ba FR và đối chiếu hạn nộp Moodle. Bắt đầu audit log với lượt này.
- [ ] Tạo repo bài làm cá nhân dựa trên fork hoặc bản clone EShop. Ghi SHA SUT thực chạy. Từ `backend/`, cài dependencies theo lockfile nếu có và khởi tạo dữ liệu theo setup guide. Chạy `node server.js` và kiểm tra API tại `http://localhost:3000`.
- [ ] Seed admin, user A và B với đơn riêng, user C không có đơn, tài khoản riêng cho các ca reset, danh mục hợp lệ và sản phẩm đối chứng. Ghi rõ ID, chủ sở hữu, trạng thái, giá và cách tái tạo fixture. Dùng tiền tố riêng cho sản phẩm import và kiểm tra dữ liệu trước/sau ca. Thiết lập lại SQLite và biến runtime giữa các lượt chạy.
- [ ] Tạo collection v2.1, `baseUrl`, `studentId`, biến runtime cho token/ID và pre-request script cấp collection. Cài `newman` và `newman-reporter-html` vào dev dependencies. Lấy `studentId` từ environment local hoặc GitHub Actions secret. Thêm header cả với request setup và verify gửi từ script nếu có. Tự chụp Console hiển thị header, ẩn thông tin xác thực khi đưa vào báo cáo public.
- [ ] Thêm smoke request không đổi dữ liệu, ví dụ `GET /api/categories`, và chạy folder. Kiểm tra server sẵn sàng, HTTP thành công, header hiện diện và HTML mở được. Commit bộ khung.

```bash
npx newman run postman/HW06-EShop.postman_collection.json \
  -e postman/local.postman_environment.json \
  --env-var "studentId=$HW06_STUDENT_ID" \
  --folder Smoke -r cli,html \
  --reporter-html-export reports/newman/smoke.html
```

## Task 2 — FR-03 Quên và đặt lại mật khẩu · 1 giờ 30 phút

**Đầu ra kiểm chứng:** `FR-03` bao phủ cả hai POST, có bằng chứng kiểm tra mật khẩu trước/sau qua login.

- [ ] **Generate.** Phân hoạch `email` trên cả hai request, `resetToken` và `newPassword`. Dùng biên mật khẩu 7/8/9 ký tự và mỗi ca thiếu một nhóm ký tự. Kiểm tra OTP trong response là chuỗi sáu chữ số theo API mẫu và SRS. Theo dõi trạng thái yêu cầu → reset thành công → OTP đã dùng, cùng nhánh hết hạn và gắn với email yêu cầu. Commit `test(fr03): generate cases`.
- [ ] **Audit.** Kiểm tra OTP trong body là chủ đích của demo. Đối chiếu FR-01/FR-03/SEC-07 về độ mạnh, thời hạn và vô hiệu hóa sau khi dùng. Bước xác nhận mật khẩu thuộc luồng UI và API chỉ mô tả `email`, `resetToken`, `newPassword`. Status và schema `/api/reset-password` còn thiếu, ghi `Spec gap`. Commit `test(fr03): audit generated cases`.
- [ ] **Extend.** Sau khi đọc bản đã audit, tự tìm và ghi ít nhất 5 ca khác biệt, thêm lý do AI bỏ sót từng ca. Commit `test(fr03): add student-designed cases`.
- [ ] **Execute và ghi nhận lỗi.** Lấy OTP runtime từ tài khoản fixture, reset, kiểm tra đăng nhập bằng mật khẩu mới và kiểm tra mật khẩu cũ bị từ chối. Dùng fixture riêng cho ca từ chối để tránh khóa tài khoản do FR-02 và kiểm tra mật khẩu hiện tại vẫn dùng được. Chạy Newman, cập nhật Excel với kết quả thực tế và bằng chứng. Commit `test(fr03): execute and record results`. [API §§1.2–1.4 và SRS FR-01, FR-03, SEC-07](https://github.com/ttbhanh/eshop-sut/tree/85af3ba875c88283615e22cb108f13e2fccaf0e9)

## Task 3 — FR-11 Xem lịch sử và chi tiết đơn hàng · 1 giờ 30 phút

**Đầu ra kiểm chứng:** `FR-11` đối chiếu danh sách và chi tiết theo quyền sở hữu, fixture và trạng thái hiện tại.

- [ ] **Generate.** Bao phủ Bearer hợp lệ và điều kiện thiếu/hết hạn hoặc không hợp lệ, `:id` theo lớp tồn tại/không tồn tại/sai kiểu, danh sách rỗng/có một/có nhiều đơn và dữ liệu thuộc user A/B. Áp dụng trạng thái FR-10 làm dữ liệu đầu vào cho FR-11. Commit `test(fr11): generate cases`.
- [ ] **Audit.** Đối chiếu ownership, mã đơn, ngày đặt, tổng tiền và trạng thái với fixture. Ghi `Spec gap` cho status chi tiết lỗi, kiểu/giới hạn ID, tên trường và envelope chưa ghi trong §4.4–4.5. Việc dịch trạng thái và màu thuộc UI. Commit `test(fr11): audit generated cases`.
- [ ] **Extend.** Bạn bổ sung ít nhất 5 ca chưa có sau audit, kèm lý do sót và dữ liệu kiểm chứng. Commit `test(fr11): add student-designed cases`.
- [ ] **Execute và ghi nhận lỗi.** Dùng dữ liệu A/B/C để xác minh quyền đọc và trạng thái rỗng. Cho một đơn fixture chuyển `pending` → `confirmed` qua bước chuẩn bị hợp lệ, rồi xác minh cả hai GET phản ánh trạng thái mới. Nếu bước chuẩn bị lỗi, ghi ca bị chặn và lưu nguyên nhân. Chạy Newman, cập nhật Excel và commit `test(fr11): execute and record results`. [API §§4.4–4.5 và SRS FR-10, FR-11, SEC-02](https://github.com/ttbhanh/eshop-sut/tree/85af3ba875c88283615e22cb108f13e2fccaf0e9)

## Task 4 — FR-16 Import CSV · 1 giờ 30 phút

**Đầu ra kiểm chứng:** `FR-16` kiểm tra được trạng thái lưu của cả lô, gồm bằng chứng truy vấn lại dữ liệu sau khi xử lý.

- [ ] **Generate.** Ưu tiên `products` thiếu/sai kiểu/rỗng/có một/có nhiều phần tử, các trường `name`, `price`, `description`, `imageUrl`, `category_id`, quyền admin và batch hợp lệ/không hợp lệ. Dùng `name` rỗng và một ký tự, `price` âm/0/dương với độ chính xác có căn cứ. Giữ một trường sai mỗi ca. Commit `test(fr16): generate cases`.
- [ ] **Audit.** Đặc tả API §6.3 yêu cầu mảng JSON `products`. Đuôi `.csv`, header CSV và dấu nháy thuộc bước tiền xử lý trong SRS. Kiểm tra dữ liệu sau parse được giữ nguyên ở API, ví dụ mô tả có dấu phẩy. Ghi `Spec gap` cho giới hạn lô, precision và tên trường báo cáo nếu chưa có. Nếu dùng quy tắc FR-15 cho `category_id` hoặc độ dài tên, ghi rõ nguồn và kiểm tra phạm vi áp dụng. Commit `test(fr16): audit generated cases`.
- [ ] **Extend.** Bạn bổ sung ít nhất 5 ca sau audit và ghi lý do AI bỏ sót. Commit `test(fr16): add student-designed cases`.
- [ ] **Execute và ghi nhận lỗi.** Import lô hợp lệ và đọc lại đủ sản phẩm. Với lô có một dòng lỗi giữa hai dòng hợp lệ, kiểm tra báo cáo và đối chiếu danh sách trước/sau theo tên fixture để xác định rollback. Kiểm tra quyền admin/không admin bằng tài khoản mẫu. Chạy Newman, cập nhật Excel và commit `test(fr16): execute and record results`. [API §6.3 và SRS FR-12, FR-15, FR-16, SEC-02–03](https://github.com/ttbhanh/eshop-sut/tree/85af3ba875c88283615e22cb108f13e2fccaf0e9)

## Task 5 — Chạy toàn bộ suite, xác minh bug và lấy bằng chứng CI · 2 giờ

- [ ] Trong `scripts/run-hw06.mjs`, chạy `Smoke` rồi chạy hai nhóm của mỗi FR trên cùng bản SUT đã ghi SHA. Dùng `--folder "FR-03 Domain" -d postman/data/fr03.json` cho nhóm data-driven và `--folder "FR-03 Flows"` cho luồng trạng thái. Áp dụng tương tự cho FR-11/FR-16. Mỗi lượt ghi HTML theo tên thư mục. Trả mã lỗi nếu Newman báo lỗi ở bất kỳ lượt nào và vẫn chạy các lượt độc lập còn lại sau smoke. Đối chiếu test ID trong Excel để đếm ca đã chạy, pass, fail và blocked. Ghi các tính năng Postman thực dùng như workspace, folder, variables, environment, pre-request, assertion và data-driven run.
- [ ] Kiểm tra lại từng sai lệch từ fixture sạch và nguồn yêu cầu. Ghi bug thật vào báo cáo và GitHub Issues của repo bài làm, mỗi issue đính kèm ảnh chạy thật, nêu SHA, điều kiện, expected/actual và ảnh hưởng. Gắn link issue vào ca. Dùng minh chứng đã loại bỏ dữ liệu xác thực khi công khai.
- [ ] Workflow GitHub Actions cài theo lockfile, nạp fixture, chờ backend sẵn sàng, chạy Newman với cùng cấu hình local, lưu HTML cả khi fail và truyền đúng exit code của Newman. Ghi cấu hình, SHA, ảnh, link run và số ca vào `reports/ci-cd.md`.
- [ ] Lấy hai commit CI mẫu. Commit xanh chạy đầy đủ suite với 0 ca fail. Trên nhánh minh họa, thêm đúng một assertion cố ý sai cho một ca ổn định, lưu commit đỏ có đúng một ca fail rồi bỏ thay đổi minh họa khỏi bản nộp. Nếu bug thật khiến suite gốc fail, giữ nguyên bằng chứng, hỏi giảng viên cách lấy run xanh hợp lệ và ghi rõ phiên bản SUT/phạm vi run được chấp thuận. Giữ nguyên expected có căn cứ.

## Task 6 — Thiết kế test generator và đóng gói · 2 giờ 30 phút

- [ ] Bạn tự quyết định và vẽ sơ đồ cho generator G9.5. Trong pseudocode, xác định đầu vào đặc tả API/SRS, cách nhận diện endpoint, kiểu và ràng buộc, cách sinh ca EP/BVA, trạng thái, kiểm tra bảo mật và schema, cơ chế đánh dấu thiếu đặc tả, điểm human review và định dạng xuất test case. Kiểm tra thiết kế bằng cách tự lần qua một chức năng trong bài. Agent Skill chạy được và video demo là phần khuyến khích.
- [ ] Hoàn thiện `hw06.md` và PDF, đính kèm AI Audit. Phần khai báo dùng câu đề yêu cầu: “I use AI tools for the following tasks”. Rà log để đủ công cụ, ngày giờ, prompt, output. Tự viết AI Critique **200–300 từ** dựa trên lỗi hoặc thiếu sót thực tế đã audit. Xuất bản Markdown + PDF cho audit và critique. Các mẫu tài liệu có trong [AI Templates](../../../AI%20Templates/).
- [ ] Hoàn thiện `README.md` với bảng tự chấm `30 + 30 + 30 + 10`, link repo public và tổng số API, ca AI tạo, ca tự thêm, ca thực thi, pass, fail, bug. Xuất `git log --all --oneline --reverse > git-log.txt` sau khi ghi lại các pha và hai commit CI minh họa.
- [ ] Kiểm checklist bài nộp theo §14: báo cáo Markdown/PDF và phụ lục, link repo public, collection JSON, HTML Newman và danh sách tính năng Postman, CI/CD report kèm ảnh/link, Excel test case và summary, diagram và pseudocode, bug report kèm ảnh GitHub Issues nếu tìm được lỗi thật, audit và critique Markdown/PDF, Git log, README. OpenAPI chuyển đổi là tùy chọn và phải audit nếu do AI tạo.
- [ ] Đóng gói `<StudentID>_HW06_AI_API_<SelfAssessedGrade>.zip` với điểm tự chấm dạng ba chữ số `000`–`100`. Mở ZIP kiểm lại file, đọc HTML/PDF, thử link repo/issue/CI và kiểm tra số liệu khớp Excel. Nộp qua link Moodle trước hạn. Chuẩn bị trình bày 5–7 phút nếu được gọi, tập giải thích một ca bổ sung, một kết quả đáng chú ý và quyết định thiết kế generator.
