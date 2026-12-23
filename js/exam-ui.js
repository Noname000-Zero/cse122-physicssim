import { api } from './api.js';
import { manageQuestions } from './member-modules/questions-ui.js';
import { createExamService } from './exam-service.js';
import { policies, teacherInsights } from './exam-model.js';
import { element, block, field, button, link, notice, status, action, number, table } from './ui.js';

export const exams=createExamService(api);
export const examUrl=(page,id)=>'./'+page+'.html?exam='+encodeURIComponent(id);
export const examStatus={draft:'Nháp',published:'Đã giao',closed:'Đã đóng',in_progress:'Đang làm',
  pending_review:'Chờ chấm',graded:'Đã chấm · chưa công bố',released:'Đã công bố',legacy:'Lượt cũ',void:'Đã hủy'};
export const reasonText={timeout:'Tự nộp khi hết giờ.',closed:'Tự nộp khi giảng viên đóng đề.',manual:'Đã nộp theo xác nhận.'};
export const scoreText=(value,max)=>number(value)+' / '+number(max);

export async function teacherExams(root,params) {
  if(params.get('tab')==='questions')return manageQuestions(root);
  const selected=params.get('exam');
  if (selected) return renderGradebook(root,selected);
  const data=await exams.teacherDirectory();
  if (!data.classes.length) {
    root.append(block('Giao đề',element('p','Chưa có lớp đang hoạt động để giao đề.',{class:'status empty'})),memberSlot());
    return;
  }

  const form=element('form','',{class:'stack'});
  const title=element('input','',{required:'',minlength:'3',maxlength:'100'});
  const group=element('select','',{required:''});
  group.append(...data.classes.map(row=>element('option',row.title,{value:row.id})));
  const duration=element('input','',{type:'number',min:'1',max:'180',step:'1',value:'10',required:''});
  const scale=element('input','',{type:'number',min:'0.01',max:'100',step:'0.01',value:'10',required:''});
  const policy=element('select');
  policy.append(...Object.entries(policies).map(([value,label])=>element('option',label,{value})));
  const bank=element('fieldset','',{class:'stack exam-questions'});
  const result=notice(), previewArea=element('div'), list=element('div','',{class:'stack'});
  const save=button('Lưu nháp',true), preview=button('Xem trước'), add=button('Đề mới');
  save.type='submit';
  let editId=null;

  function chooseQuestions(selection=[]) {
    const current=data.classes.find(row=>row.id===group.value);
    const questions=data.questions[current?.courseId] ?? [];
    bank.replaceChildren(element('legend','Câu hỏi đã xuất bản'),element('p','Các câu có trọng số bằng nhau. Đáp án và rubric được chốt khi giao đề.'));
    if (!questions.length) bank.append(element('p','Chưa có câu hỏi tương thích trong khóa này.',{class:'status empty'}));
    for (const row of questions) {
      const control=element('input','',{type:'checkbox',value:row.id});
      control.checked=selection.includes(row.id);
      bank.append(checkLabel(row.prompt,control));
    }
  }
  function input() {
    return {title:title.value,classId:group.value,durationMinutes:duration.valueAsNumber,maxScore:scale.valueAsNumber,
      releasePolicy:policy.value,questionIds:[...bank.querySelectorAll('input:checked')].map(node=>node.value)};
  }
  function edit(row) {
    editId=row?.id ?? null;
    form.reset();
    if (row) {
      title.value=row.title; group.value=row.classId; duration.value=row.durationMinutes;
      scale.value=row.maxScore; policy.value=row.releasePolicy;
    }
    chooseQuestions(row?.questionIds);
    previewArea.replaceChildren();
    title.focus();
  }
  group.onchange=()=>chooseQuestions();
  add.onclick=()=>{edit(null);status(result,'');};
  preview.onclick=()=>{
    if (!form.reportValidity()) return;
    void action(preview,result,async()=>{
      previewArea.replaceChildren();
      const draft=await exams.preview(input());
      const previewQuestions=element('ol','',{class:'stack'});
      for (const question of draft.questions) {
        const item=element('li',question.prompt);
        if (question.choices) {
          const options=element('ul');
          options.append(...question.choices.map(choice=>element('li',choice.text)));
          item.append(options);
        }
        if (question.unit) item.append(element('p','Đơn vị: '+question.unit));
        previewQuestions.append(item);
      }
      previewArea.replaceChildren(block('Xem trước · '+draft.title,
        element('p',draft.classTitle+' · '+draft.durationMinutes+' phút · Thang '+number(draft.maxScore)),previewQuestions));
      status(result,'Đã hiển thị bản xem trước.');
    });
  };
  form.onsubmit=event=>{
    event.preventDefault();
    if (save.disabled) return;
    void action(save,result,async()=>{
      const row=await exams.saveDraft(input(),editId);
      editId=row.id;
      const index=data.exams.findIndex(item=>item.id===row.id);
      if (index<0) data.exams.push(row); else data.exams[index]=row;
      renderList();
      status(result,'Đã lưu nháp “'+row.title+'”.','success');
    });
  };
  function renderList() {
    list.replaceChildren();
    if (!data.exams.length) list.append(element('p','Chưa có đề.',{class:'status empty'}));
    for (const row of [...data.exams].reverse()) {
      const controls=element('div','',{class:'actions'}), message=notice();
      if (row.status==='draft') {
        const open=button('Sửa nháp'), send=button('Giao đề',true);
        open.onclick=()=>edit(row);
        send.onclick=()=>{
          if (result.classList.contains('loading')) return;
          if (editId===row.id && JSON.stringify({...input(),title:title.value.trim()})!==JSON.stringify({title:row.title,classId:row.classId,
            durationMinutes:row.durationMinutes,maxScore:row.maxScore,releasePolicy:row.releasePolicy,questionIds:row.questionIds})) {
            status(message,'Lưu các thay đổi của nháp trước khi giao.','error');
            return;
          }
          if (!confirm('Giao đề “'+row.title+'” cho lớp và chốt câu hỏi, đáp án, rubric?')) return;
          void action(send,message,async()=>{
            Object.assign(row,await exams.assign(row.id));
            renderList(); status(result,'Đã giao “'+row.title+'”.','success');
          });
        };
        controls.append(open,send);
      } else {
        controls.append(link('Mở bài nộp và chấm',examUrl('assignment-manager',row.id)));
        if (row.status==='published') {
          const close=button('Đóng đề');
          close.onclick=()=>{
            if (!confirm('Đóng đề “'+row.title+'”? Hệ thống sẽ tự nộp các lượt đang làm từ bản nháp đã lưu.')) return;
            void action(close,message,async()=>{
              Object.assign(row,await exams.close(row.id));
              renderList();status(result,'Đã đóng “'+row.title+'”.','success');
            });
          };
          controls.append(close);
        }
      }
      const item=element('article','',{class:'exam-item stack'});
      item.append(element('h3',row.title),element('p',[examStatus[row.status],data.classes.find(group=>group.id===row.classId)?.title,
        row.durationMinutes+' phút','Thang '+number(row.maxScore)].join(' · ')),controls,message);
      list.append(item);
    }
  }
  form.append(field('Tên đề',title),field('Lớp giao đề',group),field('Thời lượng (phút)',duration),
    field('Thang điểm',scale),field('Chính sách công bố',policy),bank);
  const formActions=element('div','',{class:'actions'});
  formActions.append(save,preview,add);form.append(formActions,result,previewArea);
  const workspace=element('div','',{class:'workspace assessment-workspace'});
  workspace.append(block('Soạn đề kiểm tra',form),block('Danh sách đề',list));
  root.append(workspace,memberSlot());
  chooseQuestions();
  renderList();
}

function memberSlot(){
  return block('Ngân hàng học liệu',link('Quản lý câu hỏi và flashcard','./assignment-manager.html?tab=questions',true));
}

export function checkLabel(label,control) {
  const node=element('label','',{class:'exam-choice'});
  node.append(control,element('span',label));
  return node;
}

async function renderGradebook(root,id) {
  const book=await exams.gradebook(id);
  if (!book) return false;
  root.append(block(book.exam.title,element('p',book.exam.classTitle+' · '+examStatus[book.exam.status]+' · '+policies[book.exam.releasePolicy]),
    link('Về danh sách đề','./assignment-manager.html')));
  if (!book.attempts.length) root.append(block('Bài nộp',element('p','Chưa có lượt làm.',{class:'status empty'})));
  for (const row of book.attempts) root.append(attemptEditor(book.exam,row));
}

function attemptEditor(exam,initial) {
  let row=initial;
  const panel=block(row.studentName), inner=element('div','',{class:'stack'}), message=notice();
  panel.dataset.attempt=row.id;
  panel.append(inner,message);
  function draw() {
    inner.replaceChildren(element('p',examStatus[row.status],{class:'exam-state'}));
    const canGrade=['pending_review','graded'].includes(row.status);
    if (row.status==='in_progress') {
      inner.append(element('p','Sinh viên đang làm bài.'));
      return;
    }
    if (typeof row.provisionalScore==='number') {
      const heading=row.status==='released'?'Điểm chính thức':row.status==='pending_review'?'Điểm tạm phần đã chấm':'Điểm tạm';
      inner.append(element('p',heading+' · '+scoreText(row.status==='released'?row.score:row.provisionalScore,row.maxScore)));
    }
    if (row.submitReason) inner.append(element('p',reasonText[row.submitReason]));
    const form=element('form','',{class:'stack exam-form'}), criteria=new Map();
    for (const [index,question] of row.questionSnapshot.entries()) {
      const group=element('fieldset','',{class:'stack'}), mark=row.marks.find(item=>item.id===question.id);
      group.append(element('legend','Câu '+(index+1)+' · '+question.prompt));
      const answer=row.answers[question.id];
      const display=question.type==='choice'?question.choices.find(choice=>choice.id===answer)?.text:
        question.type==='numeric' && answer?answer+' '+question.unit:answer;
      group.append(element('p','Trả lời: '+(display?.trim()||'Bỏ trống'),{class:'exam-answer'}));
      if (question.type==='free_response') {
        const fields=question.rubric.map((item,i)=>{
          const control=element('input','',{type:'number',step:'any',min:'0',max:item.maxScore,required:''});
          control.value=mark.criteria?.[i] ?? '';
          control.disabled=!canGrade;
          group.append(field(item.criterion+' (tối đa '+number(item.maxScore)+')',control));
          return control;
        });
        criteria.set(question.id,fields);
      } else {
        const key=question.type==='choice'?question.choices.find(choice=>choice.id===question.correctChoiceId)?.text:
          String(question.expected)+' '+question.unit+' · dung sai ±'+String(question.tolerance);
        group.append(element('p','Đáp án đã lưu: '+key+' · '+(mark.ratio===1?'Đúng':'Sai hoặc bỏ trống')));
      }
      form.append(group);
    }
    const feedback=element('textarea','',{maxlength:'4000',rows:'3'});
    feedback.value=row.feedback ?? '';
    feedback.readOnly=!canGrade;
    form.append(field('Nhận xét',feedback));
    if (canGrade) {
      const controls=element('div','',{class:'actions'}), save=button('Lưu chấm',true), publish=button('Công bố điểm');
      save.type='submit';
      publish.disabled=row.status!=='graded'||(exam.releasePolicy==='after_close' && exam.status!=='closed');
      function dirty() {
        status(message,'Có thay đổi chưa lưu.');
        publish.disabled=true;
      }
      feedback.oninput=dirty;
      for (const nodes of criteria.values()) for (const node of nodes) node.oninput=dirty;
      form.onsubmit=event=>{
        event.preventDefault();
        void action(save,message,async()=>{
          publish.disabled=true;
          row=await exams.grade(exam.id,row.id,{feedback:feedback.value,
            criteria:Object.fromEntries([...criteria].map(([key,fields])=>[key,fields.map(node=>node.valueAsNumber)]))});
          draw();status(message,'Đã lưu điểm tạm và nhận xét.','success');
          inner.querySelector('button')?.focus();
        });
      };
      publish.onclick=()=>{
        if (save.disabled || !confirm('Công bố điểm chính thức và nhận xét cho sinh viên?')) return;
        void action(publish,message,async()=>{
          row=await exams.release(exam.id,row.id);
          draw();status(message,'Đã công bố điểm.','success');
        });
      };
      controls.append(save,publish);
      form.append(controls);
      if (exam.releasePolicy==='after_close' && exam.status!=='closed')
        form.append(element('p','Chính sách của đề yêu cầu đóng đề trước khi công bố.'));
    }
    inner.append(form);
  }
  draw();
  return panel;
}

export async function studentResults(root) {
  const rows=await exams.myResults();
  if (!rows.length) {
    root.append(block('Điểm kiểm tra',element('p','Chưa có lượt kiểm tra.',{class:'status empty'})));
    return false;
  }
  const items=element('div','',{class:'stack'});
  for (const row of rows) {
    const item=element('article','',{class:'exam-item'});
    item.append(element('h3',row.title),element('p',examStatus[row.attempt.status]),
      link(row.attempt.status==='in_progress'?'Tiếp tục làm bài':'Mở lượt',examUrl('exam-taking',row.id)));
    if (row.attempt.status==='released') item.append(element('p','Điểm chính thức · '+scoreText(row.attempt.score,row.attempt.maxScore)),
      element('p',row.attempt.feedback||'Giảng viên chưa thêm nhận xét.',{class:'exam-answer'}));
    if (row.attempt.message) item.append(element('p',row.attempt.message));
    items.append(item);
  }
  root.append(block('Điểm kiểm tra',items));
}

export async function assessmentStats(root,isAdmin) {
  const rows=await (isAdmin?exams.adminSummary():exams.classSummary());
  const panel=block('Thống kê kiểm tra');
  if (!rows.length) {
    panel.append(element('p','Chưa có đề đã giao.',{class:'status empty'}));
  } else {
    panel.append(element('p','Trung bình tính theo % trên thang của từng bài, chỉ dùng điểm đã công bố.'));
    panel.append(table(['Lớp / đề','Được giao','Đang làm','Đã nộp','Chờ chấm','Chờ công bố','Đã công bố','Trung bình chính thức'],
      rows.map(row=>[row.classTitle+' / '+row.title,row.eligible,row.inProgress,row.submitted,row.pending,row.graded,row.released,
        row.averagePercent===null?'—':number(row.averagePercent)+'%'])));
  }
  root.append(panel);
  if(!isAdmin){
    const detail=await api.queryAs('teacher',teacherInsights,{empty:{questions:[],learners:[]}});
    root.append(block('Độ khó theo kết quả đã công bố',detail.questions.length?table(['Câu hỏi','Mức độ đặt','Lượt đã chấm','Tỷ lệ điểm'],detail.questions.map(row=>[row.prompt,row.difficulty,row.count,number(100*row.sum/row.count)+'%'])):element('p','Chưa có kết quả công bố.')),
      block('Sinh viên cần hỗ trợ',element('p','Ngưỡng demo: trung bình dưới 50% điểm đã công bố.'),detail.learners.length?table(['Lớp','Sinh viên','Số lượt','Trung bình'],detail.learners.map(row=>[row.group,row.name,row.count,number(100*row.sum/row.count)+'%'])):element('p','Chưa có sinh viên thuộc ngưỡng này trong dữ liệu đã công bố.')));
  }

  return rows.length>0;
}
