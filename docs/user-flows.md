# Sitemap và luồng nghiệp vụ · v0.1

Các ID dưới đây tham chiếu [bảng màn hình](screen-list.csv). Luồng gốc nằm trong [LUONG_NGHIEP_VU.md](../TaiLieu/02_ThietKe/LUONG_NGHIEP_VU.md).

~~~mermaid
graph TD
 S01 --> S02 & S03
 S02 --> S16 & S17
 S03 --> S05
 S17 --> S13 --> S16
 S16 --> S04 & S09 & S15
 S04 --> S05 & S06 & S07
 S05 --> S08
 S06 --> S08
 S07 --> S08
 S09 --> S10 & S11
 S11 --> S07 & S12
 S11 --> S08
 S15 --> S13 & S14
 S16 -. Lỗi quyền .-> S22
 S04 -. ID sai .-> S23
~~~

1. Khách chọn khóa hoặc preset public. CTA lưu/đăng ký dẫn tới login/register; phiên khách xem preset public trong S05 ở chế độ chỉ đọc và giữ kết quả tạm.

2. Đăng ký tạo user pending, admin duyệt/từ chối và gán role. Chỉ active vào phiên demo. User active có enrollment đúng lớp mới thấy đề được giao. Dùng thông tin hư cấu.

3. Teacher soạn draft bài/preset, preview rồi publish. Student đúng lớp đọc bài, đổi tham số khi chưa chạy, pause/step, lưu snapshot khi hoàn thành; practice trả lời rồi xem lời giải riêng.

4. Teacher giao đề → student mở attempt theo timestamp → tự lưu đã nhập → chốt một lần khi submit hoặc hết giờ → teacher chấm phần thủ công → release → S08 hiện feedback và S12/S15 tính lại. Khi retry giữ câu trả lời; rubric thay đổi không đổi snapshot. Điểm còn chấm hoặc chưa release có nhãn riêng.

5. Admin khóa/chương cảnh báo quan hệ, chặn thao tác gây orphan, giữ lịch sử và ghi lý do khi archive/void. Sai vai trò đi S22, ID thiếu hoặc tài nguyên không hiển thị đi S23. Khi đổi phiên làm sạch ngữ cảnh và tải lại theo user.
