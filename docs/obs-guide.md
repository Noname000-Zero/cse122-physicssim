# Hướng dẫn quay cá nhân · RC d02c828

§18 DE_BAI_GOC.txt yêu cầu một video OBS cho mỗi trang giao diện thực tế đã duyệt. Cả ba lựa chọn dưới đây CHƯA DUYỆT. Đây là chuỗi luyện tập cho người thực sự phụ trách, không thay thế danh sách giảng viên xác nhận. Không ghép ba màn thành một minh chứng. Mở mockup tương ứng trước mỗi phần, bật mặt và giọng. Dùng mã sinh viên nhóm thực tế theo mẫu SV1-01-screen-name.mp4.

## Chuẩn bị

Dùng checkout có mã RC, git status -sb, tạo nhánh riêng từ đầu nhánh đã review bằng git switch -c obs/ma-task-ten-man (thay tên thật). Cài npm ci nếu cần. PowerShell tại thư mục package.json, chạy lần lượt trong cùng cửa sổ

    $env:PHYSICSIM_PORT='5191'
    npm run dev

Mở http://127.0.0.1:5191/ nếu cổng trống và server báo đã chạy. Chọn sinh viên demo. Cổng này có dữ liệu riêng, không dùng bản nền 5180 để kiểm tra sửa trực tiếp. Sau mỗi thay đổi nhấn Ctrl+C tại server vừa mở, npm test, npm run dev rồi Ctrl+F5. Không sửa dist. Các dòng bên dưới tính theo d02c828. Cả ba HTML dùng css/style.css, vùng #content và js/app.js. Chỉ ra data-page trên body, cách .actions ở css/style.css dòng 58 xuống hàng khi hẹp và cách JS dựng nội dung.

## S04 · Học bài · Canva trang 3

1. Mở bài ném xiên đã xuất bản, đọc dự đoán, đánh dấu đã học, tải lại, bỏ đánh dấu và mở thí nghiệm. Giải thích vì sao nút trạng thái nằm cạnh điều hướng bài.
2. Mở pages/lesson-view.html và js/learning.js dòng 50–56, hàm lessons. Chỉ vào api.lessonReadState(id), api.markLesson(id,!done) và location.reload().
3. Trạng thái đọc quyết định nhãn. Nhấn nút đảo trạng thái, chờ ghi xong rồi tải lại. Đây là dấu đọc cá nhân, không phải điểm kiểm tra.
4. Tự thêm mark.setAttribute('aria-pressed', String(done)); ngay sau khai báo mark. Kiểm tra bằng Tab và Enter, xem thuộc tính trong DevTools trước và sau tải lại phải đổi false → true → false. Kiểm tra git diff chỉ đổi js/learning.js.

## S05 · Thí nghiệm ảo · Canva trang 2

1. Chọn ném xiên chuẩn, v₀ = 20 m/s, 45°, g = 9,8 m/s², y₀ = 0. Chạy, tạm dừng, tiến/lùi, chuyển 2D/3D và tua đến điểm rơi. So tầm xa khoảng 40,82 m và thời gian 2,89 s. Thử nhập vận tốc âm để chỉ ra validation. Minh họa chuyển động tay trước lúc thả nếu chọn preset người ném, khi đó dùng đúng y₀ trên màn.
2. Mở pages/simulation.html, js/physics.js dòng 8–24, js/simulation.js dòng 133 và 418. Tìm projectile, positionAt và clock.step.
3. Phân tích vận tốc thành hai trục. Nghiệm chạm đất có tính chiều cao ban đầu. Thời gian vật lý tính từ lúc thả, được kẹp trong khoảng bay. Tua đổi thời điểm lấy mẫu, không đổi g hay quỹ đạo. Mô hình ở giữa để đối chiếu với số liệu.
4. Sau khai báo nút tiến/lùi, tự thêm step.setAttribute('aria-label','Bước +0,1 s (tiến)'); và back.setAttribute('aria-label','Bước −0,1 s (lùi)');. Giữ chữ hiển thị. Kiểm tra tên truy cập trong DevTools và bàn phím khi đang dừng giữa quỹ đạo. Tiến rồi lùi phải trở lại cùng số liệu. Nếu test tìm nút theo tên truy cập, dùng nhãn bắt đầu bằng chữ hiển thị gốc để giữ tương thích. Chỉ sửa js/simulation.js.

## S06 · Luyện tập FBD · cần bổ sung mockup trước khi quay

1. Chọn bài sơ đồ lực. Dùng danh sách hướng bằng bàn phím, thử thiếu trọng lực, thử sai hướng rồi chỉnh đúng. Nhấn Kiểm tra vectơ sau mỗi lượt. So sánh với kéo thả.
2. Mở pages/practice.html và js/practice.js dòng 7–31, 61–90, 91–102. Chỉ drawVectors, choices và expected.
3. Hai cách nhập cập nhật cùng lựa chọn. SVG nối gốc đến đầu mũi tên. Vòng kiểm tra phân biệt lực thừa, thiếu, sai hướng. Độ dài nét vẽ không chứng minh chấm đúng độ lớn.
4. Tự đổi stroke-width của đường lực dòng 28 từ 3 thành 4 cho dễ quan sát ở 375 px. Thử hướng đối nhau và Không vẽ. Kiểm tra đầu mũi tên, nhãn và phản hồi không đổi. Chỉ sửa js/practice.js.

## Kết thúc từng video

Làm lại thao tác được yêu cầu, cho thấy kết quả kiểm tra thật. Dừng server thử bằng Ctrl+C. Thay tệp và mã task trong ví dụ bằng phần vừa tự sửa, kiểm tra nhánh trước push.

    git status -sb
    git diff -- js/practice.js
    git add -- js/practice.js
    git diff --cached
    git commit -m "TASK-ID: tăng độ rõ vectơ lực trên màn hình nhỏ"
    git push -u origin HEAD
    git log -1 --oneline

Mở commit GitHub, nêu task, nhánh, mã commit. Gắn link video và commit vào board. Không ghi hình token, email cá nhân hoặc thông tin đăng nhập. Các thay đổi trên mới là bài tập gợi ý, chưa được tạo hay kiểm thử thay sinh viên.