import { evaluate } from './physics.js';
import { labRooms, roomFrame, roomInputs } from './rooms.js';
import { appendRow, cleanText, findRow, reject, safeRefs, updateRow } from './records.js';

export const projectileFields=[
  ['speed','Vận tốc (m/s)',20,0,50,.1],
  ['angleDeg','Góc ném (°)',45,0,90,.1],
  ['initialHeight','Độ cao ban đầu (m)',0,0,20,.1],
  ['g','Gia tốc trọng trường (m/s²)',9.8,1,20,.1]
];

export const roomForEngine=engine=>Object.values(labRooms).find(room=>room.engineVersion===engine||
  (engine==='forces-horizontal-v1'&&room.key==='force')||(engine==='ohm-v1'&&room.key==='ohm'));

export function presetFields(engine){
  if(engine==='projectile-v1')return projectileFields;
  return roomForEngine(engine)?.fields;
}
const builtEngines=['projectile-v1',...Object.values(labRooms).map(room=>room.engineVersion)];
export const selectableEngines=()=>builtEngines;

export function presetModel(engine,inputs,bounds={}){
  const fields=presetFields(engine);
  if(!fields || !inputs || typeof inputs!=='object')reject('Chọn engine và tham số hợp lệ.');
  const params={}, ranges={};
  for(const [key,label,initial,min,max] of fields){
    const value=inputs[key];
    if(typeof initial==='boolean'){
      if(typeof value!=='boolean')reject(label+' cần giá trị bật hoặc tắt.');
    }else{
      const chosen=bounds[key]??[min,max];
      if(!Array.isArray(chosen)||chosen.length!==2)reject('Khoảng '+label+' không hợp lệ.');
      const [low,high]=chosen;
      if(![value,low,high].every(Number.isFinite)||low<min||high>max||low>high||value<low||value>high)
        reject(label+' hoặc khoảng cho phép vượt giới hạn engine.');
      ranges[key]=[low,high];
    }
    params[key]=value;
  }
  const room=roomForEngine(engine);
  let computed;
  try{computed=room?roomFrame(room,params,room.steps):evaluate(engine,params);}
  catch(error){reject(error.code==='MODEL_TEMPERATURE_LIMIT'?'Nhiệt độ mặc định vượt 95 °C.':
    error.code==='FRICTION_ORDER'?'Hệ số ma sát nghỉ phải lớn hơn hoặc bằng hệ số ma sát trượt.':'Bộ tham số mặc định chưa hợp lệ.');}
  return {params,bounds:ranges,computed};
}

export function lessonPreset(db,lesson,engine,requested){
  const rows=lesson.simulationIds.map(id=>db.simulations.find(row=>row.id===id)).filter(Boolean);
  return rows.find(row=>row.status==='active'&&(!requested||row.id===requested)
    &&(engine==='projectile-v1'?row.engine===engine:roomForEngine(row.engine)?.key===engine));
}

export function enforcePresetBounds(preset,params){
  if(!preset?.bounds)return;
  for(const [key,[min,max]] of Object.entries(preset.bounds)){
    const value=params[key];
    if(!Number.isFinite(value)||value<min||value>max)reject('Tham số nằm ngoài phạm vi do giảng viên đặt.');
  }
}

export function authoringService(store,requireRole,teacherChapters,teacherLesson,getStudentLesson,accessibleLessons){
  const read=(fn,empty)=>store.read(db=>fn(db,requireRole(db,'teacher')),{empty});
  const write=fn=>store.write(db=>fn(db,requireRole(db,'teacher')));
  const available=(db,user)=>db.simulations.filter(row=>!row.authorId||row.authorId===user.id);
  const activeChapters=(db,user)=>teacherChapters(db,user.id);
  function lessonInput(db,user,input){
    const chapterId=input.chapterId;
    if(!activeChapters(db,user).some(row=>row.id===chapterId))reject('Chọn chương đang hoạt động thuộc lớp bạn phụ trách.');
    const title=cleanText(input.title,'Tiêu đề',3,100);
    const overview=cleanText(input.body,'Nội dung',10,3000);
    const formula=cleanText(input.formula,'Công thức',0,500);
    const example=cleanText(input.example,'Ví dụ',0,1400);
    const objectives=Array.isArray(input.objectives)?input.objectives.map(value=>cleanText(value,'Mục tiêu',2,140)):[];
    if(objectives.length>8)reject('Tối đa 8 mục tiêu học tập.');
    const simulationIds=input.simulationIds??['sim-projectile'];
    if(!Array.isArray(simulationIds)||simulationIds.length>5||new Set(simulationIds).size!==simulationIds.length||
        simulationIds.some(id=>!available(db,user).some(row=>row.id===id&&row.status==='active')))
      reject('Chọn mô phỏng đã kích hoạt thuộc danh mục của bạn.');
    return {chapterId,title,content:{overview,formula,example},objectives,simulationIds,sourceRefs:safeRefs(input.sourceRefs??[])};
  }
  function ownedPreset(db,id,user){
    return findRow(db.simulations.filter(row=>row.authorId===user.id),id,'preset của bạn');
  }
  function presetInput(input){
    const engine=input.engine;
    if(!selectableEngines().includes(engine))reject('Engine không được hỗ trợ.');
    const model=presetModel(engine,input.params,input.bounds??{});
    return {engine,title:cleanText(input.title,'Tên preset',3,100),
      description:cleanText(input.description,'Mô tả',5,500),assumption:cleanText(input.assumption,'Giả thiết',3,500),
      goal:cleanText(input.goal,'Mục tiêu',3,300),publicSample:input.publicSample===true,...model};
  }
  return {
    publisher:()=>read((db,user)=>{
      const chapters=activeChapters(db,user);
      return {chapters,lessons:db.lessons.filter(row=>row.authorId===user.id&&chapters.some(ch=>ch.id===row.chapterId)),
        simulations:available(db,user).filter(row=>row.status==='active')};
    },{chapters:[],lessons:[],simulations:[]}),
    createLesson:input=>write((db,user)=>appendRow(db.lessons,{
      ...lessonInput(db,user,input),authorId:user.id,publicSample:false,status:'draft'
    })),
    previewLesson:input=>read((db,user)=>lessonInput(db,user,input)),
    updateLesson:(id,input)=>write((db,user)=>{
      const row=teacherLesson(db,id);
      if(row.status==='archived')reject('Bài đã lưu trữ.','CONFLICT');
      const values=lessonInput(db,user,input);
      if(row.status==='published'&&values.chapterId!==row.chapterId)
        reject('Đóng bài trước khi chuyển chương để giữ phạm vi học.', 'CONFLICT');
      return updateRow(row,values);
    }),
    publishLesson:id=>write(db=>{
      const row=teacherLesson(db,id);
      if(!['draft','closed'].includes(row.status))reject('Chỉ xuất bản bản nháp hoặc bài đã đóng.','CONFLICT');
      if(row.simulationIds.some(id=>!db.simulations.some(preset=>preset.id===id&&preset.status==='active')))
        reject('Gỡ preset không còn hoạt động trước khi xuất bản.','CONFLICT');
      return updateRow(row,{status:'published'});
    }),
    lessonState:(id,next)=>write(db=>{
      const row=teacherLesson(db,id);
      if(!(next==='closed'&&row.status==='published')&&
         !(next==='archived'&&['draft','closed'].includes(row.status)))
        reject('Chuyển trạng thái bài học không hợp lệ.','CONFLICT');
      return updateRow(row,{status:next});
    }),
    authorPresets:()=>read((db,user)=>db.simulations.filter(row=>row.authorId===user.id),[]),
    previewPreset:input=>read(()=>presetInput(input)),
    savePreset:(input,id)=>write((db,user)=>{
      const values=presetInput(input);
      const {computed,...fields}=values;
      if(!id)return appendRow(db.simulations,{...fields,authorId:user.id,status:'draft'});
      const row=ownedPreset(db,id,user);
      if(row.status==='archived'||row.engine!==values.engine)
        reject('Giữ engine của preset hiện có. Có thể tạo preset mới để đổi engine.','CONFLICT');
      return updateRow(row,fields);
    }),
    presetState:(id,next)=>write((db,user)=>{
      const row=ownedPreset(db,id,user);
      if(next==='active'&&['draft','closed'].includes(row.status))presetModel(row.engine,row.params,row.bounds);
      else if((next==='closed'&&row.status==='active')||(next==='archived'&&['draft','closed'].includes(row.status))){
        if(db.lessons.some(lesson=>lesson.status==='published'&&lesson.simulationIds.includes(id)))
          reject('Preset đang gắn với bài đã xuất bản. Đóng bài hoặc đổi preset trước.','CONFLICT');
      }else reject('Chuyển trạng thái preset không hợp lệ.','CONFLICT');
      return updateRow(row,{status:next});
    }),
    publicPreset:id=>store.read(db=>findRow(db.simulations.filter(row=>row.status==='active'&&row.publicSample),id,'preset công khai')),
    lessonReadState:id=>store.read(db=>{
      const user=requireRole(db,'student');getStudentLesson(db,id);
      return db.progress.some(row=>row.lessonId===id&&row.studentId===user.id&&row.status==='completed');
    }),
    markLesson:(id,done)=>store.write(db=>{
      const user=requireRole(db,'student');getStudentLesson(db,id);
      if(typeof done!=='boolean')reject('Trạng thái học không hợp lệ.');
      const row=db.progress.find(item=>item.studentId===user.id&&item.lessonId===id);
      const status=done?'completed':'not_started';
      return row?updateRow(row,{status}):appendRow(db.progress,{lessonId:id,studentId:user.id,status});
    }),
    chapterProgress:()=>store.read(db=>{
      const user=requireRole(db,'student');
      const lessons=accessibleLessons(db,user);
      const ids=new Set(db.progress.filter(row=>row.studentId===user.id&&row.status==='completed').map(row=>row.lessonId));
      return db.chapters.filter(ch=>lessons.some(lesson=>lesson.chapterId===ch.id)).map(ch=>{
        const rows=lessons.filter(lesson=>lesson.chapterId===ch.id);
        return {title:ch.title,total:rows.length,complete:rows.filter(row=>ids.has(row.id)).length};
      });
    },{empty:[]})
  };
}
