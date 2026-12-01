# Thiết kế AI test generator — nội dung tham khảo

**Trạng thái G9.5:** Chờ sơ đồ và quyết định thiết kế của sinh viên. Nội dung dưới đây là đề xuất có ghi nguồn AI.

## Đầu vào, đầu ra và các quyết định

Đầu vào gồm một revision đã chọn của API spec Markdown, SRS và phạm vi FR. Hồ sơ mỗi endpoint giữ method, path, vai trò, tham số, constraint, trạng thái trước/sau, schema và link đến đoạn đặc tả.

Đầu ra là ca kiểm thử có ID, phương pháp, dữ liệu, tiền điều kiện, oracle HTTP/schema/state, nguồn và trạng thái review. Chỗ thiếu đặc tả được ghi trong danh sách câu hỏi cần giải quyết. Bản xuất cho Postman chỉ nhận ca có fixture và assertions xác định được.

Sinh viên quyết định định dạng hồ sơ, thời điểm review, cách xử lý xung đột API spec với SRS và phạm vi dữ liệu tạo tự động. Sơ đồ tự vẽ nên cho người đọc thấy đường đi từ một điều khoản nguồn đến một ca có oracle, gồm đường xử lý khi dữ liệu hoặc đặc tả thiếu.

## Pseudocode tham khảo

```text
GENERATE(apiSpec, srs, selectedFRs):
    endpoints = extract_method_path_and_fields(apiSpec, selectedFRs)
    requirements = match_FR_and_SEC_by_reference(srs, selectedFRs)
    for endpoint in endpoints:
        model = merge_with_provenance(endpoint, requirements)
        gaps = list_missing_or_conflicting_contracts(model)
        partitions = suggest_equivalence_partitions(model)
        boundaries = derive_adjacent_values_for_ordered_constraints(partitions)
        flows = suggest_valid_state_sequences_and_rejection_invariants(model)
        checks = suggest_role_scope_and_response_schema_checks(model)
        candidate_cases = combine_valid_and_isolate_each_invalid_input(
            partitions, boundaries, flows, checks)
        record deduplicate(candidate_cases), gaps, source_refs
    review = student_review(records, labels = VALID / INVALID / INCOMPLETE)
    export reviewed_cases_with_oracle_and_fixtures(review)
```

## Ví dụ kiểm tra thiết kế

Đối với FR-16, đầu vào là mảng `products`. Điều khoản FR-16 yêu cầu `price > 0`. Generator xuất các ca giá âm, bằng 0 và dương, giữ các trường khác hợp lệ. Đối với lô hỗn hợp, oracle đọc lại danh sách để xác định số sản phẩm đã lưu. Giá trị thập phân được gắn câu hỏi về độ chính xác. Quyết định ra ca và xác nhận oracle thuộc bước review.
