# Nghiệm thu nguyên mẫu PhysicsSim v0.4

24/11/2026 · [Bản local](http://127.0.0.1:5180/) · [Hướng dẫn dùng](../README.md). Toàn bộ 23 màn vẫn **CHƯA DUYỆT**. Kết quả dưới đây là kiểm thử local với tài khoản và dữ liệu hư cấu.

## Kết quả đã chạy

| Ca | Trạng thái và bằng chứng |
|---|---|
| Build và HTTP | **PASS**. 23 HTML được build và trả HTTP 200. Route không có trả 404. Kiểm hash SHA-256 cho 24 tệp trong manifest nguồn, tất cả khớp. |
| Logic Node | **PASS**. 30 test, trong đó có 15 ca vật lý chuẩn và 6 ca kiểm tra mới về giao đề, timeout, nộp lặp, rubric, thống kê, phạm vi và lỗi. |
| Tạo và giao đề mới | **PASS**. Xem trước, lưu nháp, sinh viên chưa thấy nháp, giao cho lớp A rồi thấy đúng đề. Node kiểm lớp, thời lượng, điểm, câu hỏi trùng và loại câu chưa hỗ trợ. |
| Làm, reload, nộp | **PASS**. Lượt giữ nguyên câu đã lưu và deadline qua reload. Thử mock lỗi ở lưu và gửi, sửa chế độ rồi phục hồi bản nháp theo tab. Hai tab gửi cùng một lượt, kho chỉ có một bài nộp. |
| Hết giờ và đóng đề | **PASS**. Chrome đưa đồng hồ kiểm thử qua deadline của đề 1 phút, đánh dấu tự nộp đúng mốc từ câu đã lưu. Kiểm chính sách công bố sau khi đóng đề. Node kiểm tự chốt ở lần đọc khi không có tab đang làm và đóng đề chốt lượt còn hoạt động. |
| Phạm vi lớp và tài khoản | **PASS**. Khách/sinh viên vào màn giảng viên bị đưa đến 403. Sinh viên Demo 2 không đọc lượt của Demo 1. Sau khi ghi danh bị vô hiệu trong bản test, danh sách rỗng và mở link trực tiếp trả 404. |
| Chấm và công bố | **PASS**. Đề mới có ba kiểu câu. Hai câu khách quan cho 6,67/10 điểm tạm với tự luận chờ chấm. Giảng viên nhập 6/6 và 2/4 theo rubric, dùng Enter để lưu, reload vẫn có 9,33/10 và nhận xét. Đổi đáp án/rubric trong bản test sau nộp vẫn cho kết quả theo snapshot cũ. Trước công bố sinh viên chưa thấy điểm và nhận xét. |
| Thống kê cùng nguồn | **PASS**. Cột trung bình là — trước công bố, sau công bố là 93,3%. Sinh viên thấy 9,33/10 và nhận xét, giảng viên và quản trị viên đọc cùng hàng thống kê. Một điểm 0 từ lượt thực sự nộp được phân biệt với lượt chưa nộp/chờ chấm. |
| Hồi quy học và mô phỏng | **PASS**. 8 nhóm kiểm luồng xuất bản, làm/lưu, teacher xem, FBD, mock và reset. 7 nhóm kiểm 2D/3D, timeline, A/B, dữ liệu cũ/mới, lưu/phát lại, reduced motion và fallback WebGL. |
| Bàn phím và giao diện | **PASS** trong phạm vi Chrome headless. Xác nhận Enter lưu chấm cùng hồi quy phím mô phỏng/FBD. Kiểm 375/768/1366 px trên soạn đề, làm bài, điểm, chấm, kết quả lớp và dashboard. Ba lượt kiểm thử trình duyệt không ghi page error. Đã rà soát ảnh màn soạn đề ở 375 px và mở ba màn khách qua điều hướng. |
| Môi trường khác và minh chứng | **NOT_RUN**. Safari/Firefox, điện thoại thật, trợ năng chuyên sâu, backend sản xuất và quy trình Figma/Canva, PR, OBS, duyệt của giảng viên. |

Log Chrome mới [luồng v0.4](../.test-results/browser-v04.json), [hồi quy học/FBD](../.test-results/browser.json), [hồi quy 3D/timeline/A/B](../.test-results/browser-v03.json). Kiểm thử sử dụng browser context cô lập và thay câu hỏi/ghi danh trên kho test. Đề nguồn, fixture và dữ liệu trình duyệt của Hà không bị thay đổi bởi test.

## Quy tắc của bản này

- S11 đọc câu đã xuất bản qua hợp đồng câu hỏi và quan hệ khóa/lớp sẵn có. Đề làm được với lựa chọn, đáp số và tự luận. Bài FBD vẫn dùng màn luyện tập. Đề mới chốt snapshot khi giao. Đề mẫu cũ dùng bộ câu hợp lệ tại lần bắt đầu đầu tiên, rồi giữ snapshot.
- Mỗi cặp đề–sinh viên có một lượt với mã, `startedAt` và `deadline` được lưu. Web Locks tuần tự hóa ghi trên Chrome đã kiểm. Tự chốt dùng bản nháp đã ghi trước hạn. Khi mọi tab đều đóng, lượt được chốt ở lần truy cập nghiệp vụ sau, với thời điểm nộp bằng deadline cũ. Đóng đề chốt các lượt đang làm và ngừng nhận lượt mới.
- Câu có trọng số bằng nhau, đáp số dùng khoảng dung sai của fixture, tự luận cần điểm từng tiêu chí. Cả hai chính sách yêu cầu giảng viên bấm công bố. Chính sách sau khi đóng thêm điều kiện đề đã đóng. Thống kê phần trăm chỉ dùng bài thi v0.4 đã công bố. Lịch sử bài tập trong seed vẫn được giữ.
- Bản này dùng localStorage, phiên demo theo tab và đồng hồ thiết bị. Đáp án có trong kho demo và seed tải về client. Mô hình dùng cho rà soát quy trình. Quyền thật, hạn do server xác thực, chấm bảo mật và đồng bộ nhiều thiết bị cần backend.

## Bảng 23 màn

Mọi dòng đều có shell HTML và đã qua kiểm HTTP. Cột cuối ghi phép kiểm nghiệp vụ đã chạy. **NOT_RUN** ở phần chưa có nghiệp vụ hoặc chưa chạy phép kiểm tương ứng.

| Màn / tệp | Giao diện | Nghiệp vụ đang hoạt động | Còn thiếu | Kiểm thử nghiệp vụ |
|---|---|---|---|---|
| S01 · index.html | Trang giới thiệu | Giới thiệu luồng, liên kết chọn vai trò/khóa/thư viện | Hành trình đăng ký sau giới thiệu | PASS mở và đi qua liên kết khóa học |
| S02 · courses.html | Danh sách khóa | Đọc khóa hoạt động | Lọc học kỳ, syllabus, đăng ký | PASS mở và đọc khóa mẫu |
| S03 · sim-library.html | Bảng preset công khai | Đọc preset mẫu | Lọc và chạy thử từ thư viện | PASS mở và đọc danh sách preset |
| S04 · lesson-view.html | Danh mục và nội dung bài | Xem bài xuất bản theo ghi danh, mở mô phỏng | Đánh dấu đã học, quang học từng bước | PASS đọc bài mới và mở mô phỏng |
| S05 · simulation.html | Điều khiển, SVG/3D, đồ thị, số liệu | Ném xiên, tua, A/B, lưu, phát lại | Giao diện mô phỏng điện/nhiệt/quang | PASS hồi quy Chrome |
| S06 · practice.html | Bài tập lực và điểm tích hợp | Kiểm một bài FBD bằng phím | Flashcard, thêm bài và thao tác kéo | PASS FBD; NOT_RUN flashcard |
| S07 · exam-taking.html | Danh sách, form, đồng hồ, trạng thái | Đúng lớp, tự lưu/khôi phục, nộp một lần, tự chốt | Backend, đề dạng FBD | PASS Chrome và Node |
| S08 · my-progress.html | Điểm và lịch sử | Điểm/feedback công bố, lượt thí nghiệm và A/B phát lại | Tiến độ theo chương | PASS điểm và phát lại |
| S09 · lesson-editor.html | Form và danh sách bài | Tạo nháp và xuất bản bài ném xiên | Sửa/đóng bài và tuỳ biến mô phỏng | PASS nháp, xuất bản, đọc |
| S10 · sim-editor.html | Shell | Điều hướng giảng viên | Soạn preset, preview, xuất bản/đóng | NOT_RUN |
| S11 · assignment-manager.html | Form đề, xem trước, danh sách, bài nộp | Lưu/sửa nháp, giao, đóng, chấm và công bố | CRUD câu hỏi/flashcard của thành viên phụ 1, giao bài tập ngoài đề | PASS luồng đề; NOT_RUN CRUD câu hỏi |
| S12 · class-stats.html | Bảng lượt mô phỏng và bảng đề | Điểm chính thức tổng hợp và trạng thái bài theo đề/lớp | Bộ lọc, phân tích độ khó và hỗ trợ cá nhân | PASS thống kê/luồng mô phỏng |
| S13 · admin-users.html | Shell | Điều hướng quản trị | Duyệt, gán vai trò, vô hiệu tài khoản | NOT_RUN |
| S14 · admin-topics.html | Vùng tích hợp chương | Hiển thị vị trí tích hợp module | CRUD và sắp xếp chương của thành viên phụ 2 | NOT_RUN CRUD |
| S15 · admin-dashboard.html | Bảng tổng quan và bảng đề | Đếm dữ liệu local, thống kê điểm cùng nguồn | Cấu hình và báo cáo bổ sung | PASS thống kê đề |
| S16 · login.html | Chọn vai trò demo | Chọn tài khoản, đổi vai trò, reset có xác nhận | Xác thực thật, đăng ký và khôi phục | PASS đổi vai trò/reset |
| S17 · register.html | Shell | Điều hướng chung | Form đăng ký, validation, chờ duyệt | NOT_RUN |
| S18 · forgot-password.html | Shell | Điều hướng chung | Yêu cầu khôi phục demo | NOT_RUN |
| S19 · profile.html | Shell | Điều hướng chung | Đọc/sửa hồ sơ | NOT_RUN |
| S20 · settings.html | Shell | Điều hướng chung | Theme, tuỳ chọn cá nhân | NOT_RUN |
| S21 · notifications.html | Shell | Điều hướng chung | Đọc/lọc/đánh dấu thông báo | NOT_RUN |
| S22 · 403.html | Trang báo sai vai trò | Chuyển đến 403, liên kết về đổi vai | Tuỳ phạm vi duyệt, kiểm liên kết trực tiếp | PASS chuyển hướng sai vai |
| S23 · 404.html | Trang báo không tìm thấy | Trang tài nguyên sai, liên kết về trang chủ | Kiểm riêng thao tác quay lại | PASS route sai và đề ngoài lớp |

Hai module thành viên phụ giữ nguyên phân công và điểm tích hợp. Nhóm cần bổ sung Figma/Canva, xác nhận giảng viên, lịch sử đóng góp và OBS thực tế cho các màn được duyệt.
