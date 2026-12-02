# AI Audit Report

I use AI tools for the following tasks.

Ngày 01/12/2026 – 02/12/2026, giờ Việt Nam (UTC+7). Công cụ AI là OpenAI Codex và Antigravity AI Assistant. Postman, Newman, GitHub Actions, Course CLI và Excel là công cụ thao tác, chạy kiểm thử hoặc lưu kết quả. Bằng chứng thực thi được lấy trực tiếp từ hệ thống.

## Các tương tác

| Khoảng giờ | Prompt hoặc lựa chọn của người dùng | Đầu ra từ AI |
| --- | --- | --- |
| 01/12 15:24:24 | Đọc `2026.HW06.API Testing_En.pdf` và lập kế hoạch Superpowers cho ba FR được nhóm phân: FR-03 forgot/reset, FR-11 order detail/history, FR-16 import CSV. | Kế hoạch sáu task gồm 10 giờ. Xác định ba pool, năm endpoint, JSON của import và các bước generate, audit, extend, execute và report. Tên file `2026-12-01-hw06-eshop-api-testing.md`. |
| 01/12 15:32:15 | “thực hiện theo kế hoạch để hoàn thành homework đầy đủ 100 điểm, có vấn đề gì thì hỏi tui” | Tra hạn Moodle, dựng SUT ghim SHA và fixture, đọc domain/state/SEC/schema theo từng FR, sinh 114 ca ứng viên (38 ca/FR), xuất collection rồi chạy Newman. Các mã ca của lượt sinh ban đầu tại `postman/cases/` (`001`–`038`). |
| 01/12 15:35:03 | “Tạo repo công khai NgBaoAnn/eshop-hw06-api-testing” | Tạo repo, đẩy collection, scripts, workflow và minh chứng công khai đã lọc thông tin định danh. |
| 01/12 15:36:03 | “bạn hãy tự thiết kế và vẽ giùm tôi” | Giải thích yêu cầu sơ đồ tự thiết kế và tự vẽ. Viết gợi ý đầu vào, đầu ra, các quyết định và pseudocode tham khảo trong `generator/design.md`. |
| 01/12 15:47:07 | “Tạo bản đã sửa riêng cho CI” | Tạo patch CI riêng, giữ lượt EShop gốc, thực thi ba lượt Actions. Một lượt pass 129, một lượt đỏ có đúng một assertion sai chủ đích và một lượt gốc fail 21 ca. |
| 01/12 15:49:23 | “bạn bổ sung thêm đi” | Codex sinh thêm 5 ca cho mỗi FR, mã `039`–`043`. Kết quả được commit theo từng FR với nguồn AI. |
| 02/12 10:53:48 | Yêu cầu hoàn thiện các phần cá nhân, cập nhật báo cáo, tự chấm và đóng gói bài. | Bổ sung lý giải và đổi nhãn của 15 ca sẵn có (`039`–`043` mỗi FR), hoàn tất cột `Quyết định SV` cho 129 ca trong Markdown và Excel, ghi nhận hỗ trợ về thiết kế, sơ đồ và mã giả G9.5, AI Critique 200–300 từ, README tự chấm, kèm yêu cầu xuất PDF và ZIP. |
| 02/12 18:50:50 | “bổ sung 1,3,4. 2 giữ nguyên” | Đồng bộ PDF, ZIP và repo. Giữ nguyên bộ ca Newman. Bổ sung 5 kiểm tra phòng vệ trên baseline đã sửa. |

Bảng tóm tắt các yêu cầu chính. Bản JSON trong ZIP lưu prompt, thời điểm và đầu ra. Repo công khai dùng tóm tắt cho tương tác Antigravity. [Nhật ký prompt](history/ai-prompts.json) · [Kế hoạch AI ban đầu](history/2026-12-01-hw06-eshop-api-testing.md)

## Kiểm tra đầu ra theo từng bước

1. **Mô hình miền.** Với FR-03, đối chiếu từng trường JSON và mật khẩu theo FR-01. Với FR-11, mô hình hóa ID path, chủ sở hữu, số lượng đơn và Bearer. Với FR-16, phân biệt CSV phía nhập liệu với mảng JSON qua API.
2. **EP và BVA.** Dùng 7/8/9 ký tự cho mật khẩu và giá -1/0/1 với phép thử giá nguyên. Email, OTP, JSON batch, quyền đọc và schema được chia theo lớp. Mỗi lần chỉ thay điều kiện sai đang xét khi có baseline.
3. **State và schema.** Kiểm tra hai bước OTP, đăng nhập sau reset, trạng thái đơn qua hai API và sự tồn tại của từng dữ liệu sau import. Trường response được ghi theo nguồn: đặc tả, đối chiếu fixture hoặc khoảng trống cần xác nhận.
4. **Rà soát.** Thay một ca email tương đương (`TC-FR03-002`) bằng địa chỉ có plus tag. Sửa ca body rỗng (`TC-FR03-036`) để gửi đúng `{}`. Giữ query, coercion và độ chính xác thập phân (`INCOMPLETE`) ở dạng khảo sát khi tài liệu chưa khóa hợp đồng. Hoàn tất cột `Quyết định SV` cho toàn bộ 114 ca AI và giữ phần diễn giải bổ sung cho nhóm `039`–`043`.
5. **Kiểm chứng.** Lượt đầu fail kiểm tra độ dài OTP và chặn các ca reset. Đã sửa bước chuẩn bị để yêu cầu mã được cấp có giá trị dùng cho fixture. Ràng buộc sáu chữ số tiếp tục được kiểm tra ở chính API cấp mã. Lượt cuối chạy đủ 129 ca (114 ca lượt đầu + 15 ca lượt bổ sung) với 0 ca bị chặn.

Nhãn **VALID / INVALID / INCOMPLETE** trong [bảng rà soát](case-review.md) gồm đề xuất của AI và cột `Quyết định SV` đã hoàn tất của sinh viên. [Đặc tả API](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md) · [SRS](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/README.md)

**Đối chiếu nguồn.** Nhóm `039`–`043` giữ cùng request, dữ liệu và assertion với các commit AI ban đầu. Việc thêm lý do trong bản audit không tạo định nghĩa test mới. [FR-03](https://github.com/NgBaoAnn/eshop-hw06-api-testing/commit/4ac3b22) · [FR-11](https://github.com/NgBaoAnn/eshop-hw06-api-testing/commit/1fa0235) · [FR-16](https://github.com/NgBaoAnn/eshop-hw06-api-testing/commit/82d392e)
