# Quyết định thiết kế · v0.1 · Chưa duyệt

- D01. HTML nhiều trang, tên theo inventory. Chọn UI sáng, chữ hệ thống, chốt 1366/375; 768 là mốc kiểm tra, 200% zoom và bàn phím là tiêu chí. Theme tối là tùy chọn ngoài luồng chính.

- D02. Giữ 15 baseline và đề xuất S16/S17/S22/S23. Các màn dùng chung khác vẫn có bản phác để trình quyết định; S01 kiêm trang chính dùng chung. Tabs trong S11 chứa bài, câu hỏi, đề, bài nộp; toàn bộ bước xem và ghi vẫn kiểm được.

- D03. CSS/SVG cho mô phỏng; tính SI trong engine trước ánh xạ pixel. Run dùng đồng hồ, giữ snapshot. Khi đổi tham số trong lúc chạy, dừng và xác nhận lượt mới. FBD cho chọn lực/hướng bằng phím, chấm theo loại/hướng/độ lớn.

- D04. Client chỉ lưu mô phỏng quyền; các vai trò truy cập cùng kho demo có phiên bản, và không coi đáp án trong seed là dữ liệu bí mật. Dùng text an toàn, không chạy nội dung giảng viên nhập.

- D05. Cấm phát hành điểm trước release; đóng/hủy/lưu trữ theo quy tắc bảo toàn lịch sử. Kiểm kê tham chiếu, phiên bản, approval và URL minh chứng lưu trong CSV.

- D06. Mỗi màn có desktop/mobile và phiên bản trạng thái từ [bộ phác](../design/index.html). Đây là SVG local; nhóm xác nhận công cụ đích và trình frame thật để lấy bằng chứng duyệt.

## Physics Studio · 24/11/2026 · Chưa duyệt

- S01 ưu tiên thử ném xiên trực tiếp và liên kết tới ba tính năng. Bản thử chỉ dùng preset công khai, engine và đồ thị SVG thực tế. 3D tải theo yêu cầu trong màn mô phỏng.
- S04 phân biệt nội dung học với câu hỏi dẫn vào thí nghiệm. S05 dùng bảng điều khiển xanh đen, cyan/cam và vùng đọc sáng. Quỹ đạo, mốc và điều khiển phát dùng chung timeline. Chế độ toàn màn hình giữ bảng điều khiển tại chỗ.
- Xem [bản phác hiện hành và ảnh đối chiếu](../design/review/studio/index.html) ở 375, 768 và 1366 px. Các quyết định v0.1 ghi lại bối cảnh trước đó. Phép kiểm và phạm vi nằm trong [báo cáo Studio](acceptance-studio.md).

## Câu hỏi cần chốt khi trình

Owner/tên thật, mã nhóm, hạn nộp, S18–S21, cơ chế cửa sổ đề ngoài chế độ tương đối, quy tắc rubric tổng điểm, nơi lưu/video chia sẻ, repo, board, Figma hoặc Canva.
