# Nghiệm thu PhysicsSim v0.7 · Bốn phòng thí nghiệm

Các giao diện vẫn **CHƯA DUYỆT**. Phạm vi lấy từ đề gốc mục 8 và 11 và yêu cầu bổ sung của nhóm. Phòng thí nghiệm chạy trên simulation.html với tham số lab. Nội dung chương và ngân hàng câu hỏi giữ ranh giới phân công.

## Kiểm kê trước khi mở rộng từ v0.6

| Phòng | Engine cũ | UI tương tác | Mô hình trước | Kiểm tra trước |
| --- | --- | --- | --- | --- |
| Lực/Newton | forces-horizontal-v1, trạng thái đã trượt sang phải | FBD chọn hướng | Sơ đồ lực SVG ở bài FBD, chưa có khối chạy 3D | PHY-T05, các ca FBD chọn thiếu, sai và đúng bằng bàn phím |
| Điện Ohm | ohm-v1 | Biểu mẫu điện áp/điện trở và kết quả | Sơ đồ minh họa tĩnh, chưa có mạch tương tác 2D/3D | PHY-T06, PHY-T07, PHY-T12, ca nhập mẫu bài Điện |
| Quang | refraction-v1 | Biểu mẫu n₁, n₂, góc tới | Minh họa khúc xạ tĩnh, chưa có đường tia theo kết quả 2D/3D | PHY-T08–10, PHY-T15, ca biểu mẫu khúc xạ |
| Nhiệt | calorimetry-v1 | Biểu mẫu khối lượng và Q | Minh họa bình/nhiệt kế tĩnh, chưa có mô hình theo số liệu 2D/3D | PHY-T11, PHY-T14, ca biểu mẫu nhiệt lượng |

## Phòng đã triển khai

- Lực dùng horizontal-motion-v2 trên cùng nền tính lực trượt của engine cũ. Vật nghỉ có ma sát tự cân bằng dưới ngưỡng, chuyển sang trượt khi vượt ngưỡng và dừng ở vận tốc 0 khi bị hãm. Một clock điều khiển phát/tạm dừng, lấy mẫu mỗi 0,25 s trong 3 s. FBD đọc đúng bộ tham số và bước đang xem. Mũi tên diễn tả phương, chiều và độ lớn minh họa.
- Ohm dùng dc-single-v1 bọc ohm-v1, với nguồn DC lý tưởng, công tắc, ampe kế nối tiếp và vôn kế mắc hai đầu điện trở. Công tắc mở cho I = 0, U trên R = 0. Có đồ thị I–U ở R cố định và I–R ở U cố định, mũi tên biểu thị dòng điện quy ước.
- Quang dùng refraction-v1, các bước từ tia tới, pháp tuyến, phản xạ, khúc xạ đến đối chiếu. Góc đo từ pháp tuyến. Vượt góc giới hạn thì bảng và mô hình đều bỏ tia truyền qua. Bề dày/độ sáng của tia dùng để phân biệt; chưa có hệ số Fresnel.
- Nhiệt dùng calorimetry-v1. Làm nóng vật với nhiệt dung riêng không đổi, không thất thoát, không chuyển pha. Thanh tiến biểu diễn phần Q đã cấp theo bước 5%. Dự đoán vượt 95 °C bị chặn. Chưa mô hình hóa thời gian hoặc công suất gia nhiệt.

Một snapshot lưu ID phòng, bài và tài khoản, engineVersion, tham số, bước, số đo, dự đoán và kết luận trong simulationRuns của store hiện có. Tiến độ mở lại đúng bộ tham số và bước. Bản thử công khai không ghi lượt của tài khoản. Tệp cache và minh chứng Chrome được lưu ngoài mã nguồn. Chọn 3D mới nạp Three.js. Khi đổi về 2D hoặc rời trang, renderer giải phóng tài nguyên WebGL; khi WebGL lỗi, giao diện dùng kết quả tương đương ở 2D.

## Đối chiếu mô hình

Kiểm thử Node gồm 15 ca tham chiếu và 5 ca biên mới về ngưỡng trượt, lực hãm, công tắc và điện trở, góc giới hạn, giới hạn nhiệt. Kiểm tra dựng hình dùng Chrome trên Windows, ANGLE SwiftShader. Các phép kiểm WebGL, bàn phím và vòng đời được chạy qua browser-rooms.mjs. Ảnh và video minh chứng được lưu trong PhysicsSim_BanGiao/v0.7. Mô phỏng mạch điện, quang và nhiệt dùng lần lượt giả thiết linh kiện lý tưởng, quang hình học, và nhiệt dung không đổi. Safari/iOS và GPU vật lý chưa kiểm tra.
