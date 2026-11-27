# Hợp đồng dữ liệu · v0.1


## Quy ước

ID là string ổn định; ngày giờ lưu ISO khi là timestamp. Ngày học/khoảng lịch có thể dùng YYYY-MM-DD địa phương và phải nêu rõ múi giờ. Điểm thang 10; phần trăm tiến độ 0–100. Chưa có deadline thật: task deadline và đề mẫu cần ghi null/relative policy thay vì bịa ngày nộp chính thức. Seed ngày 2026-11-24 là mốc soạn dữ liệu, không deadline.

## Thực thể từ đề

courses → chapters → lessons → simulations/assignments; exams có questionIds; questions chứa dạng, nội dung, đáp án/rubric và lời giải; submissions liên kết student và assignment hoặc exam. Một submission chỉ thuộc **một** loại mục tiêu, không đồng thời cả hai.

## Bổ sung để khép kín nghiệp vụ

users (role/status), classes (course/teacher/studentIds), enrollments, simulationRuns, progress, flashcards, notifications, settings. Đây là mở rộng thiết kế của gói, không phải danh sách nguyên văn của thầy. Các tham chiếu phải trỏ đến entity tồn tại.

Lesson có sourceRefs, objectives, content, published/publicSample. Simulation lưu engine và params/bounds; sim-editor chỉ chỉnh trong schema engine. Run phải lưu snapshot tham số/kết quả/units/engineVersion để tái hiện. Submission giữ questionSnapshot/answers/maxScore/score/status/feedback; không dùng rubric thay đổi sau này để ghi đè bài cũ.

Question choice dùng choices có id, correctChoiceId, explanation; numeric có expected/tolerance/unit; free-response có rubric, chưa chấm tự động tùy tiện. FBD có force set/rubric theo scenario, không chấm bằng khoảng cách pixel tuyệt đối.

Mảng answer/rubric trong db.json là fixture của **nguyên mẫu**, không phải ngân hàng đề được bảo vệ. API mock có thể lọc đáp án khỏi response trước nộp để mô phỏng nghiệp vụ nhưng client-only không bảo mật câu hỏi thật.

## Lưu trữ và version

db.json là seed, không phải file tự được trình duyệt ghi khi dùng LocalStorage. Chọn một adapter thống nhất: LocalStorage có namespace/schemaVersion và seed/reset riêng, hoặc JSON Server/MockAPI theo khả năng. Không đồng thời giữ ba bản dữ liệu không đồng bộ.

Demo sinh viên/giảng viên cùng browser/origin nhìn dữ liệu cùng store. Nếu ba máy hoặc nhiều người dùng cần đồng bộ thật, phải chọn mock API chung; không nói LocalStorage tự đồng bộ. Export/import phải kiểm tra schema và foreign key, hỏi trước thao tác thay thế, có backup trước reset.

## Seed trong gói

Một course, bốn chapter, tám lesson, năm simulation, tám assignment, năm exam, mười hai question, tám submission cùng user/class và các bảng hỗ trợ. Số lượng này là **đề xuất fixture**, không ràng buộc phạm vi học liệu hoàn chỉnh. Nguồn kiến thức đặt riêng trong 04_KienThuc. Dữ liệu hư cấu, email dùng example.invalid và không có mật khẩu/token.


## API mock và trạng thái

Đây là hợp đồng đề xuất; không nhận đã có server chạy. Dùng js/api.js làm lớp truy cập chung. Nếu chọn LocalStorage, các method dưới đây là interface service async mô phỏng chứ không phải HTTP endpoint thật.

| Tài nguyên | Đọc | Ghi chính |
| --- | --- | --- |
| courses/chapters | list/detail/filter | tạo/sửa/sắp xếp/archive |
| lessons | list/detail theo role/status | create/update/publish/archive |
| simulations | list/detail presets | create/update/activate/archive |
| assignments/questions/exams | theo lớp/quyền | tạo/sửa/giao/đóng |
| submissions | của mình hoặc lớp phụ trách | save draft/submit/grade/release/void |
| simulationRuns/progress | của student | lưu run/đánh dấu học |
| users/classes/enrollments | theo role demo | đăng ký/duyệt/gán role/enroll |
| notifications/settings | của tài khoản hiện tại | mark read/update |

Response list có items/total; detail trả item; lỗi có code/message/fieldErrors. Mã tương đương: VALIDATION, NOT_FOUND, FORBIDDEN_DEMO, CONFLICT, NETWORK_MOCK, STORAGE_ERROR. Adapter LocalStorage không được bịa “HTTP 200” nếu không có request.

Mọi operation có delay cấu hình, mockMode normal/empty/error/slow, và công cụ test bật/tắt rõ. Loading hiển thị ngay khi bắt đầu; success chỉ sau ghi thành công; finally mở lại điều khiển. Không tự xóa bài người dùng khi request lỗi.

Tìm kiếm/lọc/pagination có quy tắc nhất quán, không phân biệt hoa thường, hỗ trợ dấu khi hợp lý. Tất cả select lấy từ cùng entity; chặn orphan và duplicate. Chuỗi do người dùng nhập render bằng textContent hoặc escaping, không innerHTML tùy ý. Không chạy HTML/JS giáo viên nhập như mã thực thi; nếu rich text phải có sanitizer phù hợp.

Các trạng thái UI theo màn: data loading/empty/error/success; form invalid/submitting/disabled; user pending/rejected/inactive; content draft/published/archived; submission in_progress/submitted/pending_review/graded/released/void. Không nhầm empty với error hoặc draft với lỗi.

Các thao tác submit và grade cần khóa lặp phía client và id ổn định; lưu lại không nhân đôi submission. Đây không phải bảo đảm transaction/distributed locking của backend sản xuất. localStorage có thể lỗi/hỏng; báo rõ và cho khôi phục seed/backup có xác nhận.


## Quy tắc chốt trước code

- Chọn adapter LocalStorage async, khóa namespaced và schema version 1; lớp js/api.js là điểm truy cập chung. Xem [kiểm kê seed](source-audit.md). Những thay đổi trên nhiều máy cần adapter chung khi nhóm chọn.
- Course 1–N Chapter 1–N Lesson; Simulation.lessonId là bài chính, Lesson.simulationIds là danh sách sử dụng có thể tái dùng (N–N qua ID); Question có một lessonId; Class N–N User qua enrollment; Assignment/Exam N–N Question; Submission N–1 Student và đúng một target; Run gắn student/simulation; Progress duy nhất user–lesson.
- Bắt đầu attempt ghi startedAt/dueAt và snapshot câu hỏi, thời lượng, thang điểm. Hợp nhất retry theo attempt ID; bản nộp/điểm đã release đọc snapshot, không đọc lại rubric hiện hành. Seed có sub-4 đang làm bài tập, chưa có đề đang chạy. Tạo attempt đề mới và kiểm thử timestamp thay vì đòi dueAt cho bài tập không định giờ.

## Hồ sơ tự học v0.6

studyProfiles là danh sách tùy chọn trong schemaVersion 1, có ID theo tài khoản sinh viên demo. last chỉ lưu loại mục và ID. favorites chứa các cặp loại mục và ID. guideSeen lưu trạng thái đã bỏ qua phần hướng dẫn. Các lượt gần đây tra từ simulationRuns và comparisons, có kiểm tra người sở hữu. Khi dữ liệu cũ chưa có studyProfiles, thao tác đọc trả danh sách rỗng và lần ghi đầu tiên tạo mục cho tài khoản hiện tại. Kho, khóa đồng bộ giữa các tab và chính sách reset dùng chung với nghiệp vụ hiện có.
