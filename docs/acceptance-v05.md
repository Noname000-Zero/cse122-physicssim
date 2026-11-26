# PhysicsSim v0.5 · Rà soát ngày 26/11/2026

S01 (trang chủ), S04 (đọc bài) và S05 (mô phỏng) tiếp tục ở trạng thái **CHƯA DUYỆT**. Xem [bảng 23 màn](acceptance-v04.md) cho phạm vi nghiệp vụ còn lại.

## Thay đổi

- S01 dùng câu dẫn “Từ câu hỏi đến khám phá” và đường dẫn vào cảnh người ném. Phòng thí nghiệm giữ lưới tọa độ, vectơ và nhãn SI trên nền tối. Bài đọc và sổ tay có nền sáng. Trên S05, phương trình dùng đúng tham số của lượt ném.
- S04 gắn Galileo với ném xiên, Newton với bài vẽ lực, Joule với nhiệt lượng, Ohm với đo dòng điện, Ibn Sahl và Snell với góc khúc xạ. Ba phép thử nhỏ dùng engine hiện có. Mỗi thẻ dẫn đến nguồn lịch sử và trang ghi quyền của chân dung. Các tệp JPG chỉ là bản tối ưu của ảnh Public Domain hoặc CC0. Ibn Sahl hiển thị chữ cái. Tên nguồn, tác giả ảnh và liên kết nằm ở [js/history.js](../js/history.js).
- S05 có cảnh bằng hình học Three.js với khớp vai, khuỷu và cổ tay, vạch mét, mặt đất và vòng tiếp đất. Cận cảnh theo dõi tay và vùng thả bóng. Góc ngang, từ trên, toàn cảnh, đặt lại camera và ẩn/hiện nhân vật dùng cùng cảnh. Mô hình vẫn phẳng (z = 0). Từ −1,10 s đến trước 0 s là động tác ném, số liệu vật lý và vạch thời điểm trên đồ thị bắt đầu ở 0 s. Tại 0 s, tâm bóng ở x = 0, y = 1,65 m đúng preset, sau đó quỹ đạo do engine ném xiên xác định. Timeline luôn lấy mẫu theo thời gian kể cả khi tua ngược. Mốc chuẩn có y₀ = 0 m. Chế độ A/B giữ bộ tham số đang nhập; nút preset 30°/60° vẫn đặt hai lượt cùng vận tốc, độ cao và điều kiện.
- Sổ tay ghi dự đoán và nhận xét vào bản ghi kết quả/lượt A/B đang có, lưu với snapshot khi chạm đất. Lượt sinh viên có cảnh người ném mở lại được với timeline tương ứng. Lượt cũ dùng logic phát lại trước đây. Bản khách để thử và bản kết quả có lưu đều dùng dữ liệu hư cấu, theo từng origin và hồ sơ trình duyệt. Mã phát hành hiển thị ở chân trang.

## Kiểm tra đã chạy

| Hạng mục | Kết quả |
| --- | --- |
| Node | 32/32 đạt, gồm 15 ca tham chiếu vật lý, kiểm chứng thả bóng và đồng hồ có khoảng chuẩn bị. |
| Production build | 23 HTML và 41 tài nguyên, gồm các ảnh chân dung, scene module, dữ liệu mẫu và Three.js. |
| Chrome hồi quy | Các suite browser, browser-v03, browser-v04 và browser-studio đạt. Có dữ liệu mới cho luồng giảng viên xuất bản bài → sinh viên chạy/lưu → giảng viên xem; giao đề → nộp → chấm → công bố → xem kết quả. Có kiểm tra 2D/3D, tua, A/B, lượt cũ/mới, bố cục 375/768/1366 px, bàn phím, giảm chuyển động và ép fallback WebGL. |
| Cảnh người ném | Chrome kiểm tra bốn pha, thời điểm thả đúng, điểm đo khớp engine/2D/3D/số liệu, pause và tốc độ, camera/ẩn hiện, đổi mode và giải phóng context. Đã đọc năm thẻ, tải ảnh, chạy các phép thử trong bài và lưu/phát lại sổ tay bằng dữ liệu mới. |
| Đo hoạt động | Chrome Headless 158.0.8127.37, ANGLE SwiftShader, AMD Ryzen 7 6800H, Windows, 1366×950 px, DPR 1, tốc độ phát 0,5×. Trong một mẫu 3,62 s có 113 lần cập nhật vị trí, khoảng 31,2 lần/s. Khoảng cách mẫu giữa các callback requestAnimationFrame có trung vị 30,4 ms, p95 48,6 ms. Đây là số lần cập nhật trạng thái quan sát được. |

Cảnh khớp hình học được căn chỉnh cho preset 1,65 m. Cận cảnh ưu tiên vùng tay; dùng Toàn cảnh để theo dõi toàn bộ đường bay. Kiểm tra dựng hình trên GPU vật lý và Safari/iOS: NOT_RUN. Hai module câu hỏi/flashcard và quản lý chương vẫn theo phân công. Xác nhận giảng viên, Figma/Canva và minh chứng sinh viên thực hiện còn chờ nguồn thật.
