# Viện khám phá vật lý · Nghiệm thu v0.6

Khảo sát ngày 26/11/2026, kiểm tra bản phát hành ngày 27/11/2026. Các màn giữ **CHƯA DUYỆT**. Phạm vi nghiệp vụ gốc nằm trong [bảng 23 màn](acceptance-v04.md).

## Khảo sát và thiết kế

| Màn | Quan sát v0.5 | Thay đổi v0.6 |
| --- | --- | --- |
| S01 · Trang chủ | Kết thúc ngay sau bàn thử ném xiên và ba lối tắt. Người xem chưa thấy các bài Nhiệt, Điện, Quang và liên hệ giữa nhà khoa học và hoạt động học. | Tựa Lora trên nền xanh đen, bàn thử quỹ đạo bằng engine, hai hành động chính, sơ đồ riêng cho bốn lĩnh vực, thử thách có số liệu, bộ chân dung và chu trình học. |
| S04 · Học bài | Header sinh viên xuống nhiều hàng trên 375 px. Mục thử lỗi nằm trước bài. Khung làm thí nghiệm bị thẻ lịch sử đẩy xuống dưới. | Header gọn và menu mở theo vai trò. Bài ngà sáng, đặt hoạt động ngay sau phần đọc trên mobile. Chân dung và nguồn nằm phía dưới. Có lưu vị trí đọc, đánh dấu và lối về danh mục. |
| S05 · Phòng thí nghiệm | Người dùng phải cuộn qua nhiều nút để tìm mốc đo, đồ thị và ghi chú. Các preset chủ yếu được nhận biết qua tên nút. | Các lối tắt đến timeline, đồ thị và sổ tay nằm trên vùng mô hình. Preset kèm câu hỏi, giả thiết và giải thích cạnh công thức. Nhãn minh họa tách vₓ, vᵧ, vận tốc và gia tốc. |
| Học liệu, Thư viện, Tiến độ và màn theo vai trò | Danh sách và bảng là phần dẫn chính, khó biết bài nào để mở lại. | Thư viện có bốn khu với thí nghiệm thật, danh mục học có sơ đồ, Tiến độ có Bàn học của tôi và giữ bảng kết quả. Màn quản lý dùng cùng header, biểu mẫu và thứ bậc. |

Bộ ảnh trước/sau nằm trong thư mục bàn giao v0.6 ngoài checkout, với viewport 375×950, 768×950 và 1366×950. Chân dung đóng gói tại assets/portraits. Ibn Sahl có sơ đồ minh họa khúc xạ. [Nguồn ảnh và font](../assets/ATTRIBUTION.txt)

## Cách hoạt động

- Tìm kiếm dùng tiêu đề và mục thực có, nhận từ khóa không dấu. Sau khi vào vai sinh viên, danh sách chỉ lấy bài đã xuất bản trong khóa có ghi danh. Menu mobile dùng Enter và Escape.
- Học tiếp mở mục gần nhất từng tài khoản demo. Thí nghiệm gần đây lấy từ lượt mô phỏng hoặc A/B đã lưu. Dấu yêu thích và trạng thái hướng dẫn dùng bảng tùy chọn trong cùng kho localStorage. Học tiếp từ lượt đã lưu dùng snapshot của lượt.
- Xuất báo cáo tạo một HTML tự chứa có thông số, dự đoán, kết quả tổng hợp, số liệu tại thời điểm đang xem, đồ thị x–y và kết luận. Dùng lệnh in của trình duyệt nếu muốn lưu PDF. Khách có thể xuất báo cáo từ bản thử công khai. Lưu lượt vào Tiến độ yêu cầu bài học trong vai sinh viên.
- Hai module Thành viên phụ 1 và Thành viên phụ 2 giữ ranh giới phân công. Các mô hình Nhiệt, Điện và Quang ở mức thử số liệu với engine sẵn có. 3D và xuất báo cáo đồ thị áp dụng cho ném xiên.

## Kiểm tra

- Chạy kiểm thử Node và build đầy đủ 23 HTML. Đối chiếu các tài nguyên cục bộ, Three.js, phông và nguồn ảnh.
- Chrome kiểm tra tìm kiếm, trạng thái rỗng, tài khoản riêng, yêu thích, học tiếp, hướng dẫn, báo cáo và lưu/phát lại qua dữ liệu tạo trong phiên. Thử lỗi ảnh, lỗi WebGL, giảm chuyển động, bàn phím, thu phóng và khung 375/768/1366 px. Hồi quy engine, cảnh người ném, 2D/3D, timeline, A/B, các lượt lưu, luồng bài đã xuất bản và giao/chấm/công bố.
- build-info.json ghi ID băm từ tài nguyên đã build, với xuống dòng chuẩn hóa. Cùng nội dung build có cùng ID giữa Windows và GitHub Pages. Chân trang hiển thị ID này.
- Dữ liệu học là cục bộ theo trình duyệt và nguồn gốc URL. Kiểm thử bằng Chrome Headless trên Windows, kết xuất WebGL qua ANGLE SwiftShader. Safari/iOS và đo trên GPU vật lý chưa chạy.

Build kiểm tra 0.6.0-537a254e804b. Đạt 32/32 ca Node, trong đó có 15 ca vật lý tham chiếu. Kiểm tra tĩnh xác nhận 23 HTML và 51 tệp. Một lượt đo cảnh người ném ở 1366×950, DPR 1, tốc độ 0,5× ghi 145 lần cập nhật vị trí trong 3,006 giây (khoảng 48 lần/giây) trên Windows, Ryzen 7 6800H và Chrome Headless 158 với SwiftShader. Đây là tần suất cập nhật trạng thái quan sát được.
