import { AppError } from './store.js';

export const policies = {after_grading:'Giảng viên công bố sau khi chấm',after_close:'Giảng viên công bố sau khi chấm và đóng đề'};
const owns = (obj,key) => Object.hasOwn(obj,key);
export const roundScore = n => Math.round((n + Number.EPSILON) * 100) / 100;
export const fail = (message,code='VALIDATION') => { throw new AppError(code,message); };
const nonempty = value => typeof value === 'string' && !!value.trim();
const positive = value => Number.isFinite(value) && value > 0;

export function classAvailable(db,row) {
  return db.courses.some(course=>course.id===row?.courseId && course.status==='active') &&
    !['closed','archived','inactive'].includes(row?.status);
}

export function teacherClasses(db,user) {
  return db.classes.filter(row=>row.teacherIds.includes(user.id) && classAvailable(db,row));
}

export function roster(db,group) {
  if (!group) return [];
  return db.users.filter(user=>user.role==='student' && user.status==='active' && group.studentIds.includes(user.id) &&
    db.enrollments.some(row=>row.status==='active' && row.studentId===user.id && row.courseId===group.courseId && row.classId===group.id));
}

export function usableQuestion(row) {
  if (!nonempty(row?.id) || !nonempty(row.prompt) || row.status!=='published') return false;
  if (row.type==='choice') return Array.isArray(row.choices) && row.choices.length>=2 &&
    row.choices.every(choice=>nonempty(choice?.id) && nonempty(choice.text)) &&
    new Set(row.choices.map(choice=>choice.id)).size===row.choices.length &&
    row.choices.some(choice=>choice.id===row.correctChoiceId);
  if (row.type==='numeric') return Number.isFinite(row.expected) && Number.isFinite(row.tolerance) &&
    row.tolerance>=0 && nonempty(row.unit);
  if (row.type==='free_response') return Array.isArray(row.rubric) && row.rubric.length>0 &&
    row.rubric.every(item=>nonempty(item?.criterion) && positive(item.maxScore)) &&
    positive(row.rubric.reduce((sum,item)=>sum+item.maxScore,0));
  return false;
}

export function questionBank(db,courseId) {
  const chapters=new Set(db.chapters.filter(row=>row.courseId===courseId && row.status==='active').map(row=>row.id));
  const lessons=new Set(db.lessons.filter(row=>chapters.has(row.chapterId) && row.status==='published').map(row=>row.id));
  return db.questions.filter(row=>lessons.has(row.lessonId) && usableQuestion(row));
}

export function publicQuestion(row) {
  return {id:row.id,type:row.type,prompt:row.prompt,
    ...(row.type==='choice'?{choices:row.choices.map(({id,text})=>({id,text}))}:{}),
    ...(row.type==='numeric'?{unit:row.unit}:{})};
}

export function parseNumeric(value) {
  const text=value.trim().replace(',','.');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text) && Number.isFinite(Number(text)) ? Number(text) : null;
}

export function patchAnswers(attempt, patch={}) {
  if (!patch || typeof patch!=='object' || Array.isArray(patch)) fail('Dữ liệu câu trả lời không hợp lệ.');
  for (const key of Object.keys(patch)) {
    const question=attempt.questionSnapshot.find(row=>row.id===key);
    const value=patch[key];
    if (!question || typeof value!=='string' || value.length>(question.type==='free_response'?4000:100) ||
      (question.type==='choice' && value!=='' && !question.choices.some(choice=>choice.id===value)))
      fail('Câu trả lời không hợp lệ hoặc vượt độ dài cho phép.');
  }
  attempt.answers={...attempt.answers,...patch};
}

export function validateNumericAnswers(attempt) {
  for (const row of attempt.questionSnapshot) {
    const value=attempt.answers[row.id] ?? '';
    if (row.type==='numeric' && value.trim() && parseNumeric(value)===null)
      fail('Nhập số hợp lệ ở câu “'+row.prompt+'” hoặc để trống.');
  }
}

function ratio(question,value) {
  if (question.type==='free_response') return null;
  if (question.type==='choice') return Number(question.correctChoiceId===value);
  const answer=parseNumeric(value);
  return Number(answer!==null && answer>=question.expected-question.tolerance && answer<=question.expected+question.tolerance);
}

export function lockSubmission(attempt,at,reason) {
  attempt.marks=attempt.questionSnapshot.map(question=>({id:question.id,ratio:ratio(question,attempt.answers[question.id] ?? '')}));
  attempt.submittedAt=new Date(at).toISOString();
  attempt.updatedAt=attempt.submittedAt;
  attempt.submitReason=reason;
  attempt.feedback='';
  calculateScore(attempt);
}

function calculateScore(attempt) {
  const total=attempt.marks.reduce((sum,item)=>sum+(item.ratio ?? 0),0);
  attempt.provisionalScore=roundScore(attempt.maxScore * (total / attempt.marks.length));
  const pending=attempt.marks.some(item=>item.ratio===null);
  attempt.score=pending?null:attempt.provisionalScore;
  attempt.status=pending?'pending_review':'graded';
}

export function markSubmission(attempt, input, teacherId, now) {
  if (!['pending_review','graded'].includes(attempt.status)) fail('Chỉ chấm bài đã nộp và chưa công bố.','CONFLICT');
  if (!input || typeof input!=='object' || typeof input.feedback!=='string' || input.feedback.length>4000 ||
      !input.criteria || typeof input.criteria!=='object') fail('Nhận xét tối đa 4.000 ký tự và cần điểm theo rubric.');
  for (const question of attempt.questionSnapshot.filter(row=>row.type==='free_response')) {
    const values=owns(input.criteria,question.id)?input.criteria[question.id]:null;
    if (!Array.isArray(values) || values.length!==question.rubric.length ||
        question.rubric.some((item,index)=>!Number.isFinite(values[index]) || values[index]<0 || values[index]>item.maxScore))
      fail('Điền điểm từng tiêu chí trong giới hạn của rubric.');
    const mark=attempt.marks.find(item=>item.id===question.id);
    mark.criteria=[...values];
    mark.ratio=values.reduce((sum,value)=>sum+value,0)/question.rubric.reduce((sum,item)=>sum+item.maxScore,0);
  }
  attempt.feedback=input.feedback.trim();
  attempt.gradedBy=teacherId;
  attempt.gradedAt=new Date(now).toISOString();
  attempt.updatedAt=attempt.gradedAt;
  calculateScore(attempt);
}

export function examStats(db,exams) {
  return exams.flatMap(exam=>{
    const group=db.classes.find(row=>row.id===exam.classId);
    const attempts=db.submissions.filter(row=>row.examId===exam.id && row.assessmentVersion===1 && row.status!=='void');
    if (exam.status==='draft') return [];
    const official=attempts.filter(row=>row.status==='released' && Number.isFinite(row.score));
    return [{id:exam.id,title:exam.title,classId:exam.classId,classTitle:group?.title,status:exam.status,
      eligible:roster(db,group).length, inProgress:attempts.filter(row=>row.status==='in_progress').length,
      submitted:attempts.filter(row=>row.status!=='in_progress').length,
      pending:attempts.filter(row=>row.status==='pending_review').length,
      graded:attempts.filter(row=>row.status==='graded').length, released:official.length,
      averagePercent:official.length?roundScore(official.reduce((sum,row)=>sum+row.score/row.maxScore*100,0)/official.length):null}];
  });
}

export function teacherInsights(db,user){
  const classes=teacherClasses(db,user);
  const exams=db.exams.filter(row=>classes.some(group=>group.id===row.classId&&group.courseId===row.courseId));
  const attempts=db.submissions.filter(row=>row.status==='released'&&row.assessmentVersion===1&&exams.some(exam=>exam.id===row.examId));
  const questions=new Map(), learners=new Map();
  for(const row of attempts){
    const exam=exams.find(item=>item.id===row.examId), group=classes.find(item=>item.id===exam.classId);
    const learnerKey=group.id+'|'+row.studentId;
    const learner=learners.get(learnerKey)??{name:db.users.find(item=>item.id===row.studentId)?.name??row.studentId,group:group.title,sum:0,count:0};
    if(Number.isFinite(row.score)&&row.maxScore>0){learner.sum+=row.score/row.maxScore;learner.count++;learners.set(learnerKey,learner);}
    for(const question of row.questionSnapshot){
      const mark=row.marks.find(item=>item.id===question.id);
      if(!Number.isFinite(mark?.ratio))continue;
      const key=question.id+'|'+question.prompt;
      const item=questions.get(key)??{prompt:question.prompt,difficulty:question.difficulty??'—',sum:0,count:0};
      item.sum+=mark.ratio;item.count++;questions.set(key,item);
    }
  }
  return {questions:[...questions.values()],learners:[...learners.values()].filter(row=>row.count&&row.sum/row.count<.5)};
}
