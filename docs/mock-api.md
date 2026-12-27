# Mock API · PhysicsSim v0.7

Bộ nộp chính là https://noname000-zero.github.io/cse122-physicssim/. Người dùng mở trực tiếp bằng HTTPS. ZIP chỉ để dự phòng nguồn.

Trước thay đổi này, fetch chỉ tải data/db.json và nghiệp vụ dùng localStorage trực tiếp. Bản mới có MSW 2.12.7. Luồng UI → service nghiệp vụ → createStore → mockRequest → fetch → MSW handler → HTTP Response JSON → service → UI. Handler giữ kho cũ tại physicssim.prototype.v1, không đổi origin hoặc reset dữ liệu. esbuild 0.27.2 bundle thư viện vào dist/vendor/mock-worker.js, worker tại dist/mockServiceWorker.js.

## Endpoint

Đường dẫn tương đối với /cse122-physicssim/api/. Handler dùng trạng thái và JSON thực.

|Method|Đường dẫn|Vai trò|
|---|---|---|
|GET|workspace|Snapshot nhất quán cho service của toàn bộ khóa học, bài, preset, câu hỏi, đề, bài nộp và kết quả|
|PUT|workspace|Ghi snapshot sau validation nghiệp vụ và kiểm cấu trúc; 200 saved true, 400 JSON hỏng, 422 cấu trúc sai|
|GET|courses, lessons, presets, questions, flashcards, assignments, exams, submissions, results, comparisons|Đọc danh sách, 200 JSON array|
|GET|Các collection trên /:id|200 record hoặc 404 NOT_FOUND|
|Khác|Endpoint hoặc method chưa hỗ trợ|404|

UI hiện dùng GET/PUT workspace làm giao dịch snapshot để giữ dữ liệu liên quan nhất quán. Các endpoint collection dành cho kiểm tra và trình bày API, chưa phải CRUD REST độc lập. Validation nghiệp vụ, vai trò và tính điểm vẫn trong service trình duyệt. Không gán mã HTTP cho lỗi nghiệp vụ xảy ra trước request.

X-Mock-Mode nhận normal, slow, error, empty. error trả 503; slow trì hoãn handler; empty trả [] ở collection và service giữ cách biểu diễn rỗng của từng màn. Ghi workspace ở empty trả 409. Storage lỗi trả 500 và giữ dữ liệu cũ. Tài khoản, phân quyền, đáp án và kết quả đều là demo phía client, không có bảo mật server, không đồng bộ giữa máy hay hồ sơ trình duyệt. Không nhập dữ liệu nhạy cảm.

Worker lấy URL và scope từ base của bundle, chờ worker.start hoàn tất trước fetch. Không dựa localhost hay API bên ngoài. Lần mở đầu cần mạng và trình duyệt hỗ trợ service worker. Không cam kết chế độ offline.

## Trình bày thực tế

1. Mở website → F12 → Network → lọc workspace. Không bật Bypass for network của service worker.
2. Mở bài học để thấy GET workspace 200. Đánh dấu đã học hoặc lưu lượt để thấy GET rồi PUT workspace 200 với JSON {saved:true}.
3. Reload và kiểm tra dữ liệu còn. Đổi vai trong cùng hồ sơ để kiểm tra luồng xuất bản → học → lưu → xem kết quả.
4. Mở điều kiện mock, chọn Lỗi, tải lại để thấy 503 và thông báo. Chọn Bình thường để khôi phục. Chọn Rỗng để thử trạng thái thiếu dữ liệu.
5. Mở /cse122-physicssim/api/lessons/missing-record để minh họa 404 khi worker đang kiểm soát tab. Khi nhập URL API ở tab mới chưa có worker, mở trang HTML trước.
6. Application → Service Workers kiểm scope kết thúc bằng /cse122-physicssim/. Mở trực tiếp courses.html rồi reload.

## Kiểm thử

npm ci, npm test, npm run build, node scripts/verify-dist.mjs.
tests/mock-http.mjs khởi tạo static server tạm trên loopback với base path thật, Chrome context mới, kiểm 1366/375, scope, 200/400/404/422/503, rỗng và ghi/reload. Đặt PLAYWRIGHT_MODULE và CHROME_PATH như README rồi node tests/mock-http.mjs. Test này không dựa route interception Playwright.
