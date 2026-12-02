# Thiết kế AI-Driven API Test Generator (G9.5)

## 1. Mục tiêu và Quyết định thiết kế

Bộ sinh ca kiểm thử tự động nhận đầu vào là tài liệu đặc tả của EShop được ghim theo Git SHA (`api_specification.md` và `README.md` SRS) cùng tập chức năng cần kiểm thử (`selectedFRs`), từ đó tổng hợp các ca kiểm thử có nguồn gốc truy vết (provenance), dữ liệu fixture độc lập và oracle thực thi được trên Postman/Newman.

Các quyết định kiến trúc cốt lõi rút ra từ quá trình làm HW06:

1. **Hợp nhất hai nguồn đặc tả (Dual-Source Ingestion):** Tách riêng `api_specification.md` sẽ bỏ sót ràng buộc nghiệp vụ (như độ mạnh mật khẩu FR-01 áp dụng cho FR-03, máy trạng thái FR-10, quy tắc rollback FR-16 và các yêu cầu bảo mật `SEC-01..SEC-07`). Generator bắt buộc ánh xạ từng endpoint với cả FR và SEC liên quan trước khi sinh ca.
2. **Sổ đăng ký khoảng trống đặc tả (`Spec Gap Registry`):** Khi gặp điểm chưa chốt hợp đồng (ví dụ status `400` hay `404`, schema JSON lỗi, ép kiểu `"10000"`, giá thập phân `0.5`, hoặc `category_id` khi import), generator không tự bịa assertion cụ thể mà đánh dấu `SpecGap` để gắn nhãn `INCOMPLETE` và chuyển qua cổng rà soát của người kiểm thử.
3. **Cô lập bước chuẩn bị (`Setup`) khỏi điểm kiểm thử (`Oracle`):** Bước lấy OTP hoặc tạo đơn fixture không được gài assertion mục tiêu (như kiểm tra OTP 6 chữ số) vì một lỗi ở API cấp OTP sẽ chặn toàn bộ các ca đặt lại mật khẩu phía sau. Mỗi ca được cấp tài khoản/dữ liệu fixture riêng để tránh khóa tài khoản theo FR-02 và tránh nhiễm trạng thái chéo.
4. **Tổng hợp 4 tầng + Xác minh tác dụng phụ sau request:** Bên cạnh EP/BVA đơn lỗi, generator sinh ca cho chuyển trạng thái (FR-10), ma trận kiểm soát bảo mật chéo tuyến đường (`SEC-02` cho mọi endpoint có `:id`, `SEC-03` cho mọi endpoint `/api/admin/*` với token user thường), và thêm bước đọc lại trạng thái (`POST /api/login`, `GET /api/products`, `GET /api/orders/*`) thay vì chỉ tin HTTP 200.
5. **Cổng Audit & Extend bắt buộc trước khi xuất:** Ca ứng viên phải qua bước phân loại `VALID / INVALID / INCOMPLETE`, khử trùng lặp, sửa ca lỗi và bổ sung ca đặc thù trước khi xuất sang `Postman Collection v2.1`, `HW06-test-cases.xlsx` và `Newman`.

## 2. Sơ đồ kiến trúc (Diagram)

Bản PNG gốc đi kèm ZIP tại `generator/diagram.png`. Bản Mermaid dưới đây có thể đọc trực tiếp trong repo.

```mermaid
flowchart TD
    A["1. Đầu vào ghim SHA<br/>api_specification.md + SRS (FR/SEC) + selectedFRs"] --> B["2. Trích xuất hồ sơ Endpoint<br/>Method, Path, Auth/Role, Tham số, Schema"]
    B --> C["3. Ánh xạ & Đối chiếu Hợp đồng<br/>Gắn nguồn FR/SEC, phát hiện Spec Gap"]
    C --> D{"Đủ hợp đồng<br/>cho Oracle?"}
    D -- "Thiếu / Xung đột" --> E["Ghi SpecGap Registry<br/>Oracle mức lớp (4xx/2xx) + gắn cờ khảo sát"]
    D -- "Đủ" --> F["4. Tổng hợp ca kiểm thử 4 tầng<br/>- EP & BVA (đơn lỗi)<br/>- State Machine & Readback<br/>- Security Matrix (SEC-01..07)<br/>- Schema & Content-Type"]
    E --> G["5. Gán Fixture cô lập & Khử trùng<br/>(Tài khoản riêng, ID seed, Pre/Verify tách biệt)"]
    F --> G
    G --> H["6. Cổng Human Review & Extend<br/>Gán VALID / INVALID / INCOMPLETE, sửa ca lỗi,<br/>bổ sung ca AI bỏ sót (type confusion, IDOR, role)"]
    H --> I{"Đạt chuẩn<br/>xuất suite?"}
    I -- "Cần sửa" --> G
    I -- "Đạt" --> J["7. Xuất bộ thực thi & Hồ sơ<br/>Postman v2.1 + X-Student-Id + Excel + Newman HTML"]
```

## 3. Pseudocode

File mã giả Python chi tiết: [generator_pseudocode.py](generator_pseudocode.py)

```text
FUNCTION GenerateApiTestSuite(apiSpec, srsDoc, selectedFRs, fixtureSeed):
    // 1. Trích xuất và hợp nhất hai nguồn theo SHA
    endpoints <- ParseEndpoints(apiSpec, selectedFRs)
    secRules  <- ParseSecurityRules(srsDoc)          // SEC-01 .. SEC-07
    frRules   <- ParseFunctionalRules(srsDoc, selectedFRs)

    candidateCases <- []
    specGaps       <- []

    FOR EACH ep IN endpoints:
        contract <- MergeContract(ep, frRules, secRules)
        gaps     <- DetectMissingOrConflictingSpecs(contract)
        specGaps.AddAll(gaps)

        // 2. Sinh ca trên 4 tầng kỹ thuật
        epCases <- []
        epCases.AddAll(GenerateEpAndBvaSingleFault(contract.fields))
        epCases.AddAll(GenerateStateAndReadbackCases(contract.stateTransitions))
        epCases.AddAll(GenerateSecurityCases(ep, contract.authRole, secRules))
        epCases.AddAll(GenerateSchemaAndHeaderCases(contract.responseSchema))

        // 3. Gắn nguồn, cô lập setup/fixture và khử trùng lặp
        FOR EACH tc IN Deduplicate(epCases):
            tc.sourceRef    <- contract.sourceCitation
            tc.specGapFlag  <- HasGap(tc, gaps)
            tc.fixture      <- AllocateIsolatedFixture(tc, fixtureSeed)
            tc.setupSteps   <- BuildNonBlockingSetup(tc)   // Không gài oracle mục tiêu vào setup
            tc.verifySteps  <- BuildStateReadback(tc)      // VD: login sau reset, GET sau import
            tc.oracle       <- DeriveOracle(tc, tc.specGapFlag)
            candidateCases.Add(tc)

    // 4. Cổng Human Audit & Extend (bắt buộc trước khi đóng gói)
    auditedCases <- HumanAudit(candidateCases, labels = ["VALID", "INVALID", "INCOMPLETE"])
    finalCases   <- HumanExtend(auditedCases, focus = ["Security", "StateTransition", "TypeConfusion"])

    // 5. Xuất bộ kiểm thử thực thi được và báo cáo truy vết
    ExportPostmanCollection(finalCases, globalPreRequest = InjectHeader("X-Student-Id"))
    ExportExcelMatrix(finalCases, specGaps)
    RETURN RunNewmanAndCollectEvidence(finalCases)
END FUNCTION
```

## 4. Kiểm chứng thiết kế qua FR-16 (`POST /api/admin/import-products`)

- **Hợp nhất nguồn:** `api_specification.md` §6.3 cung cấp body JSON `{ "products": [...] }`; `SRS` FR-16 bổ sung điều kiện `name` khác rỗng, `price > 0`, giao dịch nguyên tử (rollback toàn lô nếu có 1 dòng lỗi); `SRS` FR-12 & `SEC-02/03` yêu cầu JWT hợp lệ và `role === "admin"`.
- **Phát hiện Spec Gap:** Đặc tả không nêu rõ ép kiểu chuỗi `"10000"`, đơn vị tiền tệ `0.5`, quy tắc `trim()` cho tên toàn khoảng trắng, và phạm vi bắt buộc `category_id` (FR-15 vs FR-16) → generator tự động gắn cờ `SpecGap` (`TC-FR16-020, 021, 030, 031, 038`).
- **Tác dụng phụ & Bổ sung thủ công:** Mỗi ca import đều được gắn bước `SETUP snapshot` và `VERIFY GET /api/products` để phát hiện lỗi không rollback dù trả HTTP 200; nhóm ca bổ sung kiểm chứng các biên như dòng đầu tiên rỗng (`TC-FR16-039`), `price: true` (`TC-FR16-040`), và kiểm tra quyền non-admin (`SEC-03`).
