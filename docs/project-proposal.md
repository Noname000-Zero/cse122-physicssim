# PhysicsSim · Hồ sơ yêu cầu CSE122

Bản chuẩn bị v0.1 · 24/11/2026 · CHƯA DUYỆT. Đề gốc là nguồn ưu tiên tại [TaiLieu/00_DeGoc/DE_BAI_GOC.txt](../TaiLieu/00_DeGoc/DE_BAI_GOC.txt). Danh mục chuẩn ở [requirements.json](../TaiLieu/01_YeuCau/requirements.json). Làm việc tại gói đã giải nén trong BaiTapBig; đường dẫn DuLieu trong README nguồn là đường dẫn đề xuất.

## Vấn đề và kết quả mong đợi

P1 khó hình dung chuyển động và hiện tượng → mô phỏng động với tham số, số liệu và giả thiết. P2 sai biểu đồ lực → vẽ vectơ, thao tác bằng phím và phản hồi theo rubric. P3 thiếu thiết bị → thí nghiệm ảo, ghi lại tham số và kết quả. P4 giao bài/chấm rời rạc → một luồng từ giao đến phản hồi và thống kê từ cùng bản ghi.

Bốn vai trò gồm khách xem công khai; sinh viên học, chạy, làm và xem tiến độ; giảng viên soạn, giao và chấm trong lớp được phân công; quản trị viên duyệt tài khoản, quản lý khóa/chương và cấu hình.

## Phạm vi trình duyệt

Bắt buộc theo đề gồm 15 HTML nền tảng, đi đủ luồng, CRUD có lưu dữ liệu mock, responsive và ba phương pháp dạy gồm mô phỏng động, FBD tương tác, flashcard kèm trắc nghiệm. Đề xuất giữ S16/S17/S22/S23 để vào vai trò, xét duyệt đăng ký và xử lý điều hướng lỗi. Đề xuất hoãn S18–S21 nếu giảng viên chấp thuận; hậu luồng xem phản hồi đi trực tiếp qua S08. Quang từng bước thuộc S04, không cần tệp HTML riêng. Nêu rõ AI tùy chọn và thang điểm 30/25/30/15 là gợi ý.

| ID | Vai trò | Tệp | Owner gợi ý | Phạm vi | Tên OBS dự kiến |
|---|---|---|---|---|---|
| S01 | guest | index.html | Thành viên chính | Bắt buộc theo đề | CHINH-01-index.mp4 |
| S02 | guest | courses.html | Thành viên chính | Bắt buộc theo đề | CHINH-02-courses.mp4 |
| S03 | guest | sim-library.html | Thành viên chính | Bắt buộc theo đề | CHINH-03-sim-library.mp4 |
| S04 | student | lesson-view.html | Thành viên chính | Bắt buộc theo đề | CHINH-04-lesson-view.mp4 |
| S05 | student | simulation.html | Thành viên chính | Bắt buộc theo đề | CHINH-05-simulation.mp4 |
| S06 | student | practice.html | Thành viên chính | Bắt buộc theo đề | CHINH-06-practice.mp4 |
| S07 | student | exam-taking.html | Thành viên chính | Bắt buộc theo đề | CHINH-07-exam-taking.mp4 |
| S08 | student | my-progress.html | Thành viên chính | Bắt buộc theo đề | CHINH-08-my-progress.mp4 |
| S09 | teacher | lesson-editor.html | Thành viên chính | Bắt buộc theo đề | CHINH-09-lesson-editor.mp4 |
| S10 | teacher | sim-editor.html | Thành viên chính | Bắt buộc theo đề | CHINH-10-sim-editor.mp4 |
| S11 | teacher | assignment-manager.html | Thành viên chính | Bắt buộc theo đề | CHINH-11-assignment-manager.mp4 |
| S12 | teacher | class-stats.html | Thành viên chính | Bắt buộc theo đề | CHINH-12-class-stats.mp4 |
| S13 | admin | admin-users.html | Thành viên chính | Bắt buộc theo đề | CHINH-13-admin-users.mp4 |
| S14 | admin | admin-topics.html | Thành viên phụ 2 | Bắt buộc theo đề | PHU2-01-admin-topics.mp4 |
| S15 | admin | admin-dashboard.html | Thành viên chính | Bắt buộc theo đề | CHINH-14-admin-dashboard.mp4 |
| S16 | shared | login.html | Thành viên chính | Đề xuất giữ cho luồng đầu–cuối | CHINH-15-login.mp4 |
| S17 | guest | register.html | Thành viên chính | Đề xuất giữ cho luồng đầu–cuối | CHINH-16-register.mp4 |
| S18 | shared | forgot-password.html | Thành viên chính | Đề xuất hoãn, trình giảng viên quyết định | CHINH-17-forgot-password.mp4 |
| S19 | authenticated | profile.html | Thành viên chính | Đề xuất hoãn, trình giảng viên quyết định | CHINH-18-profile.mp4 |
| S20 | authenticated | settings.html | Thành viên chính | Đề xuất hoãn, trình giảng viên quyết định | CHINH-19-settings.mp4 |
| S21 | authenticated | notifications.html | Thành viên chính | Đề xuất hoãn, trình giảng viên quyết định | CHINH-20-notifications.mp4 |
| S22 | shared | 403.html | Thành viên chính | Đề xuất giữ cho luồng đầu–cuối | CHINH-21-403.mp4 |
| S23 | shared | 404.html | Thành viên chính | Đề xuất giữ cho luồng đầu–cuối | CHINH-22-404.mp4 |

## Cổng sang triển khai

Nhóm đối chiếu owner và phần ứng viên, hoàn thiện frame tại Figma/Canva, trình giảng viên danh sách + luồng + bản desktop/mobile + trạng thái. Khi có phản hồi, ghi phiên bản, màn được duyệt, người duyệt, ngày và căn cứ. Chưa xác nhận mã nhóm, tên thành viên, deadline, repo, board hoặc URL minh chứng. Bắt đầu sản phẩm chính thức sau khi có bằng chứng duyệt.

## Điều hướng hồ sơ

[Luồng](user-flows.md) · [Mô hình dữ liệu](data-model.md) · [Quyết định thiết kế](design-decisions.md) · [Phân công](team-assignment.md) · [Nghiệm thu](test-plan.md) · [Danh mục frame](../design/index.html) · [Truy vết yêu cầu](requirement-traceability.csv)


## Cập nhật v0.2

Người dùng cho phép nguyên mẫu local. [Phân công hiện hành](team-assignment.md) và [checklist](implementation-checklist.md) áp dụng theo quyết định mới. Cổng viết sản phẩm chính thức và phê duyệt giữ theo đề.
