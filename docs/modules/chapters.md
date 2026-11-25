# Thành viên phụ 2 · Quản lý chương

**Phần hạ tầng đã có.** S14 dành vùng data-member-module="chapters"; js/api.js đã đọc chương active thuộc khóa ghi danh và sắp xếp theo order cho S04. Hợp đồng JSDoc ở js/member-modules/contracts.js. UI quản lý và mọi thao tác ghi chương dành cho thành viên phụ 2.

**Phần bạn tự làm.** Tạo js/member-modules/chapters.js (service) và chapters-ui.js (form, bảng và sắp xếp). Gắn tại S14, bổ sung heading nếu cần trong pages/admin-topics.html hoặc dom loader. Tái dùng css/style.css và đặt tests/chapters.test.js. Nếu cần thay cách hiện danh sách student, phối hợp với thành viên chính để sửa js/learning.js và giữ đường dẫn bài cũ.

## Hợp đồng nghiệp vụ
- Chapter {id, courseId, title, order, status, createdAt, updatedAt}. Course 1–N Chapter, Lesson.chapterId tham chiếu chapter. Nhóm chương theo courseId, order số nguyên dương, duy nhất trong các chương active cùng khóa. Fixture sử dụng c-physics với ch-1…ch-4; xem fixtures/member-modules.json và seed.
- listChapters(courseId) trả {items,total}; lấy dữ liệu admin bằng api.queryAs('admin', …). createChapter, updateChapter, reorderChapters và archiveChapter dùng api.transactAs('admin', …).
- Kiểm tra course active; title trim 3–100, tránh tên trùng không dấu/không phân biệt hoa thường trong khóa; tạo order cuối. update chỉ đổi tên, đổi thứ tự qua reorderChapters(courseId, orderedIds). Reorder là một giao dịch, danh sách ID phải là hoán vị đầy đủ của tập active trong cùng khóa; từ chối phần tử trùng/thiếu/bên ngoài khóa.
- Archive có xem số lesson phụ thuộc và xác nhận rõ; trả CONFLICT nếu có liên kết mà chưa xác nhận. Sau xác nhận chỉ sửa status, giữ chapter ID, lessons và lịch sử runs/submissions. Student S04 bỏ chương archived, vẫn xem lịch sử đã lưu. Không tự chuyển course hoặc đổi ID khi sửa tên. Admin chọn empty/error/slow để kiểm luồng trái.
- Có thể dùng nút Lên/Xuống với nhãn chứa tên chương, sau mỗi lần sắp thứ tự cả danh sách có thể đọc bằng bàn phím. Tất cả dữ liệu xuất hiện lại sau reload và chia sẻ cùng origin.

## Hướng dẫn làm từ đầu
1. HTML. Chọn khóa, tạo form tên, bảng/danh sách chương với nhãn thứ tự và trạng thái. Thêm thông báo tác động trước archive.
2. CSS. Tái dùng panel, status, table-wrap; mobile có thứ tự rõ và focus nhìn được.
3. JS. Tách validate và thao tác hoán vị, chỉ render success sau khi store ghi, khi lỗi giữ dữ liệu nhập. S04 gọi studentDirectory() lần nữa khi tải lại.
4. Dữ liệu. Thử với bộ clone seed. Tạo chương mới, gắn một bài published hợp lệ để quan sát hiển thị, đổi thứ tự và archive, rồi kiểm lịch sử chạy cũ.

## Nghiệm thu và bảo vệ
- Thêm/xem/sửa/đổi thứ tự/lưu trữ; reload hai vai trò thấy đúng tên và thứ tự. Kiểm thứ tự của hai khóa độc lập nếu thêm fixture.
- Từ chối tên trắng/trùng, khóa không tồn tại, hoán vị thiếu/trùng. Ranh giới quyền admin được kiểm ở service. Archive cần xác nhận nếu có lesson, không mất bài nộp/lượt mô phỏng.
- Chạy trên 375/768/1366, dùng Tab/Enter, lỗi và thử lại. Bằng chứng mới do chính thành viên tạo.
- Bài sửa 5–10 phút. Thêm lọc chương archived hoặc nút Lên bằng phím, giải thích cách kiểm ID cùng khóa, lưu atomic và vì sao student thấy khác sau reload.

