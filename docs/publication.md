# Bản công khai phục vụ rà soát BTL

PhysicsSim v0.6 với giao diện Viện khám phá vật lý. Xem [nghiệm thu v0.6](acceptance-v06.md). Các màn hiện giữ **CHƯA DUYỆT**. Phạm vi nghiệp vụ và các chức năng còn thiếu được ghi trong [bảng 23 màn](acceptance-v04.md).

- Website dùng 23 HTML, CSS, JavaScript modules và Three.js. GitHub Actions chạy kiểm thử Node, build và đóng gói riêng thư mục dist để GitHub Pages phục vụ.
- Dữ liệu là fixture hư cấu. Role demo và điểm chỉ nhằm minh họa luồng. Kho dữ liệu dùng localStorage theo origin và hồ sơ trình duyệt. Tab hoặc tài khoản demo dùng cùng kho trên một origin, phiên vai trò theo tab. Trình duyệt, thiết bị và origin khác có kho riêng. Bản public có origin khác bản local.
- Chỉ những tài liệu dự án và fixture cần cho bản chạy/kiểm thử được đưa vào repo. Tư liệu đề gốc, cấu hình máy cá nhân, dependency đã cài và nhật ký kiểm thử local được lưu ngoài repo. Các báo cáo giai đoạn trước có thể trỏ tới nhật ký chỉ tồn tại trong workspace.
- [Phân công](team-assignment.md) và [khai báo AI](ai-usage-report.md) mô tả phần việc và công cụ. Lịch sử repo công khai bắt đầu từ snapshot đã làm sạch, không đại diện cho đóng góp của từng thành viên.

[Hướng dẫn triển khai GitHub Pages bằng workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
