# S06 · Nội dung chuẩn bị dựng Canva, CHƯA DUYỆT

Chưa tạo thiết kế S06. Nối tiếp ba trang minh họa trong PhysicsSim_ThietKe.pdf, giữ trang kiểm kê riêng. Sao chép phong cách đầu trang S04. Ghi ngày dựng thật. Đối chiếu pages/practice.html, js/practice.js dòng 7–111 và css/studio-system.css dòng 14–21.

## Khung 1 · Desktop 1366 px

Gợi ý khung cao 960 px, lề 64 px, khoảng cột 24 px. Giữ thanh điều hướng sinh viên, tiêu đề Luyện tập và nhãn CHƯA DUYỆT. Dưới tiêu đề đặt nguyên tình huống mặc định trên một dải nền giấy.

> Vật 2 kg đang trượt sang phải trên mặt phẳng ngang. Lực kéo 10 N sang phải, hệ số ma sát trượt 0,2, g = 9,8 m/s².

- Trái 42% · **Chọn loại và hướng lực**. Năm hàng Trọng lực, Phản lực, Lực kéo, Ma sát trượt, Lực chuyển động. Mỗi hàng có lựa chọn Không vẽ / lên / xuống / trái / phải. Đặt nút Kiểm tra vectơ và vùng phản hồi ngay bên dưới.
- Phải 58% · **Biểu đồ lực**. Vật ở giữa, vectơ bắt đầu tại vật. Nhãn P, N, F, fₖ. Dưới hình ghi “Có thể chọn hướng bằng bàn phím hoặc kéo tên lực vào hướng tương ứng.” Đặt thẻ lực và bốn vùng thả, chú thích “Các mũi tên thể hiện hướng. Độ dài là ký hiệu đồ họa.”
- Bên dưới hai cột dành chỗ cho phần ôn tập từ practiceBank. Đối chiếu dữ liệu demo trước khi điền câu hỏi và flashcard. Không tự đặt điểm hay thêm nút.

## Khung 2 · Mobile 375 px

Lề 16 px, một cột theo thứ tự đề → lựa chọn → kiểm tra → phản hồi → biểu đồ → thao tác kéo thả → ôn tập. Cho nhãn xuống dòng, giữ đủ vùng chọn để không bắt buộc kéo thả. Minh họa focus rõ tại Trọng lực. Dùng 768 px làm mốc kiểm tra chuyển cột.

## Bộ thành phần và trạng thái

Lora cho tiêu đề, Segoe UI cho nội dung. Gợi ý 32/24/16 px, tiêu đề mobile 26 px. Nền #F5F1E6, mặt giấy #FFFDF7, chữ #172E34, nút #005F63, nét lực #176F64, bo 16 px. Dùng chữ đi kèm màu báo lỗi.

|Biến thể|Nội dung trên hình|
|---|---|
|Ban đầu|Không vẽ ở cả năm hàng, chưa có phản hồi.|
|Sai|Đặt P lên thay vì xuống, các lựa chọn khác đúng. Hiện “Trọng lực sai hướng.”|
|Thiếu / thừa|Bỏ P và thêm Lực chuyển động. Hiện “Thiếu trọng lực. Lực chuyển động là lực thừa.”|
|Đúng|P xuống, N lên, F phải, fₖ trái, Lực chuyển động để Không vẽ. Hiện đúng loại và hướng, N = 19,6 N, ma sát = 3,92 N, aₓ = 3,04 m/s².|
|Từ phòng Lực|Theo forceFrame, có thể thay ma sát trượt bằng ma sát nghỉ, bỏ lực kéo khi bằng 0. Không dùng đáp án cố định ở trên.|
|Đường dẫn tình huống hỏng|“Tình huống không hợp lệ” và “Mở phòng Lực”.|
|Tải / rỗng / lỗi dữ liệu ôn tập|Gợi ý nội dung cho mockup “Đang tải học liệu…”, “Chưa có học liệu”, “Không tải được học liệu”. Đối chiếu mock-mode trên web trước khi chốt chữ.|

Xuất cặp desktop/mobile và bảng biến thể. Gắn S06 vào sitemap, ghi nguồn giao diện, để đường dẫn Canva và xác nhận duyệt trống tới khi có thật.