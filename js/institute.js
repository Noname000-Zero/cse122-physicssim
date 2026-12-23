import { labBySimulation, roomUrl } from './rooms.js';
import { roomForEngine } from './authoring-model.js';
import { api } from './api.js';
import { experiment } from './projectile-lab.js';
import { svg } from './projectile-plot.js';
import { historyEntry, lessonTrial, portraitFigure } from './history.js';
import { studyShelf } from './study.js';
import { button, element, field, link, notice, number, status, action } from './ui.js';

export const topics=[
  {key:'co-hoc',title:'Cơ học',chapter:'ch-1',lesson:'l1',sim:'sim-projectile',formula:'x = v₀ cos θ · t',
    copy:'Đổi góc phóng, theo dõi vận tốc và tìm điểm rơi.',question:'Điều gì quyết định tầm xa của một cú ném?',color:'motion'},
  {key:'nhiet-hoc',title:'Nhiệt học',chapter:'ch-2',lesson:'l4',sim:'sim-heat',formula:'Q = mcΔT',
    copy:'Tính nhiệt độ của nước sau khi nhận nhiệt lượng.',question:'Cần bao nhiêu năng lượng để nước ấm thêm 10 °C?',color:'heat'},
  {key:'dien-hoc',title:'Điện học',chapter:'ch-3',lesson:'l5',sim:'sim-ohm',formula:'I = U/R',
    copy:'Thay điện áp và đọc dòng điện qua điện trở.',question:'Tăng điện áp lên gấp đôi thì dòng điện ra sao?',color:'electric'},
  {key:'quang-hoc',title:'Quang học',chapter:'ch-4',lesson:'l7',sim:'sim-refraction',formula:'n₁ sin θ₁ = n₂ sin θ₂',
    copy:'Điều chỉnh chiết suất và đo góc tia sáng đổi hướng.',question:'Vì sao tia sáng đổi hướng khi đi vào nước?',color:'light'}
];

export const catalogTargets=topics.flatMap(topic=>[
  {label:topic.title+' · Học liệu',url:'./courses.html#'+topic.key,tags:topic.copy+' '+topic.formula},
  {label:topic.title+' · Thí nghiệm',url:'./sim-library.html#'+topic.key,tags:topic.copy+' '+topic.formula}
]);

const drawings={
  motion:{
    paths:['M18 125H258 M27 133V25','M31 121Q133 -60 242 122','M134 33V124 M134 124H242'],
    dots:[[31,121],[134,32],[242,122]], labels:[[37,27,'y'],[246,116,'x'],[158,58,'g ↓']]
  },
  heat:{
    paths:['M80 31v82q0 18 18 18h65q18 0 18-18V31','M81 80q12-9 25 0t25 0t25 0t25 0',
      'M137 104V24a7 7 0 0 0-14 0v80a10 10 0 1 0 14 0Z M130 50v61','M98 149v-10 M130 146v-8 M162 149v-10'],
    dots:[[130,112]],labels:[[149,58,'ΔT'],[194,119,'Q']]
  },
  electric:{
    paths:['M38 82V35h57v-7m0 7h19m18 0h17m0 0h79v75h-55','M38 82v28h55l9-14 14 28 14-28 14 28 14-28 10 14h5','M114 19v32m18-26v20','M193 54h22m-8-7 8 7-8 7'],
    dots:[[38,35],[228,35]],labels:[[172,124,'R'],[120,65,'U'],[174,57,'I']]
  },
  light:{
    paths:['M24 80H254 M137 13V145','M49 21l88 59 43 68','M113 65a29 29 0 0 1 24-14 M137 109a29 29 0 0 0 15-4'],
    dots:[[137,80]],labels:[[35,63,'n₁'],[36,104,'n₂'],[111,50,'θ₁'],[155,119,'θ₂']]
  }
};

export function deviceDiagram(key) {
  const {paths,dots,labels}=drawings[key];
  const image=svg('svg',{viewBox:'0 0 272 154',fill:'none','aria-hidden':'true',class:'device-diagram'});
  paths.forEach((d,i)=>image.append(svg('path',{d,class:i===0?'diagram-axis':'diagram-trace'})));
  dots.forEach(([cx,cy])=>image.append(svg('circle',{cx,cy,r:'3.5'})));
  labels.forEach(([x,y,label])=>image.append(svg('text',{x,y},label)));
  return image;
}

function topicLabel(topic, prefix='') {
  return element('div',prefix+topic.formula,{class:'topic-formula'});
}

function topicLink(topic,role, directory=false){
  const lab=labBySimulation(topic.sim==='sim-projectile'?'sim-forces':topic.sim);
  if(!directory && lab)return roomUrl(lab.key,role==='student'?lab.sampleLesson:null);
  return directory && role==='student' ? './lesson-view.html?lesson='+topic.lesson :
    './'+(directory?'courses':'sim-library')+'.html#'+topic.key;
}

export async function instituteHome(root,role) {
  if(role==='student') {
    const shelf=await studyShelf(api);
    if(shelf)root.append(shelf);
  }
  const wings=element('section','',{class:'institute-section','aria-labelledby':'wings-title'});
  const intro=element('div','',{class:'editorial-heading'});
  intro.append(element('h2','Chọn một lĩnh vực',{id:'wings-title'}),
    element('p','Bắt đầu bằng một hiện tượng quen thuộc, rồi dùng phép đo để giải thích.'));
  const grid=element('div','',{class:'wing-grid'});
  for(const topic of topics){
    const card=element('a','',{class:'topic-tile '+topic.color,href:topicLink(topic,role)});
    card.append(deviceDiagram(topic.color),topicLabel(topic),element('h3',topic.title),element('p',topic.copy));
    grid.append(card);
  }
  wings.append(intro,grid);
  root.append(wings);

  const challenge=element('section','',{class:'institute-challenge','aria-labelledby':'challenge-title'});
  const task=element('div','',{class:'challenge-task'});
  task.append(element('p','Thử thách nhanh',{class:'eyebrow'}),
    element('h2','Bao xa là xa nhất?',{id:'challenge-title'}),
    element('p','Giữ vận tốc 20 m/s, độ cao thả và điểm rơi đều bằng 0 m, bỏ qua lực cản. Góc nào trong ba lựa chọn cho tầm xa lớn nhất?'));
  const quiz=element('form','',{class:'challenge-answers'});
  const choices=element('fieldset');
  choices.append(element('legend','Chọn góc ném'));
  for(const value of [30,45,60]){
    const input=element('input','',{name:'angle',value,type:'radio',required:''});
    const option=element('label',value+'°');option.prepend(input);choices.append(option);
  }
  const submit=element('button','Kiểm tra',{type:'submit',class:'primary'}), message=notice();
  const next=link('Thử hai góc 30° và 60°','./simulation.html?demo=1&view=ab');
  next.hidden=true;
  quiz.append(choices,submit,message,next);
  quiz.onsubmit=event=>{
    event.preventDefault();
    const angle=Number(new FormData(quiz).get('angle'));
    const distance=degrees=>experiment({angleDeg:degrees,speed:20,g:9.8,initialHeight:0}).result.range;
    if(angle===45)status(message,'Đúng. Góc 45° đạt '+number(distance(45))+' m. 30° và 60° cùng đạt '+number(distance(30))+' m.','success');
    else status(message,'Ở '+angle+'°, vật đi '+number(distance(angle))+' m. Tầm xa đạt '+number(distance(45))+' m ở 45° vì sin(2θ) đạt 1.');
    next.hidden=false;
  };
  challenge.append(task,quiz);
  root.append(challenge);

  const hall=element('section','',{class:'institute-section scientist-hall','aria-labelledby':'hall-title'});
  const hallIntro=element('div','',{class:'editorial-heading'});
  hallIntro.append(element('h2','Khám phá cùng các nhà khoa học',{id:'hall-title'}),
    element('p','Gặp những công trình đặt nền cho các thí nghiệm trong Viện.'));
  const people=[
    ['l1','Tách chuyển động ném theo hai trục.','co-hoc'],
    ['l2','Xác định lực rồi dự đoán gia tốc.','co-hoc'],
    ['l4','Đo sự tương đương giữa công và nhiệt.','nhiet-hoc'],
    ['l5','Tìm quan hệ giữa dòng điện và điện áp.','dien-hoc'],
    ['l7','Giải thích tia sáng đổi hướng khi qua mặt phân cách.','quang-hoc']
  ];
  const frames=element('div','',{class:'scientist-grid'});
  for(const [id,copy,key] of people){
    const entry=historyEntry(id);
    const profile=element('article','',{class:'scientist'});
    const title=element('h3',entry.name);
    const entryUrl=role==='student'?'./lesson-view.html?lesson='+id:'./courses.html#'+key;
    const activity=link('Hoạt động học',entryUrl);
    activity.setAttribute('aria-label','Hoạt động học cùng '+entry.name);
    profile.append(portraitFigure(id),title,element('p',copy),activity,link('Tư liệu',entry.refs[0][1]));
    frames.append(profile);
  }
  hall.append(hallIntro,frames);root.append(hall);

  const workflow=element('section','',{class:'institute-workflow','aria-labelledby':'workflow-title'});
  workflow.append(element('h2','Từ câu hỏi đến khám phá',{id:'workflow-title'}));
  const list=element('ol');
  for(const [title,copy] of [
    ['Dự đoán','Ghi giả thiết và điều bạn nghĩ sẽ xảy ra.'],
    ['Thử nghiệm','Giữ một biến cố định, thay biến kia và quan sát.'],
    ['Giải thích','Đối chiếu số liệu với dự đoán và ghi kết luận.']
  ]){
    const item=element('li');
    item.append(element('h3',title),element('p',copy));list.append(item);
  }
  workflow.append(list,link('Mở sổ tay trong phòng thí nghiệm','./simulation.html?demo=1#so-tay',true));root.append(workflow);
}

export async function instituteCatalog(root,role, laboratory=false) {
  const rows=laboratory?await api.sampleSimulations():await api.courseCatalog();
  if(!rows.length)return false;
  root.classList.add('institute-catalog');
  const meta=element('p',laboratory?'Mỗi khu có một câu hỏi để thử ngay.':rows.map(row=>row.title+' · '+row.semester).join(' · '),{class:'catalog-description'});
  const jump=element('nav','',{class:'topic-nav','aria-label':'Lĩnh vực'});
  for(const topic of topics)jump.append(link(topic.title,'#'+topic.key));
  root.append(meta,jump);
  for(const topic of topics){
    const article=element('article','',{class:'catalog-wing '+topic.color,id:topic.key});
    const figure=element('figure');figure.append(deviceDiagram(topic.color),element('figcaption',topic.formula));
    const heading=element('div');
    heading.append(element('h2',topic.title),element('p',topic.question));
    if(laboratory){
      if(topic.sim==='sim-projectile') {
        if(rows.some(row=>row.id===topic.sim))heading.append(link('Thử ném xiên','./simulation.html?demo=1',true));
        heading.append(link('Mở phòng Lực và chuyển động',roomUrl('force',role==='student'?'l2':null),true));
      } else {
        const lab=labBySimulation(topic.sim);
        if(lab)heading.append(link('Mở phòng '+lab.title,roomUrl(lab.key,role==='student'?topic.lesson:null),true));
        heading.append(lessonTrial({simulationIds:[topic.sim]}));
      }
    } else {
      if(role==='student'){
        heading.append(link('Mở bài học',topicLink(topic,role,true),true));
        if(topic.key==='co-hoc')heading.append(link('Vẽ lực và định luật Newton','./lesson-view.html?lesson=l2'));
      } else heading.append(link('Thử hoạt động','./sim-library.html#'+topic.key,true),link('Chọn vai trò để đọc bài','./login.html'));
    }
    article.append(figure,heading);
    root.append(article);
  }
  if(laboratory){
    const custom=rows.filter(row=>row.authorId);
    if(custom.length){
      const panel=element('section','',{class:'panel stack'});
      panel.append(element('h2','Preset công khai do giảng viên tạo'));
      for(const row of custom){
        const room=roomForEngine(row.engine);
        const base=room?'./simulation.html?demo=1&lab='+room.key:'./simulation.html?demo=1';
        panel.append(link(row.title,base+'&preset='+encodeURIComponent(row.id)));
      }
      root.append(panel);
    }
  }else{
    const panel=element('section','',{class:'panel stack'});
    panel.append(element('h2','Danh sách khóa học'));
    const semester=element('select');
    semester.append(element('option','Mọi học kỳ',{value:''}),...[...new Set(rows.map(row=>row.semester))].map(value=>element('option',value,{value})));
    panel.append(field('Lọc học kỳ',semester));
    const entries=[];
    semester.onchange=()=>{for(const [row,card] of entries)card.hidden=Boolean(semester.value&&row.semester!==semester.value);};
    for(const row of rows){
      const card=element('article','',{class:'record stack'});
      card.append(element('h3',row.title),element('p',row.description),element('p','Đề cương: '+(row.syllabus??row.description)),element('p',row.chapters.join(' · ')));
      if(role==='student'&&row.enrolled)card.append(link('Học bài','./lesson-view.html'));
      else if(role==='student'&&row.autoEnroll){
        const join=button('Ghi danh '+row.title), result=notice();
        join.onclick=()=>void action(join,result,async()=>{await api.enroll(row.id);location.reload();});
        card.append(join,result);
      }else if(role==='guest')card.append(link('Đăng ký học','./register.html?course='+encodeURIComponent(row.id)));
      else if(role==='student')card.append(element('p','Ghi danh trực tiếp đang tắt.'));
      entries.push([row,card]);panel.append(card);
    }
    root.append(panel);
  }
  if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
