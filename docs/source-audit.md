# Kiểm tra nguồn và ca tham chiếu · 24/11/2026

Căn cứ: TaiLieu/00_DeGoc, 03_DuLieu và 04_KienThuc của gói. SHA-256 của đề gốc: fc249b6fbabc2eb8c7d5bce846bf91353770cb3d0ac7607bcf3a3249664c3d79.

## Seed

Đọc JSON schemaVersion 1; 15 bảng ID; kiểm 177 tham chiếu. Số bản ghi: users 9; courses 1; chapters 4; lessons 8; simulations 5; assignments 8; questions 12; exams 5; submissions 8; classes 1; enrollments 5; simulationRuns 1; progress 1; flashcards 9; notifications 1.

Không phát hiện khóa ngoại treo. Ba liên kết không đối xứng là trường hợp dùng lại preset: l3 dùng sim-forces (bài chính l2), l6 dùng sim-ohm (l5), l8 dùng sim-refraction (l7). Ghi rõ hai ý nghĩa quan hệ ở data-model.md; nhóm rà lại trước code.

Seed chỉ có một bài nộp in_progress (sub-4, assignment a4). Chưa có fixture đề kiểm tra đang chạy để kiểm dueAt/reload/hết giờ; T09 phải tạo attempt mới và xác minh timestamp.

## Tính đối chiếu độc lập, chưa chạy engine ứng dụng

| Ca | Mô hình | Kết quả | Giá trị kiểm |
|---|---|---|---|
| PHY-T01 | projectile-v1 | Khớp | range=40.816326531, maxHeight=10.204081633, timeOfFlight=2.886150127 |
| PHY-T02 | projectile-v1 | Khớp | range=10, maxHeight=5, timeOfFlight=1 |
| PHY-T03 | projectile-v1 | Khớp | range=0, maxHeight=0, timeOfFlight=0 |
| PHY-T04 | projectile-v1 | Khớp | range=0, maxHeight=20.408163265, timeOfFlight=4.081632653 |
| PHY-T05 | forces-horizontal-v1 | Khớp | normal=19.6, frictionMagnitude=3.92, ax=3.04 |
| PHY-T06 | ohm-v1 | Khớp | current=2, power=24 |
| PHY-T07 | ohm-v1 | Khớp | current=0, power=0 |
| PHY-T08 | refraction-v1 | Khớp | totalInternalReflection=false, refractionDeg=19.471220634, criticalDeg=null |
| PHY-T09 | refraction-v1 | Khớp | totalInternalReflection=true, refractionDeg=null, criticalDeg=41.810314896 |
| PHY-T10 | refraction-v1 | Khớp | totalInternalReflection=false, refractionDeg=30, criticalDeg=null |
| PHY-T11 | calorimetry-v1 | Khớp | deltaTemperature=10, finalTemperature=30 |
| PHY-T12 | ohm-v1 | Khớp | VALIDATION_RESISTANCE_POSITIVE |
| PHY-T13 | projectile-v1 | Khớp | VALIDATION_GRAVITY_POSITIVE |
| PHY-T14 | calorimetry-v1 | Khớp | VALIDATION_MASS_POSITIVE |
| PHY-T15 | refraction-v1 | Khớp | VALIDATION_REFRACTIVE_INDEX |

Bounds được so với TaiLieu/04_KienThuc/KIEN_THUC_VA_MO_PHONG.md. Quyết định còn mở: ngưỡng góc FBD, preset nhiệt và chính sách nhập/lưu attempt hết hạn. Các bài test sản phẩm vẫn NOT_RUN.

## Kiểm tra hồ sơ v0.1

- Khớp kích thước và SHA-256 của cả 24 tệp liệt kê trong MANIFEST.json, gồm đề gốc.
- Bảng màn có 23 ID duy nhất (15 nền tảng, 8 ứng viên), có owner, CRUD, trạng thái, 2 frame và tên OBS dự kiến. Tất cả CHUA_DUYET. Truy vết đủ 29 yêu cầu, 20 ca sản phẩm NOT_RUN và 23 mục OBS chưa quay.
- Chrome headless mở trang xem local ở 375 và 1366 px. Decode thành công đủ 46 SVG ở cả hai viewport, bảng trạng thái mở được, trang không tràn ngang. Đã sửa nhãn dài trên mobile; hộp giới hạn chữ của 46 SVG không vượt khung theo phép đo.
- Phép kiểm này chỉ ghi nhận chất lượng hồ sơ và bản phác, không phải nghiệm thu sản phẩm, duyệt giảng viên hay kiểm tra qua Figma/Canva.
