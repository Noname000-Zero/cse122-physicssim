# Nghiệm thu nguyên mẫu PhysicsSim v0.2

24/11/2026 · Windows · Node.js 24.20.0 · Chrome headless qua Playwright. Người chạy kiểm tra: Codex. Bản chạy tại http://127.0.0.1:5180/. Đây là kiểm tra nguyên mẫu trước duyệt, không phải xác nhận nghiệm thu học phần.

| Mã | Kiểm tra đã thực hiện | Kết quả |
|---|---|---|
| P01 | npm.cmd run build; kiểm 23 HTML từ inventory, HTTP cho từng trang và đường dẫn sai | PASS · 23 HTTP 200, đường sai HTTP 404 |
| P02 | Khách mở editor trực tiếp; giáo viên/sinh viên đổi vai trò; sinh viên khác không đọc lượt riêng qua API | PASS · điều hướng 403 và lọc danh sách demo |
| P03 | Giáo viên nhập trắng, thử mock lỗi khi lưu, sửa chế độ và tạo bài mới; sinh viên chưa thấy nháp; giáo viên publish; sinh viên mở và reload | PASS · form giữ input khi lỗi, bài xuất bản được đọc lại |
| P04 | Nhập vận tốc 51 rồi 18 m/s, góc 30°, dùng Enter để chạy, pause, step, reset, chạy hết và bấm lưu hai lần | PASS · chặn 51, thời gian không chạy khi pause, reset về 0; một bản ghi mới |
| P05 | Tải lại lịch sử sinh viên, đổi sang giảng viên lớp, xem và tải lại bảng kết quả | PASS · thấy đúng bài mới, góc 30°, tốc độ 18 m/s, tầm xa 28,63 m |
| P06 | Mock rỗng/lỗi/chậm/Thử lại, hủy rồi xác nhận reset và kiểm khóa ngoài ứng dụng; thử JSON hỏng ở unit test | PASS · trạng thái đúng, giữ input và không xóa namespace khác |
| P07 | npm.cmd test gọi js/physics.js trực tiếp với dữ liệu physics-reference-cases.json; kiểm NaN, Infinity, biên và clock | PASS · 19 bài test, gồm 15 ca vật lý. Thay lịch callback không đổi kết quả, chỉ một frame chờ |
| P08 | S05 ở 375/768/1366, đo scrollWidth, kiểm kết quả dự đoán và thực hiện Run bằng bàn phím | PASS · không tràn trang, cùng kết quả dự đoán; dùng Chrome với reduced motion được bật |
| P09 | FBD thử thiếu, ngược, thừa và đúng; Enter để kiểm tra, đo 4 đầu mũi tên SVG tương ứng | PASS · đối chiếu một tình huống đang trượt phải |
| P10 | So 24 tệp nguồn với MANIFEST và kiểm 23 trạng thái duyệt | PASS · nguồn khớp; màn chưa có bằng chứng đều CHUA_DUYET |

Dữ liệu mới được tạo trong context kiểm thử cô lập, tách khỏi dữ liệu của Hà. Bản lưu dùng snapshot tham số SI, bài học, preset và phiên bản engine. Thông số của ví dụ mẫu trong ảnh khác ví dụ 18 m/s / 30° ở test vì ảnh chụp một lượt mô phỏng mới theo tham số mặc định.

Bằng chứng local: [browser.json](../.test-results/browser.json), [ảnh mô phỏng đã xem](../.test-results/simulation.png), [server.log](../.test-results/server.log). Kiểm thử chạy lại từ [README](../README.md). Một nhãn của bộ chọn hướng lực được sửa sau lần chạy đầu, sau đó đã build và chạy lại toàn bộ bộ Chrome.

## Chưa nghiệm thu sản phẩm

- S05 mới có UI ném xiên. Engine Ohm, khúc xạ và nhiệt có ca tự động, chưa có UI tương tác tương ứng. FBD hiện kiểm loại và hướng bằng form/SVG, chưa có kéo thả và rubric độ lớn.
- Module quản lý câu hỏi/flashcard và chương còn do từng thành viên tự làm. Giao đề/timer/chấm/release, CRUD khác và các màn shell chưa có nghiệm thu. Bảng ca sản phẩm gốc giữ NOT_RUN cho các ca chưa thực hiện trọn vẹn.
- Chưa chạy ngoài Chrome, kiểm toán khả năng tiếp cận toàn bộ, zoom trình duyệt 200% và thiết bị thật.
- Mock dữ liệu và quyền demo ở client. Vẫn cần Figma/Canva chính thức, xác nhận duyệt, tác giả Git/PR và video OBS thật theo hồ sơ.

