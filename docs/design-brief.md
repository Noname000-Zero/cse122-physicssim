# Kế hoạch hoàn thiện Canva · CHƯA DUYỆT

Đã đọc nội dung bốn trang 1123 × 794 của PhysicsSim_ThietKe.pdf trên Canva. Không sửa bản gốc, không đổi quyền. Đây là tài liệu chuẩn bị theo §8 và §19, chưa tạo thêm frame. Cần xác nhận quyền xem ngoài nhóm. Không gắn nhãn Figma AI cho PDF nhập vào Canva.

## Tận dụng bản hiện có

- Trang 1 S01 Trang chủ. Giữ câu hỏi mở, góc ném và nút vào phòng thí nghiệm, đối chiếu 1366 và 375 px.
- Trang 2 S05 Thí nghiệm ảo. Giữ quỹ đạo giữa màn, bảng số liệu và timeline. Thêm trạng thái nhập sai, 2D dự phòng và A/B cùng hệ trục.
- Trang 3 S04 Học bài. Giữ câu hỏi dự đoán, nội dung, đánh dấu và đường sang mô phỏng. Bổ sung bản hẹp và trạng thái đã đọc. Sơ đồ thi trên trang này chưa thay thế mockup S07/S11.
- Trang 4 là kiểm kê S01–S23. Cập nhật theo docs/screen-list.csv và xác nhận chủ sở hữu thật.

## Nội dung cần dựng hoặc đối chiếu với design/mockups

Các màn cơ sở còn lại chưa có minh họa riêng trong nội dung Canva đã đọc. Ưu tiên S06 để luyện OBS.

|Màn|Nội dung và bố cục|
|---|---|
|S06 Luyện tập|Đề phía trên, SVG lực cạnh lựa chọn hướng, phản hồi thiếu/sai/đúng dưới nút. Bản hẹp xếp dọc.|
|S02 Khóa học|Lọc học kỳ, danh sách, chi tiết đề cương và ghi danh.|
|S03 Thư viện|Bộ lọc chủ đề và lối chạy thí nghiệm công khai.|
|S07 Làm đề|Hạn giờ, trạng thái lưu, câu hỏi, xác nhận nộp và hết giờ.|
|S08 Điểm và tiến độ|Lịch sử, kết quả đã công bố và nhận xét. Phân biệt chờ chấm với 0 điểm.|
|S09 Soạn bài|Trình soạn, chọn preset, xem trước và xuất bản.|
|S10 Thiết kế thí nghiệm|Chọn engine, tham số và đơn vị, kiểm tra giới hạn, kích hoạt.|
|S11 Giao và chấm|Chọn lớp và câu hỏi, danh sách bài, chấm tự luận, công bố.|
|S12 Thống kê lớp|Bộ lọc lớp, chỉ số và bảng chi tiết có trạng thái chưa có dữ liệu.|
|S13 Tài khoản|Danh sách theo trạng thái, duyệt, từ chối, vô hiệu hóa.|
|S14 Khóa và chương|Chuyển tab, thứ tự chương, trạng thái lưu trữ.|
|S15 Dashboard admin|Tổng quan, điều hướng quản trị và cấu hình hiện có.|

Xác nhận thêm màn dùng chung cần thiết với giảng viên. S16 đăng nhập demo, S17 đăng ký, S18 khôi phục, S19 hồ sơ, S20 cài đặt, S21 thông báo, S22 thiếu quyền, S23 không tìm thấy. Không tự đặt chỉ tiêu 23 frame hoặc 23 video.

## Quy cách dựng

Theo css/studio-system.css dòng 14–21. Tiêu đề Lora, nội dung Segoe UI Variable Text hoặc Segoe UI. Nền đọc #F5F1E6, mặt giấy #FFFDF7, chữ #172E34, nút #005F63. Phòng thí nghiệm #0B202A, bảng #132D38, chữ #F7F6EE, A #71EADC và B #FFC27F kèm nhãn. Bo góc 1rem, khoảng cách clamp(.9rem,2vw,1.4rem). Giữ topbar theo vai trò, trên màn hẹp cho nút xuống dòng và giữ đơn vị cạnh giá trị.

Bổ sung trang sitemap theo bốn vai trò, luồng S01 → S03 → S05 và S10 → S09 → S04 → S05 → S08, luồng S11 → S07 → S11 → S08. Đặt wireframe cạnh mockup desktop và responsive từng màn đã chốt. Làm trang component cho nút, trường nhập, focus, lỗi, bảng và trạng thái tải/rỗng/lỗi có thử lại. Ghi ngày chỉnh thật, không dùng tài liệu dựng sau để chứng minh thiết kế có trước code.