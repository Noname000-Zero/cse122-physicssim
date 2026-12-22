import { roomForEngine } from './authoring-model.js';
import { createClock } from './clock.js';
import { api } from './api.js';
import { labRooms, roomFrame, roomInputs, forceStateNames, fbdUrl } from './rooms.js';
import { diagram, measurePlot, scenes } from './rooms-visual.js';
import { action, block, button, element, field, link, notice, number, status, table } from './ui.js';

function display(value,key){
  if(key==='state')return forceStateNames[value];
  if(typeof value==='boolean')return value?'Có':'Không';
  if(value===null)return '—';
  return typeof value==='number'?number(value):value;
}

function message(error){
  if(error.code==='FRICTION_ORDER')return 'Hệ số ma sát nghỉ phải lớn hơn hoặc bằng hệ số ma sát trượt.';
  if(error.code==='MODEL_TEMPERATURE_LIMIT')return 'Nhiệt độ vượt 95 °C. Giảm nhiệt lượng hoặc thay khối lượng hay nhiệt dung riêng.';
  if(error.code?.startsWith('VALIDATION')||error.code==='LAB_PARAMETERS')return 'Kiểm tra các tham số và khoảng hợp lệ ghi dưới mỗi ô.';
  return error.message;
}

export async function topicLaboratory(root,query){
  const recordId=query.get('labRun');
  const replay=recordId?await api.labRunForReplay(recordId):null;
  const key=replay?.labKey??query.get('lab');
  const base=Object.hasOwn(labRooms,key)?labRooms[key]:null;
  if(!base){root.append(block('Không tìm thấy phòng',link('Về thư viện','./sim-library.html',true)));return;}
  const lessonId=replay?.lessonId??query.get('lesson');
  const requested=query.get('preset');
  const preset=replay?null:lessonId?await api.labForLesson(key,lessonId,requested):requested?await api.publicPreset(requested):null;
  if(preset&&roomForEngine(preset.engine)?.key!==key)throw new Error('Preset không thuộc phòng này.');
  const tuned=Boolean(preset?.authorId);
  const room=tuned?{...base,title:preset.title,goal:preset.goal,assumption:preset.assumption,
    fields:base.fields.map(field=>{
      const [name,label,initial,min,max,step]=field;
      const range=preset.bounds?.[name];
      return [name,label,preset.params[name],range?.[0]??min,range?.[1]??max,step];
    })}:base;
  const editable=!replay;
  const saveAllowed=Boolean(lessonId)&&editable;
  const defaultInputs=roomInputs(room,replay?.paramsSnapshot);
  root.closest('main').querySelector('h1').textContent=room.title;
  const prediction=element('textarea','',{rows:2,maxlength:1000,placeholder:'Viết dự đoán của bạn'});
  const conclusion=element('textarea','',{rows:2,maxlength:1000,placeholder:'Đối chiếu số liệu với dự đoán'});
  prediction.value=replay?.prediction??'';
  conclusion.value=replay?.reflection??'';
  prediction.readOnly=conclusion.readOnly=!editable;
  const form=element('form','',{class:'room-fields'});
  const inputs=new Map();
  for(const [key,title,initial,min,max,step] of room.fields){
    const opts=typeof initial==='boolean'?{type:'checkbox'}:{type:'number',min,max,step,required:''};
    const input=element('input','',{...opts,'aria-label':title});
    input.disabled=!editable;
    if(typeof initial==='boolean')input.checked=defaultInputs[key];
    else input.value=String(defaultInputs[key]);
    const wrap=field(title,input);
    if(typeof initial==='boolean')wrap.className='room-toggle';
    else wrap.append(element('small',number(min)+' đến '+number(max)));
    form.append(wrap);
    inputs.set(key,input);
  }
  const run=element('button','Chạy thử',{type:'submit',class:'primary'});run.hidden=!editable;
  const inputStatus=notice();
  form.append(run,inputStatus);
  const assumptions=block('Thiết lập',element('p',room.assumption),form);
  assumptions.classList.add('room-setup');

  const stage=element('div','',{class:'room-stage','data-testid':'room-stage'});
  const stage2=element('div','',{class:'room-view-2d'});
  const stage3=element('div','',{class:'room-view-3d',hidden:''});
  stage.append(stage2,stage3);
  const controls=element('div','',{class:'actions room-controls'});
  const two=button('2D'), three=button('3D'), reset=button('Đặt lại góc nhìn'), zoomIn=button('Phóng to'), zoomOut=button('Thu nhỏ');
  two.setAttribute('aria-pressed','true');three.setAttribute('aria-pressed','false');
  const camera=element('div','',{class:'actions room-camera',hidden:''});
  camera.append(reset,zoomIn,zoomOut);controls.append(two,three,camera);
  const viewMessage=notice();
  const resultTitle=element('h2','Bàn thí nghiệm');
  const consolePanel=element('section','',{class:'room-console'});
  const consoleBar=element('header','',{class:'room-bar'});
  consoleBar.append(resultTitle,controls);
  const sampling=element('div','',{class:'room-sampling'});
  const timeline=element('input','',{type:'range',min:0,max:room.steps,step:1});
  const tick=element('output','');
  const previous=button('Lùi một bước'), next=button('Tiến một bước');
  const stepping=element('div','',{class:'actions'});
  const beginning=button('Về bước đầu');
  const play=button('Phát chuyển động'), pause=button('Tạm dừng chuyển động');
  pause.disabled=true;
  stepping.append(previous,next,beginning,tick);
  if(room.key==='force')stepping.append(play,pause);
  sampling.append(field(room.stepLabel,timeline),stepping);
  consolePanel.append(consoleBar,stage,sampling,viewMessage);

  const numbers=element('div','',{class:'room-numbers','data-testid':'room-metrics'});
  const series=element('div','',{class:'graph room-chart'});
  const measured=block('Đồ thị và số đo',series,numbers);
  let graph=room.graph;
  if(room.graphs){
    const choice=element('select');
    room.graphs.forEach(([name],index)=>choice.append(element('option',name,{value:index})));
    measured.querySelector('h2').after(field('Trục đồ thị',choice));
    choice.onchange=()=>{
      graph=room.graphs[Number(choice.value)][1];
      if(!valid)return;
      chartPoints=readSeries(params);
      drawGraph();
    };
  }
  const save=button('Lưu lượt',true);save.hidden=!saveAllowed;
  const savedNotice=notice();
  const note=block('Sổ tay thí nghiệm',element('p',room.prompt),field('Dự đoán',prediction),
    field('Kết luận',conclusion),save,savedNotice);
  note.id='so-tay';
  if(replay)note.prepend(element('p','Phát lại lượt đã lưu · '+replay.engineVersion,{class:'eyebrow'}));
  if(!lessonId)note.append(element('p','Vào bài học trong vai sinh viên để lưu và phát lại lượt.'),link('Chọn vai trò','./login.html'));
  const intro=element('div','',{class:'room-intro'});
  intro.append(element('p',room.discipline,{class:'eyebrow'}),element('p',room.goal),link('Thư viện phòng thí nghiệm','./sim-library.html'));
  const roomGrid=element('div','',{class:'room-grid'});
  roomGrid.append(consolePanel,assumptions,measured,note);
  root.append(intro,roomGrid);
  const fbd=room.key==='force'&&lessonId?link('Kiểm tra sơ đồ lực tại bước này','./practice.html'):null;
  if(fbd)measured.append(fbd);

  let params=defaultInputs,step=replay?.step??room.startStep,frame,items=[],chartPoints=[],scene=null,request=0;
  let committed=Boolean(replay),valid=true,saved=false,saving=false;
  const motion=room.key==='force'?createClock({now:()=>performance.now(),
    request:callback=>requestAnimationFrame(callback),cancel:id=>cancelAnimationFrame(id),
    onUpdate(time,phase){
      const sampled=Math.min(room.steps,Math.floor(time*4+1e-9));
      if(sampled!==step)move(sampled);
      play.disabled=!valid||phase==='running';
      pause.disabled=phase!=='running';
      setSave();
    }}):null;
  function choices(){
    return Object.fromEntries([...inputs].map(([key,input])=>[key,input.type==='checkbox'?input.checked:input.valueAsNumber]));
  }
  function setSave(){
    save.disabled=!valid||!committed||saved||saving||motion?.phase==='running';
  }
  function fail(error){
    valid=false;
    motion?.dispose();
    delete stage.dataset.frame;
    play.disabled=pause.disabled=beginning.disabled=true;
    stage2.replaceChildren();
    stage3.hidden=true;
    stage2.hidden=false;
    disable3D();
    three.disabled=true;
    stage.dataset.valid='false';
    timeline.disabled=previous.disabled=next.disabled=true;
    numbers.replaceChildren();
    series.replaceChildren();
    if(fbd)fbd.hidden=true;
    status(inputStatus,message(error),'error');
    setSave();
  }
  function output(){
    frame=roomFrame(room,params,step);
    items=scenes[room.key](room,params,frame,step);
    stage.dataset.frame=JSON.stringify(frame);
    stage.dataset.valid='true';
    stage2.replaceChildren(diagram(items,room.title));
    scene?.draw(items);
    tick.value=room.stepText(step);
    timeline.value=step;
    timeline.setAttribute('aria-valuetext',tick.value);
    timeline.disabled=false;
    beginning.disabled=step===0;
    play.disabled=motion?.phase==='running';
    previous.disabled=step===0;
    next.disabled=step===room.steps;
    numbers.replaceChildren(table(['Đại lượng','Giá trị','Đơn vị'],room.metrics.map(([key,label,unit])=>[label,display(frame[key],key),unit])));
    drawGraph();
    if(fbd){fbd.href=fbdUrl(params,step);fbd.hidden=false;}
    three.disabled=false;
    status(inputStatus,'');
    setSave();
  }
  function drawGraph(){
    series.replaceChildren(measurePlot(chartPoints,graph.current?graph.current(params,frame,step):chartPoints[step],graph));
  }
  function readSeries(values){
    return Array.from({length:(graph.steps??room.steps)+1},(_,i)=>graph.sample(values,i));
  }
  function experiment(input,completed){
    try{
      const normalized=roomInputs(room,input);
      roomFrame(room,normalized,step);
      const points=readSeries(normalized);
      params=normalized;
      chartPoints=points;
      committed=completed;
      saved=false;
      valid=true;
      output();
      status(savedNotice,'');
    }catch(error){fail(error);}
  }
  function move(to){
    if(!valid)return;
    step=Math.max(0,Math.min(room.steps,to));
    try{saved=false;output();status(savedNotice,'');}catch(error){fail(error);}
  }
  function disable3D(){
    request++;
    scene?.dispose();scene=null;
    stage2.hidden=false;
    stage3.hidden=camera.hidden=true;
    two.setAttribute('aria-pressed','true');
    three.setAttribute('aria-pressed','false');
  }
  two.onclick=()=>{disable3D();status(viewMessage,'');};
  three.onclick=async()=>{
    if(scene||!valid)return;
    const id=++request;
    status(viewMessage,'Đang mở mô hình 3D…','loading');
    const fallback=()=>{
      if(id!==request)return;
      disable3D();
      status(viewMessage,'3D không khả dụng. Đang dùng 2D với cùng số liệu và thao tác.','error');
    };
    try{
      const {mountRoomScene}=await import('./rooms-3d.js');
      if(id!==request)return;
      stage3.hidden=false;
      scene=mountRoomScene(stage3,fallback);
      scene.draw(items);
      stage2.hidden=true;
      camera.hidden=false;
      two.setAttribute('aria-pressed','false');three.setAttribute('aria-pressed','true');
      status(viewMessage,'');
    }catch{fallback();}
  };
  reset.onclick=()=>scene?.reset();
  zoomIn.onclick=()=>scene?.zoom(1.2);
  zoomOut.onclick=()=>scene?.zoom(1/1.2);
  function manual(to){motion?.pause();move(to);}
  previous.onclick=()=>manual(step-1);
  next.onclick=()=>manual(step+1);
  beginning.onclick=()=>manual(0);
  timeline.oninput=()=>manual(timeline.valueAsNumber);
  play.onclick=()=>{
    if(!motion||!valid)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.reduceMotion==='true'){manual(room.steps);return;}
    const start=(step===room.steps?0:step)/4;
    motion.reset(room.steps/4,start);
    motion.run();
  };
  pause.onclick=()=>motion?.pause();
  form.onchange=()=>{motion?.pause();experiment(choices(),false);};
  form.onsubmit=event=>{event.preventDefault();motion?.pause();experiment(choices(),true);};
  for(const control of [prediction,conclusion])control.oninput=()=>{saved=false;setSave();};
  save.onclick=()=>void action(save,savedNotice,async()=>{
    saving=true;
    try{
      const row=await api.saveLabRun(room.key,lessonId,{params,step,prediction:prediction.value,reflection:conclusion.value,presetId:preset?.id});
      saved=true;
      status(savedNotice,'Đã lưu lượt vào Tiến độ.','success');
      savedNotice.append(document.createTextNode(' '),link('Phát lại lượt','./simulation.html?labRun='+encodeURIComponent(row.id)));
    }finally{saving=false;}
  }).finally(setSave);
  window.addEventListener('pagehide',()=>{motion?.pause();disable3D();});
  experiment(defaultInputs,Boolean(replay));
  if(query.get('view')==='3d')void three.onclick();
}
