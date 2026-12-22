import { appendRow, cleanText, findRow, reject, safeRefs, updateRow } from '../records.js';
import { teacherClasses, usableQuestion, parseNumeric } from '../exam-model.js';
function scope(db,user,teacher){
  const courses=new Set(teacher?teacherClasses(db,user).map(row=>row.courseId):db.enrollments.filter(row=>row.studentId===user.id&&row.status==='active').map(row=>row.courseId));
  const chapters=db.chapters.filter(row=>row.status==='active'&&courses.has(row.courseId)&&db.courses.some(course=>course.id===row.courseId&&course.status==='active'));
  return db.lessons.filter(row=>chapters.some(ch=>ch.id===row.chapterId)&&(teacher||row.status==='published'));
}
export function questionInput(input){
  const fields={lessonId:input.lessonId,type:input.type,prompt:cleanText(input.prompt,'Câu hỏi',3,300),explanation:cleanText(input.explanation,'Lời giải',1,2000),difficulty:input.difficulty,sourceRefs:safeRefs(input.sourceRefs??[]),status:'published'};
  if(!['easy','medium','hard'].includes(fields.difficulty))reject('Chọn mức độ hợp lệ.');
  if(input.type==='choice'){
    if(!Array.isArray(input.choices)||input.choices.length<2||input.choices.length>8)reject('Nhập từ 2 đến 8 lựa chọn.');
    fields.choices=input.choices.map(row=>({id:cleanText(row.id,'Mã lựa chọn',1,60),text:cleanText(row.text,'Lựa chọn',1,300)}));
    fields.correctChoiceId=input.correctChoiceId;
  }else if(input.type==='numeric'){
    Object.assign(fields,{expected:input.expected,tolerance:input.tolerance,unit:cleanText(input.unit,'Đơn vị',1,30)});
  }else if(input.type==='free_response'){
    if(!Array.isArray(input.rubric)||!input.rubric.length||input.rubric.length>10)reject('Nhập 1–10 tiêu chí chấm.');
    fields.rubric=input.rubric.map(row=>({criterion:cleanText(row.criterion,'Tiêu chí',1,300),maxScore:row.maxScore}));
    fields.requiresManualReview=true;
  }else reject('Loại câu hỏi không được hỗ trợ.');
  if(!usableQuestion({...fields,id:'validation'}))reject('Đáp án, dung sai hoặc rubric chưa hợp lệ.');
  return fields;
}
function flashcardInput(input){
  return {lessonId:input.lessonId,front:cleanText(input.front,'Mặt trước',1,300),back:cleanText(input.back,'Mặt sau',1,300),sourceRefs:safeRefs(input.sourceRefs??[]),status:'active'};
}
export function questionService(api){
  const empty={lessons:[],questions:[],flashcards:[]};
  const read=teacher=>api.queryAs(teacher?'teacher':'student',(db,user)=>{
    const lessons=scope(db,user,teacher), ids=new Set(lessons.map(row=>row.id));
    return {lessons,questions:db.questions.filter(row=>ids.has(row.lessonId)&&(teacher||usableQuestion(row)&&row.type!=='free_response')),
      flashcards:db.flashcards.filter(row=>ids.has(row.lessonId)&&(teacher||row.status!=='archived'))};
  },{empty});
  function mutate(table,input,id,archive=false){
    return api.transactAs('teacher',(db,user)=>{
      const ids=new Set(scope(db,user,true).map(row=>row.id));
      const row=id?findRow(db[table].filter(item=>ids.has(item.lessonId)),id,'học liệu'):null;
      if(row?.status==='archived')reject('Học liệu đã lưu trữ.','CONFLICT');
      if(archive){
        if(table==='questions'&&[...db.exams,...db.assignments].some(item=>item.status==='published'&&item.questionIds?.includes(id)))reject('Câu hỏi đang thuộc đề hoặc bài đã giao. Đóng đề trước khi lưu trữ.','CONFLICT');
        return updateRow(row,{status:'archived'});
      }
      if(!ids.has(input.lessonId))reject('Bài học ngoài khóa được phân công.','FORBIDDEN_DEMO');
      const values=table==='questions'?questionInput(input):flashcardInput(input);
      if(row&&table==='questions'&&row.type!==values.type)reject('Tạo câu mới khi đổi loại câu.','CONFLICT');
      if(row&&row.lessonId!==values.lessonId)reject('Tạo học liệu mới khi đổi bài học.','CONFLICT');
      return row?updateRow(row,values):appendRow(db[table],values);
    });
  }
  return {teacher:()=>read(true),student:()=>read(false),
    saveQuestion:(input,id)=>mutate('questions',input,id),archiveQuestion:id=>mutate('questions',null,id,true),
    saveFlashcard:(input,id)=>mutate('flashcards',input,id),archiveFlashcard:id=>mutate('flashcards',null,id,true)};
}
export function quickFeedback(row,answer){
  if(row.type==='choice')return row.correctChoiceId===answer;
  if(row.type==='numeric'){
    const value=parseNumeric(answer);
    return value!==null&&value>=row.expected-row.tolerance&&value<=row.expected+row.tolerance;
  }
  return null;
}
