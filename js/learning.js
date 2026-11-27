import { labBySimulation, labRooms, roomUrl } from './rooms.js';
import { deviceDiagram, topics } from './institute.js';
import { favoriteControl, visitStudy } from './study.js';
import { historyNote, lessonTrial } from './history.js';
import { api, projectilePreset } from './api.js';
import { element, button, link, field, block, status, notice, action, table, number } from './ui.js';

export async function publisher(root, params) {
  const {chapters,lessons} = await api.publisher();
  if (!chapters.length) return false;
  const form = element('form','',{class:'stack'});
  const title = element('input','',{name:'title',required:'',maxlength:'100'});
  const body = element('textarea','',{name:'body',required:'',maxlength:'3000',rows:'4'});
  const chapter = element('select','',{name:'chapterId',required:''});
  chapters.forEach(row=>chapter.append(element('option',row.title,{value:row.id})));
  const submit = element('button','Tạo bài nháp',{class:'primary',type:'submit'});
  const output = notice();
  form.append(field('Tiêu đề bài',title),field('Chương',chapter),field('Nội dung và giả thiết',body),
    element('p','Preset gắn vào bài: Ném xiên không lực cản.'),submit,output);
  const lessonList = element('div','',{class:'list'});
  const listed = block('Bài do bạn soạn',lessonList);
  const current = new URLSearchParams(params);
  const refresh = (message = '') => { current.set('notice',message); location.search = current.toString(); };
  form.addEventListener('submit',event=>{
    event.preventDefault();
    void action(submit,output,async()=>{
      await api.createLesson({title:title.value, body:body.value, chapterId:chapter.value});
      refresh('created');
    });
  });
  for (const row of [...lessons].reverse()) {
    const card = element('article','',{class:'record'});
    card.append(element('h3',row.title),element('p',row.status==='draft'?'Bản nháp':row.status==='published'?'Đã xuất bản':row.status));
    if (row.status==='draft' && row.simulationIds.includes(projectilePreset)) {
      const publish=button('Xuất bản',true), result=notice();
      publish.setAttribute('aria-label','Xuất bản '+row.title);
      publish.onclick=()=>void action(publish,result,async()=>{
        await api.publishLesson(row.id);
        refresh('published');
      });
      card.append(publish,result);
    }
    lessonList.append(card);
  }
  if (!lessons.length) lessonList.append(element('p','Bạn chưa soạn bài trong lớp này.'));
  if (params.get('notice') === 'created') status(output,'Đã tạo bản nháp. Bấm Xuất bản trong danh sách.','success');
  if (params.get('notice') === 'published') status(output,'Đã xuất bản. Sinh viên ghi danh trong khóa có thể mở bài.','success');
  root.append(block('Soạn bài ném xiên',form),listed);
}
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
    article.classList.add('lesson-prose');
    const body=element('div','',{class:'lesson-body'});
    const history=historyNote(id), trial=lessonTrial(lesson);
    const room=lesson.simulationIds.map(labBySimulation).find(Boolean);
    const forceLesson=room?.key==='force';

    body.append(article);
    if(lesson.simulationIds.includes(projectilePreset) || lesson.prediction || trial || room){
      const experiment=element('aside','',{class:'lesson-experiment','aria-labelledby':'lesson-experiment-title'});
      experiment.append(element('h2',lesson.prediction?'Dự đoán trước khi chạy':'Thử trong phòng thí nghiệm',{id:'lesson-experiment-title'}));
      if(lesson.prediction)experiment.append(element('p',lesson.prediction));
      if(lesson.simulationIds.includes(projectilePreset)){
        const href='./simulation.html?lesson='+encodeURIComponent(id);
        experiment.append(link('Mở mô phỏng',href,true),element('br'),link('Thử cảnh người ném',href+'&view=thrower'));
      }
      else if(room){
        experiment.append(link('Mở phòng '+room.title,roomUrl(room.key,id),true));
        if(forceLesson)experiment.append(element('br'),link('Thực hành vẽ lực','./practice.html'));
        if(trial)experiment.append(trial);
      }
      else if(trial)experiment.append(trial);
      else experiment.append(element('p','Bài này chưa có hoạt động tương tác.'));
      body.append(experiment);
    }
    const navigation=element('div','',{class:'lesson-tools'});
    const message=notice();
    navigation.append(link('Danh sách bài','./lesson-view.html'));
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
    const cards = lessons.filter(l=>l.chapterId===chapter.id).reverse().map(l=>{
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
