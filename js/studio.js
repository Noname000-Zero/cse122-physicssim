import { api, projectilePreset } from './api.js';
import { instituteHome } from './institute.js';
import { createClock } from './clock.js';
import { laboratory } from './projectile-lab.js';
import { plot, svg } from './projectile-plot.js';
import { button, element, field, link, notice, number, status } from './ui.js';

export const studioDemo=params=>params.get('demo')==='1' && !['lesson','run','comparison','labRun'].some(key=>params.has(key));
export async function publicProjectile() {
  return (await api.sampleSimulations()).find(row=>row.id===projectilePreset);
}

function studioUrl(role,angle,feature,lessonId) {
  const query=new URLSearchParams(role==='student' && lessonId?{lesson:lessonId}:{demo:'1'});
  if (angle) query.set('angle',angle);
  if (feature) query.set('view',feature);
  return './simulation.html?'+query;
}

const features=[
  {id:'3d',title:'Góc nhìn 3D',copy:'Xoay góc nhìn và quan sát hướng các vectơ.',
    shape:'M18 6 31 13.5 31 27 18 34.5 5 27 5 13.5Z M5 13.5 18 21 31 13.5 M18 21V34.5'},
  {id:'timeline',title:'Tua thời gian',copy:'Dừng ở bất kỳ mốc nào và đọc đồ thị cùng lúc.',
    shape:'M5 26H31 M10 23v6m16-6v6 M5 19h8l5-8 4 8h9 M18 6v25'},
  {id:'ab',title:'So sánh A/B',copy:'Đặt hai góc ném trên cùng trục và cùng thời gian.',
    shape:'M5 30H32 M6 30Q18 -5 30 30 M6 30Q18 11 30 30'}
];

export async function studioHome(root,role) {
  const info=root.closest('main').querySelector('.review-label');
  const hero=element('section','',{class:'hero studio-hero','aria-labelledby':'studio-title'});
  const copy=element('div','',{class:'studio-copy'});
  const heading=element('h1','Viện khám phá',{id:'studio-title'});
  heading.append(element('span','vật lý.'));
  const open=link('Thử thí nghiệm',studioUrl(role),true);
  open.classList.add('studio-launch');
  const study=link('Bắt đầu học',role==='student'?'./lesson-view.html':'./courses.html');
  study.className='button studio-study';
  const actions=element('div','',{class:'actions hero-actions'});
  actions.append(open,study);
  const athlete=link('Thử cảnh người ném 3D',studioUrl(role,null,'thrower'));
  athlete.classList.add('studio-try-thrower');
  copy.append(element('p','Physics Studio',{class:'studio-kicker'}),heading,
    element('p','Thay một giả thiết. Đo kết quả. Tự giải thích vì sao.',{class:'studio-question'}),actions,athlete);

  const bench=element('section','',{class:'studio-bench','aria-labelledby':'demo-title'});
  const readouts=element('dl','',{class:'studio-readouts'});
  const layout=element('div','',{class:'studio-bench-head'});
  layout.append(element('h2','Bàn thử quỹ đạo',{id:'demo-title'}),element('p','Mô hình x–y · SI',{class:'studio-meta'}));
  const chart=element('div','',{class:'graph studio-graph','data-testid':'studio-demo-plot'});
  const message=notice();
  bench.append(layout,chart,readouts,message);

  const links=element('ul','',{class:'studio-feature-list'});
  const shortcuts=features.map(feature=>{
    const icon=svg('svg',{viewBox:'0 0 36 40','aria-hidden':'true',fill:'none'});
    icon.append(svg('path',{d:feature.shape}));
    const item=element('li');
    const anchor=link('',studioUrl(role,null,feature.id));
    const text=element('span');
    text.append(element('strong',feature.title),element('span',feature.copy));
    anchor.append(icon,text);
    item.append(anchor);links.append(item);
    return anchor;
  });
  const rail=element('section','',{class:'studio-feature-rail','aria-label':'Tính năng phòng thí nghiệm'});
  rail.append(links);
  hero.append(copy,bench);
  root.append(hero,rail);
  const explore=instituteHome(root,role);

  const preset=await publicProjectile().catch(error=>{
    status(message,error.message,'error');
    return null;
  });
  if(!preset) {
    if(!message.textContent)status(message,'Chưa có thí nghiệm ném xiên mẫu.','empty');
    await explore;
    if(info)root.append(info);
    return;
  }

  const controls=element('div','',{class:'studio-preview-controls'});
  const angle=element('input','',{type:'range',min:'0',max:'90',step:'1',value:preset.params.angleDeg});
  const angleLabel=element('span','',{class:'studio-angle-value','aria-hidden':'true'});
  const angleField=field('Góc ném',angle);
  angleField.prepend(angleLabel);
  const launch=button('Chạy lại');
  const figures=[['Vận tốc','m/s'],['Tầm xa','m'],['Độ cao đỉnh','m']].map(([label,unit])=>{
    const group=element('div'), value=element('dd','',{class:'studio-data'});
    group.append(element('dt',label),value);
    value.dataset.unit=unit;
    readouts.append(group);
    return value;
  });
  controls.append(angleField,launch);
  bench.append(controls);

  let lab,graph;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clock=createClock({now:()=>performance.now(),request:requestAnimationFrame.bind(window),
    cancel:cancelAnimationFrame.bind(window),onUpdate(time,phase){
      if(!lab)return;
      graph.update(lab.frame(time),time);
      launch.textContent=phase==='running'?'Dừng':'Chạy lại';
    }});
  function prepare() {
    lab=laboratory([{params:{...preset.params,angleDeg:angle.valueAsNumber},engineVersion:preset.engine}]);
    graph=plot(lab);
    chart.replaceChildren(graph.chart);
    angleLabel.textContent=angle.value+'°';
    angle.setAttribute('aria-valuetext',angle.value+' độ');
    open.href=studioUrl(role,angle.value,null,preset.lessonId);
    athlete.href=studioUrl(role,null,'thrower',preset.lessonId);
    shortcuts.forEach((anchor,i)=>{anchor.href=studioUrl(role,angle.value,features[i].id,preset.lessonId);});
    const {params,result}=lab.runs[0];
    [params.speed,result.range,result.maxHeight].forEach((value,i)=>{
      figures[i].replaceChildren(document.createTextNode(number(value)),element('span',' '+figures[i].dataset.unit));
    });
    clock.reset(lab.extent.time);
  }
  angle.oninput=prepare;
  launch.onclick=()=>{
    if (clock.phase==='running') {clock.pause();return;}
    clock.reset(lab.extent.time);
    if (reduced.matches||document.documentElement.dataset.reduceMotion==='true')clock.seek(lab.extent.time);
    else clock.run();
  };
  window.addEventListener('pagehide',()=>clock.pause());
  prepare();
  await explore;
  if(info)root.append(info);
}

export function fullscreenControl(consolePanel) {
  const control=button('Toàn màn hình');
  control.classList.add('lab-fullscreen');
  const marker=document.createComment('Vị trí bảng điều khiển mô phỏng');
  let dialog;
  const active=()=>document.fullscreenElement===consolePanel||Boolean(dialog?.open);
  function reflect() {
    control.textContent=active()?'Thoát toàn màn hình':'Toàn màn hình';
    control.setAttribute('aria-pressed',String(active()));
  }
  function fallback() {
    if (typeof HTMLDialogElement!=='function') return;
    dialog=element('dialog','',{class:'lab-screen-dialog','aria-label':'Mô phỏng toàn màn hình'});
    consolePanel.before(marker);
    dialog.append(consolePanel);
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{
      marker.replaceWith(consolePanel);
      dialog.remove();dialog=null;
      reflect();control.focus({preventScroll:true});
    },{once:true});
    dialog.showModal();
    reflect();control.focus();
  }
  control.onclick=async()=>{
    if(dialog?.open) {dialog.close();return;}
    if(document.fullscreenElement===consolePanel) {await document.exitFullscreen();return;}
    try {
      if(!document.fullscreenEnabled||!consolePanel.requestFullscreen) {fallback();return;}
      await consolePanel.requestFullscreen();
    } catch {fallback();}
  };
  document.addEventListener('fullscreenchange',reflect);
  reflect();
  return control;
}
