# S05 · Luyện OBS cá nhân, CHƯA DUYỆT

§18 yêu cầu một video cho mỗi màn thực tế được duyệt. Chỉ quay minh chứng phần mình thực hiện. Tên theo mã nhóm thật, ví dụ SV1-01-simulation.mp4 nếu là SV1 và đây là clip thứ nhất. Bật mặt và giọng, mở Canva trang 2, giải thích vì sao quỹ đạo ở trung tâm và số liệu nằm ngoài canvas. Giấu thông tin đăng nhập. Các đoạn trích dưới đây từ RC d02c828. Các giá trị tính tay là mốc đối chiếu, chưa phải kết quả quay.

## 1 · Vào phòng

Ở checkout đã cài npm ci, kiểm tra git status -sb. Dùng nhánh riêng từ mã được nhóm chốt, ví dụ git switch -c feature/task-18-s05. Trong PowerShell đặt $env:PHYSICSIM_PORT='5191' rồi npm run dev nếu cổng trống. Mở http://127.0.0.1:5191/, chọn sinh viên demo, vào bài ném xiên và mở thí nghiệm ở chế độ một lượt mới. Cổng riêng có dữ liệu riêng. Mở pages/simulation.html và chỉ vùng tương tác.


[pages/simulation.html L3–4](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/pages/simulation.html#L3-L4)

~~~
<title>Thí nghiệm ảo · PhysicsSim</title><link rel="stylesheet" href="./css/style.css"></head>
<body data-page="simulation"><a class="skip" href="#main">Bỏ qua điều hướng</a>
~~~

Trang nạp CSS chung, data-page định danh màn. Tìm #content và js/app.js ở cuối trang. Các nút được tạo từ JS.

## 2 · Dự đoán và nhập

Chọn Preset chuẩn, kiểm tra lại từng ô vì preset phụ thuộc bài. Nhập v₀ = 20 m/s, θ = 45°, y₀ = 0 m, g = 9,8 m/s². Dự đoán tầm xa. Thử vận tốc âm, chỉ ra giới hạn rồi nhập lại 20.

[js/physics.js L8–18](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/physics.js#L8-L18)

~~~
export function projectile(input) {
  const { speed, angleDeg, initialHeight, g } = input;
  limit(speed, 0, 50, 'VALIDATION_SPEED');
  limit(angleDeg, 0, 90, 'VALIDATION_ANGLE');
  limit(initialHeight, 0, 20, 'VALIDATION_HEIGHT');
  limit(g, 1, 20, 'VALIDATION_GRAVITY_POSITIVE');
  const vx = angleDeg === 90 ? 0 : speed * Math.cos(angleDeg * radians);
  const vy = speed * Math.sin(angleDeg * radians);
  const timeOfFlight = (vy + Math.sqrt(vy * vy + 2 * g * initialHeight)) / g;
  return { range: vx * timeOfFlight, maxHeight: initialHeight + vy * vy / (2 * g),
    timeOfFlight, vx, vy, initialHeight, g };
~~~

Mô hình bỏ qua lực cản, lấy chiều dương y hướng lên. Máy dùng radian nên nhân góc theo độ với π/180. vx = v₀ cos θ giữ nguyên, vy₀ = v₀ sin θ. Từ y(T) = 0 lấy nghiệm không âm lớn hơn T = (vy₀ + √(vy₀² + 2gy₀))/g. Tầm xa R = vx T. Tại đỉnh vy = 0 nên H = y₀ + vy₀²/(2g). Với bộ số trên T ≈ 2,886 s, R ≈ 40,82 m, H ≈ 10,20 m. Không dùng T = 2vy₀/g khi y₀ khác 0.

## 3 · Chạy, tạm dừng và tua

Bấm Chạy, Tạm dừng rồi kéo đến 1 s. Đọc điểm trên quỹ đạo, đồ thị độ cao và số liệu.

[js/physics.js L20–25](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/physics.js#L20-L25)

~~~
export function positionAt(model, seconds) {
  if (!Number.isFinite(seconds)) throw new PhysicsError('VALIDATION_TIME');
  const t = Math.max(0, Math.min(seconds, model.timeOfFlight));
  return { t, x: model.vx * t, y: Math.max(0, model.initialHeight + model.vy * t - model.g * t * t / 2),
    vx: model.vx, vy: model.vy - model.g * t };
}
~~~

x = vx t, y = y₀ + vy₀ t − gt²/2, vy = vy₀ − gt. Tại 1 s mong đợi x ≈ 14,14 m, y ≈ 9,24 m. Thời gian bị chặn trong [0,T], độ cao không âm. Thử tua đến điểm rơi.

## 4 · Chuyển 2D sang 3D khi đang dừng ở 1 s

Chọn 3D, xoay camera, chuyển Nhìn ngang x–y rồi quay lại 2D. So thời gian, x, y trước và sau. Nếu thiếu WebGL, nêu rõ chỉ kiểm được 2D.

[js/projectile-lab.js L15–18](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/projectile-lab.js#L15-L18)

~~~
  const at = time => {
    const point = positionAt(model,time);
    return {...point, z:0, landed:time >= model.timeOfFlight, acceleration:{x:0,y:-model.g,z:0}};
  };
~~~


[js/simulation.js L242–252](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L242-L252)

~~~
  function draw3D(){if(scene && currentPoints.length)scene.draw(currentPoints,vectors,currentPose,displayThrower.checked);}
  function render(time,phase){
    if(!lab)return;
    const held=time<0;
    currentPoints=lab.frame(Math.max(0,time));
    currentPose=sceneStart()<0?throwPose(time,currentPoints[0]):null;
    track.value=String(time);
    track.setAttribute('aria-valuetext',number(time)+' giây');
    timeReadout.value=number(time)+' / '+number(lab.extent.time)+' s';
    xy.update(currentPoints,time);
    yt.update(currentPoints,time);
~~~


[js/simulation.js L260–262](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L260-L262)

~~~
      if(values[index].textContent!==formatted)values[index].textContent=formatted;
    });
    draw3D();
~~~

Mỗi lượt lấy positionAt từ engine và giữ z = 0. Cùng currentPoints đi vào xy, yt, số liệu và cảnh 3D. Camera đổi góc nhìn, không tạo thêm chuyển động vật lý.

## 5 · Phân biệt hai mốc thời gian

Khi không so sánh hoặc phát lại, chọn Người ném · 1,65 m. Đặt lại và tiến từng bước từ lúc chuẩn bị, quan sát tay trước lúc thả, lúc thả và sau đó.

[js/thrower.js L2–4](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/thrower.js#L2-L4)

~~~
  id:'thrower-v1', lead:-1.1, initialHeight:1.65, speed:8, angleDeg:38
});

~~~


[js/simulation.js L117–118](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L117-L118)

~~~
  let scenePreset=hasThrower(record?.scene,baseA)?throwerPreset.id:null;
  const sceneStart=()=>!compare && hasThrower(scenePreset,baseA)?throwerPreset.lead:0;
~~~


[js/simulation.js L244–247](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L244-L247)

~~~
    if(!lab)return;
    const held=time<0;
    currentPoints=lab.frame(Math.max(0,time));
    currentPose=sceneStart()<0?throwPose(time,currentPoints[0]):null;
~~~


[js/simulation.js L254–259](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L254-L259)

~~~
    const message=currentPose
      ? currentPose.phase+(held?' · bóng còn trong tay. Vật lý bắt đầu tại t = 0.':' · t tính từ lúc rời tay.')
      : '';
    if(phaseNote.textContent!==message)status(phaseNote,message);
    [currentPoints[0].x,currentPoints[0].y].forEach((value,index)=>{
      const formatted=held?'—':number(value);
~~~

Đây là bộ số khác, 8 m/s và 38°. Đoạn −1,1 đến dưới 0 là động tác minh họa, bóng đi cùng tay, bảng tọa độ hiển thị dấu gạch. Engine nhận tối thiểu 0. Tại t = 0 bóng rời tay ở (0, 1,65 m). Sau đó tay tiếp tục động tác, bóng theo phương trình. Không cộng 1,1 s vào T.

## 6 · Thử tốc độ và hai lượt

Chạy ở hai tốc độ, dừng và tua lại cùng mốc. Thử tiến/lùi 0,1 s giữa chuyến bay. Chọn cặp 30°/60° và tua đến khi lượt thấp hơn đã rơi.

[js/clock.js L7–10](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/clock.js#L7-L10)

~~~
  function rebase(timestamp) { anchor = elapsed; anchorTime = timestamp; }
  function advance(timestamp) {
    elapsed = Math.min(duration, Math.max(start, anchor + (timestamp - anchorTime) * speed / 1000));
    if (elapsed >= duration) phase = 'completed';
~~~


[js/simulation.js L391–393](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L391-L393)

~~~
    compare=true;scenePreset=null;baseA={...baseA,speed:20,angleDeg:30,initialHeight:0};
    baseB={...baseA,angleDeg:60};
    a.set(baseA);b.set(baseB); prepare();
~~~


[js/projectile-lab.js L26–33](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/projectile-lab.js#L26-L33)

~~~
export function laboratory(inputs) {
  const runs=inputs.map(({params,engineVersion:version},i)=>({...experiment(params,version),...series[i]}));
  const extent={
    x:Math.max(1,...runs.map(r=>r.result.range)),
    y:Math.max(1,...runs.map(r=>r.result.maxHeight)),
    time:Math.max(...runs.map(r=>r.result.timeOfFlight))
  };
  return {runs,extent,frame(time){return runs.map(run=>({...run.at(time),label:run.label}));}};
~~~

Chênh lệch timestamp tính bằng ms, nhân hệ số phát rồi chia 1000. Tốc độ phát không thay g. Cùng vận tốc, g, điểm đi và đến cùng độ cao, không lực cản nên R = v₀² sin(2θ)/g bằng nhau. Đồng hồ chung dùng T lớn hơn. Lượt kết thúc trước giữ ở điểm rơi nhờ positionAt và cờ landed.

## 7 · Lưu và kiểm tra lại

Về một lượt, chạy thử, ghi dự đoán và nhận xét, lưu kết quả bằng tài khoản sinh viên rồi mở lại trong cùng hồ sơ và origin.

[js/simulation.js L428–431](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L428-L431)

~~~
    try{
      if(compare)await api.saveComparison(lessonId,runId,lab.runs.map(r=>r.params),prediction.value,reflection.value,preset?.id);
      else await api.saveRun(lessonId,runId,lab.runs[0].params,{prediction:prediction.value,reflection:reflection.value,scene:scenePreset,presetId:preset?.id});
      saved=true;
~~~

Giải thích nhánh lưu một lượt và so sánh. Đây là dữ liệu demo cục bộ. Nếu không lưu được, kiểm tra vai trò và chế độ mock trước khi quay tiếp.

## 8 · Một thay đổi tự làm khi quay

Ở chế độ một lượt, tạm dừng giữa chuyến bay. Dùng Tab để tìm hai nút bước. Mở đúng dòng sau.

[js/simulation.js L133–133](https://github.com/Noname000-Zero/cse122-physicssim/blob/d02c828/js/simulation.js#L133-L133)

~~~
  const run=button('Chạy',true),pause=button('Tạm dừng'),step=button('Bước +0,1 s'),back=button('Bước −0,1 s'),reset=button('Đặt lại'),save=button('Lưu kết quả',true);
~~~

Ngay sau dòng đó tự thêm hai tên truy cập, giữ nhãn gốc ở đầu để người dùng giọng nói vẫn có thể gọi theo chữ nhìn thấy.

    step.setAttribute('aria-label', 'Bước +0,1 s (tiến)');
    back.setAttribute('aria-label', 'Bước −0,1 s (lùi)');

Không sửa engine. Dừng server thử bằng Ctrl+C, chạy npm test rồi npm run dev trong cùng cửa sổ, Ctrl+F5. Trong DevTools → Accessibility kiểm tra Name của từng nút. Dùng Tab và Enter khi đang dừng, từ 1,0 → 1,1 → 1,0 s, tọa độ phải trở về như cũ. Kiểm tra khi chạy nút bước bị khóa. Thực hiện lại thao tác được yêu cầu. Nếu chưa đạt, sửa rồi kiểm tra lại trước khi commit.

    git status -sb
    git diff -- js/simulation.js
    git add -- js/simulation.js
    git diff --cached
    git commit -m "fix: làm rõ hướng bước thời gian cho trình đọc màn hình (TASK-18 S05)"
    git push -u origin HEAD
    git log -1 --oneline

Chỉ commit khi diff đã stage đúng phần vừa thực hiện. Hiện commit GitHub, mã task và nhánh, cập nhật board với URL thật. Mở PR về dev. Không ghi nhận đóng góp thay người khác.