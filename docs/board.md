# Board PhysicsSim · 23/12/2026

[CSV nhập board](board.csv) · [PR #1](https://github.com/Noname000-Zero/cse122-physicssim/pull/1) · [OBS S05](obs-s05.md) · [Canva S06](canva-s06.md)

Đối chiếu 20 mã từ backlog.csv tại aa7a9ca. Mỗi liên kết trỏ tới commit gần nhất sửa tệp minh họa tại mốc này. Nhánh là nơi có bằng chứng, không suy ra nhánh gốc hoặc ai làm toàn bộ task. PR chỉ gắn với bằng chứng ngoài main. Không dựng lại lịch sử chuyển cột. CHỜ DUYỆT nghĩa là cần review kỹ thuật, độc lập với phê duyệt màn của giảng viên. Không tự nhận task hoàn thành.

Giữ trống hạn, OBS và PR chưa có căn cứ. Chủ sở hữu cần xác nhận. Khi nhập CSV vào Notion, dùng Task làm tên, nhóm Board theo Status, thêm cột trống theo thứ tự dưới đây. Cập nhật hạn thật, người phụ trách và URL từng video sau xác nhận. Chưa có bằng chứng board dịch vụ. Quy trình §16 đi qua PR #1 vào dev → review → merge dev → test → PR main.

## TỒN ĐỌNG

Chưa có thẻ.

## CẦN LÀM

- **TASK-11 Làm đề/timer/draft/submit** · [js/exam-taking.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/375950856f3d75826f0752a802c82b7072c9e5a2) · Thử lại hết giờ và reload trên RC
- **TASK-12 Chấm/release/progress/class stats** · [js/exam-ui.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Thử lại chấm và công bố trên RC
- **TASK-14 Shared screens theo inventory duyệt** · [js/shell.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/15093180deff8ece6d39b4c8f9aaf6c9552b238b) · Đối chiếu từng màn chung với phạm vi
- **TASK-16 Test logic/vật lý/responsive/tích hợp** · [tests/final-workflows.test.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · 42 test Node đã đạt trước đó, còn test sau tích hợp
- **TASK-18 OBS từng màn và luyện làm lại** · [docs/obs-guide.md](https://github.com/Noname000-Zero/cse122-physicssim/commit/aa7a9cac0deaa55eccc7f6a924039fb7c6bffb5b) · Có hướng dẫn, chưa có OBS xác nhận
- **TASK-19 Quản lý chương và cập nhật danh sách học** · [js/campus-ui.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Kiểm chứng thứ tự và cập nhật phía sinh viên
- **TASK-20 Tích hợp ngân hàng vào giao đề và bài làm** · [js/exam-model.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Kiểm lại snapshot sau sửa ngân hàng

## ĐANG LÀM

- **TASK-02 Sitemap/flow/wireframe/mockup và trình duyệt** · [docs/design-brief.md](https://github.com/Noname000-Zero/cse122-physicssim/commit/aa7a9cac0deaa55eccc7f6a924039fb7c6bffb5b) · Canva 4 trang, cần dựng S06
- **TASK-17 Review Git/board/disclosure/README** · [docs/submission.md](https://github.com/Noname000-Zero/cse122-physicssim/commit/aa7a9cac0deaa55eccc7f6a924039fb7c6bffb5b) · PR #1 mở, còn review và board dịch vụ

## CHỜ DUYỆT

- **TASK-01 Đối chiếu đề và chốt inventory** · [docs/requirement-traceability.csv](https://github.com/Noname000-Zero/cse122-physicssim/commit/375950856f3d75826f0752a802c82b7072c9e5a2) · Có ma trận, chờ xác nhận phạm vi
- **TASK-03 Tokens/components/navigation chuẩn** · [css/studio-system.css](https://github.com/Noname000-Zero/cse122-physicssim/commit/7ad20d400bab8abb202a0e8efb1dc692e9ceb3ea) · Token và layout, rà responsive
- **TASK-04 Seed/schema/mock adapter/state modes** · [js/store.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/7ad20d400bab8abb202a0e8efb1dc692e9ceb3ea) · Mock theo origin, thử lỗi và rỗng
- **TASK-05 Khách và luồng học bài** · [js/learning.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Đọc và đánh dấu, rà vai trò
- **TASK-06 Ném xiên đúng công thức và lưu run** · [js/simulation.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Kiểm lại thả bóng, lưu và phát lại
- **TASK-07 FBD keyboard/drag và rubric** · [js/practice.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Có vẽ và kiểm hướng, chưa chấm độ lớn
- **TASK-08 Quản lý flashcard và tích hợp ôn tập** · [js/member-modules/questions-ui.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Rà flashcard và phản hồi
- **TASK-09 Teacher editor/preset/publish** · [js/authoring-ui.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Có kiểm thử xuất bản, cần review
- **TASK-10 Ngân hàng câu hỏi: tạo/xem/sửa/lưu trữ** · [js/member-modules/questions.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Rà sửa và lưu trữ câu hỏi
- **TASK-13 Admin users/course/chapter/dashboard** · [js/campus-service.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/d02c828c3b839529f4388a0b7f63fa22e8271a95) · Rà quyền và số liệu cục bộ
- **TASK-15 Điện/quang/nhiệt bổ sung có kiểm chứng** · [js/rooms.js](https://github.com/Noname000-Zero/cse122-physicssim/commit/2ab116fad1d0a092a90fee1ceebd4e01a55225b8) · Đã có phòng, kiểm lại fallback

## HOÀN THÀNH

Chưa có thẻ.
