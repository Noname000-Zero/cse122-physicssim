# Cộng tác PhysicsSim

**Cập nhật 21/12/2026.** Hà quyết định tự tiếp tục phần việc còn lại trong phiên này với Codex hỗ trợ. Kế hoạch bên dưới ghi lại phương án cộng tác ngày 09/12, xem [bản bàn giao cuối kỳ](acceptance-final.md) để biết trạng thái hiện tại. Việc đóng góp thực tế của từng người căn cứ minh chứng.

## Quyền và điểm xuất phát

Đối chiếu ngày 09/12/2026 trên repository `Noname000-Zero/cse122-physicssim`. Đã gửi lời mời quyền **Write** cho cả hai tài khoản. GitHub xác nhận `levanduan080506-hue` đã có quyền Write, còn `Chung2007` đang chờ chấp nhận. Người còn chờ có thể clone repo để đọc mã và cần chấp nhận lời mời bằng đúng tài khoản trước khi push.

| Nhánh | Mã đã có | Giới hạn kiểm chứng |
| --- | --- | --- |
| `main` tại `ca9f98b` | Bản v0.7 có bài học, lưu/phát lại, Ném xiên và bốn phòng Lực, Ohm, Quang, Nhiệt. FBD, giao đề, nộp, chấm và công bố dùng dữ liệu demo. | Đã cài, chạy kiểm thử hiện có và build. Xem [nghiệm thu v0.7](acceptance-v07.md) để biết phạm vi từng luồng. |
| `feat/cse122-complete-workflows` tại `303e5aa` | Bổ sung model/service biên tập và dây nối preset tới mô phỏng. Có mã nháp quản trị tài khoản, khóa, chương và các luồng hồ sơ. | Đã cài, chạy kiểm thử hiện có và build. Các luồng mới còn cần kiểm thử đầu–cuối. Xem [ghi chú nhánh nháp](https://github.com/Noname000-Zero/cse122-physicssim/blob/feat/cse122-complete-workflows/docs/draft-workflows.md). |

Đối chiếu mã bằng `git diff origin/main...origin/feat/cse122-complete-workflows`. Các màn vẫn **CHƯA DUYỆT** khi chưa có minh chứng. Xem [bảng màn hình](screen-list.csv) và [backlog](backlog.csv). Hai phần dưới đây là đề xuất cho đợt cộng tác này.

## 1. Biên tập bài học và preset · Đề xuất levanduan080506-hue

- **Nhánh gốc và PR.** Sau `git fetch origin`, chạy `git switch -c feat/lesson-preset-editor origin/feat/cse122-complete-workflows`. Mở PR từ `feat/lesson-preset-editor` vào `feat/cse122-complete-workflows`.
- **Phạm vi.** S09 và S10, kiểm tra kết nối đến S04/S05. Phụ trách `js/learning.js`, `pages/lesson-editor.html`, `pages/sim-editor.html`, module giao diện biên tập và test đi kèm. Dùng `js/authoring-model.js`, `js/editor-ui.js` và adapter hiện có trong `js/api.js`.
- **Đã có và cần làm.** Nhánh nháp có API tạo/sửa, preview, đổi trạng thái bài/preset và kiểm tra bounds. Phòng mô phỏng đã có đường đọc preset. Màn soạn bài vẫn dùng luồng cũ và `sim-editor` chưa có handler. Cần nối giao diện soạn bài vào service mới, làm trình chỉnh preset, chọn engine và xem trước, gắn preset vào bài, xuất bản và xử lý đóng preset.
- **Điểm giao nhau.** `js/app.js`, `js/api.js`, `js/rooms-ui.js` và `js/simulation.js` đã có sửa đổi trên nhánh nháp. Ưu tiên module UI riêng và chỉ thêm handler cho `sim-editor` nếu cần. Báo Hà trước khi sửa contract hoặc bộ điều phối chung. Giữ các phần đăng ký, hồ sơ, quyền và quản trị của nhánh nháp ngoài phạm vi PR. Soát diff với nhánh gốc trước khi push.
- **Nghiệm thu.** Tạo preset Ohm mới có bounds, xem trước và kích hoạt. Tạo bài mới, gắn preset rồi xuất bản. Sinh viên thấy đúng preset, chỉ chạy trong bounds, lưu kết quả và phát lại đúng snapshot sau khi giảng viên sửa preset. Thử trường hợp bounds sai, tài khoản sai vai trò, bài nháp và yêu cầu đóng preset đang gắn với bài đã xuất bản. Ghi kịch bản và kết quả test API, thao tác trình duyệt và bàn phím.

## 2. Ngân hàng câu hỏi và flashcard · Đề xuất Chung2007

- **Nhánh gốc và PR.** Sau `git fetch origin`, chạy `git switch -c feat/question-bank-flashcards origin/main`. Mở PR từ `feat/question-bank-flashcards` vào `main`.
- **Phạm vi.** S11 và S06. Viết service và UI trong `js/member-modules/`, gắn vào vùng `data-member-module` đã có ở `js/exam-ui.js` và `js/practice.js`. Dùng `js/member-modules/contracts.js`, `fixtures/member-modules.json` và thêm test cho module. Xem [hợp đồng câu hỏi và flashcard](modules/questions-flashcards.md).
- **Đã có và cần làm.** `js/exam-model.js` và `js/exam-service.js` đã có đọc câu hỏi mẫu, tạo snapshot, chấm câu lựa chọn/số và đưa tự luận sang chờ chấm. S06 có FBD và vị trí gắn flashcard. Cần làm tạo, xem, sửa, lưu trữ câu hỏi và flashcard có kiểm tra quyền theo khóa. Nối câu hỏi hợp lệ vào giao đề và thêm ôn thẻ có giải thích.
- **Điểm giao nhau.** Nhánh nháp đã sửa `js/api.js`, `js/app.js` và `js/shell.js`, nhưng hợp đồng câu hỏi và các vùng gắn giao diện trên vẫn dùng được từ `main`. Dùng `api.queryAs`/`api.transactAs`. Giữ thay đổi trong module riêng và hai vùng gắn UI. Nếu thật sự cần sửa API hoặc định tuyến dùng chung, báo Hà trước để thống nhất phần sửa tối thiểu. Soát diff với `origin/main` và giữ commit của nhánh nháp ngoài PR này.
- **Nghiệm thu.** Tạo, xem, sửa và lưu trữ câu lựa chọn, số, tự luận và flashcard mới. Reload giữ dữ liệu. Từ chối đáp án, tolerance, rubric hoặc khóa không hợp lệ và tài khoản sai quyền. Sinh viên đúng khóa có thể lật thẻ bằng bàn phím và đọc giải thích. Thử sửa câu sau khi giao đề, xác nhận snapshot cũ giữ nguyên và tự luận vẫn chờ chấm tay. Kiểm tra lỗi ghi và xác nhận biểu mẫu giữ nội dung để thử lại.

## Kiểm tra và mở PR

1. Cài và chạy theo [README](../README.md). Dùng profile trình duyệt thử nghiệm riêng nếu cần giữ dữ liệu demo đang dùng.
2. Chạy `npm test`, `npm run build` và `node scripts/verify-dist.mjs`. Kiểm tra luồng mới với dữ liệu vừa tạo trên trình duyệt và ghi kết quả thật vào PR.
3. Kiểm tra `git status` và diff với nhánh gốc, stage đúng tệp, commit bằng tài khoản của mình và dùng `git push -u origin <nhánh-làm-việc>`.
4. Chọn đúng base trên GitHub. Ghi commit nền, cách tái hiện, kết quả, bước chưa chạy và thay đổi API dùng chung nếu có. Ghi phần tự làm và phần AI hỗ trợ theo thực tế.
5. Chờ nhóm review. Chỉ xem xét tích hợp nhánh nháp vào `main` sau khi các luồng mới trên nhánh đó đã được kiểm thử đầu–cuối và Hà duyệt tích hợp.
