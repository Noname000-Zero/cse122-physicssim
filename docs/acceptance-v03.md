# Nghiệm thu nguyên mẫu PhysicsSim v0.3

Ngày 24/11/2026. Prototype local tại http://127.0.0.1:5180/. Tất cả màn thiếu bằng chứng tiếp tục CHƯA DUYỆT.

| Hạng mục | Bằng chứng chạy thực tế |
|---|---|
| Build và hồi quy | 23 HTML trả HTTP 200. Đường sai HTTP 404, khách vào trang giáo viên bị chặn. Tạo bài mới, publish, sinh viên đọc/chạy/lưu một lượt, giảng viên xem lại sau reload. |
| Số liệu vật lý | 24 bài Node test đạt, gồm 15 ca physics-reference-cases qua engine hiện hành. Đổi lịch callback/tốc độ phát, tua và đổi hiển thị không thay đổi vị trí tại cùng thời gian vật lý. |
| Đồng bộ timeline | Kiểm tại t = 0,73 s. So tọa độ số của vật với mô hình, vị trí pixel của hai đồ thị SVG, số liệu trong bảng và thông tin tọa độ đưa vào cảnh Three.js. Kiểm thêm Home/ArrowRight và đổi tốc độ phát. |
| A/B | 30° và 60° cùng 20 m/s, y₀ = 0 m, g = 9,8 m/s², không lực cản cho cùng tầm xa 35,35 m; A bay khoảng 2,04 s, B 3,53 s. Tại t = 2,50 s A giữ ở điểm rơi, B tiếp tục bay. Lưu ghi chú, reload và phát lại thành công. |
| Lượt cũ và mới | Lượt mẫu cũ thiếu lessonId phát lại được. Unit test giả lập thiếu engineVersion dùng preset đã biết, giữ nguyên dữ liệu; phiên bản lạ báo lỗi. Lượt mới và phiên A/B đọc lại từ snapshot, phiên A/B chỉ thấy trong lịch sử của người lưu. |
| 3D và fallback | Kiểm tra tải theo yêu cầu, góc nhìn định sẵn, zoom, camera reset, công tắc vectơ, ba vòng 2D → 3D → 2D, WebGL context cũ đã mất. Ép getContext(webgl2) trả null để kiểm fallback và giữ chính xác t. |
| Giao diện | Chrome 375/768/1366 px, reduced motion, tua bàn phím, Enter chạy hoặc kiểm FBD. Chưa kiểm Safari, GPU phần cứng, thiết bị di động thật hoặc kiểm toán trợ năng đầy đủ. |

Vật lý nằm trong projectile-lab.js dựa trên physics.js. Clock duy nhất gọi render theo thời gian vật lý. SVG và Three.js nhận cùng dữ liệu điểm, chỉ đổi cách chiếu. Cảnh 3D dùng z = 0 cho quỹ đạo, vật và vectơ. Canvas dùng WebGL 2, event resize/camera và không tạo vòng lặp riêng. Three.js khóa 0.180.0. [Tài liệu Three.js](https://threejs.org/docs/)

## Đo hiệu năng

Phép đo ghi số lô cập nhật dữ liệu live trong khoảng 1,8 giây mỗi chế độ và khoảng giữa các callback requestAnimationFrame. Đây là nhịp ghi nhận trong một lượt chạy headless, không phải đo tốc độ xuất hình GPU hay cam kết FPS khi dùng máy thật.


Windows 10.0.26300, AMD Ryzen 7 6800H with Radeon Graphics, 16 luồng logic. Chrome 158.0.8127.37 headless, 1366×950, DPR 1, phát 0,25×. WebGL renderer: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver).

| Chế độ | Cửa sổ đo | Lượt cập nhật | Cập nhật/giây quan sát | rAF trung vị | rAF p95 |
|---|---:|---:|---:|---:|---:|
| 2D | 1824 ms | 43 | 23.6 | 42.4 ms | 66.7 ms |
| 3D | 1843 ms | 52 | 28.2 | 36.4 ms | 54.6 ms |


Bằng chứng: [browser v0.3](../.test-results/browser-v03.json), [hồi quy v0.2](../.test-results/browser.json), [ảnh 3D](../.test-results/v03-3d.png), [ảnh A/B](../.test-results/v03-ab.png). Các ảnh ghi giao diện nguyên mẫu, không phải video hoặc minh chứng giảng viên. Kiểm thử dùng context riêng, không ghi vào kho Chrome người dùng.

## Phần còn lại

Hai module câu hỏi/flashcard và chương do các thành viên phụ phụ trách. Giao đề, tính giờ làm đề, chấm và công bố điểm vẫn trong backlog. 23 tệp HTML bao gồm khung cho màn ngoài luồng đã triển khai. Figma/Canva chính thức, xác nhận giảng viên, Git/PR và OBS thật vẫn cần nhóm bổ sung.
