# Chốt phạm vi PhysicsSim · 22/12/2026

Đối chiếu DE_BAI_GOC.txt §1–25, requirement-traceability.csv, screen-list.csv, acceptance-final.md và evidence-register.csv. Chưa có rubric LMS độc lập để kết luận yêu cầu bổ sung. §24 gợi ý frontend 30%, học tập 25%, OBS và bảo vệ 30%, Git/board/AI 15%. Không tự quy đổi thành điểm đạt.

[Kịch bản OBS](obs-guide.md) · [Chuẩn bị Canva](design-brief.md) · [PR và phát hành](release-pr.md)

## Cập nhật 23/12/2026

[Board theo Git](board.md) · [Luyện OBS S05](obs-s05.md) · [Nội dung Canva S06](canva-s06.md) · [PR #1](https://github.com/Noname000-Zero/cse122-physicssim/pull/1)

Đã chuyển đích PR từ main sang dev tạo tại f7d1bf5. Chưa merge. Xem release-pr.md. Ghi chú sau chuyển từ đầu [hồ sơ phân công cũ](team-onboarding.md), cụm “bên dưới” chỉ kế hoạch trong hồ sơ đó.

**Cập nhật 21/12/2026.** Hà quyết định tự tiếp tục phần việc còn lại trong phiên này với Codex hỗ trợ. Kế hoạch bên dưới ghi lại phương án cộng tác ngày 09/12, xem [bản bàn giao cuối kỳ](acceptance-final.md) để biết trạng thái hiện tại. Việc đóng góp thực tế của từng người căn cứ minh chứng.

## Mã và bằng chứng trước khi push

RC d02c828c3b839529f4388a0b7f63fa22e8271a95 trên feat/cse122-complete-workflows. Trước khi sửa hồ sơ, cây sạch, origin nhánh này 88a85d5, main f7d1bf5. Chưa thấy dev hoặc PR. Git định danh lịch sử và cây nguồn. scripts/build.mjs ghép version với 12 ký tự đầu SHA-256 tính theo đường dẫn và nội dung tệp web đã chuẩn hóa xuống dòng. Đổi tài liệu có thể đổi commit nhưng giữ nguyên build.

Dựng sạch từ source.zip bằng npm ci --offline (có cache), npm test đạt 42/42, npm run build và node scripts/verify-dist.mjs đạt 23 HTML + 56 tệp kiểm tra. So HTTP 127.0.0.1:5180 với dist gồm 81 tệp, 13 trùng byte, 68 chỉ khác CRLF/LF. Cả hai là 0.7.0-4f7d7a1fa01e. Pages trả 0.7.0-1cc1c96c6351. Chưa phát hành RC lên mạng.

Bảng dùng mã từ requirement-traceability.csv. Bằng chứng trình duyệt là kết quả lưu trước đây trong acceptance-final.md, không phải lần chạy mới. F = final-browser.json, C = final-campus.json, B = browser.json. Báo cáo phiên bản cũ chỉ là bằng chứng lịch sử.

|Mục|Bằng chứng và việc còn lại|
|---|---|
|R01 Vai trò|B, C có kiểm tra vai trò và duyệt tài khoản. Bốn vai trò demo, không có bảo mật máy chủ.|
|R02 Màn|§8 có 3 khách, 5 sinh viên, 4 giảng viên, 3 quản trị và màn chung cần thiết. Đối chiếu screen-list.csv với phạm vi được xác nhận.|
|R03 Kiểm kê|Có screen-list và team-assignment. Chưa chứng minh thời điểm duyệt trước code hoặc chủ sở hữu thực từng màn.|
|R04 Tệp|Build kiểm tra 23 đầu vào HTML, xem danh mục ở acceptance-final.|
|R05 Responsive|F kiểm tra 375/768/1366 và bàn phím một số luồng. Chưa chứng nhận toàn bộ khả năng truy cập.|
|R06 JS|B có validation và lỗi. Kiểm lại tìm kiếm/lọc khi quay từng màn.|
|R07 Dữ liệu|verify-dist kiểm fixture. Dữ liệu mẫu cục bộ.|
|R08 CRUD|F tạo và xuất bản, C duyệt và ghi danh. Không suy ra đủ mọi thao tác trên mọi thực thể.|
|R09 Mock|B có lỗi giả lập. Quay thêm trạng thái tải, rỗng và thử lại trên màn được giao.|
|R10 Học|F chạy preset Ohm mới và lưu. Kiểm lại lịch sử sau reload trong buổi demo.|
|R11 Luyện và thi|F có quiz. acceptance-v04 có thi tính giờ, cần thử lại hết giờ trên RC.|
|R12 Soạn|F kiểm tạo preset và xuất bản bài mới.|
|R13 Chấm|v04 có giao đề, chấm và công bố trên bản trước. Thử lại trên RC. Chưa có bằng chứng luồng bài tập riêng ngoài đề thi.|
|R14 Tiến độ|C kiểm thống kê. Chỉ tổng hợp dữ liệu cùng origin và hồ sơ trình duyệt.|
|R15 Admin|C kiểm duyệt, ghi danh và khóa học. Rà quyền từng thao tác khi demo.|
|R16 Mô phỏng|F kiểm Ohm, độ cao, g. Báo cáo trước có ném xiên, lực, điện, quang, nhiệt. Chưa chạy lại toàn bộ 3D, tua và A/B trên RC.|
|R17 FBD|B có FBD. Nhận xét loại và hướng lực, không chấm độ lớn đầy đủ.|
|R18 Ôn tập|F kiểm quiz bàn phím. Thử lại flashcard và phản hồi sai. Chưa xác nhận lời giải từng bước cho mọi câu.|
|R19 Thiết kế|design/mockups và PhysicsSim_ThietKe.pdf là đầu vào. Đã đọc 4 trang Canva. Chờ xác nhận phạm vi và quyền xem ngoài nhóm.|
|R20 Cá nhân|Cần chứng cứ mỗi người tự làm xuyên suốt một phần và bảo vệ 5–10 phút. Xác nhận với giảng viên nếu một người hoàn tất phần còn lại.|
|R21 Git|Xem lịch sử PR trên GitHub. Chờ review và đối chiếu §16 trước khi tích hợp.|
|R22 Board|backlog.csv là nguồn nhập. Thiếu link board và liên kết chứng cứ thật.|
|R23 OBS|Hai webm demo phiên bản cũ chưa chứng minh OBS cá nhân theo §18.|
|R24 AI|ai-usage-report.md có sẵn. Bổ sung prompt, kết quả, lỗi, phần tự chỉnh/kiểm và điều học được theo từng người.|
|R25 Hồ sơ|README, test-plan, test-cases, acceptance-final, assets/ATTRIBUTION.txt. Điền evidence-register sau khi có URL thật.|
|R26 Bảo vệ|Chưa diễn tập có người xác nhận. Tập sửa trực tiếp và chạy lại.|
|O01, S01, P01|AI trong sản phẩm là tùy chọn §12. Trọng số là gợi ý. Đề xuất nhóm chưa xác nhận không nâng thành yêu cầu.|

## Ba ngày còn lại và link bàn giao

1. Hôm nay Hà hỏi giảng viên ngay về danh sách màn, cách tính đóng góp, Figma AI và video tổng hợp cuối kỳ trên LMS. §19 nêu Figma/Canva trước khi code, chưa thấy bắt buộc Figma AI hoặc một video tổng hợp riêng trong đề đã đọc. Giữ lịch sử thật, ghi ngày cập nhật. Chuẩn bị sitemap, luồng, danh mục, wireframe, mockup desktop và responsive, component, trạng thái tải/rỗng/lỗi. CHƯA DUYỆT là chờ xác nhận. Không lấy 23 HTML làm chỉ tiêu frame hay video. Theo dõi PR #1 theo release-pr.md và lập Trello/Jira/Notion với Backlog → To do → Doing → Review → Done, mỗi task có người thật, hạn, tệp, nhánh, commit, PR và OBS.
2. Ngày hai mỗi người tự quay một OBS cho mỗi màn được duyệt mình phụ trách, tên SV1-01-screen-name.mp4 theo mã thực. Mặt và giọng, mockup và lý do, HTML/CSS/JS, dữ liệu, luồng đúng/sai, giải thích mô phỏng/FBD nếu có, sửa nhỏ trực tiếp, chạy lại, commit thật gắn task/nhánh GitHub và làm lại thao tác được yêu cầu. Nếu LMS yêu cầu clip chung, quay thêm theo acceptance-final. Hoàn tất khai báo AI và review.
3. Ngày cuối sau kiểm tra và phê duyệt tích hợp, xác minh Pages, thử link bằng cửa sổ riêng tư, kiểm tra quyền xem, nộp LMS và giữ biên nhận.

|Link|Trạng thái|
|---|---|
|https://github.com/Noname000-Zero/cse122-physicssim |PR #1 nhánh feat/cse122-complete-workflows vào dev, chưa merge|
|https://noname000-zero.github.io/cse122-physicssim/ |Bản cũ, kiểm tra lại build-info.json trước nộp|
|Commit / PR / board|Xem PR #1 và board.md, còn thiếu URL board dịch vụ và review|
|Figma hoặc Canva|Đã tìm thấy PDF Canva, cần kiểm tra link chia sẻ, xác nhận yêu cầu AI từ LMS|
|OBS từng người / video cuối kỳ nếu yêu cầu|Cần link xem và đối chiếu từng task|
|Báo cáo và khai báo AI|Gắn link tài liệu ở commit cuối, đối chiếu trường bắt buộc trên LMS|
