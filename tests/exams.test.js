import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createApi} from '../js/api.js';
import {createExamService} from '../js/exam-service.js';
import {MODE_KEY,STORE_KEY} from '../js/store.js';

const source=JSON.parse(readFileSync(new URL('../TaiLieu/03_DuLieu/db.json',import.meta.url)));
function memory(){
  const map=new Map();
  return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
const base={classId:'class-a',title:'Đề kiểm thử mới',questionIds:['q1','q2','q11'],durationMinutes:1,maxScore:10,releasePolicy:'after_grading'};

async function fixture(changeSeed=()=>{}){
  const db=structuredClone(source),storage=memory();
  changeSeed(db);
  let current=Date.parse('2026-11-24T04:00:00Z'), counter=0, queue=Promise.resolve();
  const lock=task=>{
    const next=queue.then(task);
    queue=next.catch(()=>{});
    return next;
  };
  const open=async(user,session=memory())=>{
    const api=createApi({storage,session,loadSeed:()=>db,wait:async()=>{},lock});
    if (user) await api.selectUser(user);
    return {api,session,exams:createExamService(api,{now:()=>current,id:()=>String(++counter)})};
  };
  const {exams:teacher,api}=await open('u-t1');
  return {open,teacher,api,storage,advance:ms=>{current+=ms;},create:async input=>{
    const exam=await teacher.saveDraft({...base,...input});
    return teacher.assign(exam.id);
  }};
}

test('new mixed exam follows draft, scope, grading, official release and shared statistics',async()=>{
  const f=await fixture(),{teacher}=f,{exams:student}=await f.open('u-s1');
  const draft=await teacher.saveDraft(base);
  assert.equal((await teacher.preview(base)).questions.length,3);
  assert.ok(!(await student.myExams()).some(row=>row.id===draft.id));
  await teacher.assign(draft.id);
  const start=await student.start(draft.id);
  assert.equal(Date.parse(start.deadline)-Date.parse(start.startedAt),60000);
  assert.ok(start.questions.every(item=>!('expected' in item) && !('correctChoiceId' in item) && !('rubric' in item)));
  await student.saveAnswers(draft.id,start.id,{q1:'o1',q2:'40,82',q11:'Giữ cùng độ cao và bỏ qua lực cản.'});
  const {exams:reload}=await f.open('u-s1');
  assert.deepEqual((await reload.myExam(draft.id)).attempt.answers.q2,'40,82');
  await reload.submit(draft.id,start.id);
  const result=(await teacher.gradebook(draft.id)).attempts[0];
  assert.equal(result.provisionalScore,6.67);
  assert.equal(result.score,null);
  await assert.rejects(teacher.release(draft.id,start.id),{code:'CONFLICT'});
  assert.ok(!('score' in (await student.myExam(draft.id)).attempt));
  await teacher.grade(draft.id,start.id,{criteria:{q11:[6,2]},feedback:'Lập luận tốt.'});
  assert.equal((await teacher.gradebook(draft.id)).attempts[0].score,9.33);
  assert.equal((await teacher.classSummary()).find(row=>row.id===draft.id).averagePercent,null);
  await teacher.release(draft.id,start.id);
  const official=(await student.myResults()).find(row=>row.id===draft.id).attempt;
  assert.equal(official.score,9.33);
  assert.equal(official.feedback,'Lập luận tốt.');
  const {exams:admin}=await f.open('u-admin');
  const stats=(await teacher.classSummary()).find(row=>row.id===draft.id);
  assert.equal(stats.averagePercent,93.3);
  assert.equal(stats.eligible,5);
  assert.equal(stats.released,1);
  assert.deepEqual((await admin.adminSummary()).find(row=>row.id===draft.id),stats);
});

test('concurrent tabs share one attempt and preserve independent answers; repeated submit is idempotent',async()=>{
  const f=await fixture(),exam=await f.create();
  const {exams:a}=await f.open('u-s1'),{exams:b}=await f.open('u-s1');
  const [one,two]=await Promise.all([a.start(exam.id),b.start(exam.id)]);
  assert.deepEqual(one,two);
  await Promise.all([a.saveAnswers(exam.id,one.id,{q1:'o1'}),b.saveAnswers(exam.id,one.id,{q2:'40.82'})]);
  assert.deepEqual((await a.myExam(exam.id)).attempt.answers,{q1:'o1',q2:'40.82'});
  const [first,second]=await Promise.all([a.submit(exam.id,one.id,{q11:'Bài đầu'}),b.submit(exam.id,one.id,{q11:'Bài sau'})]);
  assert.deepEqual(first,second);
  const book=await f.teacher.gradebook(exam.id);
  assert.equal(book.attempts.length,1);
  assert.equal(book.attempts[0].answers.q11,'Bài đầu');
  assert.equal(book.attempts[0].questionSnapshot.length,3);
});

test('timeout reconciles once with stored deadline and last persisted answers even after tab is closed',async()=>{
  const f=await fixture(),exam=await f.create({questionIds:['q1','q2']});
  const {exams:student}=await f.open('u-s1');
  const start=await student.start(exam.id);
  await student.saveAnswers(exam.id,start.id,{q1:'o1'});
  f.advance(61000);
  const book=await f.teacher.gradebook(exam.id);
  const row=book.attempts[0];
  assert.equal(row.submitReason,'timeout');
  assert.equal(row.submittedAt,start.deadline);
  assert.equal(row.score,5);
  const late=await student.submit(exam.id,start.id,{q2:'40.82'});
  assert.equal(late.status,'graded');
  assert.deepEqual((await f.teacher.gradebook(exam.id)).attempts[0].answers,{q1:'o1'});
});

test('closing freezes active attempt, prevents starts and gates the chosen release policy',async()=>{
  const f=await fixture(),exam=await f.create({releasePolicy:'after_close',questionIds:['q1']});
  const {exams:a}=await f.open('u-s1'),{exams:b}=await f.open('u-s2'),{exams:c}=await f.open('u-s3');
  const start=await a.start(exam.id),active=await b.start(exam.id);
  await a.submit(exam.id,start.id,{q1:'o1'});
  await assert.rejects(f.teacher.release(exam.id,start.id),{code:'CONFLICT'});
  f.advance(2000);
  const closed=await f.teacher.close(exam.id);
  await assert.rejects(c.start(exam.id),{code:'CONFLICT'});
  const row=(await f.teacher.gradebook(exam.id)).attempts.find(row=>row.id===active.id);
  assert.equal(row.submitReason,'closed');
  assert.equal(row.submittedAt,closed.closedAt);
  assert.equal(row.score,0);
  await f.teacher.release(exam.id,start.id);
  assert.equal((await a.myResults())[0].attempt.status,'released');
  const first=(await f.teacher.classSummary()).find(row=>row.id===exam.id);
  assert.equal(first.averagePercent,100);
  await f.teacher.release(exam.id,active.id);
  const second=(await f.teacher.classSummary()).find(row=>row.id===exam.id);
  assert.equal(second.averagePercent,50);
  assert.equal(second.released,2);
  await assert.rejects(f.teacher.grade(exam.id,start.id,{criteria:{},feedback:'đổi'}),{code:'CONFLICT'});
});

test('bank edits and archives never change assigned question snapshots or submitted grades',async()=>{
  const f=await fixture(),exam=await f.create(),{exams:student}=await f.open('u-s1');
  await f.api.transactAs('teacher',db=>{
    const changed=db.questions.find(row=>row.id==='q1');
    changed.prompt='Câu mới';changed.correctChoiceId='o0';changed.status='archived';
  });
  const started=await student.start(exam.id);
  assert.notEqual(started.questions[0].prompt,'Câu mới');
  await student.submit(exam.id,started.id,{q1:'o1',q2:'40.82',q11:'Lập luận.'});
  await f.api.transactAs('teacher',db=>{db.questions.find(row=>row.id==='q11').rubric[0].maxScore=1;});
  const grade=await f.teacher.grade(exam.id,started.id,{criteria:{q11:[6,4]},feedback:'Đã kiểm.'});
  assert.equal(grade.score,10);
  assert.equal(grade.questionSnapshot[0].correctChoiceId,'o1');
  assert.equal(grade.questionSnapshot[2].rubric[0].maxScore,6);
});

test('validation, empty and failed writes retain input and never leak another account attempt',async()=>{
  const f=await fixture(db=>{db.enrollments.find(row=>row.studentId==='u-s2').status='inactive';});
  const {exams:a,session}=await f.open('u-s1'),{exams:b}=await f.open('u-s2');
  const {exams:c}=await f.open('u-s3'),{exams:guest}=await f.open();
  await assert.rejects(f.teacher.saveDraft({...base,classId:'other'}),{code:'VALIDATION'});
  await assert.rejects(f.teacher.saveDraft({...base,durationMinutes:0}),{code:'VALIDATION'});
  await assert.rejects(f.teacher.saveDraft({...base,maxScore:NaN}),{code:'VALIDATION'});
  await assert.rejects(f.teacher.saveDraft({...base,questionIds:['q1','q1']}),{code:'VALIDATION'});
  await assert.rejects(f.teacher.saveDraft({...base,questionIds:['q12']}),{code:'VALIDATION'});
  const exam=await f.create(),start=await a.start(exam.id);
  assert.ok(!(await b.myExams()).some(row=>row.id===exam.id));
  await assert.rejects(b.start(exam.id),{code:'NOT_FOUND'});
  await assert.rejects(c.submit(exam.id,start.id,{}),{code:'NOT_FOUND'});
  await assert.rejects(guest.teacherDirectory(),{code:'FORBIDDEN_DEMO'});
  await assert.rejects(a.gradebook(exam.id),{code:'FORBIDDEN_DEMO'});
  session.setItem(MODE_KEY,'empty');
  assert.deepEqual(await a.myExams(),[]);
  session.setItem(MODE_KEY,'error');
  const before=f.storage.getItem(STORE_KEY);
  await assert.rejects(a.saveAnswers(exam.id,start.id,{q1:'o1'}),{code:'NETWORK_MOCK'});
  assert.equal(f.storage.getItem(STORE_KEY),before);
  session.setItem(MODE_KEY,'normal');
  await a.saveAnswers(exam.id,start.id,{q2:'40,8e'});
  await assert.rejects(a.submit(exam.id,start.id),{code:'VALIDATION'});
  assert.equal((await a.myExam(exam.id)).attempt.answers.q2,'40,8e');
  await a.submit(exam.id,start.id,{q2:'40,8'});
  await assert.rejects(f.teacher.grade(exam.id,start.id,{criteria:{q11:[7,4]},feedback:''}),{code:'VALIDATION'});
  assert.equal((await f.teacher.gradebook(exam.id)).attempts[0].marks[1].ratio,1);
});
