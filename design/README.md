# Hồ sơ thiết kế PhysicsSim
[Bản phác Physics Studio và bộ ảnh trước/sau](review/studio/index.html) là tài liệu hiện hành cho S01, S04 và S05. Bảng màu giao diện dùng xanh đen #091725, cyan #63E9EE và cam #FFB375 cho vùng thí nghiệm, nền sáng #EEF3F6 cho phần học và bảng. Typography dùng Segoe UI Variable hoặc hệ thống. Xem [báo cáo rà soát](../docs/acceptance-studio.md) cho các thay đổi và phép kiểm.

## Bộ phác v0.1 lưu để đối chiếu


Mở index.html và chọn màn. Có 46 SVG (23 desktop và 23 mobile) cùng bảng mẫu trạng thái. Màu: nền #EEF4F3, chữ #183341, điều hướng #133443, tương tác #137B6F và tín hiệu #B56A32. Dùng Segoe UI/Arial, khoảng cách cơ sở 8px, radius 14px. Thẻ, nhóm điều khiển, navbar theo vai trò, bảng/trạng thái, form/validation và nhãn đơn vị dùng lại giữa màn. Dự kiến focus rõ, thứ tự đọc mobile trước, bảng có vùng cuộn riêng, phím thay kéo thả, đồ thị có bảng số liệu.

## Đưa vào Figma/Canva

Tạo tài liệu thiết kế của nhóm. Nhập SVG local từ mockups, dựng frame cùng chiều rộng, đặt tên Sxx-tên-tệp-state-1366 hoặc 375. Dùng states.svg làm tham chiếu để nhân bản biến thể theo cột states trong inventory. Chỉnh lại text/component và nối prototype theo docs/user-flows.md trong công cụ. Cập nhật mockup_url sau khi mở kiểm tra quyền xem. Đây là bản phác offline; chưa có frame Figma/Canva, URL hoặc phê duyệt thật.

## Bổ sung v0.5 · Từ câu hỏi đến khám phá

- S01 mời thử thay góc rồi dẫn vào một thí nghiệm cụ thể. S04 giữ nền sáng và nhịp đọc, bổ sung thẻ nguồn lịch sử, chân dung nhỏ và hoạt động bên cạnh. S05 dùng xanh đen cho khung mô hình, trục cyan, vạch mét và điểm rơi cam, cùng sổ tay nền sáng.
- Trong cảnh 3D, cận cảnh ưu tiên tay và bóng trước/sau mốc thả; góc nhìn toàn cảnh giữ vùng đo và điểm rơi. Trước t = 0, dưới cảnh có tên pha và giải thích vì sao chưa có số liệu. Mốc 0 s là nút dùng được bằng bàn phím.
- Xem [rà soát v0.5](../docs/acceptance-v05.md). S01, S04 và S05 giữ **CHƯA DUYỆT**. Các bản phác v0.1 và review giao diện trước được giữ để đối chiếu.

## Bản thiết kế v0.6 · Viện khám phá vật lý

S01 dùng hero ném xiên xanh đen, hai CTA, dải công cụ, bốn khu có sơ đồ, một thử thách, dải chân dung và quy trình học. S04 dùng nền ngà và khung thử xanh đen, ưu tiên đọc và thao tác trước hồ sơ lịch sử trên màn hẹp. S05 giữ sân 3D làm vùng chính, thêm lối tắt theo nhiệm vụ, sổ tay có đường kẻ và giải thích ngay cạnh công thức. Header dùng chung có menu gọn và tìm kiếm thật. Kiểu chữ Lora đóng gói local cho tiêu đề, Segoe UI hoặc hệ thống cho nội dung. Xem [khảo sát và nghiệm thu](../docs/acceptance-v06.md). Các màn giữ CHƯA DUYỆT.
