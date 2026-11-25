# Phân công PhysicsSim · v0.2

Quyết định mới thay phân công gợi ý SV1/SV2/SV3 trong hồ sơ v0.1. Dùng đúng nhãn thành viên đến khi nhóm xác nhận tên. Đây là phạm vi công việc, chưa phải ghi nhận ai đã tạo commit, PR hay video.

| Thành viên | Trách nhiệm | Điểm tích hợp / bàn giao | Thay đổi tự thực hiện khi bảo vệ |
|---|---|---|---|
| Thành viên chính | Kiến trúc, UI dùng chung, mock store, mô phỏng, FBD, luồng học/thi, tích hợp và kiểm thử | Lát cắt S09 → S04 → S05 → S08/S12. S06 vẽ/chấm hướng FBD. Phụ trách ghép module câu hỏi vào workflow đề và danh sách chương vào luồng học. | Đổi bước thời gian; giải thích vì sao FPS/đổi màn hình không làm đổi kết quả. |
| Thành viên phụ 1 | Câu hỏi và flashcard. Tạo, xem, sửa, lưu trữ, validation, dữ liệu mock. | S11 vùng câu hỏi, S06 vùng flashcard. Bàn giao service và giao diện quản lý/luyện tập theo [hướng dẫn](modules/questions-flashcards.md). | Thêm bộ lọc độ khó hoặc sửa validation tolerance, giải thích snapshot câu hỏi. |
| Thành viên phụ 2 | Chương. Tạo, xem, sửa, sắp xếp, lưu trữ, cập nhật danh sách sinh viên. | S14 quản trị chương và đối chiếu S04 qua cùng adapter. Bàn giao theo [hướng dẫn](modules/chapters.md). | Thêm lọc chương lưu trữ hoặc nút đổi thứ tự, giải thích dữ liệu phụ thuộc. |

## Phụ thuộc và review

Nền mock + tài khoản demo → hai module tự phát triển trên fixture riêng → kiểm thử mỗi module → thành viên chính tích hợp. Thành viên phụ 1 bàn giao câu hỏi trước khi tích hợp ngân hàng vào luồng đề. Thành viên phụ 2 bàn giao CRUD và thứ tự rồi thành viên chính kiểm lại teacher/student sau reload. Không làm việc bằng cùng một profile trình duyệt để tránh đè dữ liệu demo.

Cả ba cần có phần HTML/CSS/JS/data, responsive, kiểm thử, Git và OBS thật của phần mình. Đề xuất thành viên chính review hai module, hai thành viên phụ kiểm chéo lớp dữ liệu và bàn phím/mobile. [Backlog](backlog.csv), [checklist OBS](obs-checklist.md), [sổ minh chứng](evidence-register.csv) ghi phần duyệt và liên kết thực khi nhóm có bằng chứng.

Git dự kiến task → nhánh feature → commit có nghĩa → PR review → dev → kiểm thử → main. Chưa có repo/board thật, hạn nộp hoặc minh chứng được cung cấp. Chỉ ghi tác giả, commit và kết quả tự làm có bằng chứng.

