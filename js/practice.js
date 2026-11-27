import { forceStateNames, labRooms, roomFrame } from './rooms.js';
import { evaluate } from './physics.js';
import { element, field, button, notice, status, block, number, link } from './ui.js';

const directions = { lên:[0,-1], xuống:[0,1], trái:[-1,0], phải:[1,0] };
function drawVectors(stage, choices, labels) {
  const ns='http://www.w3.org/2000/svg';
  const draw=(tag,attrs)=>{
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    return node;
  };
  const selected=[...choices].filter(([,select])=>Object.hasOwn(directions,select.value));
  const label=selected.map(([name,select])=>name+' hướng '+select.value).join(', ');
  const chart=draw('svg',{viewBox:'0 0 360 240',role:'img','aria-label':label || 'Vật trên mặt phẳng ngang, chưa vẽ vectơ'});
  chart.append(draw('line',{x1:34,y1:136,x2:326,y2:136,class:'grid-line'}),
    draw('rect',{x:158,y:100,width:44,height:36,rx:5,fill:'#b8cfce',stroke:'#183341'}));
  const counts={};
  for(const [name,select] of selected){
    const direction=select.value;
    const [dx,dy]=directions[direction];
    const offset=(counts[direction]??0)*13;
    counts[direction]=(counts[direction]??0)+1;
    const x=180-dy*offset,y=118+dx*offset;
    const tipX=x+dx*69,tipY=y+dy*69;
    const backX=tipX-dx*9,backY=tipY-dy*9;
    chart.append(draw('line',{x1:x,y1:y,x2:tipX,y2:tipY,stroke:'#176f64','stroke-width':3}),
      draw('path',{d:'M '+tipX+' '+tipY+' L '+(backX-dy*5)+' '+(backY+dx*5)+' L '+(backX+dy*5)+' '+(backY-dx*5)+' Z',fill:'#176f64'}));
    const text=draw('text',{x:tipX+7,y:tipY-6});text.textContent=labels[name];chart.append(text);
  }
  stage.replaceChildren(chart);
}
export function practice(root,query) {
  let forceFrame=null;
  if(query?.get('lab')==='force'){
    try{
      const values=Object.fromEntries(labRooms.force.fields.map(([key])=>[key,query.has(key)?Number(query.get(key)):NaN]));
      const step=Number(query.get('step'));
      forceFrame=roomFrame(labRooms.force,values,step);
    }catch{
      root.append(block('Tình huống không hợp lệ',link('Mở phòng Lực','./simulation.html?lab=force&demo=1')));
      return;
    }
  }
  const expected={ 'Trọng lực':'xuống','Phản lực':'lên','Lực kéo':'phải','Ma sát trượt':'trái' };
  const labels={ 'Trọng lực':'P','Phản lực':'N','Lực kéo':'F','Ma sát trượt':'fₖ','Lực chuyển động':'?' };
  const form=element('form','',{class:'stack'});
  form.onsubmit=event=>event.preventDefault();
  if(forceFrame){
    delete expected['Ma sát trượt'];
    if(forceFrame.pull===0)delete expected['Lực kéo'];
    if(forceFrame.frictionMagnitude>0)expected[forceFrame.kinetic?'Ma sát trượt':'Ma sát nghỉ']='trái';
    labels['Ma sát nghỉ']='fₛ';
  }
  const choices=new Map();
  const stage=element('div','',{class:'graph'});
  for(const force of Object.keys(labels)){
    const select=element('select','',{'aria-label':force});
    for(const value of ['Không vẽ','lên','xuống','trái','phải'])select.append(element('option',value,{value}));
    select.onchange=()=>drawVectors(stage,choices,labels);
    choices.set(force,select); form.append(field(force,select));
  }
  const dragPrompt=element('p','Có thể chọn hướng bằng bàn phím hoặc kéo tên lực vào hướng tương ứng.');
  const palette=element('div','',{class:'actions fbd-drag'});
  for(const name of choices.keys()){
    const chip=element('span',name,{draggable:'true','data-testid':'fbd-chip'});
    chip.ondragstart=event=>{
      event.dataTransfer.setData('text/plain',name);
      event.dataTransfer.effectAllowed='copy';
    };
    palette.append(chip);
  }
  const zones=element('div','',{class:'actions fbd-directions','aria-label':'Vùng thả theo hướng'});
  for(const direction of Object.keys(directions)){
    const zone=element('span','Thả '+direction);
    zone.ondragover=event=>{
      event.preventDefault();
      event.dataTransfer.dropEffect='copy';
    };
    zone.ondrop=event=>{
      event.preventDefault();
      const select=choices.get(event.dataTransfer.getData('text/plain'));
      if(!select)return;
      select.value=direction;
      drawVectors(stage,choices,labels);
    };
    zones.append(zone);
  }
  drawVectors(stage,choices,labels);
  const check=button('Kiểm tra vectơ',true), feedback=notice();
  form.append(check,feedback);
  check.onclick=()=>{
    const issues=[];
    for(const [name,select] of choices){
      const value=select.value, direction=expected[name];
      if(!direction&&value!=='Không vẽ')issues.push(name+' là lực thừa.');
      if(direction&&value==='Không vẽ')issues.push('Thiếu '+name.toLowerCase()+'.');
      if(direction&&value!=='Không vẽ'&&value!==direction)issues.push(name+' sai hướng.');
    }
    const {normal,frictionMagnitude,ax}=forceFrame??evaluate('forces-horizontal-v1',{mass:2,g:9.8,appliedForce:10,muK:0.2,scenario:'sliding_right'});
    status(feedback,issues.length?issues.join(' '):'Đúng loại và hướng. N = '+number(normal)+' N; ma sát = '+number(frictionMagnitude)+' N; aₓ = '+number(ax)+' m/s².',issues.length?'error':'success');
  };
  const workspace=element('div','',{class:'workspace'});
  workspace.append(block('Chọn loại và hướng lực',form),block('Biểu đồ lực',stage,dragPrompt,palette,zones,
    element('p','Các mũi tên thể hiện hướng. Độ dài là ký hiệu đồ họa.')));
  const scenario=forceFrame
    ? forceStateNames[forceFrame.state]+' tại '+number(forceFrame.time)+' s. Lực kéo '+number(forceFrame.pull)+' N, trọng lực '+number(forceFrame.weight)+' N. Chọn loại lực và hướng dựa vào bước mô phỏng.'
    : 'Vật 2 kg đang trượt sang phải trên mặt phẳng ngang. Lực kéo 10 N sang phải, hệ số ma sát trượt 0,2, g = 9,8 m/s².';
  root.append(element('p',scenario),
    workspace,block('Điểm tích hợp flashcard',
      element('p','Thành viên phụ 1 tự triển khai quản lý flashcard và gắn phần ôn tập vào màn này.',{'data-member-module':'flashcards'})));
}

