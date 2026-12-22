# Khai báo hỗ trợ AI · v0.1 · 24/11/2026

- Công cụ: Codex trong phiên chuẩn bị này; nguồn của bộ tài liệu đầu vào được mô tả trong README của gói, chưa đối chiếu lịch sử prompt bên ngoài.
- Yêu cầu chính: đọc README_BAT_DAU và thực hiện giai đoạn chuẩn bị trong PROMPT_CODEX, giữ đề gốc, chưa duyệt.
- Phần Codex hỗ trợ: tổng hợp đề và luồng, lập bảng theo dõi 23 màn, phác thảo, phân công, truy vết, kế hoạch kiểm thử và kiểm tra seed/ca tham chiếu.
- Phần SV tự thực hiện: chưa có ghi nhận cho đợt này. Khi làm, từng SV điền task, prompt dùng, phần sửa, lỗi và cách kiểm, điều tự giải thích được, commit/PR và OBS thật.
- Kiểm chứng: đối chiếu nguồn theo [báo cáo](source-audit.md). Làm tròn số vật lý chỉ để minh họa; test engine chính thức sẽ chạy sau duyệt.
- Hạng mục mock: dữ liệu hư cấu, vai trò/CRUD dự kiến client; SVG là bản phác để thảo luận; trạng thái sản phẩm NOT_RUN.

## Đợt v0.2 · 24/11/2026

- Codex triển khai nguyên mẫu nhiều trang, engine/clock/SVG, store mock, lát cắt ném xiên và FBD chọn hướng. Cập nhật phân công theo quyết định của Hà. Soạn interface, fixture và hướng dẫn; chưa có triển khai của thành viên phụ 1/2.
- Kiểm chứng: build, Node test với engine ứng dụng, Chrome dùng bài và lượt chạy mới. Đã sửa nhãn bộ chọn hướng lực rồi chạy lại. Xem acceptance-prototype.md.
- Phần người học tự làm, giải thích tại chỗ, commit/PR và OBS: chưa có chứng cứ trong đợt này. Khi thực hiện, đề nghị ghi tên công việc thật, phần mình sửa, lỗi, cách kiểm và điều rút ra.
- Phiên bản này là nguyên mẫu local cho nhóm rà soát. Dữ liệu và tài khoản hư cấu, quyền demo client. Mọi màn chưa có bằng chứng giữ CHUA_DUYET.

## Đợt v0.3 · 24/11/2026

- Codex triển khai mô phỏng 3D từ engine cũ, timeline, A/B và phát lại. Three.js được khóa phiên bản; không dùng tài nguyên mô hình ngoài.
- Đã kiểm bộ ca engine, dữ liệu lưu cũ/mới, hồi quy xuất bản và trình duyệt. Đo hiệu năng trên Chrome headless, xem acceptance-v03.md và log chạy.
- Kết quả là nguyên mẫu local chưa duyệt. Hai module phụ và luồng đề vẫn theo phân công và backlog. Chưa ghi nhận đóng góp, PR hoặc OBS của thành viên ở đợt này.

## Đợt v0.4 · 24/11/2026

- Codex đọc đề gốc, mã v0.3 và hồ sơ hiện hành, triển khai luồng đề kiểm tra, tự lưu theo lượt, đồng hồ, chấm theo rubric, công bố, thống kê và kiểm thử. Câu hỏi dùng hợp đồng và dữ liệu hư cấu có sẵn. Tự luận do giảng viên demo nhập điểm từng tiêu chí.
- Codex viết ca kiểm Node và Chrome, chạy với đề và bài nộp mới trong browser context riêng. Xem kết quả từng phép kiểm tại [nghiệm thu v0.4](acceptance-v04.md).
- Quyền demo, thời gian và dữ liệu vẫn do client quản lý. Các phần việc ngân hàng câu hỏi/flashcard và quản lý chương thuộc thành viên phụ. Chưa có minh chứng người học tự làm, PR, OBS hoặc duyệt giảng viên trong đợt này.

## Đợt Physics Studio · 24/11/2026

- Codex khảo sát và chụp bản đang chạy, thiết kế lại S01/S05 và bố cục S04, đồng bộ shell, rồi chụp đối chiếu và chạy kiểm thử Chrome/Node. Bản thử dùng engine, dữ liệu và renderer hiện có.
- [Báo cáo](acceptance-studio.md) và [trang ảnh/bản phác](../design/review/studio/index.html) ghi phạm vi đã xem. Minh chứng ảnh là kết quả từ trình duyệt trong phiên, không thay cho Figma/Canva, OBS hoặc xác nhận giảng viên.

## Đợt v0.5 · 26/11/2026

- Codex đối chiếu checkout, bản chạy nền và cấu hình Pages, triển khai rig khớp Three.js, điều phối mốc thả và timeline, mở rộng sổ tay, thêm thẻ lịch sử có nguồn và các phép thử dùng engine cũ.
- Codex chạy kiểm thử Node và Chrome với dữ liệu mới, đo cadence với renderer phần mềm, chụp ảnh và ghi video thao tác chạy thật. Xem [phạm vi và kết quả](acceptance-v05.md). Phần người học tự dựa trên mã để giải thích, Figma/Canva, OBS và xác nhận giảng viên còn cần minh chứng thực tế.

## Đợt v0.6 · 26/11/2026

Codex khảo sát bản v0.5 bằng Chrome, chụp ảnh cùng kích thước trước và sau, triển khai hệ thiết kế, thư viện bốn lĩnh vực, luồng học tiếp, yêu thích và báo cáo. Thử nghiệm dùng engine trước đó. Nguồn và quyền ảnh được ghi riêng cùng giấy phép phông. Video bàn giao ghi thao tác thật, minh chứng sinh viên và phê duyệt còn đối chiếu riêng. Xem [nghiệm thu v0.6](acceptance-v06.md).

## Đợt v0.7 · 27/11/2026

Codex đối chiếu đề, kiểm kê từng phòng, viết mô hình Newton có ma sát nghỉ, bọc engine Ohm, nối engine quang/nhiệt và dựng renderer dùng chung. Codex viết ca kiểm biên và ghi minh chứng Chrome bằng các thao tác thực. Minh chứng sinh viên, OBS và xác nhận giảng viên vẫn cần thực hiện riêng. Xem [nghiệm thu v0.7](acceptance-v07.md).

## Phiên hoàn thiện cuối kỳ · 21/12/2026

Hà quyết định tự tiếp tục các phần còn thiếu. Codex khảo sát nhánh hiện hành, triển khai module giao diện preset/bài học, ngân hàng câu hỏi và flashcard, cập nhật học liệu, tham số ném xiên, danh mục và thống kê; viết test, chạy Chrome/Node và cập nhật tài liệu. Xem [báo cáo cuối kỳ](acceptance-final.md). Phần tự giải thích, sửa trực tiếp, Figma/Canva, OBS, review và đóng góp của người thật còn cần minh chứng thực tế.
