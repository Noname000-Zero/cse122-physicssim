import { svg } from './projectile-plot.js';
import { evaluate } from './physics.js';
import { element, field, link, button, number, status, notice } from './ui.js';

const portraits={
  galileo:['Justus Sustermans - Portrait of Galileo Galilei - WGA21972.jpg','Justus Sustermans · Public Domain'],
  newton:['GodfreyKneller-IsaacNewton-1689.jpg','Godfrey Kneller · Public Domain'],
  ohm:['Georg Simon Ohm3.jpg','Bản sao lưu trữ · Public Domain'],
  joule:['Portrait of James P. Joule (4670541).jpg','Alfred Brothers / National Library of Wales · Public Domain'],
  snell:['Portret van Willebrordus Snellius, RP-P-OB-15.346.jpg','Rijksmuseum · CC0']
};
const entries={
  l1:{name:'Galileo Galilei',tag:'GG',portrait:'galileo',copy:'Ngày thứ tư của Hai khoa học mới tách chuyển động ném thành chuyển động ngang đều và chuyển động thẳng đứng có gia tốc. Trong mô hình lý tưởng, hai thành phần cho quỹ đạo parabol.',refs:[['Galileo · Hai khoa học mới, ngày IV','https://galileo.phys.virginia.edu/classes/109/tns244.htm']]},
  l2:{name:'Isaac Newton',tag:'IN',portrait:'newton',copy:'Trong Principia (1687), Newton trình bày các định luật chuyển động. Ở bài tập vẽ lực, hãy xét từng lực tác dụng lên vật trước khi tìm tổng lực và chiều gia tốc.',refs:[['Newton · Principia (1687), Cambridge University Library','https://artsandculture.google.com/asset/philosophi%C3%A6-naturalis-principia-mathematica-adv-b-39-1-newton-isaac-sir-1642-1727/qQHMJoCGQtnFdQ']]},
  l4:{name:'James Prescott Joule',tag:'JJ',portrait:'joule',copy:'Joule dùng thí nghiệm để đo sự tương đương giữa công cơ học và nhiệt. Bài này dùng nhiệt lượng đưa vào để dự đoán độ tăng nhiệt khi bỏ qua thất thoát, theo Q = mcΔT.',refs:[['Joule · On the Mechanical Equivalent of Heat','https://makingscience.royalsociety.org/items/pt_37_3/paper-on-the-mechanical-equivalent-of-heat-by-james-p-prescott-joule']]},
  l5:{name:'Georg Simon Ohm',tag:'GO',portrait:'ohm',copy:'Trong Die galvanische Kette (1827), Ohm định lượng mối quan hệ giữa dòng điện và mạch. Với điện trở cố định, thử thay điện áp để kiểm tra I = U/R.',refs:[['Ohm · Die galvanische Kette, bản số hóa Smithsonian','https://library.si.edu/digital-library/book/diegalvanischeke00ohmg']]},
  l7:{name:'Ibn Sahl và Willebrord Snell',tag:'IS',portrait:'snell',copy:'Rashed mô tả quan hệ hình học tương đương định luật sin trong công trình về thấu kính của Ibn Sahl. Định luật thường mang tên Snell trong giáo trình hiện nay. Đổi chiết suất hai phía để thử n₁ sin θ₁ = n₂ sin θ₂.',refs:[['Rashed · Nghiên cứu bản thảo Ibn Sahl','https://doi.org/10.1086/355456'],['Định luật khúc xạ · Nghiên cứu lịch sử','https://doi.org/10.1007/s00407-019-00236-w']]}
};

export function historyEntry(id) { return entries[id]; }

export function portraitFigure(id) {
  const entry=historyEntry(id);
  const name=entry.portrait==='snell'?'Willebrord Snell':entry.name;
  const frame=element('div','',{class:'history-portrait'});
  const fallback=element('span',entry.portrait==='snell'?'WS':entry.tag,{'aria-label':name+' · ảnh không khả dụng'});
  const img=element('img','',{src:'./assets/portraits/'+entry.portrait+'.jpg',alt:'Chân dung '+name,
    loading:'lazy',decoding:'async',width:160,height:190});
  img.addEventListener('error',()=>{img.remove();frame.classList.add('portrait-unavailable');},{once:true});
  frame.append(fallback,img);
  if(entry.portrait!=='snell')return frame;
  const pair=element('div','',{class:'refraction-plate'});
  const diagram=svg('svg',{viewBox:'0 0 80 95',fill:'none','aria-hidden':'true'});
  diagram.append(svg('path',{d:'M5 46H75M42 7V88',stroke:'#477383','stroke-dasharray':'3 3'}),
    svg('path',{d:'M16 14L42 46L57 83',stroke:'#08626b','stroke-width':'2.4'}),
    svg('circle',{cx:42,cy:46,r:'3',fill:'#a64016'}));
  const optical=element('figure');
  optical.append(diagram,element('figcaption','Ibn Sahl · sơ đồ khúc xạ'));
  pair.append(optical,frame);
  return pair;
}

export function historyNote(id){
  const entry=entries[id];
  if(!entry)return null;
  const [file,credit]=portraits[entry.portrait];
  const card=element('aside','',{class:'history-note','aria-label':'Hồ sơ lịch sử'});
  card.append(portraitFigure(id));
  const detail=element('div');
  detail.append(element('p','Hồ sơ lịch sử',{class:'eyebrow'}),element('h3',entry.name),element('p',entry.copy));
  const refs=element('ul','',{class:'history-sources'});
  for(const [label,url] of entry.refs){
    const li=element('li');li.append(link(label,url));refs.append(li);
  }
  const photo=element('li');
  photo.append(link('Chân dung: '+credit,'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_'))));
  refs.append(photo);
  detail.append(refs);card.append(detail);
  return card;
}

const trials={
  'sim-heat':{engine:'calorimetry-v1',title:'Thay đổi nhiệt lượng',question:'Nếu nhiệt lượng tăng gấp đôi, độ tăng nhiệt thay đổi thế nào?',
    params:[['heat','Nhiệt lượng (J)',20900,0,50000],['mass','Khối lượng nước (kg)',.5,.1,5]],
    fixed:{specificHeat:4180,initialTemperature:20},
    text:out=>'ΔT = '+number(out.deltaTemperature)+' °C · Nhiệt độ cuối '+number(out.finalTemperature)+' °C'},
  'sim-ohm':{engine:'ohm-v1',title:'Đo dòng điện',question:'Nếu điện áp tăng gấp đôi và giữ nguyên điện trở, dòng điện tăng bao nhiêu?',
    params:[['voltage','Điện áp (V)',12,0,24],['resistance','Điện trở (Ω)',6,1,100]],
    fixed:{},text:out=>'I = '+number(out.current)+' A · P = '+number(out.power)+' W'},
  'sim-refraction':{engine:'refraction-v1',title:'Đo góc khúc xạ',question:'Khi n₂ lớn hơn n₁, tia đi gần hay xa pháp tuyến hơn?',
    params:[['n1','Chiết suất n₁',1,1,2.5],['n2','Chiết suất n₂',1.5,1,2.5],['incidenceDeg','Góc tới (°)',30,0,89]],
    fixed:{},text:out=>out.totalInternalReflection?'Phản xạ toàn phần · góc giới hạn '+number(out.criticalDeg)+'°':'Góc khúc xạ '+number(out.refractionDeg)+'°'}
};

export function lessonTrial(lesson){
  const trial=lesson.simulationIds.map(id=>trials[id]).find(Boolean);
  if(!trial)return null;
  const form=element('form','',{class:'stack lesson-trial','aria-label':trial.title});
  const report=notice(), run=button('Tính và đối chiếu',true);
  run.type='submit';
  const fields=trial.params.map(([key,label,initial,min,max])=>{
    const input=element('input','',{type:'number',min,max,value:initial,step:'any',required:''});
    form.append(field(label,input));
    return [key,input];
  });
  form.prepend(element('h3',trial.title),element('p',trial.question));
  form.append(run,report);
  form.addEventListener('input',()=>status(report,''));
  form.onsubmit=event=>{
    event.preventDefault();
    try{
      const input=Object.fromEntries(fields.map(([name,control])=>[name,control.valueAsNumber]));
      status(report,trial.text(evaluate(trial.engine,{...trial.fixed,...input})));
    }catch(error){
      status(report,error.code==='MODEL_TEMPERATURE_LIMIT'
        ?'Giảm nhiệt lượng hoặc tăng khối lượng để giữ nhiệt độ cuối không quá 95 °C.'
        :'Hãy kiểm tra các giá trị và giới hạn ghi trong biểu mẫu.','error');
    }
  };
  return form;
}
