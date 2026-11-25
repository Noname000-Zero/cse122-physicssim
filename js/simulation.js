import { api } from './api.js';
import { laboratory, engineVersion } from './projectile-lab.js';
import { plot } from './projectile-plot.js';
import { createClock } from './clock.js';
import { studioDemo, publicProjectile, fullscreenControl } from './studio.js';
import { element, button, field, block, status, notice, action, number, table } from './ui.js';

const phaseNames={idle:'Sẵn sàng',running:'Đang chạy',paused:'Đã tạm dừng',completed:'Đã hoàn thành'};
const valueFields=[['t','t của lượt (s)'],['x','x (m)'],['y','y (m)'],['vx','vₓ (m/s)'],['vy','vᵧ (m/s)']];
const toggles={velocity:true,components:false,acceleration:true};

function numeric(options){return element('input','',{type:'number',step:'any',required:'',...options});}
function picker(entries,label){
  const node=element('select','',{'aria-label':label});
  for(const [value,text] of entries)node.append(element('option',text,{value}));
  return node;
}
function inputGroup(letter=''){
  const group=element('fieldset','',{class:'lab-params'});
  group.append(element('legend',letter?'Thí nghiệm '+letter:'Tham số'));
  const speed=numeric({min:'0',max:'50'}), angle=numeric({min:'0',max:'90'});
  const prefix=letter?letter+' · ':'';
  const speedRange=element('input','',{type:'range',min:'0',max:'50',step:'0.1'});
  const angleRange=element('input','',{type:'range',min:'0',max:'90',step:'0.1'});
  const fields=[[speed,speedRange],[angle,angleRange]];
  group.append(field(prefix+'Vận tốc ban đầu (m/s)',speed),field(prefix+'Góc ném (°)',angle),
    field(prefix+'Thanh trượt vận tốc',speedRange),field(prefix+'Thanh trượt góc',angleRange));
  return {group,speed,angle,fields,set(p){speed.value=speedRange.value=p.speed;angle.value=angleRange.value=p.angleDeg;},
    get(base){return {...base,speed:speed.valueAsNumber,angleDeg:angle.valueAsNumber};}};
}
function liveTable(runs){
  const grid=table(['Lượt',...valueFields.map(([,label])=>label),'Trạng thái'],
    runs.map(run=>[run.label,...valueFields.map(()=>''),'']));
  const rows=[...grid.querySelectorAll('tbody tr')];
  rows.forEach((row,i)=>row.dataset.series=runs[i].label);
  return {grid,update(points){
    points.forEach((p,i)=>{
      const row=rows[i];
      valueFields.forEach(([key],j)=>{
        const value=p.landed && (key==='vx'||key==='vy')?'—':number(p[key]);
        if(row.cells[j+1].textContent!==value)row.cells[j+1].textContent=value;
        row.dataset[key]=String(p[key]);
      });
      const phase=p.landed?'Đã chạm đất':'Đang bay';
      if(row.cells[6].textContent!==phase)row.cells[6].textContent=phase;
    });
  }};
}
function legend(runs){
  const items=element('ul','',{class:'lab-key'});
  for (const r of runs){
    const item=element('li',r.label+' · '+number(r.params.angleDeg)+'° · '+number(r.params.speed)+' m/s');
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
    root.append(block('Chọn bài trước',element('p','Mở bài ném xiên để gắn lượt chạy với đúng bài.')));
    return;
  }
  const preset=replay?null:publicDemo?await publicProjectile():await api.simulationForLesson(lessonId);
  if(!replay && !preset) {
    root.append(block('Thí nghiệm mẫu',element('p','Chưa có thí nghiệm ném xiên mẫu.')));
    return;
  }
  let compare=Boolean(storedPair), baseA=record?.paramsSnapshot??record?.experiments?.[0]?.paramsSnapshot??preset?.params;
  const initialAngle=Number(params.get('angle'));
  if(!replay && params.has('angle') && Number.isFinite(initialAngle) && initialAngle>=0 && initialAngle<=90)
    baseA={...baseA,angleDeg:initialAngle};
  let baseB=record?.experiments?.[1]?.paramsSnapshot??{...baseA,angleDeg:60};
  const a=inputGroup(),b=inputGroup('B');
  a.set(baseA);b.set(baseB);
  const comparison=element('input','',{type:'checkbox'});
  comparison.checked=compare;
  const template=button('Preset 30° / 60°');
  const prediction=element('textarea','',{rows:2,maxlength:1000});
  const reflection=element('textarea','',{rows:2,maxlength:1000});
  prediction.value=record?.prediction??'';reflection.value=record?.reflection??'';
  const pairNotes=element('div','',{class:'stack lab-notes'});
  pairNotes.append(element('p','Preset 30°/60° dùng cùng vận tốc 20 m/s, cùng độ cao ban đầu và điểm rơi (0 m), cùng g, bỏ qua lực cản.'),
    field('Dự đoán',prediction),field('Nhận xét',reflection));
  const controls=element('div','',{class:'stack'});
  controls.append(template,a.group,b.group);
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
  const camera=picker([['diagonal','Phối cảnh'],['side','Nhìn ngang x–y'],['top','Nhìn từ trên']],'Góc nhìn 3D');
  const resetCamera=button('Đặt lại camera'), closer=button('Thu phóng +'), farther=button('Thu phóng −');
  cameraBox.append(field('Góc nhìn 3D',camera),resetCamera,closer,farther);
  const vectors={...toggles};
  for(const [key,label] of [['velocity','Vectơ vận tốc'],['components','Thành phần vₓ, vᵧ'],['acceleration','Vectơ gia tốc']]){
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
  const positionBox=element('div','',{class:'lab-position-box'});
  positionBox.append(positionSeries,position);
  telemetry.append(keyBox,positionBox);
  const stage=element('div','',{class:'lab-stage'});
  stage.append(stage2,stage3);
  renderBox.append(toolbar,viewMessage,stage,telemetry,timings,cameraBox,vectorKey);
  const setup=block('Thiết lập thí nghiệm',controls,invalid,
    element('p','Chất điểm chuyển động trong mặt phẳng x–y, z = 0. Mặt đất phẳng, bỏ qua lực cản.',{class:'lab-assumption'}),
    ...(publicDemo?[element('p','Đang xem bản thử công khai. Mở bài học bằng tài khoản sinh viên để lưu kết quả.',{class:'lab-assumption'})]:[]));
  setup.classList.add('lab-inspector');
  const workspace=element('div','',{class:'lab-workspace'});
  const side=element('div','',{class:'lab-side stack'});
  workspace.append(renderBox,side);
  const analysis=element('div','',{class:'lab-analysis'});
  analysis.append(block('Đồ thị y–t',stageTime,element('p','◆ Đỉnh · ○ Chạm đất · nét đứng chỉ thời gian đang xem.',{class:'lab-caption'})),
    block('Số liệu tại thời điểm đang xem',liveBox,
      element('p','Cuộn ngang để xem các cột còn lại.',{class:'lab-table-hint'})));
  const saveHint=element('p','Đến mốc Chạm đất để lưu lượt.',{class:'lab-caption'});
  const result=block('Kết quả toàn lượt',summary,metrics,compareBox,pairNotes,save,saveHint,feedback);
  result.classList.add('lab-results');
  side.append(setup,result);
  workspace.append(analysis);
  const title=root.closest('main').querySelector('h1');
  title.textContent='Ném xiên';
  root.append(...(replay?[element('p','Phát lại từ snapshot đã lưu · '+(record.engineVersion??engineVersion),{class:'review-label'})]:[]),
    workspace);

  let lab,xy,yt,live,currentPoints=[],scene=null,view='2d',generation=0;
  let runId,saved=false,saving=false;
  const clock=createClock({now:()=>performance.now(),request:requestAnimationFrame.bind(window),cancel:cancelAnimationFrame.bind(window),onUpdate:render});
  function draw3D(){if(scene && currentPoints.length)scene.draw(currentPoints,vectors);}
  function render(time,phase){
    if(!lab)return;
    currentPoints=lab.frame(time);
    track.value=String(time);
    track.setAttribute('aria-valuetext',number(time)+' giây');
    timeReadout.value=number(time)+' / '+number(lab.extent.time)+' s';
    xy.update(currentPoints,time);
    yt.update(currentPoints,time);
    live.update(currentPoints);
    [currentPoints[0].x,currentPoints[0].y].forEach((value,index)=>{
      const formatted=number(value);
      if(values[index].textContent!==formatted)values[index].textContent=formatted;
    });
    draw3D();
    if(phaseLabel.textContent!==phaseNames[phase])status(phaseLabel,phaseNames[phase]);
    setControls();
  }
  function setControls(){
    const playing=clock.phase==='running', done=clock.phase==='completed';
    for(const input of [comparison,...a.fields.flat(),...b.fields.flat(),template])input.disabled=replay||playing||saving;
    prediction.readOnly=reflection.readOnly=replay||saving;
    run.disabled=!lab||playing||done;
    pause.disabled=!playing;
    step.disabled=!lab||playing||done;
    back.disabled=!lab||playing||clock.time<=0;
    reset.disabled=!lab||saving;
    track.disabled=!lab||lab.extent.time===0;
    enable3D.disabled=!lab;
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
      scene=mountScene(stage3,lab,fallback);
      stage2.hidden=true;
      cameraBox.hidden=vectorKey.hidden=false;
      enable3D.setAttribute('aria-pressed','true');
      enable2D.setAttribute('aria-pressed','false');
      camera.value='diagonal';
      draw3D();
      status(viewMessage,'');
    }catch{fallback();}
  }
  function prepare(){
    clock.dispose();saved=false;runId=crypto.randomUUID();
    a.group.querySelector('legend').textContent=compare?'Thí nghiệm A':'Tham số';
    b.group.hidden=pairNotes.hidden=!compare;
    comparison.checked=compare;
    positionSeries.hidden=!compare;
    save.textContent=compare?'Lưu phiên so sánh':'Lưu kết quả';
    status(feedback,'');
    try{
      const inputs=replay?(record.experiments??[record]).map(row=>({params:row.paramsSnapshot,engineVersion:row.engineVersion??engineVersion})):
        [{params:a.get(baseA)},...(compare?[{params:b.get(baseB)}]:[])];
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
      marks.replaceChildren(...events);
      track.max=String(lab.extent.time);
      status(invalid,'');
      clock.reset(lab.extent.time);
      void setView(view);
    }catch(error){
      lab=null;currentPoints=[];closeScene();
      for(const region of [stage2,stageTime,liveBox,keyBox,compareBox,marks])region.replaceChildren();
      summary.textContent='';metrics.hidden=true;values.forEach(node=>{node.textContent='—';});status(phaseLabel,'');
      status(invalid,replay?'Không thể phát lại snapshot. '+error.message:
        'Nhập vận tốc từ 0 đến 50 m/s và góc từ 0 đến 90° (không để trống).','error');
      setControls();
    }
  }
  comparison.onchange=()=>{compare=comparison.checked;prepare();};
  template.onclick=()=>{
    compare=true;baseA={...baseA,speed:20,angleDeg:30,initialHeight:0};
    baseB={...baseA,angleDeg:60};
    a.set(baseA);b.set(baseB); prepare();
  };
  for(const [numeric,slider] of [...a.fields,...b.fields]){
    numeric.oninput=()=>{if(numeric.value!=='')slider.value=numeric.value;prepare();};
    slider.oninput=()=>{numeric.value=slider.value;prepare();};
  }
  track.oninput=()=>clock.seek(track.valueAsNumber);
  speed.onchange=()=>clock.setSpeed(Number(speed.value));
  run.onclick=()=>clock.run();pause.onclick=()=>clock.pause();
  step.onclick=()=>clock.step();back.onclick=()=>clock.step(-0.1);
  reset.onclick=()=>clock.reset(lab.extent.time);
  enable2D.onclick=()=>{if(view!=='2d')void setView('2d');};
  enable3D.onclick=()=>{if(view!=='3d')void setView('3d');};
  camera.onchange=()=>scene?.view(camera.value);
  resetCamera.onclick=()=>{camera.value='diagonal';scene?.view(camera.value);};
  closer.onclick=()=>scene?.zoom(1.2);farther.onclick=()=>scene?.zoom(1/1.2);
  for(const input of [prediction,reflection])input.oninput=()=>{if(saved){saved=false;runId=crypto.randomUUID();status(feedback,'');setControls();}};
  save.onclick=()=>void action(save,feedback,async()=>{
    saving=true;setControls();
    try{
      if(compare)await api.saveComparison(lessonId,runId,lab.runs.map(r=>r.params),prediction.value,reflection.value);
      else await api.saveRun(lessonId,runId,lab.runs[0].params);
      saved=true;
      status(feedback,compare?'Đã lưu phiên so sánh cùng dự đoán và nhận xét.':'Đã lưu kết quả. Giảng viên của lớp có thể xem lượt này.','success');
    }finally{saving=false;}
  }).finally(setControls);
  window.addEventListener('pagehide',()=>{clock.pause();view='2d';closeScene();});
  if(entry==='ab' && !replay)template.click();
  else prepare();
  if(entry==='3d')void setView('3d');
  if(entry==='timeline')requestAnimationFrame(()=>track.focus());
}

