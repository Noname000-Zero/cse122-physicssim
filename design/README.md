# Hồ sơ thiết kế PhysicsSim
[Bản phác Physics Studio và bộ ảnh trước/sau](review/studio/index.html) là tài liệu hiện hành cho S01, S04 và S05. Bảng màu giao diện dùng xanh đen #091725, cyan #63E9EE và cam #FFB375 cho vùng thí nghiệm, nền sáng #EEF3F6 cho phần học và bảng. Typography dùng Segoe UI Variable hoặc hệ thống. Xem [báo cáo rà soát](../docs/acceptance-studio.md) cho các thay đổi và phép kiểm.

## Bộ phác v0.1 lưu để đối chiếu


Mở index.html và chọn màn. Có 46 SVG (23 desktop và 23 mobile) cùng bảng mẫu trạng thái. Màu: nền #EEF4F3, chữ #183341, điều hướng #133443, tương tác #137B6F và tín hiệu #B56A32. Dùng Segoe UI/Arial, khoảng cách cơ sở 8px, radius 14px. Thẻ, nhóm điều khiển, navbar theo vai trò, bảng/trạng thái, form/validation và nhãn đơn vị dùng lại giữa màn. Dự kiến focus rõ, thứ tự đọc mobile trước, bảng có vùng cuộn riêng, phím thay kéo thả, đồ thị có bảng số liệu.

## Đưa vào Figma/Canva

Tạo tài liệu thiết kế của nhóm. Nhập SVG local từ mockups, dựng frame cùng chiều rộng, đặt tên Sxx-tên-tệp-state-1366 hoặc 375. Dùng states.svg làm tham chiếu để nhân bản biến thể theo cột states trong inventory. Chỉnh lại text/component và nối prototype theo docs/user-flows.md trong công cụ. Cập nhật mockup_url sau khi mở kiểm tra quyền xem. Đây là bản phác offline; chưa có frame Figma/Canva, URL hoặc phê duyệt thật.
