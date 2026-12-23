import { enforcePresetBounds } from './authoring-model.js';
import { disclosure, downloadReport, labGuide } from './lab-tools.js';
import { favoriteControl, visitStudy } from './study.js';
import { api } from './api.js';
import { laboratory, engineVersion } from './projectile-lab.js';
import { plot } from './projectile-plot.js';
import { createClock } from './clock.js';
import { hasThrower, throwPose, throwerPreset } from './thrower.js';
import { studioDemo, publicProjectile, fullscreenControl } from './studio.js';
import { element, button, field, block, status, notice, action, number, table } from './ui.js';

const phaseNames={idle:'Sẵn sàng',running:'Đang chạy',paused:'Đã tạm dừng',completed:'Đã hoàn thành'};
const valueFields=[['t','t của lượt (s)'],['x','x (m)'],['y','y (m)'],['vx','vₓ (m/s)'],['vy','vᵧ (m/s)']];
const toggles={velocity:true,vx:false,vy:false,acceleration:true};

function numeric(options){return element('input','',{type:'number',step:'any',required:'',...options});}
function picker(entries,label){
  const node=element('select','',{'aria-label':label});
  for(const [value,text] of entries)node.append(element('option',text,{value}));
  return node;
}
function inputGroup(letter='',bounds={}){
  const group=element('fieldset','',{class:'lab-params'});
  group.append(element('legend',letter?'Thí nghiệm '+letter:'Tham số'));
  const [sMin,sMax]=bounds.speed??[0,50], [aMin,aMax]=bounds.angleDeg??[0,90];
  const speed=numeric({min:sMin,max:sMax}), angle=numeric({min:aMin,max:aMax});
  const prefix=letter?letter+' · ':'';
  const speedRange=element('input','',{type:'range',min:sMin,max:sMax,step:'any'});
  const angleRange=element('input','',{type:'range',min:aMin,max:aMax,step:'any'});
  const [heightMin,heightMax]=bounds.initialHeight??[0,20], [gMin,gMax]=bounds.g??[1,20];
  const height=numeric({min:heightMin,max:heightMax}), gravity=numeric({min:gMin,max:gMax});
  const heightRange=element('input','',{type:'range',min:heightMin,max:heightMax,step:'any'});
  const gravityRange=element('input','',{type:'range',min:gMin,max:gMax,step:'any'});
  const fields=[[speed,speedRange],[angle,angleRange],[height,heightRange],[gravity,gravityRange]];
  group.append(field(prefix+'Vận tốc ban đầu (m/s)',speed),field(prefix+'Góc ném (°)',angle),
    field(prefix+'Thanh trượt vận tốc',speedRange),field(prefix+'Thanh trượt góc',angleRange),
    field(prefix+'Độ cao ban đầu (m)',height),field(prefix+'Thanh trượt độ cao',heightRange),
    field(prefix+'Gia tốc trọng trường (m/s²)',gravity),field(prefix+'Thanh trượt gia tốc',gravityRange));
  return {group,speed,angle,fields,set(p){speed.value=speedRange.value=p.speed;angle.value=angleRange.value=p.angleDeg;height.value=heightRange.value=p.initialHeight;gravity.value=gravityRange.value=p.g;},
    get(base){return {...base,speed:speed.valueAsNumber,angleDeg:angle.valueAsNumber,initialHeight:height.valueAsNumber,g:gravity.valueAsNumber};}};
}
function liveTable(runs){
  const grid=table(['Lượt',...valueFields.map(([,label])=>label),'Trạng thái'],
    runs.map(run=>[run.label,...valueFields.map(()=>''),'']));
  const rows=[...grid.querySelectorAll('tbody tr')];
  rows.forEach((row,i)=>row.dataset.series=runs[i].label);
  return {grid,update(points,held){
    points.forEach((p,i)=>{
      const row=rows[i];
      valueFields.forEach(([key],j)=>{
        const value=held || p.landed && (key==='vx'||key==='vy')?'—':number(p[key]);
        if(row.cells[j+1].textContent!==value)row.cells[j+1].textContent=value;
        row.dataset[key]=String(p[key]);
      });
      const phase=held?'Chưa thả':p.landed?'Đã chạm đất':'Đang bay';
      if(row.cells[6].textContent!==phase)row.cells[6].textContent=phase;
    });
  }};
}
function legend(runs){
  const items=element('ul','',{class:'lab-key'});
  for (const r of runs){
    const item=element('li',r.label+' · '+number(r.params.angleDeg)+'° · '+number(r.params.speed)+' m/s · y₀ '+number(r.params.initialHeight)+' m');
    item.style.setProperty('--series-color','var(--trajectory-'+r.label.toLowerCase()+', '+r.color+')');
    item.dataset.series=r.label;
    items.append(item);
  }
  return items;
}

export async function simulation(root,params) {
  const storedRun=params.get('run'),storedPair=params.get('comparison');
  const replay=Boolean(storedRun||storedPair), publicDemo=studioDemo(params);
  const entry=params.get('view');
  let record, lessonId=params.get('lesson');
  const feedback=notice();
  if(replay){
    try{
      record=storedRun?await api.runForReplay(storedRun):await api.comparisonForReplay(storedPair);
      lessonId=record.lessonId;
    }catch(error){
      if(error.code!=='REPLAY_UNAVAILABLE')throw error;
      root.append(block('Phát lại',element('p',error.message),element('a','Về lịch sử',{href:'./my-progress.html'})));
      return;
    }
  }
  if(!lessonId && !publicDemo){
    root.append(block('Chọn bài trước',element('p','Mở bài ném xiên để gắn lượt chạy với đúng bài.'),element('a','Đọc bài ném xiên',{href:'./lesson-view.html?lesson=l1'})));
    return;
  }
  const reading=publicDemo?null:api.studySummary().catch(error=>({error}));
  const requested=params.get('preset');
  const preset=replay?null:publicDemo?(requested?await api.publicPreset(requested):await publicProjectile()):await api.simulationForLesson(lessonId,requested);
  if(preset&&preset.engine!=='projectile-v1')throw new Error('Preset này không dùng engine ném xiên.');
  const custom=Boolean(preset?.authorId);
  if(!replay && !preset) {
    root.append(block('Thí nghiệm mẫu',element('p','Chưa có thí nghiệm ném xiên mẫu.')));
    return;
  }
  let compare=Boolean(storedPair), baseA=record?.paramsSnapshot??record?.experiments?.[0]?.paramsSnapshot??preset?.params;
  const initialAngle=Number(params.get('angle'));
  if(!replay && !custom && params.has('angle') && Number.isFinite(initialAngle) && initialAngle>=0 && initialAngle<=90)
    baseA={...baseA,angleDeg:initialAngle};
  let baseB=record?.experiments?.[1]?.paramsSnapshot??{...baseA,angleDeg:custom?baseA.angleDeg:60};
  const a=inputGroup('',preset?.bounds),b=inputGroup('B',preset?.bounds);
  a.set(baseA);b.set(baseB);
  const comparison=element('input','',{type:'checkbox'});
  comparison.checked=compare;
  const template=button('Preset 30° / 60°');
  const thrower=button('Người ném · 1,65 m'), standard=button('Preset chuẩn');
  const displayThrower=element('input','',{type:'checkbox'});
  displayThrower.checked=true;
  const throwerOption=field('Hiện nhân vật',displayThrower);
  const presetQuestion=element('p','',{class:'lab-preset-question'});
  const presets=element('div','',{class:'actions lab-presets'});
  presets.append(...(custom?[standard]:[thrower,standard,template]));
  let scenePreset=hasThrower(record?.scene,baseA)?throwerPreset.id:null;
  const sceneStart=()=>!compare && hasThrower(scenePreset,baseA)?throwerPreset.lead:0;
  const phaseNote=notice(), rulerNote=element('p','',{class:'lab-assumption'});
  const prediction=element('textarea','',{rows:2,maxlength:1000});
  const reflection=element('textarea','',{rows:2,maxlength:1000});
  prediction.value=record?.prediction??'';reflection.value=record?.reflection??'';
  const pairNotes=element('div','',{class:'stack lab-notes',id:'so-tay'});
  const compareNotice=element('p','Kiểm chứng góc bổ sung khi cùng vận tốc, cùng độ cao xuất phát/điểm rơi và cùng g.');
  pairNotes.append(element('h3','Sổ tay thí nghiệm'),
    element('p','Ghi dự đoán, chạy thử, dùng đồ thị và bảng để đối chiếu rồi viết kết luận.'),compareNotice,
    field('Dự đoán',prediction),field('Nhận xét',reflection));
  const controls=element('div','',{class:'stack'});
  controls.append(presets,presetQuestion,a.group,b.group,rulerNote);
  const compareToggle=field('So sánh A/B',comparison);
  compareToggle.classList.add('lab-ab-switch');

  const run=button('Chạy',true),pause=button('Tạm dừng'),step=button('Bước +0,1 s'),back=button('Bước −0,1 s'),reset=button('Đặt lại'),save=button('Lưu kết quả',true);
  const actions=element('div','',{class:'actions'});
  actions.append(run,pause,back,step,reset);
  const speed=picker([['0.25','0,25×'],['0.5','0,5×'],['1','1×'],['2','2×'],['4','4×']],'Tốc độ phát');
  speed.value='1';
  const track=element('input','',{type:'range',min:'0',max:'0',step:'any','aria-label':'Thời gian mô phỏng'});
  const timeReadout=element('output','0 s',{class:'time-value','aria-live':'off'});
  const timeControls=element('div','',{class:'lab-time'});
  timeControls.append(field('Thời gian mô phỏng',track),timeReadout,field('Tốc độ phát',speed));
  const marks=element('div','',{class:'actions lab-events'});
  const phaseLabel=notice(), invalid=notice(), summary=element('p','',{class:'summary'});
  const timings=block('Timeline',timeControls,actions,marks,phaseLabel);
  timings.className='lab-timeline';
  timings.id='lab-timeline';

  const enable2D=button('2D'),enable3D=button('3D'), viewMessage=notice();
  const views=element('div','',{class:'actions lab-view'});
  views.setAttribute('role','group');
  views.setAttribute('aria-label','Chế độ hiển thị');
  views.append(enable2D,enable3D);
  enable2D.setAttribute('aria-pressed','true');
  enable3D.setAttribute('aria-pressed','false');
  const cameraBox=element('div','',{class:'actions lab-camera',hidden:''});
  const camera=picker([['diagonal','Phối cảnh'],['side','Nhìn ngang x–y'],['top','Nhìn từ trên'],['close','Cận cảnh thả bóng']],'Góc nhìn 3D');
  const resetCamera=button('Đặt lại camera'), closer=button('Thu phóng +'), farther=button('Thu phóng −');
  const closeOption=camera.querySelector('[value=close]');
  cameraBox.append(field('Góc nhìn 3D',camera),resetCamera,closer,farther,throwerOption);
  const vectors={...toggles};
  for(const [key,label] of [['velocity','Vectơ vận tốc'],['vx','Vectơ vₓ'],['vy','Vectơ vᵧ'],['acceleration','Vectơ gia tốc']]){
    const input=element('input','',{type:'checkbox'});
    input.checked=vectors[key];
    input.onchange=()=>{vectors[key]=input.checked;draw3D();};
    const option=field(label,input);
    option.classList.add('lab-choice');
    cameraBox.append(option);
  }
  const vectorKey=element('p','Trục x màu cam, trục y màu lam. Vectơ khi đang bay dùng tím cho vận tốc, lam cho thành phần và cam đỏ cho gia tốc. Độ dài minh họa. Kéo để xoay, cuộn hoặc chụm để zoom.',{class:'lab-vector-key',hidden:''});
  const stage2=element('div','',{class:'graph','data-testid':'stage-2d'});
  const stage3=element('div','',{class:'graph stage-3d','data-testid':'stage-3d',hidden:''});
  const stageTime=element('div','',{class:'graph','data-testid':'plot-time'});
  const keyBox=element('div');
  const liveBox=element('div');
  const compareBox=element('div');
  const metrics=element('dl','',{class:'lab-result-metrics','aria-label':'Dự báo cho cả lượt ném'});
  const resultValues=[['Tầm xa','m'],['Độ cao đỉnh','m'],['Thời gian bay','s']].map(([label,unit])=>{
    const group=element('div'), value=element('dd');
    value.dataset.unit=unit;
    group.append(element('dt',label),value);
    metrics.append(group);
    return value;
  });
  const renderBox=element('section','',{class:'lab-console','aria-labelledby':'lab-stage-title'});
  const toolbar=element('div','',{class:'lab-toolbar'});
  const tools=element('div','',{class:'actions lab-tools'});
  tools.append(views,compareToggle,fullscreenControl(renderBox));
  toolbar.append(element('h2','Quỹ đạo ném',{id:'lab-stage-title'}),tools);
  const telemetry=element('div','',{class:'lab-telemetry'});
  const position=element('dl','',{class:'lab-position','aria-label':'Vị trí vật tại thời điểm đang xem'});
  const positionSeries=element('span','Lượt A',{class:'lab-position-series',hidden:''});
  const values=['x','y'].map(axis=>{
    const group=element('div'), value=element('dd');
    group.append(element('dt',axis+' (m)'),value);position.append(group);return value;
  });
  const positionBox=element('div','',{class:'lab-position-box',id:'lab-position-display'});
  positionBox.append(positionSeries,position);
  telemetry.append(keyBox,positionBox);
  const coordinates=element('input','',{type:'checkbox','aria-controls':positionBox.id});
  coordinates.checked=true;
  coordinates.onchange=()=>{positionBox.hidden=!coordinates.checked;};
  const coordinateOption=field('Hiện tọa độ x–y',coordinates);
  coordinateOption.className='lab-choice lab-measure';
  const stage=element('div','',{class:'lab-stage'});
  stage.append(stage2,stage3);
  renderBox.append(toolbar,viewMessage,stage,telemetry,phaseNote,timings,cameraBox,vectorKey,coordinateOption);
  const setup=block('Thiết lập thí nghiệm',controls,invalid,
    element('p','Chất điểm chuyển động trong mặt phẳng x–y, z = 0. Mặt đất phẳng, bỏ qua lực cản.',{class:'lab-assumption'}),
    ...(publicDemo?[element('p','Đang xem bản thử công khai. Mở bài học bằng tài khoản sinh viên để lưu kết quả.',{class:'lab-assumption'})]:[]));
  setup.append(element('p','x = v₀ cos(θ)·t · y = y₀ + v₀ sin(θ)·t − gt²/2',{class:'lab-formula'}),
    disclosure('Vì sao tách theo hai trục?','Bỏ qua lực cản nên lực duy nhất là trọng lực hướng xuống. Vận tốc theo x không đổi; vận tốc theo y giảm một lượng g sau mỗi giây.'));
  setup.classList.add('lab-inspector');
  const workspace=element('div','',{class:'lab-workspace'});
  const side=element('div','',{class:'lab-side stack'});
  workspace.append(renderBox,side);
  const analysis=element('div','',{class:'lab-analysis',id:'phan-tich'});
  analysis.append(block('Đồ thị y–t',stageTime,element('p','◆ Đỉnh · ○ Chạm đất · nét đứng chỉ thời gian đang xem.',{class:'lab-caption'})),
    block('Số liệu tại thời điểm đang xem',liveBox,
      element('p','Cuộn ngang để xem các cột còn lại.',{class:'lab-table-hint'})));
  const saveHint=element('p','Đến mốc Chạm đất để lưu lượt.',{class:'lab-caption'});
  const report=button('Tải báo cáo');
  const result=block('Kết quả toàn lượt',summary,metrics,compareBox,
    disclosure('Vì sao tầm xa thay đổi?','Tầm xa là vận tốc ngang nhân thời gian bay. Khi độ cao thả và độ cao rơi bằng nhau, với cùng vận tốc và không lực cản, 30° và 60° cùng cho một giá trị sin(2θ).'),
    pairNotes,save,report,saveHint,feedback);
  result.classList.add('lab-results');
  side.append(setup,result);
  workspace.append(analysis);
  const title=root.closest('main').querySelector('h1');
  title.textContent=custom?preset.title:'Ném xiên';
  if(custom)setup.prepend(element('p',preset.goal+' '+preset.assumption,{class:'lab-assumption'}));
  const jump=element('nav','',{class:'lab-jump','aria-label':'Trong phòng thí nghiệm'});
  for(const [label,href] of [['Điều khiển','#lab-timeline'],['Đồ thị và số liệu','#phan-tich'],['Sổ tay','#so-tay']]) {
    jump.append(element('a',label,{href}));
  }
  const studyNotice=notice();
  root.append(jump,...(replay?[element('p','Phát lại từ snapshot đã lưu · '+(record.engineVersion??engineVersion),{class:'review-label'})]:[]),
    workspace,studyNotice);

  let lab,xy,yt,live,currentPoints=[],currentPose=null,scene=null,view=sceneStart()<0?'3d':'2d',generation=0;
  let runId,saved=false,saving=false;
  const clock=createClock({now:()=>performance.now(),request:requestAnimationFrame.bind(window),cancel:cancelAnimationFrame.bind(window),onUpdate:render});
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
    live.update(currentPoints,held);
    const message=currentPose
      ? currentPose.phase+(held?' · bóng còn trong tay. Vật lý bắt đầu tại t = 0.':' · t tính từ lúc rời tay.')
      : '';
    if(phaseNote.textContent!==message)status(phaseNote,message);
    [currentPoints[0].x,currentPoints[0].y].forEach((value,index)=>{
      const formatted=held?'—':number(value);
      if(values[index].textContent!==formatted)values[index].textContent=formatted;
    });
    draw3D();
    if(phaseLabel.textContent!==phaseNames[phase])status(phaseLabel,phaseNames[phase]);
    setControls();
  }
  function setControls(){
    const playing=clock.phase==='running', done=clock.phase==='completed';
    for(const input of [comparison,...a.fields.flat(),...b.fields.flat(),template,thrower,standard])input.disabled=replay||playing||saving;
    if(compare){thrower.disabled=true;standard.disabled=true;}
    const withRig=sceneStart()<0;
    throwerOption.hidden=!withRig;
    closeOption.hidden=closeOption.disabled=!withRig;
    prediction.readOnly=reflection.readOnly=replay||saving;
    run.disabled=!lab||playing||done;
    pause.disabled=!playing;
    step.disabled=!lab||playing||done;
    back.disabled=!lab||playing||clock.time<=sceneStart();
    reset.disabled=!lab||saving;
    track.disabled=!lab||lab.extent.time===sceneStart();
    enable3D.disabled=!lab;
    report.disabled=!lab;
    save.hidden=replay||publicDemo;
    saveHint.hidden=save.hidden||compare||done||!lab;
    save.disabled=!lab||saving||saved||(!compare&&!done);
  }
  function closeScene(){
    generation++;
    scene?.dispose();scene=null;
    stage3.hidden=cameraBox.hidden=vectorKey.hidden=true;
    enable3D.setAttribute('aria-pressed','false');
    enable2D.setAttribute('aria-pressed','true');
    stage2.hidden=false;
  }
  async function setView(next){
    view=next;
    closeScene();
    status(viewMessage,'');
    if(view==='2d'||!lab)return;
    const current=generation;
    status(viewMessage,'Đang tải 3D…','loading');
    const fallback=()=>{
      if(current!==generation)return;
      view='2d';closeScene();
      status(viewMessage,'3D không khả dụng. Đã chuyển về 2D, giữ nguyên lượt và thời gian.','error');
    };
    try{
      const {mountScene}=await import('./projectile-3d.js');
      if(current!==generation)return;
      stage3.hidden=false;
      scene=mountScene(stage3,lab,fallback,sceneStart()<0);
      stage2.hidden=true;
      cameraBox.hidden=vectorKey.hidden=false;
      enable3D.setAttribute('aria-pressed','true');
      enable2D.setAttribute('aria-pressed','false');
      camera.value=sceneStart()<0?'close':'diagonal';
      scene.view(camera.value);
      draw3D();
      status(viewMessage,'');
    }catch{fallback();}
  }
  function prepare(){
    clock.dispose();saved=false;runId=crypto.randomUUID();
    a.group.querySelector('legend').textContent=compare?'Thí nghiệm A':'Tham số';
    b.group.hidden=!compare;
    compareNotice.hidden=!compare;
    comparison.checked=compare;
    positionSeries.hidden=!compare;
    save.textContent=compare?'Lưu phiên so sánh':'Lưu kết quả';
    status(feedback,'');
    try{
      const inputs=replay?(record.experiments??[record]).map(row=>({params:row.paramsSnapshot,engineVersion:row.engineVersion??engineVersion})):
        [{params:a.get(baseA)},...(compare?[{params:b.get(baseB)}]:[])];
      inputs.forEach(({params})=>enforcePresetBounds(preset,params));
      if(!hasThrower(scenePreset,inputs[0].params))scenePreset=null;
      baseA={...inputs[0].params};
      if(inputs[1])baseB={...inputs[1].params};
      lab=laboratory(inputs);
      xy=plot(lab);yt=plot(lab,true);live=liveTable(lab.runs);
      stage2.replaceChildren(xy.chart);stageTime.replaceChildren(yt.chart);liveBox.replaceChildren(live.grid);
      keyBox.replaceChildren(legend(lab.runs));
      compareBox.replaceChildren(table(['Lượt','Tầm xa (m)','Đỉnh (m)','Bay (s)'],lab.runs.map(r=>[
        r.label,number(r.result.range),number(r.result.maxHeight),number(r.result.timeOfFlight)
      ])));
      const {range,maxHeight,timeOfFlight}=lab.runs[0].result;
      summary.textContent=compare?'Dự báo lượt A · đối chiếu A/B trong bảng.':'Dự báo theo tham số đang chọn.';
      metrics.hidden=compare;
      compareBox.hidden=!compare;
      [range,maxHeight,timeOfFlight].forEach((value,i)=>{
        resultValues[i].replaceChildren(document.createTextNode(number(value)),element('span',' '+resultValues[i].dataset.unit));
      });
      const events=lab.runs.flatMap(r=>r.milestones.map(mark=>{
        const jump=button(r.label+' · '+mark.name+' ('+number(mark.time)+' s)');
        jump.onclick=()=>clock.seek(mark.time);
        return jump;
      }));
      if(sceneStart()<0){
        const release=button('Đến lúc thả · 0 s');
        release.onclick=()=>clock.seek(0);
        events.unshift(release);
      }
      marks.replaceChildren(...events);
      track.min=String(sceneStart());
      presetQuestion.textContent=compare
        ? 'Hai góc bổ sung có đi xa bằng nhau khi giữ cùng vận tốc và độ cao không?'
        : sceneStart()<0 ? 'Nếu thả bóng cao 1,65 m, vật có ở trên không lâu hơn cùng một cú ném sát đất không?'
          : 'Giữ vận tốc. Đổi góc ném. Góc nào cho tầm xa lớn nhất khi độ cao thả và điểm rơi bằng nhau?';
      rulerNote.textContent=sceneStart()<0
        ? 'y₀ = 1,65 m · 1,1 giây đầu minh họa động tác. Vạch và vòng điểm rơi được chiếu trong cảnh 3D.'
        : 'Vòng tròn trên mặt đất biểu thị điểm rơi; xem chiều cao ban đầu trong chú giải.';
      track.max=String(lab.extent.time);
      status(invalid,'');
      clock.reset(lab.extent.time,sceneStart());
      void setView(view);
    }catch(error){
      lab=null;currentPoints=[];closeScene();
      for(const region of [stage2,stageTime,liveBox,keyBox,compareBox,marks])region.replaceChildren();
      summary.textContent='';metrics.hidden=true;values.forEach(node=>{node.textContent='—';});status(phaseLabel,'');
      const messages={
        VALIDATION_HEIGHT:'Nhập độ cao ban đầu từ 0 đến 20 m.',
        VALIDATION_GRAVITY_POSITIVE:'Nhập gia tốc trọng trường từ 1 đến 20 m/s².',
        VALIDATION:error.message
      };
      status(invalid,replay?'Không thể phát lại snapshot. '+error.message:
        messages[error.code] ??
        'Nhập vận tốc từ 0 đến 50 m/s và góc từ 0 đến 90° (không để trống).','error');
      setControls();
    }
  }
  comparison.onchange=()=>{compare=comparison.checked;prepare();};
  template.onclick=()=>{
    compare=true;scenePreset=null;baseA={...baseA,speed:20,angleDeg:30,initialHeight:0};
    baseB={...baseA,angleDeg:60};
    a.set(baseA);b.set(baseB); prepare();
  };
  thrower.onclick=()=>{
    if(compare||replay)return;
    scenePreset=throwerPreset.id;
    const {speed,angleDeg,initialHeight}=throwerPreset;
    baseA={...baseA,speed,angleDeg,initialHeight};
    a.set(baseA);
    displayThrower.checked=true;
    view='3d';prepare();
  };
  standard.onclick=()=>{
    if(compare||replay)return;
    scenePreset=null;baseA={...preset.params};a.set(baseA);prepare();
  };
  displayThrower.onchange=draw3D;
  for(const [numeric,slider] of [...a.fields,...b.fields]){
    numeric.oninput=()=>{if(numeric.value!=='')slider.value=numeric.value;prepare();};
    slider.oninput=()=>{numeric.value=slider.value;prepare();};
  }
  track.oninput=()=>clock.seek(track.valueAsNumber);
  speed.onchange=()=>clock.setSpeed(Number(speed.value));
  report.onclick=()=>downloadReport({lab,chart:xy.chart,points:currentPoints,time:clock.time,
    prediction:prediction.value,reflection:reflection.value});
  run.onclick=()=>clock.run();pause.onclick=()=>clock.pause();
  step.onclick=()=>clock.step();back.onclick=()=>clock.step(-0.1);
  reset.onclick=()=>clock.reset(lab.extent.time,sceneStart());
  enable2D.onclick=()=>{if(view!=='2d')void setView('2d');};
  enable3D.onclick=()=>{if(view!=='3d')void setView('3d');};
  camera.onchange=()=>scene?.view(camera.value);
  resetCamera.onclick=()=>{camera.value='diagonal';scene?.view(camera.value);};
  closer.onclick=()=>scene?.zoom(1.2);farther.onclick=()=>scene?.zoom(1/1.2);
  for(const input of [prediction,reflection])input.oninput=()=>{if(saved){saved=false;runId=crypto.randomUUID();status(feedback,'');setControls();}};
  save.onclick=()=>void action(save,feedback,async()=>{
    saving=true;setControls();
    try{
      if(compare)await api.saveComparison(lessonId,runId,lab.runs.map(r=>r.params),prediction.value,reflection.value,preset?.id);
      else await api.saveRun(lessonId,runId,lab.runs[0].params,{prediction:prediction.value,reflection:reflection.value,scene:scenePreset,presetId:preset?.id});
      saved=true;
      status(feedback,compare?'Đã lưu phiên so sánh cùng dự đoán và nhận xét.':'Đã lưu kết quả. Giảng viên của lớp có thể xem lượt này.','success');
    }finally{saving=false;}
  }).finally(setControls);
  window.addEventListener('pagehide',()=>{clock.pause();view='2d';closeScene();});
  if(entry==='thrower' && !replay && !custom)thrower.click();
  else if(entry==='ab' && !replay && !custom)template.click();
  else prepare();
  if(entry==='3d')void setView('3d');
  if(entry==='timeline')requestAnimationFrame(()=>track.focus());
  if(location.hash==='#so-tay')requestAnimationFrame(()=>pairNotes.scrollIntoView());
  if(publicDemo)setup.append(labGuide(api,null,false));
  else {
    try {
      const profile=await reading;
      if(profile.error)throw profile.error;
      setup.append(labGuide(api,profile,true));
      if(!record?.isFixture) {
        const target={type:storedRun?'run':storedPair?'comparison':'lab',id:storedRun??storedPair??lessonId};
        setup.append(favoriteControl(api,target,profile));
        void visitStudy(api,target,studyNotice);
      }
    }catch(error){status(studyNotice,error.message,'error');}
  }
}

