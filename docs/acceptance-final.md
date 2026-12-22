# Bàn giao nguyên mẫu cuối kỳ CSE122 PhysicsSim

Ngày 21/12/2026. Nguồn chính là checkout PhysicsSim_Public, nhánh feat/cse122-complete-workflows, commit nền 88a85d5. Bản chạy local dùng quản lý HaLocalWeb trên 127.0.0.1:5180. Build hiện hành 0.7.0-4f7d7a1fa01e (kiểm lại ngày 22/12/2026). Các màn giữ trạng thái CHƯA DUYỆT.

## Căn cứ và phạm vi

- Đối chiếu đề gốc tại TaiLieu/PhysicsSim_Package/TaiLieu/00_DeGoc/DE_BAI_GOC.txt (kho nguồn bên ngoài checkout), nhất là mục 8–11 và 22, bản trích TaiLieu/01_YeuCau/requirements.json, [inventory](screen-list.csv), [bàn giao trước](team-onboarding.md) và [nghiệm thu v0.7](acceptance-v07.md).
- Kiểm kê đầu phiên: năm phòng 2D/3D, lịch sử, timeline và A/B, giao đề/chấm/công bố có mã và kiểm thử. Nhánh nháp có service quản trị, đăng ký và biên tập nhưng chưa chứng minh đầu–cuối. Soạn bài còn hardcode ném xiên, S10 chưa có handler, S06/S11 còn vùng tích hợp flashcard/câu hỏi.
- Hà quyết định tiếp tục phần còn lại trong phiên này. Codex triển khai và kiểm thử tiếp. Quyền và lịch sử Git của các thành viên được giữ theo hồ sơ trước. Minh chứng tự làm, review và phê duyệt cần ghi nhận theo thực tế.

## Thay đổi và cách kiểm chứng

1. S09/S10 dùng model/service chung. Tạo preset, đặt mặc định và khoảng, xem kết quả tính trước, kích hoạt, sửa, đóng hoặc lưu trữ. Soạn bài, công thức, ví dụ, mục tiêu và nguồn, chọn nhiều preset hoạt động rồi xem trước, lưu nháp, xuất bản/đóng. Kiểm tra preset đang liên kết. S04 nối theo engine và ID preset thật. S03 liệt kê preset công khai mới. Lượt lưu dùng snapshot ngay cả khi preset đổi.
2. S11 có liên kết quản lý ngân hàng câu hỏi và flashcard. CRUD theo khóa được phân công, loại lựa chọn, số, tự luận (rubric). Flashcard lưu trữ có giữ ID. S06 lọc theo bài, lật thẻ bằng bàn phím, trắc nghiệm lựa chọn/số cùng giải thích. FBD và bộ chấm thi hiện có vẫn dùng chung kho.
3. S05 thêm độ cao ban đầu và g vào nhóm tham số A/B. Preset người ném tiếp tục mô phỏng động tác trước khi thả, t vật lý bắt đầu ở 0, điểm thả y₀ = 1,65 m với preset người ném. Khi đổi độ cao khỏi 1,65 m thì chuyển sang cảnh quỹ đạo thông thường. Engine dùng x = v₀cosθ·t, y = y₀ + v₀sinθ·t − gt²/2, t_hit = (v_y + √(v_y² + 2gy₀))/g. Gió/lực cản bằng 0, z = 0. Timeline, SVG, 3D và bảng dùng cùng kết quả. Tua trước thả phục vụ minh họa động tác.
4. S02 có khóa, syllabus, lọc học kỳ, ghi danh hoặc chuyển đăng ký. S04 đánh dấu đã học, S08 thống kê số bài đã học theo chương. S12 tổng hợp theo câu hỏi và học viên từ bài nộp chính thức, ngưỡng demo dưới 50% trung bình. S14 sắp xếp chương và bài. S15 bổ sung số preset hoạt động từ dữ liệu.
5. S16–S21 có chọn tài khoản demo, đăng ký/hàng chờ duyệt, khôi phục yêu cầu, hồ sơ/cài đặt/thông báo. Dữ liệu theo origin và tài khoản hư cấu.

## Kiểm thử và giới hạn

- Node.js v24.20.0: 42/42 ca đạt, gồm 15 ca chuẩn PHY, kiểm trường hợp biên, lưu/replay, đề và deadline, kiểm quyền, snapshot, preset Ohm mới, câu hỏi/flashcard mới, quản trị thứ tự chương, điểm 0 và độ cao ban đầu.
- Kiểm tra cú pháp toàn bộ js/*.js và module con đạt. Build và verify-dist đạt, 23 HTML và 56 tệp/tài nguyên. Kiểm tra HTTP 23 trang 200.
- Chrome headless: bản 0.7.0-57a2f40b8ff5 đã chạy đạt final-browser, final-campus, browser-v03, browser-v04, browser-thrower và browser-rooms. Bao gồm dữ liệu mới, phân quyền, lỗi lưu/nộp và timeout, hồi quy năm phòng, 2D/3D, timeline, A/B, fallback, giải phóng WebGL, kích thước 375/768/1366 (bốn phòng: 375/1366). Kết quả hiệu năng của máy kiểm thử AMD Ryzen 7 6800H với SwiftShader: ở lượt v03 trước, 3D 20,2 lần cập nhật/s và 2D 25,4 lần/s ở 0,25×, viewport 1366×950. Đây là số đo thực trên Chrome headless với renderer phần mềm.
- Build 0.7.0-6197a4f0d5be: final-campus, final-browser và browser-v04 đạt sau thay đổi thống kê/lọc/sắp xếp. Build cuối 0.7.0-4f7d7a1fa01e: 42 ca Node, build, verify-dist, final-campus, final-browser và browser.mjs đạt. Các bộ kiểm tra renderer chuyên sâu đã đạt ở build 57a2f40b8ff5. Kết quả và ảnh được lưu trong .test-results/ trên máy.
- Kiểm tra trình duyệt độc lập dùng profile thử, lỗi/reload được mô phỏng bằng store. Kiến trúc frontend mock/localStorage, không có dịch vụ xác thực, gửi email hay đồng bộ giữa máy. Dữ liệu đề cũ thiếu định dạng thì hiển thị thông báo phù hợp. Mức hỗ trợ dưới 50% là quy ước demo.
- Phần còn cần thực hiện: Figma/Canva chính thức cho từng màn và trạng thái, các xác nhận duyệt, bảng công việc có bằng chứng thật, PR/review và video OBS từng màn đã duyệt, thực hành sửa trực tiếp. Kiểm đa trình duyệt thực tế ngoài Chrome và thiết bị thật chưa chạy. AI nâng cao và mô hình giao thoa sóng nằm ngoài lát cắt hiện hành. Bài luyện nhanh hiện có giải thích và FBD kiểm hướng, chưa có hệ thống phân bước lời giải tổng quát cho mọi dạng bài. Phần công việc của sinh viên khác chỉ ghi khi có bằng chứng.

## Kiểm kê 23 trang HTML để tham khảo khi thiết kế và demo

Tạo frame desktop/mobile, bố trí topbar theo vai trò và minh họa trạng thái tải/rỗng/lỗi, dữ liệu hợp lệ/vi phạm và trạng thái nghiệp vụ nếu có. Dùng bản phác trong design/ làm đầu vào và đối chiếu với giao diện đang chạy. Số frame và OBS theo phạm vi được giảng viên xác nhận. Xem [checklist](submission.md).

| ID | Tệp | Nghiệp vụ đang có và trạng thái cần thể hiện |
| --- | --- | --- |
| S01 | index.html | Khám phá, hero ném xiên, CTA, tìm kiếm và học tiếp |
| S02 | courses.html | Khóa, học kỳ, đề cương, CTA ghi danh/đăng ký |
| S03 | sim-library.html | Thư viện phòng, chạy mẫu, preset công khai |
| S04 | lesson-view.html | Bài xuất bản, nội dung, mục tiêu, học xong và mở preset |
| S05 | simulation.html | Ném xiên 2D/3D và bốn phòng, trạng thái chạy/dừng/reset, lỗi tham số, đồ thị, timeline, A/B, lưu |
| S06 | practice.html | FBD kiểm lực, lọc, lật flashcard, phản hồi trắc nghiệm |
| S07 | exam-taking.html | Đề giao, đồng hồ, autosave, nộp, timeout và điểm chính thức |
| S08 | my-progress.html | Tiến độ, điểm, lịch sử, phát lại |
| S09 | lesson-editor.html | Nháp, xem trước, gắn preset, xuất bản/đóng/lưu trữ |
| S10 | sim-editor.html | Engine, mặc định, min/max, preview, trạng thái preset |
| S11 | assignment-manager.html | Ngân hàng học liệu, giao đề, gradebook và công bố |
| S12 | class-stats.html | Lượt lưu, điểm theo đề, độ khó và cần hỗ trợ |
| S13 | admin-users.html | Tạo/sửa tài khoản, lọc, duyệt/từ chối/vô hiệu |
| S14 | admin-topics.html | Khóa/chương, thứ tự chương/bài, lưu trữ |
| S15 | admin-dashboard.html | Số liệu store, thống kê điểm, cấu hình đăng ký |
| S16 | login.html | Chọn tài khoản, đổi vai, reset có xác nhận |
| S17 | register.html | Đăng ký demo, lựa chọn khóa, chờ duyệt |
| S18 | forgot-password.html | Yêu cầu khôi phục demo, trạng thái ghi nhận |
| S19 | profile.html | Đọc/sửa hồ sơ demo |
| S20 | settings.html | Theme sáng/tối, tùy chọn giảm chuyển động và reload |
| S21 | notifications.html | Danh sách thông báo và đã đọc |
| S22 | 403.html | Sai quyền, liên kết đăng nhập |
| S23 | 404.html | Tài nguyên thiếu, trở lại trang chủ |

## Trình tự video demo tổng quan

- Mở trang chủ, học liệu và phòng thí nghiệm. Nêu mục tiêu, bốn vai trò và các giả thiết mock, sau đó thử nhanh Ném xiên và A/B.
- Vào giảng viên demo, tạo preset Ohm với min/max, thử preview, kích hoạt, tạo bài và xuất bản. Tạo câu hỏi, flashcard rồi giao đề từ câu mới.
- Vào sinh viên, mở bài mới, đánh dấu đã học, thay tham số trong bounds, xem số liệu và lưu. Mở tiến độ, phát lại, thử FBD và flashcard bằng bàn phím. Nộp đề có hẹn giờ.
- Vào giảng viên, chấm câu tự luận, lưu, công bố và kiểm thống kê. Đổi lại sinh viên xem điểm chính thức.
- Vào khách đăng ký demo, admin duyệt, kiểm khóa/chương và sắp xếp bài. Đăng nhập tài khoản mới, xem thông báo. Thử đường dẫn thiếu/sai quyền.
- Dùng màn hình hẹp và một lỗi mock để giải thích xử lý. Mở code HTML/CSS/JS và JSON liên quan, tự giải thích rồi sửa một yêu cầu nhỏ khi bảo vệ.

Video tổng quan hỗ trợ trình bày sản phẩm. OBS từng màn theo đề cần do người học thực hiện và thể hiện khả năng hiểu, làm lại. Xem [checklist OBS](obs-checklist.md).

## Cách chạy và bàn giao

Xem README repo. Mở http://127.0.0.1:5180/ khi local manager đang chạy. Sau khi thay mã, chạy npm test, npm run build, node scripts/verify-dist.mjs rồi chọn Cập nhật bản chạy trong trình quản lý web. Mỗi lần kiểm thử nên dùng profile riêng. Nguồn ảnh, font và giấy phép tại assets/ATTRIBUTION.txt, ca vật lý tại TaiLieu/04_KienThuc/physics-reference-cases.json.

Trước nộp: Hà rà soát bản local, cập nhật Figma/Canva và board, thực hiện OBS theo từng màn được duyệt và đối chiếu link. Khi đã xác nhận quyền và quy trình nhóm, có thể push nhánh, mở PR, kiểm và phát hành theo yêu cầu tiếp theo.

## Minh chứng bản chạy cuối

- [Trang local](http://127.0.0.1:5180/) và [build-info](http://127.0.0.1:5180/build-info.json) được kiểm tra lại ngày 22/12. Máy chủ HaLocalWeb vẫn phục vụ đúng build.
- Kết quả cuối trực tiếp: .test-results/final-browser.json (5 nhóm kiểm tra, 0 pageerror, 0 tràn ngang trang), .test-results/final-campus.json (4 nhóm, 0 pageerror), .test-results/browser.json (8 nhóm, 0 pageerror). Chế độ tối và giảm chuyển động lưu sau reload, trường độ cao/g phản hồi lỗi đúng.
- Ảnh thực tế: .test-results/final-home-1366.png, final-home-375.png, final-lab-1366.png và final-lab-375.png. Các tệp kiểm thử/tài nguyên sinh cục bộ không thuộc mã nguồn Git.
