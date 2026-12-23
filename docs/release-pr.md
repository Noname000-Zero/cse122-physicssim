# CSE122 · Chốt luồng học, preset, học liệu và quản lý lớp PhysicsSim v0.7

## Nội dung để dán vào PR

Đề nghị review feat/cse122-complete-workflows vào dev để xem xét, chưa merge. Mốc ứng dụng d02c828. Phạm vi gồm soạn và xuất bản bài với preset, học và lưu kết quả, quản lý câu hỏi/flashcard, duyệt và ghi danh, tiến độ và thống kê. Giữ dữ liệu mock theo trình duyệt. Xem docs/submission.md để phân biệt kiểm tra mới và bằng chứng cũ.

- [x] Dựng sạch từ mã lưu trữ, 42/42 test Node, build và verify-dist đạt. Build 0.7.0-4f7d7a1fa01e khớp local sau chuẩn hóa xuống dòng.
- [ ] Reviewer thử tạo bài → xuất bản → học → lưu → reload → xem kết quả cùng origin. Kiểm tra FBD, 3D/fallback, thi hết giờ, chấm và công bố.
- [ ] Đối chiếu diff, task, người thực hiện, OBS và review thật. Không dùng dữ liệu cá nhân để thử.

## Hướng dẫn phát hành cho người quản lý

1. §16 yêu cầu task → branch → code → commit → push → PR → review → merge dev → test → merge main. [PR #1](https://github.com/Noname000-Zero/cse122-physicssim/pull/1) chuyển từ main sang dev (gốc f7d1bf5). Giữ tên feat/cse122-complete-workflows để bảo toàn PR và commit. Đề ghi feature/..., dùng tiền tố đó cho nhánh mới. Chưa xác minh lịch sử task trước code. Chờ review, sau khi được phép tích hợp vào dev mới kiểm thử trên dev rồi mở PR riêng dev → main. Không coi kiểm tra RC là kiểm tra sau tích hợp.
2. Dùng Node 24, npm ci, npm test, npm run build, node scripts/verify-dist.mjs. Chạy npm start khi cổng trống. Ghi build-info.json của commit tích hợp. Dừng phát hành nếu có lỗi.
3. Sau khi được phép, kiểm tra Settings → Pages → GitHub Actions. Push mã ứng dụng vào main qua PR kích hoạt workflow xuất dist. Nếu chỉ sửa tài liệu có thể bị bỏ qua, dùng Actions → Run workflow trên main khi cần. Kiểm tra log và deployment thành công.
4. Mở riêng tư https://noname000-zero.github.io/cse122-physicssim/build-info.json và so ID với dist của commit vừa phát hành. Thử trực tiếp từng đường dẫn HTML dưới /cse122-physicssim/, kiểm CSS, fixture, Three.js và console. Lưu, reload cùng cửa sổ. Local và Pages có kho dữ liệu riêng. Nếu lỗi, redeploy commit tốt đã xác minh qua Actions theo quyền nhóm, không xóa dữ liệu người dùng.