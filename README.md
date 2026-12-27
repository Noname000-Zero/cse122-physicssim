# PhysicsSim · CSE122

Mở trực tiếp bản nộp tại https://noname000-zero.github.io/cse122-physicssim/. ZIP chỉ là bản dự phòng. [Mock API MSW và cách demo](docs/mock-api.md).

Nguyên mẫu v0.7 với Physics Studio — Viện khám phá vật lý, phục vụ rà soát bài tập lớn. Các màn giữ trạng thái **CHƯA DUYỆT**. [Bản công khai và dữ liệu demo](docs/publication.md) · [Hồ sơ dự án](docs/README.md) · [Khai báo AI](docs/ai-usage-report.md)

## Mốc chốt chức năng 22/12/2026

[Checklist và link cần nộp](docs/submission.md) · [Nội dung PR và triển khai](docs/release-pr.md)

Dùng source.zip của RC d02c828 hoặc checkout nhánh feat/cse122-complete-workflows sau khi xác minh đã push mốc này. Clone mặc định main có thể lấy bản cũ. Giải nén, mở thư mục có package.json, dùng Node 24 và chạy lần lượt npm ci, npm test, npm run build, node scripts/verify-dist.mjs, npm start nếu cổng trống. Bản chạy nền hiện tại ở http://127.0.0.1:5180/ có ID 0.7.0-4f7d7a1fa01e.

Bốn vai trò dùng xác thực demo, không có bảo mật phía server hay gửi email thật. Vai trò theo tab qua sessionStorage, dữ liệu mock trong localStorage theo origin và hồ sơ trình duyệt. Dùng cùng hồ sơ khi đổi vai để xem kết quả. Không nhập dữ liệu nhạy cảm.

Ném xiên 2D/3D cùng chuyển động phẳng. Pha chuẩn bị khoảng 1,1 giây là minh họa, t = 0 lúc thả. Preset người ném cao 1,65 m, ca chuẩn bắt đầu ở 0 m. Có hiển thị 2D dự phòng. FBD kiểm loại và hướng lực, chưa chấm đầy đủ độ lớn. Xem assets/ATTRIBUTION.txt về tài nguyên.

## Bản bàn giao cuối kỳ · 21/12/2026

Nguồn đang phát triển trên nhánh feat/cse122-complete-workflows. Phiên này hoàn thiện trình tạo preset, soạn/xuất bản bài, ngân hàng câu hỏi/flashcard, ghi danh/duyệt, tiến độ và thống kê từ dữ liệu cục bộ. Bản chạy nền dùng cổng 5180 theo hướng dẫn bên dưới. Xem [báo cáo kiểm tra thực tế, kiểm kê 23 trang HTML và trình tự demo](docs/acceptance-final.md).

- Giảng viên: Soạn bài → Thiết kế thí nghiệm → Tạo preset → Kích hoạt → chọn preset trong bài → Xuất bản. Vào Giao bài và chấm → Quản lý câu hỏi và flashcard để tạo học liệu, sau đó quay lại giao đề.
- Sinh viên: Mở Học bài, chọn bài đã xuất bản, chạy preset, điều chỉnh tham số, lưu kết quả và xem Tiến độ. Luyện tập gồm FBD, flashcard và câu nhanh.
- Quản trị viên: duyệt tài khoản demo, khóa và chương, sắp xếp chương/bài, xem thống kê và cấu hình đăng ký.
- Bộ dữ liệu mock được lưu tại localStorage theo origin. Tài khoản là dữ liệu hư cấu, không có đăng nhập bằng mật khẩu hoặc gửi email thật. Dữ liệu giữa các trình duyệt/máy là độc lập.

## Cài và chạy trên máy mới

Cài Git và Node.js 24 cùng npm. Node.js 24 là phiên bản dùng để kiểm tra bàn giao và chạy CI.

~~~sh
git clone https://github.com/Noname000-Zero/cse122-physicssim.git
cd cse122-physicssim
npm ci
npm test
npm run build
node scripts/verify-dist.mjs
npm start
~~~

Mở [PhysicsSim trên máy](http://127.0.0.1:5180/). Sau khi sửa nguồn, chạy lại npm run build. Dừng bằng Ctrl+C. Nếu cổng 5180 đang được dùng, đặt biến PHYSICSIM_PORT, chẳng hạn trong PowerShell chạy $env:PHYSICSIM_PORT='5181' trước npm start và mở địa chỉ máy chủ in ra.

Repo dùng LocalStorage và tài khoản hư cấu có thể chọn tại **Đổi vai trò**. Quyền demo và chấm điểm là mô phỏng phía trình duyệt. Dữ liệu không đồng bộ giữa máy, hồ sơ trình duyệt hoặc origin local và GitHub Pages. Dùng browser profile riêng để kiểm thử thay đổi dữ liệu. Không cần tạo .env hoặc cấu hình bí mật.

| Thư mục hoặc tệp | Vai trò |
| --- | --- |
| pages/, css/, js/ | HTML, giao diện, engine và nghiệp vụ |
| assets/ | Ảnh, font và nguồn giấy phép |
| TaiLieu/ | Inventory, seed demo và ca vật lý tham chiếu cần cho build/test |
| package.json, package-lock.json, scripts/ | Cài dependency, build và phục vụ |
| tests/, fixtures/, .github/workflows/ | Kiểm thử, fixture và CI phát hành |
| docs/, design/ | Hồ sơ, hướng dẫn và bản phác |

Build tạo 23 HTML và tài nguyên trong dist. npm ci tạo node_modules. Hai thư mục này được tái tạo khi thành viên cài đặt.

Xem [trạng thái từng luồng, hai phần việc và quy trình Git/PR](docs/team-onboarding.md), cùng [nghiệm thu v0.7](docs/acceptance-v07.md).


## Viện khám phá vật lý

- Trên trang chủ, chỉnh góc trên **Bàn thử quỹ đạo**, thử thách tầm xa và ghé bốn khu Cơ, Nhiệt, Điện, Quang. **Thử thí nghiệm** mang góc đang chọn vào phòng lab. **Tìm kiếm** chấp nhận từ khóa không dấu.
- Vào vai sinh viên và mở một bài. Bấm **Đánh dấu yêu thích** nếu cần giữ bài hoặc thí nghiệm. **Bàn học của tôi** trên trang chủ và **Tiến độ** có vị trí học gần nhất, dấu yêu thích và đường dẫn phát lại.
- Trong lab, **Sổ tay** giữ phần dự đoán và nhận xét cho lượt đang mở. **Tải báo cáo** tải một HTML tự chứa gồm đồ thị và số liệu. Hướng dẫn mở ở lần đầu của sinh viên và có thể mở lại trong **Thiết lập thí nghiệm**.
- Chân trang hiển thị cùng Build ID với build-info.json. [Nghiệm thu v0.6](docs/acceptance-v06.md) · [Nguồn ảnh, font](assets/ATTRIBUTION.txt)

## Bốn phòng thí nghiệm

Mở [thư viện](https://noname000-zero.github.io/cse122-physicssim/sim-library.html) hoặc đi từ bài học đến phòng Lực, Ohm, Quang hoặc Nhiệt. Chọn 2D hoặc 3D, nhập dự đoán, chỉnh tham số, bấm Chạy thử, quan sát theo bước và ghi kết luận. Sinh viên mở phòng từ bài đã ghi danh để lưu và phát lại trong Tiến độ. [Kiểm kê và giới hạn mô hình](docs/acceptance-v07.md).

## Physics Studio

Trên trang chủ, thử phím mũi tên ở thanh **Góc ném**, đọc dự báo rồi bấm **Chạy lại**. Nút **Thử thí nghiệm** mang góc sang màn ném xiên. Ba liên kết phía dưới mở thẳng 3D, timeline hoặc A/B. Khách có thể chạy bản thử công khai và đổi chế độ. Hãy vào thí nghiệm qua bài học của sinh viên để lưu và phát lại theo tài khoản.

Nút **Toàn màn hình** giữ mô hình và timeline trong cùng khung. Dùng nút thoát hoặc Esc tùy trình duyệt. Khi bật chế độ giảm chuyển động, nút **Chạy lại** ở trang chủ cho xem ngay vị trí chạm đất.

[Ảnh trước/sau và bản phác](design/review/studio/index.html) · [Nghiệm thu giao diện](docs/acceptance-studio.md)


### Thử cảnh người ném và sổ tay

- [Mở cảnh người ném 3D](https://noname000-zero.github.io/cse122-physicssim/simulation.html?demo=1&view=thrower) hoặc vào S05 và chọn **Người ném · 1,65 m**. Bấm **Chạy**, thử 0,25×, **Đến lúc thả · 0 s**, chọn **Cận cảnh** để theo dõi tay hoặc trở về toàn cảnh để xem điểm rơi.
- Mở bài **Ném xiên** trong vai sinh viên để ghi dự đoán, chạy, ghi nhận xét và lưu ở mốc **Chạm đất**. Vào **Tiến độ** để phát lại. Các thẻ lịch sử trong bài đọc có đường dẫn đến hoạt động và nguồn.
- Xem [nghiệm thu v0.5](docs/acceptance-v05.md). Mã bản chạy xuất hiện ở chân trang. Bản dùng thường ngày ưu tiên bản build của trình quản lý web; sau khi sửa mã dùng **Cập nhật bản chạy** trong trình quản lý.

## Thử luồng kiểm tra v0.4

1. Mở trang trên cùng trình duyệt. Chọn **Đổi vai trò → Giảng viên Demo 1 → Giao bài và chấm**. Đặt tên đề, **Lớp Demo A**, thời lượng và thang điểm. Để thử cả ba kiểu chấm, chọn câu về gia tốc ở đỉnh, câu tính tầm xa với góc 45° và câu giải thích vì sao 45° không luôn tối ưu. Bấm **Xem trước → Lưu nháp → Giao đề**.
2. Chọn **Sinh viên Demo 1 → Làm đề**, mở đề vừa giao rồi bấm **Bắt đầu làm bài**. Thử trả lời, đợi **Đã lưu nháp**, tải lại để kiểm tra câu đã nhập và thời gian còn lại. Bấm **Nộp bài** và xác nhận. Với đề 1 phút, có thể đợi hết giờ để thử tự nộp bản nháp đã lưu.
3. Đổi lại giảng viên, vào **Giao bài và chấm → Mở bài nộp và chấm** của đề. Điền điểm từng tiêu chí tự luận và nhận xét, bấm **Lưu chấm**. Nếu dùng chính sách sau khi đóng đề, quay lại danh sách và **Đóng đề** trước. Bấm **Công bố điểm**.
4. Vào **Kết quả lớp** hoặc đổi sang **Quản trị viên → Tổng quan** để xem số bài và trung bình chính thức. Đổi lại sinh viên và mở **Kết quả của tôi** để đọc điểm với phản hồi. Nếu dùng nhiều tab, tải lại trang thống kê hoặc kết quả để đọc dữ liệu mới.

Mỗi sinh viên có một lượt cho mỗi đề. Giao đề khóa bộ câu và đáp án. Mỗi câu có trọng số bằng nhau, tự luận tính theo tỷ lệ điểm rubric do giảng viên nhập. Điểm tạm chỉ hiện cho giảng viên. Hai chính sách cùng yêu cầu giảng viên bấm công bố sau khi chấm, và một chính sách yêu cầu đóng đề trước. Đóng đề chốt những lượt đang làm từ bản nháp đã lưu. Trường hợp trình duyệt đóng khi hết giờ sẽ được chốt theo hạn cũ ở lần đọc hoặc ghi tiếp theo. Đề kiểm tra dùng dữ liệu hư cấu và quyền demo cục bộ.

Nếu lưu/gửi lỗi, giữ tab đang làm và chọn **Điều kiện mock → Bình thường**, rồi bấm **Lưu nháp ngay**, **Nộp bài** hoặc **Thử chốt lại** theo trạng thái. Câu chưa được lưu thành công trước hạn có thể không vào bài tự nộp. Dữ liệu cùng origin chia sẻ trong một hồ sơ trình duyệt, còn vai trò và vùng thử lại lưu riêng theo tab.

## Tự rà soát luồng học và mô phỏng

1. Chọn **Đổi vai trò**, vào Giảng viên demo có ID u-t1. Tạo bài ở chương Cơ học, cho nội dung ít nhất 10 ký tự. Bấm **Xuất bản** trên chính bài mới.
2. Đổi sang Sinh viên demo u-s1. Mở bài vừa tạo, bấm **Mở mô phỏng**, sửa góc/vận tốc rồi thử **Chạy**, **Tạm dừng**, **Bước +0,1 s** và **Đặt lại**. Cho chạy đến hết, xem đồ thị x–y và lưu.
3. Xem lượt vừa lưu trong **Kết quả của tôi**, tải lại để xác nhận. Đổi vai lại Giảng viên và mở **Kết quả lớp**. Đối chiếu tên bài, góc, vận tốc và số liệu.
4. Trong **Điều kiện mock**, chọn Rỗng/Lỗi/Chậm rồi bấm **Tải lại dữ liệu** để thử màn đọc. Khi thao tác ghi lỗi, đưa chế độ về Bình thường và bấm lại. Dữ liệu được phục hồi bằng nút **Đặt lại dữ liệu demo** trên trang đổi vai trò sau xác nhận.
5. **Luyện tập** có một tình huống vẽ FBD bằng phím. Chọn loại/hướng lực, xem SVG rồi kiểm tra vectơ.

Dữ liệu hư cấu được giữ trong localStorage theo origin. Tài khoản demo được lưu theo tab. Chế độ mock hoạt động trong tab. Bản lưu trong trình duyệt không chia sẻ tự động qua máy khác. Sau thay đổi cổng, trình duyệt sẽ dùng kho theo origin mới.


## Rà soát 3D, timeline và A/B

Vào **Đổi vai trò** → **Sinh viên Demo 1** → **Học bài** → **Ném xiên không lực cản** → **Mở mô phỏng**.

1. **3D**. Bấm 3D trong khung Mô phỏng. Kéo để xoay hoặc dùng góc nhìn phối cảnh/ngang/từ trên. Dùng cuộn, chụm hoặc nút thu phóng. Thử bật/tắt vận tốc, hai thành phần vận tốc và gia tốc. Nút Đặt lại camera khôi phục góc mặc định. Khi WebGL 2 gặp lỗi, giao diện trở về 2D tại đúng thời điểm.
2. **Timeline**. Kéo thanh thời gian để dừng và đặt vật, đồ thị y–t và bảng tại cùng mốc. Dùng phím mũi tên khi thanh có focus, hoặc bước ±0,1 s. Chọn 0,25× đến 4×, thử mốc Đỉnh và Chạm đất. Các tỉ lệ này điều chỉnh tốc độ phát, kết quả SI giữ theo engine. Khi lượt chạm đất, vận tốc đang bay được thay bằng dấu gạch ngang trong bảng.
3. **A/B**. Bấm Preset 30° / 60° hoặc bật So sánh A/B và nhập riêng góc/vận tốc. Preset đặt cả hai ở 20 m/s, độ cao đầu và mặt đất đều 0 m, cùng g, bỏ qua lực cản. Xem tầm xa bằng nhau dù độ cao và thời gian khác nhau. Tua đến khoảng 2,5 s để thấy A giữ tại điểm rơi trong khi B tiếp tục. Ghi dự đoán, nhận xét và lưu phiên.
4. **Phát lại**. Vào Kết quả của tôi, mở Phát lại lượt hoặc Phát lại A/B. Bản phát lại dùng snapshot và phiên bản engine đã lưu. Ghi chú phiên A/B hiện ở chế độ chỉ đọc. Lượt mẫu v0.2 với snapshot cũ vẫn phát lại được. Nếu dữ liệu không đủ hoặc engine chưa hỗ trợ, màn hình báo rõ và giữ lịch sử.

Chuyển 2D/3D giữ nguyên thời gian, đầu vào và số liệu. Đổi tham số khi tạm dừng tạo một lượt mới ở t = 0. Mô hình là chuyển động phẳng x–y (z = 0), kể cả khi xoay camera 3D. Độ dài mũi tên là biểu diễn trực quan theo từng loại vectơ.

## Hạ tầng và phạm vi

- pages/ có 23 tệp theo inventory, dist/ có 23 HTML. Nghiệp vụ và mức kiểm thử từng màn ở báo cáo cuối kỳ.
- js/api.js và js/store.js là lớp đọc/ghi chung. Quyền vai trò là mô phỏng phía client. engine thuần js/physics.js, đồng hồ js/clock.js, điều phối trạng thái ở js/simulation.js, dữ liệu theo t trong js/projectile-lab.js, đồ thị SVG ở js/projectile-plot.js và góc nhìn Three.js ở js/projectile-3d.js.
- TaiLieu/ và design/ là đề/nguồn và bộ phác v0.1. Build sao chép db.json sang dist/data để làm seed; ghi dữ liệu thực hành chỉ vào kho của trình duyệt.
- Các đề xuất phân công cũ được lưu tại docs/team-onboarding.md. Phiên cuối kỳ tiếp tục theo quyết định của Hà, xem báo cáo hiện hành và khai báo AI.
- js/exam-service.js dùng chung exams/submissions và hợp đồng câu hỏi hiện có. js/exam-model.js giữ quy tắc chấm và thống kê. Màn S07/S08/S11/S12/S15 dùng cùng nguồn. Mức kiểm chứng hiện tại xem báo cáo cuối kỳ.
- Figma/Canva chính thức, quyết định duyệt, PR và OBS của người thật vẫn chờ nhóm. [Bộ phác](design/index.html) và [hướng dẫn nhập](design/README.md) hỗ trợ bước này.

## Kiểm thử

~~~powershell
npm.cmd run build
npm.cmd test
~~~

Để chạy test Chrome, dùng Playwright đã có hoặc cài trong môi trường kiểm thử riêng, đặt PLAYWRIGHT_MODULE trỏ đến module đó và CHROME_PATH đến Chrome nếu dùng Chrome hệ thống. Giữ server local đang chạy rồi dùng npm.cmd run test:browser, npm.cmd run test:browser:v03, npm.cmd run test:browser:v04 và npm.cmd run test:browser:studio. Có thể đặt PHYSICSIM_URL nếu đổi cổng. Mỗi lần chạy mở browser context cô lập và ghi kết quả trong .test-results/. [Báo cáo nghiệm thu](docs/acceptance-v04.md) ghi những gì đã chạy và phần còn thiếu.


### Kiểm thử cuối kỳ trên Chrome

Nếu chưa có Playwright, cài vào thư mục tạm riêng và đặt đường dẫn Chrome trên máy. Ví dụ PowerShell:

~~~powershell
$toolsDir = Join-Path $env:TEMP 'physicssim-browser-tools'
npm.cmd install --prefix $toolsDir playwright@1.66.0
$env:PLAYWRIGHT_MODULE = Join-Path $toolsDir 'node_modules/playwright'
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:PHYSICSIM_URL = 'http://127.0.0.1:5180/'
node tests/final-browser.mjs
node tests/final-campus.mjs
node tests/browser.mjs
node tests/browser-v03.mjs
node tests/browser-v04.mjs
node tests/browser-thrower.mjs
node tests/browser-rooms.mjs
~~~

Các bộ kiểm thử dùng browser context cô lập. Xem .test-results/ để đối chiếu log và ảnh. Dùng đúng URL server được mở và Chrome đã cài đặt trên máy của mình.