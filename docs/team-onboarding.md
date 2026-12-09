# Cộng tác PhysicsSim

## Chọn điểm bắt đầu

Nhánh main là bản v0.7 dùng để clone và chạy. Nhánh feat/cse122-complete-workflows là mã đang phát triển cho quản trị và biên tập. Xem mô tả riêng trên nhánh đó trước khi lấy mã. Khi làm việc trên một nhánh tính năng, hãy dùng hồ sơ trình duyệt riêng nếu cần giữ dữ liệu demo của bản v0.7.

| Phần | Trạng thái trên main |
| --- | --- |
| Khám phá, thư viện, bài đọc và tiến độ | Có giao diện và các luồng demo đọc bài, học tiếp, yêu thích, lưu/phát lại. Đăng ký và quản trị nội dung hoàn chỉnh còn thiếu. |
| Ném xiên và bốn phòng Lực, Ohm, Quang, Nhiệt | Có 2D/3D, số liệu, sổ tay, lưu/phát lại. Có kiểm thử mô hình và fallback. |
| FBD, giao đề, nộp, chấm và công bố | Có luồng demo; câu hỏi đang dùng dữ liệu mẫu. Xem các báo cáo nghiệm thu để biết phạm vi từng phép kiểm. |
| Quản trị, biên tập bài/preset, ngân hàng và flashcard | Còn thiếu hoặc đang phát triển. Đối chiếu nhánh nháp trước khi viết mới. |
| Duyệt, review và OBS | Ghi nhận theo bằng chứng của giảng viên hoặc thành viên thực tế. |

Tham chiếu [nghiệm thu v0.7](acceptance-v07.md), [bảng màn hình](screen-list.csv) và [backlog](backlog.csv). Trạng thái phê duyệt và nhiệm vụ đề BTL được quản lý riêng với trạng thái cài/chạy của repo.

## Phần việc 1 · Biên tập bài học và preset

Phạm vi S09, S10 và liên kết sang S04/S05. Rà soát service nháp trong js/authoring-model.js, js/api.js và đường dẫn phòng mô phỏng. Hoàn thiện giao diện chọn engine/preset từ danh mục có sẵn, chỉnh sửa, xem trước, xuất bản và lưu trữ. Dùng lại các phòng đã hoạt động.

Nghiệm thu bằng bản ghi mới. Giảng viên tạo preset Ohm với bounds, xem trước và kích hoạt, gắn vào bài, sửa rồi xuất bản. Sinh viên thấy đúng preset và bounds, chạy và lưu. Khi sửa preset, lượt đã lưu phát lại theo snapshot cũ. Kiểm tra dữ liệu không hợp lệ, bài nháp, role khác và preset đang gắn với bài đã xuất bản. Kèm kết quả kiểm thử API và một video thao tác thật.

## Phần việc 2 · Ngân hàng câu hỏi và flashcard

Phạm vi S11 và S06. Xây màn quản lý câu hỏi lựa chọn/số/tự luận và flashcard theo hợp đồng được ghi ở [module câu hỏi và flashcard](modules/questions-flashcards.md). Nối câu hỏi đã xuất bản vào luồng giao đề, thêm luyện tập có đáp án giải thích. Tận dụng bộ chấm, snapshot và lưu trữ đã có.

Nghiệm thu bằng câu hỏi và thẻ mới. Tạo, sửa, xem và lưu trữ bằng tài khoản giảng viên. Dữ liệu còn sau reload. Sinh viên chỉ thấy học liệu hợp lệ theo khóa ghi danh. Đề đã giao giữ snapshot câu hỏi khi ngân hàng đổi. Tự luận chuyển chờ chấm tay. Kiểm tra lỗi đáp án, tolerance/rubric, vai trò, và điều khiển lật thẻ bằng bàn phím.

## Đưa thay đổi lên GitHub

Đi theo từng phần việc. Trao đổi trước khi hai PR chạm cùng module tích hợp. Nhánh làm việc thông thường bắt đầu từ main. Nếu cần service nháp, đồng bộ điểm xuất phát với người phụ trách và ghi rõ commit nền trong PR.

1. Clone theo README, chuyển sang main và lấy bản mới bằng git pull --ff-only.
2. Tạo nhánh bằng git switch -c feat/ten-phan-viec.
3. Chạy npm test, npm run build và node scripts/verify-dist.mjs. Kiểm thử chức năng mới trong browser rồi ghi kết quả vào PR.
4. Dùng git status và git diff để kiểm tra, git add tệp thuộc phần việc, git commit -m "feat: mo ta thay doi", rồi git push -u origin feat/ten-phan-viec.
5. Trên GitHub mở Compare & pull request, chọn base là main hoặc nhánh tích hợp đã thống nhất. Nêu phạm vi, cách tái hiện, kết quả và phần cần review. Chờ người thật review trước khi nhóm hợp nhất.

Quyền ghi cần được cấp theo đúng GitHub username. Dùng tài khoản của chính mình và ghi phần tự làm, tự sửa và AI hỗ trợ theo thực tế.
