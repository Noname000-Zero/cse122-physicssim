# Kiến thức và đặc tả mô phỏng tự biên soạn

Tài liệu này là nguồn thực hành của nhóm, không phải bài giảng chính thức của thầy. Các công thức là kiến thức vật lý nền tảng; ví dụ và quy trình sư phạm tự xây dựng. Link nguồn để đối chiếu ở NGUON_THAM_KHAO.md. Nội dung ngắn dưới đây chưa thay thế một giáo trình đại cương đầy đủ.

## Cách dạy chung

Mỗi bài có: mục tiêu → câu hỏi dự đoán → mô hình và giả thiết → thay tham số → đo/quan sát → đối chiếu → giải thích sai lầm → bài tự làm. Lưu lời dự đoán và quan sát, không chỉ thời gian bấm chạy. Có step/pause/reset và bảng số liệu thay cho chỉ animation. Giáo viên có thể dùng cùng preset với mục tiêu khác nhau.

## 1. Ném xiên — engine projectile-v1

**Mục tiêu:** tách chuyển động ngang/dọc, đọc quỹ đạo và phân biệt vận tốc với gia tốc. **Giả thiết:** chất điểm, không cản không khí, g không đổi, đất phẳng, độ cao ban đầu y0≥0. Trục x sang phải, y lên; góc từ phương ngang. Engine dùng radian bên trong, UI nhập độ.

vx = v0 cos(theta); vy(t) = v0 sin(theta) − g t.
x(t) = vx t; y(t) = y0 + v0 sin(theta)t − 0.5 g t².
t_hit = [v0 sin(theta) + sqrt((v0 sin(theta))² + 2g y0)] / g.
t_peak = v0 sin(theta)/g với góc 0–90 độ; ymax = y0 + (v0 sin(theta))²/(2g); range = vx*t_hit.

Công thức v0² sin(2theta)/g chỉ áp dụng khi điểm rơi ngang độ cao điểm ném y0=0 trong mô hình này. Góc 45° tối ưu tầm xa ở cùng độ cao và v0 cố định, không kết luận cho mọi tình huống.

UI: speed 0–50 m/s; angle 0–90°; y0 0–20 m; g 1–20 m/s². Đây là bounds thiết kế đề xuất. speed=0,y0=0 có kết quả hoàn tất ngay, không NaN. Góc 0,y0=0 có t_hit=0 theo mô hình, không ép vật bay ngang mãi. Nếu hỗ trợ g=0 về sau phải có nhánh riêng; bản này chặn.

Dùng thời gian mô phỏng từ clock/deltaTime, không cộng cố định 1/60 mỗi frame. Lấy tọa độ theo công thức thời gian tuyệt đối để không lệch theo FPS. Chốt đúng t_hit khi chạm đất; không vẽ âm y rồi tính thêm tầm xa. Việc đổi g/v0/góc reset run hoặc yêu cầu bắt đầu run mới.

Đồ thị: x–y, y–t hoặc vy–t, nhãn và đơn vị rõ. Vectơ trọng lực luôn xuống; vận tốc tiếp tuyến quỹ đạo. Ở đỉnh, vy=0 nhưng gia tốc vẫn −g, và vx thường khác 0. Khối lượng không làm đổi quỹ đạo trong mô hình không lực cản.

**Hoạt động:** dự đoán góc 30° và 60° có tầm xa bằng nhau khi cùng v0,y0=0; chạy hai lượt, so range và độ cao. **Sai lầm:** cho rằng vật hết lực/gia tốc ở đỉnh, hoặc nhầm trọng lực nằm theo hướng chuyển động.

## 2. Free-body diagram — engine forces-horizontal-v1

**Mục tiêu:** chọn đúng hệ vật và lực tác dụng lên vật, không đưa “lực chuyển động” hay hai lực thuộc hai vật khác nhau vào một sơ đồ.

Preset A: vật nằm yên trên mặt phẳng ngang, chỉ trọng lực P=mg xuống và phản lực N=mg lên. Chúng cân bằng nhưng không phải cặp phản lực Newton III vì cùng tác dụng lên một vật.
Preset B: mặt phẳng ngang không ma sát, lực kéo ngang F. N=mg; ax=F/m; không thêm lực ma sát khi mu=0.
Preset C: vật **đang trượt sang phải**, lực kéo ngang F≥0, ma sát trượt fk=mu_k*N sang trái. ax=(F−fk)/m. Nếu kéo dài đến khi dừng, không tiếp tục cho ma sát đẩy vật tự trượt trái; engine v1 chỉ chấm snapshot khi đang trượt hoặc dừng run tại vận tốc 0.

Không áp fk=mu*N cho vật đang đứng yên để chấm ma sát nghỉ. Phần mở rộng ma sát nghỉ: |fs|≤mu_s*N, tự điều chỉnh để cân bằng lực kéo trước ngưỡng, và phải ghi trạng thái đang đứng/trượt. Không dùng công thức ma sát trượt cho mọi tình huống.

Chấm FBD: kiểm tra đủ loại lực, phương/chiều, lực thừa, điểm đặt biểu diễn và độ lớn theo rubric. Vector so bằng thành phần/độ lệch góc có tolerance (ví dụ ±10°), không bằng pixel cố định trên canvas. Thiết kế thao tác kéo thả **và** điều khiển bằng nút/chọn hướng/bàn phím. Cho sửa và xem lời giải sau thử; không tự xóa bài khi bấm kiểm tra.

**Hoạt động:** m=2kg, g=9.8m/s², F=10N, vật trượt phải, mu_k=0.2. Người học vẽ P,N,F,fk; đối chiếu N=19.6N,fk=3.92N,ax=3.04m/s². **Sai lầm:** ghép nhầm P và N thành cặp Newton III, hoặc vẽ ma sát cùng chiều trượt.

## 3. Điện trở Ohm — engine ohm-v1

Mạch DC một điện trở thuần ohmic lý tưởng, nguồn lý tưởng, bỏ điện trở dây và biến thiên nhiệt. I=U/R; P=UI=U²/R=I²R. U đơn vị V, R Ω, I A, P W. Không áp quan hệ tuyến tính cho mọi linh kiện như diode hoặc bóng đèn nóng lên mà không nêu điều kiện.

Bounds đề xuất U=0–24V, R=1–100Ω. R≤0 không hợp lệ với mô hình này, không hiển thị Infinity. U=0 có I=P=0. Cho đồ thị I–U tại R cố định và I–R tại U cố định; đồ thị thứ hai không tuyến tính. Nếu vẽ dòng quy ước và electron cần phân biệt chiều, không gọi hai chiều là cùng một thứ.

**Hoạt động:** U=12V,R=6Ω → I=2A,P=24W; giữ U, tăng R gấp đôi → I còn nửa. **Sai lầm:** nhìn animation nhanh hơn và kết luận dòng lớn hơn mà không có số liệu nhất quán. Không cần mô phỏng tốc độ electron thực.

## 4. Khúc xạ từng bước — engine refraction-v1

Mặt phân cách phẳng, hai môi trường đồng nhất/đẳng hướng, quang hình học. Các góc đo **từ pháp tuyến**. n1 sin(i)=n2 sin(r). Đặt s=(n1/n2)sin(i). Khi |s|≤1, r=asin(s); phản xạ có góc bằng góc tới. Khi n1>n2 và i>asin(n2/n1), xảy ra phản xạ toàn phần, không gọi asin trên số lớn hơn 1. Ở góc giới hạn, tia khúc xạ chạy dọc mặt phân cách.

Bounds n1,n2=1–2.5; i=0–89°. Điều khiển các bước: tia tới → pháp tuyến → đo i → tính r/nhận diện toàn phần → vẽ tia → giải thích. Có tiến/lùi và reset. Chỉ clamp sai số số thực rất nhỏ gần 1; không clamp mọi s>1 rồi vẽ tia giả.

Đổi n1/n2 cập nhật cả đường đi, số đo và giải thích. n1=n2 thì không đổi hướng. Không diễn giải bề dày/nét đậm tia là năng lượng chính xác nếu chưa tính hệ số Fresnel.

**Hoạt động:** n1=1,n2=1.5,i=30° → r≈19.4712°. n1=1.5,n2=1,i=50° → toàn phần; góc giới hạn≈41.8103°. **Sai lầm:** đo góc từ bề mặt hoặc luôn vẽ tia khúc xạ khi vượt góc giới hạn.

## 5. Nhiệt lượng — engine calorimetry-v1

Mô hình gia nhiệt một vật, nhiệt dung riêng c coi không đổi, không chuyển pha, không thất thoát, không có công cơ học. Q=m*c*(Tfinal−Tinitial), và Tfinal=Tinitial+Q/(m*c). m kg, c J/(kg.K), Q J, chênh lệch nhiệt độ K bằng chênh lệch số theo °C.

Bounds đề xuất m=0.1–5kg,c=100–5000J/(kg.K),Q=0–50000J,Tinitial=0–80°C. Khi giá trị dự đoán vượt giới hạn mô hình thực hành (ví dụ 95°C cho preset nước), báo “vượt phạm vi, chưa xét chuyển pha”, không vẽ nước lỏng nóng vô hạn. c=4180 cho ví dụ là xấp xỉ thực hành, không hằng số chính xác mọi nhiệt độ. Một thanh mức nhiệt diễn tả **tiến trình thêm Q**, không thời gian thực nếu chưa có mô hình công suất và thất thoát.

**Hoạt động:** m=0.5kg,c=4180,Q=20900J,Tinitial=20°C → tăng 10°C, kết quả 30°C. **Sai lầm:** nhầm nhiệt lượng với nhiệt độ hoặc dùng gram trong công thức đang yêu cầu kg.

## Flashcard/trắc nghiệm

Mặt trước nêu câu hỏi/điều kiện; mặt sau có công thức, đơn vị, giả thiết và lỗi dễ nhầm. Không dùng flashcard chỉ để đọc thuộc ký hiệu. Trắc nghiệm có đáp án nhiễu gắn hiểu nhầm, giải thích tại sao sai. Luyện tập cho xem lời giải sau thử; đề kiểm tra áp chính sách release.

## Chuẩn kỹ thuật chung

Engine nhận dữ liệu đã kiểm tra hữu hạn, trả dữ liệu vật lý độc lập renderer. Canvas/SVG chỉ ánh xạ mét/newton/góc sang pixel; không tính vật lý từ pixel và không để responsive đổi đáp án. Lưu precision đủ, chỉ làm tròn khi hiển thị. Khôi phục tham số/lượt chạy không trộn engineVersion. Có Pause/Step/Reset, nhãn/đơn vị, bảng dữ liệu, fallback khi JS/Canvas không sẵn sàng. Không dùng requestAnimationFrame làm đồng hồ thi.
