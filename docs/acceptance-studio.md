# Rà soát thiết kế Physics Studio

24/11/2026 · [Website local](http://127.0.0.1:5180/) · [Bản phác và bộ ảnh đối chiếu](../design/review/studio/index.html). Bản chụp trước dùng build thực tế 0.4.0 khi mở nhiệm vụ. Các màn giữ trạng thái **CHƯA DUYỆT**.

## Khảo sát trên bản trước chỉnh

Chrome mở trang chủ ở vai trò Khách, mở chi tiết bài ném xiên và mô phỏng ở vai trò Sinh viên Demo 1. Ảnh toàn trang dùng cùng chiều rộng 375, 768, 1366 px, cùng chiều cao viewport 950 px và cùng dữ liệu mẫu.

| Màn | Vấn đề thấy trên ảnh trước | Điều chỉnh |
|---|---|---|
| Trang chủ | Tiêu đề “Trang chủ” và cụm thử mock chiếm ưu tiên trước câu hỏi chính. Hình parabol tĩnh trông giống đồ thị có thể thao tác. Ba thẻ mô tả vai trò lặp kiểu trình bày và thiếu đường vào tính năng. Nền xanh và chữ cỡ gần nhau làm lu mờ CTA. | Một hero hai phần tách câu hỏi/CTA và dụng cụ đo. Đồ thị lấy từ engine, góc điều chỉnh bằng thanh trượt, chỉ số có đơn vị và nút Chạy lại. Dải liên kết dẫn thẳng đến 3D, timeline và A/B. |
| Học bài | Tiêu đề trang chung lớn hơn tên bài. Mục tiêu, dự đoán và CTA cùng nằm trong một mảng nội dung nên khó nhìn ra bước thực hành. Màn rộng có dòng dài, màn hẹp vẫn tốn chỗ cho phần mock. | Dùng tên bài làm tiêu đề chính, giới hạn độ dài dòng, tách nội dung/mục tiêu và phần dự đoán có CTA. Bố cục hẹp đặt hai vùng theo thứ tự đọc. |
| Mô phỏng | Thiết lập và timeline kéo dài trước khi thấy vật. Ở 375 px, mô hình nằm dưới nhiều nhóm điều khiển. Ở 768/1366 px, quỹ đạo và đồ thị thời gian có vai trò thị giác gần như ngang nhau. 3D đứng xa A/B và các chỉ số bị chia ra cuối trang. | Quỹ đạo đứng đầu, gom 2D/3D, A/B và toàn màn hình ở cùng thanh. Timeline và vị trí x/y kề mô hình. Thiết lập và dự báo cả lượt nằm ở cột bên trên desktop, nối tiếp mô hình trên mobile. Đồ thị y–t và bảng có nền sáng, số canh theo chữ số, phần bảng được cuộn riêng ở màn hẹp. |

## Hệ thống giao diện

- Vùng thí nghiệm dùng xanh đen `#091725`, cyan `#63E9EE` cho điều khiển chính và lượt A, cam `#FFB375` cho điểm nhấn và lượt B. Lượt B còn dùng nét đứt để phân biệt bằng hình dạng.
- Shell dùng chung typography Segoe UI Variable với phông hệ thống dự phòng, cùng spacing, button, focus ring, điều hướng, trường nhập và hàng bảng. Khu vực đọc dùng nền `#EEF3F6` và chữ đậm tối. Dải khám phá trang chủ và bàn thí nghiệm là hai mẫu bố cục riêng với chức năng tương ứng.
- Trang chủ dùng cùng engine, clock và renderer SVG. WebGL chỉ tải khi mở 3D. Khách vào bản thử công khai ngay từ trang chủ. Các URL bài học và lịch sử vẫn kiểm vai trò, còn bản thử công khai không ghi lượt vào kho sinh viên. Khi bật giảm chuyển động, bản thử trang chủ hiển thị điểm chạm đất ngay khi người dùng bấm Chạy lại.
- Toàn màn hình dùng API trình duyệt khi có. Hộp thoại thay thế giữ bảng điều khiển, thoát được bằng Esc và trả focus. 2D, 3D và timeline giữ cùng thời điểm ngay cả khi đổi kích thước hoặc chế độ xem.
- Bản phác hiện hành nằm cùng bộ ảnh. Các SVG v0.1 vẫn mở được để đối chiếu. Figma/Canva và phê duyệt của giảng viên vẫn chờ nhóm.

## Kiểm thử

| Phạm vi | Kết quả |
|---|---|
| Build và Node | Production build tạo đủ 23 HTML. 30 test Node đạt, gồm 15 ca vật lý tham chiếu. |
| Physics Studio | 5 nhóm Chrome. Góc ném và bàn phím, tầm xa từ engine, CTA giữ góc, cả ba liên kết mở đúng tính năng, chế độ toàn màn hình và Esc, reduced motion, quyền truy cập qua URL và tương phản CSS chọn mẫu. |
| Hồi quy đang hoạt động | 8 nhóm Chrome cho xuất bản bài, học, chạy/lưu, teacher xem và FBD. 7 nhóm cho 2D/3D, timeline, A/B, chuyển chế độ, cả lượt cũ/mới và fallback. 6 nhóm cho đề mới, làm bài, nộp, chấm, công bố và thống kê. |
| Ảnh và responsive | Chụp trước/sau S01, S04, S05 ở 375/768/1366 px. Kiểm tra không có cuộn ngang cấp trang, bảng dài có khung cuộn riêng. Xem các bố cục và trạng thái trên Chrome với dữ liệu demo, gồm ảnh trạng thái 3D và A/B. |
| NOT_RUN | Safari, Firefox, điện thoại vật lý, đọc màn hình, kiểm toán WCAG toàn site và hiệu năng GPU phần cứng. |

Kết quả chi tiết [Studio](../.test-results/browser-studio.json), [học/FBD](../.test-results/browser.json), [3D/timeline/A/B](../.test-results/browser-v03.json) và [đề kiểm tra](../.test-results/browser-v04.json). Các test dùng context riêng và dữ liệu hư cấu. Phạm vi nghiệp vụ có thể tra lại ở [bảng 23 màn v0.4](acceptance-v04.md).
