# Thành viên phụ 1 · Ngân hàng câu hỏi và flashcard

**Phần hạ tầng đã có.** S11 có vùng data-member-module="questions"; S06 có vùng data-member-module="flashcards". Hợp đồng JSDoc ở js/member-modules/contracts.js. Bộ dữ liệu JSON gốc là nguồn duy nhất và build đã đặt một bản đọc tại dist/data/db.json.

**Phần bạn tự làm.** Tạo js/member-modules/questions.js (service + kiểm tra đầu vào) và questions-ui.js (màn quản lý và vùng ôn). Gắn vùng quản lý ở S11 và phần đọc/lật thẻ ở S06, dùng các vùng đã đặt tên. Nếu bổ sung tab hoặc heading, sửa pages/assignment-manager.html và pages/practice.html hoặc dom loader tương ứng, giữ HTML nhiều trang và cập nhật CSS cùng token ở css/style.css. Viết tests/questions.test.js theo nguyên tắc tạo API ngữ cảnh riêng như tests/api.test.js. Bản hiện tại chỉ dùng bài FBD ở S06.

## Hợp đồng nghiệp vụ
- Nguồn thử từ TaiLieu/03_DuLieu/db.json. Chọn q1 (trắc nghiệm), q2 (định lượng), q11 (tự luận) và fc-1 (flashcard). Dùng lesson l1; kiểm tra quan hệ lesson → chapter → course → class được phân công. Có ví dụ FBD trong nguồn để mở rộng. Khi test clone fixture riêng, không ghi vào kho nguồn. Fixtures tổng hợp dùng fixtures/member-modules.json.
- QuestionBase gồm id, lessonId, prompt, explanation, difficulty, type, status, createdAt, updatedAt. Với choice có choices[{id,text}], correctChoiceId. Với numeric có expected hữu hạn, tolerance ≥ 0 và unit. Với free_response có rubric, requiresManualReview. Với fbd có expectedForces; chỉ mở hỗ trợ sửa dạng này khi đã kiểm schema riêng, giữ các bản ghi cũ.
- Flashcard gồm id, lessonId, front, back, sourceRefs, createdAt, updatedAt. Thẻ seed thiếu status được đọc tương đương active. Bản tạo mới ghi active; khi lưu trữ ghi archived, giữ ID.
- Service list/create/update/archive cho mỗi loại; list trả {items,total}. Truy vấn bằng api.queryAs('teacher', callback, {empty:{items:[],total:0}}); ghi bằng api.transactAs('teacher', callback). Role teacher mới chỉ là lớp đầu, chính module phải so course được giao. Màn luyện dùng đọc student và kiểm enrollment + lesson published. Không sửa snapshots của submission. Nếu câu hỏi đang trong bài/đề đã publish, báo ảnh hưởng và chặn archive cho đến khi có quy tắc đóng bài, thay câu hoặc dùng snapshot.
- Trim, kiểm tra độ dài (prompt 3–300, mặt thẻ 1–300, lời giải tối đa 2.000), IDs lựa chọn duy nhất, đáp án là lựa chọn tồn tại, đơn vị/bounds; trả AppError code VALIDATION/CONFLICT/NOT_FOUND/FORBIDDEN_DEMO. Mã sinh dùng crypto.randomUUID; lấy hạn/nội dung từ cùng store. Render textContent.

## Hướng dẫn làm từ đầu
1. HTML. Gắn form có label, fieldset theo type, danh sách và chi tiết đã chọn. Bổ sung vùng status và nút xác nhận lưu trữ.
2. CSS. Dùng panel/stack/actions/status. Kiểm tra xuống hàng, lỗi rõ và nút thao tác được ở 375 px.
3. JS. Chạy service bằng seed, rồi nối form. Chặn click lặp khi ghi, giữ input nếu lỗi, reload đọc bản vừa tạo. Ở S06 lật thẻ bằng nút có bàn phím và nhãn.
4. Dữ liệu. Tạo bản ghi mới, xem/lọc/sửa/lưu trữ, đổi phiên và kiểm kết quả. Tự quay lại phần lỗi và mô tả cách quyền theo lớp được kiểm.

## Nghiệm thu và bảo vệ
- Tạo được q/flashcard mới, reload còn; sửa rồi kiểm mặt thẻ, lưu trữ không xóa. Seed vẫn mở bình thường.
- Từ chối prompt trắng, choice trùng ID/đáp án sai, số không hữu hạn và chương ngoài lớp. Mô phỏng empty/error/slow; retry giữ input. Snapshot bài cũ còn nguyên.
- Thử Tab và Enter tại 375/768/1366. Dùng record vừa tạo làm minh chứng tự thực hiện.
- Bài sửa 5–10 phút. Thêm lọc độ khó hoặc nhập tolerance và giải thích chỗ form kiểm kiểu, lúc service ghi và điều kiện câu đã publish. Tự mô tả bằng lời ở OBS khi màn đã duyệt.

