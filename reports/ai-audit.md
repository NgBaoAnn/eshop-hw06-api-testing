# AI Audit Report

I use AI tools for the following tasks.

Ngày 01/12/2026, giờ Việt Nam (UTC+7). Công cụ AI là OpenAI Codex. Postman, Newman, GitHub Actions, Course CLI và Excel là công cụ thao tác, chạy kiểm thử hoặc lưu kết quả. Bằng chứng thực thi được lấy trực tiếp từ hệ thống.

## Các tương tác

| Khoảng giờ | Prompt hoặc lựa chọn của người dùng | Đầu ra từ AI |
| --- | --- | --- |
| 15:24:24 | Đọc `2026.HW06.API Testing_En.pdf` và lập kế hoạch Superpowers cho ba FR được nhóm phân: FR-03 forgot/reset, FR-11 order detail/history, FR-16 import CSV. | Kế hoạch sáu task gồm 10 giờ. Xác định ba pool, năm endpoint, JSON của import và các bước generate, audit, extend, execute và report. Tên file `2026-12-01-hw06-eshop-api-testing.md`. |
| 15:32:15 | “thực hiện theo kế hoạch để hoàn thành homework đầy đủ 100 điểm, có vấn đề gì thì hỏi tui” | Tra hạn Moodle, dựng SUT ghim SHA và fixture, đọc domain/state/SEC/schema theo từng FR, sinh 114 ca ứng viên, xuất collection rồi chạy Newman. Các mã ca và nội dung đầy đủ ở `postman/cases/`. |
| 15:35:03 | “Tạo repo công khai NgBaoAnn/eshop-hw06-api-testing” | Tạo repo, đẩy collection, scripts, workflow và minh chứng công khai đã lọc thông tin định danh. |
| 15:36:03 | “bạn hãy tự thiết kế và vẽ giùm tôi” | Giải thích yêu cầu sơ đồ tự thiết kế và tự vẽ. Viết gợi ý đầu vào, đầu ra, các quyết định và pseudocode tham khảo trong `generator/design.md`. |
| 15:47:07 | “Tạo bản đã sửa riêng cho CI” | Tạo patch CI riêng, giữ lượt EShop gốc, thực thi ba lượt Actions. Một lượt pass 129, một lượt đỏ có đúng một assertion sai chủ đích và một lượt gốc fail 21 ca. |
| 15:49:23 | “bạn bổ sung thêm đi” | Bổ sung 5 ca AI cho mỗi FR. Tổng 129 ca AI, gồm 15 ca bổ sung. Bảng rà soát và thống kê để trống phần sinh viên tự làm. |

Bảng tóm tắt hai yêu cầu dài. Tệp JSON giữ nguyên nội dung prompt, thời điểm ghi nhận và liên kết đến đầu ra tương ứng. [Nhật ký prompt](history/ai-prompts.json) · [Kế hoạch AI ban đầu](history/2026-12-01-hw06-eshop-api-testing.md) Các tương tác điều khiển workflow xuất hiện dưới dạng câu trả lời cho lựa chọn trong chat. Hai tác vụ chính có yêu cầu ở cấp kế hoạch và thực thi. Codex tách nội bộ các bước theo kỹ thuật theo công việc sau.

## Kiểm tra đầu ra theo từng bước

1. **Mô hình miền.** Với FR-03, đối chiếu từng trường JSON và mật khẩu theo FR-01. Với FR-11, mô hình hóa ID path, chủ sở hữu, số lượng đơn và Bearer. Với FR-16, phân biệt CSV phía nhập liệu với mảng JSON qua API.
2. **EP và BVA.** Dùng 7/8/9 ký tự cho mật khẩu và giá -1/0/1 với phép thử giá nguyên. Email, OTP, JSON batch, quyền đọc và schema được chia theo lớp. Mỗi lần chỉ thay điều kiện sai đang xét khi có baseline.
3. **State và schema.** Kiểm tra hai bước OTP, đăng nhập sau reset, trạng thái đơn qua hai API và sự tồn tại của từng dữ liệu sau import. Trường response được ghi theo nguồn: đặc tả, đối chiếu fixture hoặc khoảng trống cần xác nhận.
4. **Rà soát.** Thay một ca email tương đương bằng địa chỉ có plus tag. Sửa ca body rỗng để gửi đúng `{}`. Giữ query, coercion và độ chính xác thập phân ở dạng khảo sát khi tài liệu chưa khóa hợp đồng.
5. **Kiểm chứng.** Lượt đầu fail kiểm tra độ dài OTP và chặn các ca reset. Đã sửa bước chuẩn bị để yêu cầu mã được cấp có giá trị dùng cho fixture. Ràng buộc sáu chữ số tiếp tục được kiểm tra ở chính API cấp mã. Lượt cuối ghi 0 ca bị chặn.

Nhãn **VALID / INVALID / INCOMPLETE** trong [bảng rà soát](case-review.md) là đề xuất của AI với lý do theo từng ID. Cột quyết định của sinh viên đang chờ được kiểm tra. [Đặc tả API](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md) · [SRS](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/README.md)
