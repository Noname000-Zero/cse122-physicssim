# Kế hoạch nghiệm thu · tất cả bài test sản phẩm NOT_RUN


## Definition of Done cho từng màn được duyệt

Đã có frame Figma/Canva; đúng tệp HTML; semantic; CSS/responsive; JS; validation khi có form; dữ liệu mock; loading/empty/error khi phù hợp; accessibility; review PR/merge dev; OBS giảng giải; README/inventory cập nhật. Không đánh dấu done chỉ vì trang mở được.

## F01 — Điều hướng/vai trò
Guest, student, teacher, admin đến đúng màn và link không chết. Direct URL sai vai trò nhận 403 demo. ID không tồn tại nhận 404. Đổi tài khoản không hiện state của người trước. Đủ trang HTML trong danh sách approved, không chỉ một index SPA. Kiểm tra build mở từng tệp và đường dẫn tài nguyên tương đối.

## F02 — Search/filter/form
Tìm được tên/chủ đề, lọc kết hợp, rỗng có hướng dẫn. Trường required/độ dài/số hữu hạn/min-max kiểm tra đúng; lỗi có chữ và focus phù hợp; sửa đúng gửi lại được; input chỉ khoảng trắng không hợp lệ. Chuỗi HTML trong tên được hiển thị như chữ, không chạy mã.

## F03 — CRUD/học liệu
Tạo lesson draft; reload còn; sửa và preview; publish mới hiện đúng audience; archive không mất lịch sử. Tạo/config simulation chỉ dùng engine/bounds hợp lệ. Quản lý question/assignment/exam đủ create/read/update/close; không phá snapshot của attempt đã nộp. Không xóa parent sinh orphan.

## FLOW01 — Luồng dọc
Teacher tạo và giao bài mới → student thấy đúng lớp → student nộp → teacher thấy bản nộp ấy → chấm/feedback/release → student thấy điểm → stats cập nhật. Chạy bằng record vừa tạo, không chỉ dữ liệu seed. Score chỉ trong 0–10, final chưa release không hiện như đã công bố.

## STATE01 — Trạng thái và lỗi
Mock normal/empty/error/slow đều xem được. Nút không gửi lặp khi pending; error giữ input và có thử lại. Trạng thái inactive/rejected/archived hiển thị có ý nghĩa. JSON local hỏng/quota lỗi không làm trắng trang hoặc xóa âm thầm dữ liệu.

## DATA01 — Dữ liệu
ID duy nhất, foreign key hợp lệ, submission một target, score/status nhất quán. Export/import roundtrip nếu nhóm làm; không tự đồng bộ đa máy khi chỉ LocalStorage. Dashboard tính từ data store, không số cứng.

## SIM01 — Vật lý/mô phỏng
Đối chiếu physics-reference-cases.json với engine app. Test range/time/height, đơn vị, y0 khác 0, v0=0, theta=90°, input lỗi; đồ thị khớp số liệu. Pause thật, Step có bước rõ, Reset xóa đúng run hiện tại, không để requestAnimationFrame chạy chồng. FPS/thay kích thước không đổi kết quả vật lý. Quang học nhận đúng toàn phần; nhiệt báo giới hạn mô hình; mạch chặn R≤0.

## FBD01 — Vẽ lực
Thử đủ lực, thiếu lực, thừa lực, ngược chiều, sai độ lớn và resize màn. Rubric chấm ổn định theo vector không pixel; bàn phím làm được thay kéo thả. Vật đang trượt và đứng yên không dùng cùng ma sát một cách sai. Giải thích phản hồi cụ thể, cho sửa, không tự ghi đè đáp án.

## LEARN01 — Cách dạy
Ba cách dạy hoạt động, có dự đoán/quan sát/giải thích; flashcard lật được và có điều kiện/đơn vị, trắc nghiệm có feedback thật. Câu tự luận không chấm bằng so khớp chuỗi hoặc giả AI chấm hiểu nội dung.

## EXAM01 — Đề và thời gian
Reload không reset countdown; lưu draft theo user+exam+attempt; hết giờ chốt đúng một lượt; click submit hai lần không tạo hai bài; câu sửa sau nộp không đổi bài cũ; câu cần chấm tay vẫn pending_review. Timer dùng timestamp, không đếm số frame. Chính sách offline/đổi clock chỉ là demo, ghi giới hạn trung thực.

## ADMIN01 — Quản trị
Duyệt/từ chối user pending đúng, gán role ảnh hưởng menu, vô hiệu hóa có phản hồi. CRUD khóa/chương có kiểm tra liên kết; sắp xếp cập nhật màn học. Dashboard dùng dữ liệu cùng store.

## UI01 — Trình duyệt/responsive/accessibility
375/768/1366px, zoom 200%, chỉ bàn phím, reduced motion, label/heading/focus/contrast, nội dung tiếng Việt. Không tràn ngang toàn trang; bảng/code có vùng cuộn riêng. Kiểm tra ít nhất các trình duyệt nhóm truy cập thực tế; không tự nhận đa trình duyệt nếu chỉ chạy một engine.

## DESIGN01 / DOC01 / GIT01 / BOARD01 / OBS01 / AI01 / DEFEND01
DESIGN01: sitemap/flow/inventory/wireframe/mockup/state có thật, nhãn duyệt đúng.
DOC01: README cách chạy, mock-vs-thật, giới hạn, owners, coverage và đường dẫn nguồn.
GIT01: nhánh/commit/PR/review thật, không forge tác giả hoặc lịch sử. Không commit update/done/final/fix code, không spam commit.
BOARD01: task có owner/deadline/branch/PR/OBS thực; chưa có để pending, không bịa URL.
OBS01: mỗi màn approved có video thật đúng yêu cầu, filename theo SV, giải thích và sửa tại chỗ; không gắn seed vào bằng chứng.
AI01: công cụ/prompt/phần sinh/phần sửa/lỗi/kiểm chứng/điều học và mock-vs-thật được ghi đúng.
DEFEND01: mỗi SV tự thực hiện thay đổi 5–10 phút và giải thích; rubric luyện tập xem file nhóm.

## Báo cáo thực tế
Mỗi kết quả ghi: test ID, commit/version, môi trường, thao tác, expected, actual, pass/fail/not-run, bằng chứng, người chạy và ngày. Không ghi pass do dự đoán. Khi lỗi sửa xong chạy lại tình huống và phần có thể bị ảnh hưởng. Build pass không thay kiểm tra hành vi và kiểm tra kiến thức vật lý.


## Ca hồ sơ

D01 kiểm 15 + 8, owner/CRUD/trạng thái và revision. D02 mở đủ khung, đối chiếu bản desktop/mobile, trạng thái, bằng chứng Figma/Canva và phê duyệt. D03 xem PR thật, review và merge dev. D04 đối chiếu mỗi task với board/thời hạn/PR/OBS. D05 xác nhận disclosure có phần mỗi SV tự sửa và kiểm chứng. D06 chạy lại từ README. D01/D02 mới có hồ sơ local để review; các bằng chứng sản phẩm và duyệt vẫn chờ.

[20 ca chạy](test-cases.csv) · [15 ca vật lý](../TaiLieu/04_KienThuc/physics-reference-cases.json) · [Ma trận truy vết](requirement-traceability.csv) · [Kiểm tra nguồn](source-audit.md).


## Kết quả riêng của prototype v0.2

[Xem báo cáo đã chạy](acceptance-prototype.md). Các test P01–P10 chỉ ghi trong phạm vi đã thực hiện. Bảng test-cases.csv là phạm vi nghiệm thu sản phẩm đầy đủ. Các bài T05, T09, T10, T13, T19/T20 vẫn chờ nghiệp vụ hoặc minh chứng tương ứng.
