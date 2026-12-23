import { labBySimulation, labRooms, roomUrl } from './rooms.js';
import { roomForEngine } from './authoring-model.js';
import { orderedLessons } from './campus-service.js';
import { deviceDiagram, topics } from './institute.js';
import { favoriteControl, visitStudy } from './study.js';
import { historyNote, lessonTrial } from './history.js';
import { api, projectilePreset } from './api.js';
import { element, button, link, field, block, status, notice, action, table, number } from './ui.js';

export async function lessons(root, params) {
  const id=params.get('lesson');
  if (id) {
    const reading=api.studySummary().catch(error=>({error}));
    const lesson=await api.studentLesson(id);
    root.closest('main').querySelector('h1').textContent=lesson.title;
    const objectives=element('ul');
    objectives.append(...lesson.objectives.map(text=>element('li',text)));
    const article=block('Nội dung bài',
      element('p',lesson.content.overview,{class:'preserve'}),element('h3','Mục tiêu'),objectives);
    if(lesson.content.formula)article.append(element('h3','Công thức'),element('p',lesson.content.formula,{class:'preserve'}));
    if(lesson.content.example)article.append(element('h3','Ví dụ'),element('p',lesson.content.example,{class:'preserve'}));
    article.classList.add('lesson-prose');
    const body=element('div','',{class:'lesson-body'});
    const history=historyNote(id), trial=lessonTrial(lesson);
    const forceLesson=lesson.presets.some(row=>roomForEngine(row.engine)?.key==='force');

    body.append(article);
    if(lesson.presets.length || lesson.prediction || trial){
      const experiment=element('aside','',{class:'lesson-experiment','aria-labelledby':'lesson-experiment-title'});
      experiment.append(element('h2',lesson.prediction?'Dự đoán trước khi chạy':'Thử trong phòng thí nghiệm',{id:'lesson-experiment-title'}));
      if(lesson.prediction)experiment.append(element('p',lesson.prediction));
      for(const preset of lesson.presets){
        const base=preset.engine==='projectile-v1'?'./simulation.html?lesson='+encodeURIComponent(id):
          roomForEngine(preset.engine)?roomUrl(roomForEngine(preset.engine).key,id):null;
                if(base){
          const seedRoom=labBySimulation(preset.id);
          const label=preset.id===projectilePreset?'Mở mô phỏng':seedRoom?'Mở phòng '+seedRoom.title:'Mở '+preset.title;
          experiment.append(link(label,base+'&preset='+encodeURIComponent(preset.id),true));
        }
        if(preset.id===projectilePreset)experiment.append(link('Thử cảnh người ném',base+'&view=thrower'));
      }
      if(forceLesson)experiment.append(link('Thực hành vẽ lực','./practice.html'));
      if(trial)experiment.append(trial);
      if(!lesson.presets.length&&!trial)experiment.append(element('p','Bài này chưa có hoạt động tương tác.'));
      body.append(experiment);
    }
    const navigation=element('div','',{class:'lesson-tools'});
    const message=notice();
    navigation.append(link('Danh sách bài','./lesson-view.html'));
    const done=await api.lessonReadState(id);
    const mark=button(done?'Bỏ đánh dấu đã học':'Đánh dấu đã học');
    mark.onclick=()=>void action(mark,message,async()=>{
      await api.markLesson(id,!done);location.reload();
    });
    navigation.append(mark);
    root.append(navigation,body,...(history?[history]:[]),message);
    try {
      const target={type:'lesson',id};
      const profile=await reading;
      if(profile.error)throw profile.error;
      const bookmark=favoriteControl(api,target,profile);
      navigation.append(bookmark);
      void visitStudy(api,target,message);
    } catch(error) { status(message,error.message,'error'); }
    return;
  }
  const {chapters,lessons}=await api.studentDirectory();
  if (!chapters.length || !lessons.length) return false;
  for (const chapter of chapters) {
    const cards = orderedLessons(lessons.filter(l=>l.chapterId===chapter.id)).map(l=>{
      const row=element('li');
      row.append(link(l.title,'./lesson-view.html?lesson='+encodeURIComponent(l.id)));
      return row;
    });
    if (cards.length) {
      const list=element('ul','',{class:'linked-list'});
      list.append(...cards);
      const catalog=block(chapter.title,list);
      const topic=topics.find(item=>item.chapter===chapter.id);
      catalog.classList.add('lesson-catalog');
      if(topic){
        catalog.classList.add(topic.color);
        catalog.prepend(deviceDiagram(topic.color));
      }
      root.append(catalog);
    }
  }
}
export async function runs(root, teacher) {
  const [allRuns,comparisons]=await Promise.all([teacher?api.classRuns():api.myRuns(),teacher?[]:api.myComparisons()]);
  if (!allRuns.length && !comparisons.length) return false;
  const records=allRuns.filter(row=>!row.labKey);
  const rooms=allRuns.filter(row=>row.labKey);
  if(rooms.length){
    const list=element('ul','',{class:'linked-list'});
    for(const row of [...rooms].reverse()){
      const item=element('li');
      const title=labRooms[row.labKey]?.title??'Thí nghiệm đã lưu';
      if(teacher)item.append(element('strong',title+' · '+row.studentName));
      else item.append(link('Phát lại · '+title,'./simulation.html?labRun='+encodeURIComponent(row.id)));
      if(row.reflection)item.append(element('p',row.reflection));
      list.append(item);
    }
    root.append(block('Lượt phòng thí nghiệm',list));
  }
  if (records.length) {
    const data=table(['Bài học',...(teacher?['Sinh viên']:[]),'Góc (°)','Vận tốc (m/s)','Tầm xa (m)','Độ cao đỉnh (m)','Thời gian bay (s)',...(!teacher?['Phát lại']:[])],
      [...records].reverse().map(row=>[row.lessonTitle ?? 'Ném xiên · dữ liệu mẫu',
        ...(teacher?[row.studentName??'Sinh viên demo']:[]),
        number(row.paramsSnapshot?.angleDeg ?? NaN),number(row.paramsSnapshot?.speed ?? NaN),number(row.result.range),
        number(row.result.maxHeight),number(row.result.timeOfFlight),...(!teacher?['']:[])]));
    if(!teacher)[...data.querySelectorAll('tbody tr')].forEach((tr,i)=>{
      const row=records[records.length-1-i];
      tr.lastElementChild.append(link(row.isFixture?'Phát lại lượt mẫu':'Phát lại lượt','./simulation.html?run='+encodeURIComponent(row.id)));
    });
    root.append(block(teacher?'Lượt thí nghiệm đã lưu của lớp':'Lượt thí nghiệm của tôi',data));
  }
  if(comparisons.length){
    const list=element('ul','',{class:'linked-list'});
    for(const pair of [...comparisons].reverse()){
      const item=element('li');
      item.append(link('Phát lại A/B · '+(pair.lessonTitle??'Bài ném xiên'),'./simulation.html?comparison='+encodeURIComponent(pair.id)));
      if(pair.prediction)item.append(element('p','Dự đoán: '+pair.prediction));
      if(pair.reflection)item.append(element('p','Nhận xét: '+pair.reflection));
      list.append(item);
    }
    root.append(block('Phiên so sánh đã lưu',list));
  }
}
