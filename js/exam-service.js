import { policies, fail, classAvailable, teacherClasses, roster, questionBank, publicQuestion, patchAnswers,
  validateNumericAnswers, lockSubmission, markSubmission, examStats } from './exam-model.js';

const examOwner=(db,exam,user)=>teacherClasses(db,user).some(row=>row.id===exam.classId && row.courseId===exam.courseId);
const groupFor=(db,exam)=>db.classes.find(row=>row.id===exam.classId && row.courseId===exam.courseId);
const eligible=(db,exam,user)=>{
  const group=groupFor(db,exam);
  return classAvailable(db,group) && roster(db,group).some(row=>row.id===user.id);
};
const attemptFor=(db,examId,studentId)=>db.submissions.find(row=>row.examId===examId && row.studentId===studentId);
const studentVisible=exam=>['published','closed'].includes(exam?.status);
const scopedStudent=(db,exam,user)=>studentVisible(exam) && (eligible(db,exam,user) || !!attemptFor(db,exam.id,user.id));
const date=value=>value==null?NaN:Date.parse(value);
const examHeader=(exam,db)=>({id:exam.id,title:exam.title,durationMinutes:exam.durationMinutes,
  maxScore:exam.maxScore,status:exam.status,releasePolicy:exam.releasePolicy,classTitle:groupFor(db,exam)?.title});

function studentAttempt(row) {
  if (!row) return null;
  if (row.assessmentVersion!==1)
    return {id:row.id,status:'legacy',message:'Lượt cũ được giữ nguyên. Phiên bản này chỉ mở bài làm theo định dạng v0.4.'};
  const active=row.status==='in_progress', official=row.status==='released';
  return {id:row.id,status:row.status,startedAt:row.startedAt,deadline:row.deadline,maxScore:row.maxScore,
    submittedAt:row.submittedAt,submitReason:row.submitReason,
    ...(active?{questions:row.questionSnapshot.map(publicQuestion),answers:row.answers}:{}),
    ...(official?{score:row.score,feedback:row.feedback,releasedAt:row.releasedAt}:{})};
}

function publishableQuestions(db,exam) {
  if (exam.questionSnapshot) return exam.questionSnapshot;
  const bank=questionBank(db,exam.courseId);
  return exam.questionIds.map(id=>bank.find(question=>question.id===id));
}

function currentDeadline(row,exam) {
  const closed=date(exam.closedAt), deadline=date(row.deadline);
  return Number.isFinite(closed)?Math.min(deadline,closed):deadline;
}

function finalizeDue(row,exam,now) {
  if (row?.assessmentVersion!==1 || row.status!=='in_progress') return false;
  const deadline=currentDeadline(row,exam);
  if (now<deadline) return false;
  lockSubmission(row,deadline, deadline<date(row.deadline)?'closed':'timeout');
  return true;
}

export function createExamService(api,{now=()=>Date.now(),id=()=>crypto.randomUUID()}={}) {
  const read=(role,fn,empty)=>api.queryAs(role,fn,{empty});
  const write=(role,fn)=>api.transactAs(role,fn);
  function teacherExam(db,user,examId) {
    const exam=db.exams.find(row=>row.id===examId);
    if (!exam || !examOwner(db,exam,user)) fail('Không tìm thấy đề trong lớp bạn phụ trách.','NOT_FOUND');
    return exam;
  }
  function studentExam(db,user,examId) {
    const exam=db.exams.find(row=>row.id===examId);
    if (!exam || !scopedStudent(db,exam,user)) fail('Đề không được giao cho tài khoản này.','NOT_FOUND');
    return exam;
  }
  function validateDraft(db,user,input) {
    const title=typeof input?.title==='string'?input.title.trim():'';
    const group=teacherClasses(db,user).find(row=>row.id===input?.classId);
    if (!group) fail('Chọn lớp đang hoạt động do bạn phụ trách.');
    if (title.length<3 || title.length>100) fail('Tiêu đề cần từ 3 đến 100 ký tự.');
    if (!Number.isInteger(input.durationMinutes) || input.durationMinutes<1 || input.durationMinutes>180)
      fail('Thời lượng cần là số nguyên từ 1 đến 180 phút.');
    if (!Number.isFinite(input.maxScore) || input.maxScore<0.01 || input.maxScore>100 ||
        Math.abs(input.maxScore*100-Math.round(input.maxScore*100))>1e-8)
      fail('Thang điểm từ 0,01 đến 100, tối đa hai chữ số thập phân.');
    if (!Object.hasOwn(policies,input.releasePolicy)) fail('Chọn chính sách công bố hợp lệ.');
    const bank=questionBank(db,group.courseId);
    if (!Array.isArray(input.questionIds) || input.questionIds.length<1 || input.questionIds.length>40 ||
        new Set(input.questionIds).size!==input.questionIds.length ||
        input.questionIds.some(id=>!bank.some(row=>row.id===id)))
      fail('Chọn 1–40 câu đã xuất bản, hợp lệ và thuộc khóa của lớp. Mỗi câu chỉ chọn một lần.');
    return {title,classId:group.id,courseId:group.courseId,durationMinutes:input.durationMinutes,
      maxScore:input.maxScore,releasePolicy:input.releasePolicy,questionIds:[...input.questionIds]};
  }
  function assessmentRows(db,exams,userId) {
    return db.submissions.flatMap(row=>{
      const exam=exams.find(item=>item.id===row.examId);
      return exam && row.assessmentVersion===1 && (!userId || row.studentId===userId)?[[row,exam]]:[];
    });
  }
  async function settled(role,selectExams,project,empty) {
    const select=(db,user)=>{
      const exams=selectExams(db,user);
      return {
        due:assessmentRows(db,exams,role==='student'?user.id:null).some(([row,exam])=>
          row.status==='in_progress' && now()>=currentDeadline(row,exam)),
        data:project(db,user,exams)
      };
    };
    const result=await read(role,select,{due:false,data:empty});
    if (!result.due) return result.data;
    return write(role,(db,user)=>{
      const exams=selectExams(db,user);
      for (const [row,exam] of assessmentRows(db,exams,role==='student'?user.id:null)) finalizeDue(row,exam,now());
      return project(db,user,exams);
    });
  }
  const teacherExams=(db,user)=>db.exams.filter(row=>examOwner(db,row,user));
  const studentExams=(db,user)=>db.exams.filter(row=>scopedStudent(db,row,user));
  const assignedExams=(db,user)=>db.exams.filter(row=>studentVisible(row) && eligible(db,row,user));
  return {
    teacherDirectory:()=>settled('teacher',teacherExams,(db,user,exams)=>{
      const classes=teacherClasses(db,user);
      const questions=Object.fromEntries([...new Set(classes.map(row=>row.courseId))].map(courseId=>[courseId,questionBank(db,courseId)]));
      return {classes:classes.map(({id,title,courseId})=>({id,title,courseId})),questions,exams};
    },{classes:[],questions:{},exams:[]}),
    preview:input=>read('teacher',(db,user)=>{
      const exam=validateDraft(db,user,input);
      return {...examHeader(exam,db),questions:publishableQuestions(db,exam).map(publicQuestion)};
    }),
    saveDraft:(input,examId)=>write('teacher',(db,user)=>{
      const values=validateDraft(db,user,input);
      const updatedAt=new Date(now()).toISOString();
      if (examId) {
        const row=teacherExam(db,user,examId);
        if (row.status!=='draft') fail('Chỉ sửa được đề nháp.','CONFLICT');
        Object.assign(row,values,{updatedAt});
        return row;
      }
      const row={...values,id:id(),authorId:user.id,status:'draft',createdAt:updatedAt,updatedAt};
      db.exams.push(row);
      return row;
    }),
    assign:examId=>write('teacher',(db,user)=>{
      const exam=teacherExam(db,user,examId);
      if (exam.status==='published') return exam;
      if (exam.status!=='draft') fail('Chỉ giao được đề nháp.','CONFLICT');
      validateDraft(db,user,exam);
      exam.questionSnapshot=structuredClone(publishableQuestions(db,exam));
      exam.status='published';
      exam.publishedAt=new Date(now()).toISOString();
      exam.updatedAt=exam.publishedAt;
      return exam;
    }),
    close:examId=>write('teacher',(db,user)=>{
      const exam=teacherExam(db,user,examId);
      if (exam.status==='closed') return exam;
      if (exam.status!=='published') fail('Chỉ đóng được đề đã giao.','CONFLICT');
      const at=now();
      exam.status='closed';
      exam.closedAt=new Date(at).toISOString();
      exam.updatedAt=exam.closedAt;
      for (const [row] of assessmentRows(db,[exam])) finalizeDue(row,exam,at);
      return exam;
    }),
    gradebook:examId=>settled('teacher',(db,user)=>[teacherExam(db,user,examId)],(db,user,[exam])=>{
      return {exam:examHeader(exam,db), attempts:assessmentRows(db,[exam]).map(([row])=>({...row,
        studentName:db.users.find(student=>student.id===row.studentId)?.name ?? row.studentId}))};
    },null),
    grade:(examId,attemptId,input)=>write('teacher',(db,user)=>{
      const exam=teacherExam(db,user,examId);
      const row=db.submissions.find(item=>item.id===attemptId && item.examId===exam.id && item.assessmentVersion===1);
      if (!row) fail('Không tìm thấy bài nộp.','NOT_FOUND');
      markSubmission(row,input,user.id,now());
      return row;
    }),
    release:(examId,attemptId)=>write('teacher',(db,user)=>{
      const exam=teacherExam(db,user,examId);
      const row=db.submissions.find(item=>item.id===attemptId && item.examId===exam.id && item.assessmentVersion===1);
      if (!row) fail('Không tìm thấy bài nộp.','NOT_FOUND');
      if (row.status==='released') return row;
      if (row.status!=='graded') fail('Cần chấm xong trước khi công bố.','CONFLICT');
      if (exam.releasePolicy==='after_close' && exam.status!=='closed') fail('Chính sách yêu cầu đóng đề trước khi công bố.','CONFLICT');
      row.status='released';
      row.releasedAt=new Date(now()).toISOString();
      row.updatedAt=row.releasedAt;
      row.releasedBy=user.id;
      return row;
    }),
    myExams:()=>settled('student',assignedExams,(db,user,exams)=>exams.map(exam=>({
      ...examHeader(exam,db),attempt:studentAttempt(attemptFor(db,exam.id,user.id)),canStart:exam.status==='published' && eligible(db,exam,user)
    })),[]),
    myExam:examId=>settled('student',(db,user)=>[studentExam(db,user,examId)],(db,user,[exam])=>({
      ...examHeader(exam,db),attempt:studentAttempt(attemptFor(db,exam.id,user.id)),canStart:exam.status==='published' && eligible(db,exam,user)
    }),null),
    start:examId=>write('student',(db,user)=>{
      const exam=studentExam(db,user,examId), existing=attemptFor(db,examId,user.id);
      const at=now();
      if (existing) {
        finalizeDue(existing,exam,at);
        return studentAttempt(existing);
      }
      if (exam.status!=='published' || !eligible(db,exam,user)) fail('Đề đã đóng hoặc bạn chưa được giao đề.','CONFLICT');
      const questions=publishableQuestions(db,exam);
      if (!questions.length || questions.some(row=>!row) || !Number.isInteger(exam.durationMinutes) || exam.durationMinutes<1 ||
          !Number.isFinite(exam.maxScore) || exam.maxScore<=0)
        fail('Đề mẫu thiếu dữ liệu hợp lệ. Nhờ giảng viên giao một đề mới.','CONFLICT');
      const startedAt=new Date(at).toISOString();
      if (!exam.questionSnapshot) exam.questionSnapshot=structuredClone(questions);
      const row={id:id(),assessmentVersion:1,examId,assignmentId:null,studentId:user.id,classId:exam.classId,
        examTitle:exam.title,questionSnapshot:structuredClone(exam.questionSnapshot),maxScore:exam.maxScore,
        status:'in_progress',answers:{},score:null,startedAt,deadline:new Date(at+exam.durationMinutes*60000).toISOString(),
        createdAt:startedAt,updatedAt:startedAt};
      db.submissions.push(row);
      return studentAttempt(row);
    }),
    saveAnswers:(examId,attemptId,patch)=>updateAttempt(examId,attemptId,'save',patch),
    submit:(examId,attemptId,patch)=>updateAttempt(examId,attemptId,'submit',patch),
    reconcile:(examId,attemptId)=>updateAttempt(examId,attemptId,'reconcile'),
    myResults:()=>settled('student',studentExams,(db,user,exams)=>exams.flatMap(exam=>{
      const row=studentAttempt(attemptFor(db,exam.id,user.id));
      return row?[{...examHeader(exam,db),attempt:row}]:[];
    }),[]),
    classSummary:()=>settled('teacher',teacherExams,(db,user,exams)=>examStats(db,exams),[]),
    adminSummary:()=>settled('admin',db=>db.exams,(db,user,exams)=>examStats(db,exams),[])
  };

  function updateAttempt(examId,attemptId,operation,patch) {
    return write('student',(db,user)=>{
      const exam=studentExam(db,user,examId), row=attemptFor(db,examId,user.id);
      if (!row || row.id!==attemptId || row.assessmentVersion!==1) fail('Không tìm thấy lượt của tài khoản này.','NOT_FOUND');
      const at=now();
      if (finalizeDue(row,exam,at) || row.status!=='in_progress' || operation==='reconcile') return studentAttempt(row);
      if (!eligible(db,exam,user)) fail('Tài khoản hiện không còn quyền làm đề.','FORBIDDEN_DEMO');
      patchAnswers(row,patch);
      if (operation==='submit') {
        validateNumericAnswers(row);
        lockSubmission(row,at,'manual');
      } else {
        row.updatedAt=new Date(at).toISOString();
      }
      return studentAttempt(row);
    });
  }
}
