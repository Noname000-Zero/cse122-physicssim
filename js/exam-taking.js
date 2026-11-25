import { STORE_KEY } from './store.js';
import { exams, examUrl, examStatus, reasonText, scoreText, checkLabel } from './exam-ui.js';
import { policies } from './exam-model.js';
import { element, field, block, button, link, notice, action, status } from './ui.js';

export async function takeExam(root,params,studentId) {
  const id=params.get('exam');
  if (!id) {
    const rows=await exams.myExams();
    if (!rows.length) {
      root.append(block('Đề được giao',element('p','Chưa có đề cho lớp của bạn.',{class:'status empty'})));
      return;
    }
    const list=element('div','',{class:'stack'});
    for (const row of rows) {
      const item=element('article','',{class:'exam-item'});
      item.append(element('h3',row.title),element('p',row.classTitle+' · '+row.durationMinutes+' phút · '+
        examStatus[row.attempt?.status ?? row.status]),link('Mở đề',examUrl('exam-taking',row.id)));
      list.append(item);
    }
    root.append(block('Đề được giao',list));
    return;
  }

  let exam=await exams.myExam(id);
  if (!exam) return false;
  const intro=block(exam.title,element('p',exam.classTitle+' · '+exam.durationMinutes+' phút · Thang '+exam.maxScore),
    element('p',policies[exam.releasePolicy]),link('Về danh sách đề','./exam-taking.html'));
  const content=element('div'), message=notice();
  root.append(intro,content,message);
  if (exam.attempt?.status==='in_progress') workOn(exam.attempt);
  else showSummary(exam.attempt);

  function showSummary(attempt,focus=false) {
    content.replaceChildren();
    if (!attempt) {
      const start=button('Bắt đầu làm bài',true);
      if (exam.canStart) {
        start.onclick=()=>{
          if (!confirm('Bắt đầu tính giờ ngay bây giờ? Mỗi tài khoản có một lượt cho đề này.')) return;
          void action(start,message,async()=>{
            exam={...exam,attempt:await exams.start(id)};
            status(message,'');
            if (exam.attempt.status==='in_progress') workOn(exam.attempt,true);
            else showSummary(exam.attempt,true);
          });
        };
      }
      content.append(block(exam.canStart?'Sẵn sàng làm bài':'Đề đã đóng',
        element('p',exam.canStart?'Đồng hồ tiếp tục chạy khi bạn tải lại hoặc đổi tab. Hết giờ, hệ thống chốt bản nháp đã lưu.':'Đã hết nhận lượt mới.')));
      if (exam.canStart) content.firstChild.append(start);
      return;
    }
    const panel=block(examStatus[attempt.status] ?? attempt.status);
    if (attempt.submitReason) panel.append(element('p',reasonText[attempt.submitReason]));
    if (attempt.status==='released') {
      panel.append(element('p','Điểm chính thức · '+scoreText(attempt.score,attempt.maxScore)),
        element('p',attempt.feedback||'Giảng viên chưa thêm nhận xét.',{class:'exam-answer'}));
    } else if (attempt.status==='pending_review' || attempt.status==='graded') {
      panel.append(element('p','Điểm và nhận xét sẽ hiện sau khi giảng viên công bố.'));
    }
    if (attempt.message) panel.append(element('p',attempt.message));
    panel.append(link('Về điểm kiểm tra','./my-progress.html'));
    content.append(panel);
    if (focus) {
      const heading=panel.querySelector('h2');
      heading.tabIndex=-1;heading.focus();
    }
  }

  function workOn(attempt,focus=false) {
    const key=['physicssim.exam-retry',studentId,id,attempt.id].join(':');
    const deadline=Date.parse(attempt.deadline);
    const saved={...attempt.answers};
    const pending=new Map();
    let missingBuffer=false, lostConflict=false;
    try {
      for (const [question,entry] of Object.entries(JSON.parse(sessionStorage.getItem(key) ?? '{}'))) {
        if (!attempt.questions.some(item=>item.id===question) || typeof entry?.value!=='string' || entry.value===saved[question]) continue;
        if ((saved[question] ?? '')===entry.base) pending.set(question,entry);
        else lostConflict=true;
      }
    } catch { missingBuffer=true; }
    const form=element('form','',{class:'stack exam-form'}), panel=block('Bài làm',form);
    const timer=element('p','',{role:'timer',class:'exam-timer','aria-label':'Thời gian còn lại',tabindex:'-1'});
    const prompt=element('p','Thay đổi được tự lưu. Hết giờ, chỉ bản đã lưu được tính.');
    form.append(timer,prompt);
    const inputs=[];
    let saving=null, flushTimer, ticker, stopped=false, finalizing=false, expired=false, saveFailed=false, submitting=false, dirty=false;
    for (const [index,question] of attempt.questions.entries()) {
      const group=element('fieldset','',{class:'stack'});
      group.append(element('legend','Câu '+(index+1)+' · '+question.prompt));
      const value=pending.get(question.id)?.value ?? saved[question.id] ?? '';
      if (question.type==='choice') {
        for (const choice of [{id:'',text:'Bỏ trống'},...question.choices]) {
          const input=element('input','',{type:'radio',name:'question-'+index,value:choice.id});
          input.checked=choice.id===value;
          input.onchange=()=>stage(question.id,input.value);
          group.append(checkLabel(choice.text,input));inputs.push(input);
        }
      } else {
        const input=question.type==='numeric'?element('input','',{inputmode:'decimal',maxlength:'100'}):
          element('textarea','',{maxlength:'4000',rows:'4'});
        input.value=value;
        input.oninput=()=>stage(question.id,input.value);
        group.append(field(question.type==='numeric'?'Đáp số ('+question.unit+')':'Câu trả lời',input));
        inputs.push(input);
      }
      form.append(group);
    }
    const buttons=element('div','',{class:'actions'}), save=button('Lưu nháp ngay'), submit=button('Nộp bài',true);
    submit.type='submit';
    const retry=button('Thử chốt lại');
    retry.hidden=true;
    buttons.append(save,submit,retry);form.append(buttons);
    content.replaceChildren(panel);
    if (focus) timer.focus();
    if (lostConflict) status(message,'Một câu đã đổi ở tab khác. Bản mới đã lưu được giữ. Kiểm tra lại câu trả lời trước khi nộp.','error');
    else if (missingBuffer) status(message,'Không đọc được vùng thử lại theo tab. Hãy lưu trước khi tải lại.','error');

    function cache() {
      try {
        if (pending.size) sessionStorage.setItem(key,JSON.stringify(Object.fromEntries(pending)));
        else sessionStorage.removeItem(key);
        return true;
      } catch { return false; }
    }
    function stage(question,value) {
      if (Date.now()>=deadline || stopped || expired) return;
      pending.set(question,{value,base:saved[question] ?? ''});
      dirty=true;
      const buffered=cache();
      if (saveFailed) {
        status(message,'Có thay đổi chưa lưu. Chọn «Lưu nháp ngay» để thử lại.','error');
      } else {
        status(message,buffered?'Có thay đổi đang chờ lưu…':'Bộ nhớ tab không khả dụng. Chờ xác nhận đã lưu trước khi tải lại.',
          buffered?'loading':'error');
      }
      if (!saveFailed) scheduleSave();
    }
    function scheduleSave() {
      clearTimeout(flushTimer);
      flushTimer=setTimeout(()=>void flush(),280);
    }
    function controls() {
      for (const input of inputs) input.disabled=expired || submitting;
      save.disabled=expired || submitting;
      submit.disabled=expired || submitting;
    }
    function transitions(row) {
      if (row.status==='in_progress') return false;
      stopped=true;
      clearTimeout(flushTimer);clearInterval(ticker);window.removeEventListener('storage',storageChanged);
      pending.clear();cache();status(message,'');
      showSummary(row,true);
      return true;
    }
    async function flush() {
      if (saving) return saving;
      if (!pending.size || expired || stopped || submitting) return;
      clearTimeout(flushTimer);
      const batch=new Map(pending);
      saveFailed=false;
      status(message,'Đang lưu nháp…','loading');
      saving=(async()=>{
        try {
          const row=await exams.saveAnswers(id,attempt.id,Object.fromEntries([...batch].map(([field,entry])=>[field,entry.value])));
          if (stopped || transitions(row)) return;
          Object.assign(saved,row.answers);
          for (const [field,entry] of batch) {
            if (pending.get(field)===entry) pending.delete(field);
            else if (pending.has(field)) pending.get(field).base=saved[field] ?? '';
          }
          cache();
          status(message,pending.size?'Có thay đổi đang chờ lưu…':'Đã lưu nháp.',pending.size?'loading':'success');
        } catch(error) {
          if (stopped) return;
          saveFailed=true;
          status(message,error.message+' Câu vừa nhập vẫn ở đây. Chọn «Lưu nháp ngay» để thử lại.','error');
        }
      })();
      try { await saving; }
      finally {
        saving=null;
        if (pending.size && !expired && !stopped && !saveFailed && !submitting) scheduleSave();
      }
    }
    async function finish() {
      if (finalizing || stopped) return;
      finalizing=true;retry.hidden=true;
      controls();
      status(message,'Đang chốt bản nháp đã lưu…','loading');
      try {
        const row=await exams.reconcile(id,attempt.id);
        if (!stopped && !transitions(row)) {
          expired=false;controls();status(message,'');
        }
      } catch(error) {
        if (!stopped) {
          status(message,error.message+' Thời gian đã chốt. Chọn Bình thường rồi thử chốt lại.','error');
          retry.hidden=false;
        }
      } finally { finalizing=false; }
    }
    function tick() {
      const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
      const formatted=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
      if (timer.textContent!==formatted) timer.textContent=formatted;
      if (!left && !expired) { expired=true;void finish(); }
    }
    function storageChanged(event) {
      if (event.key!==STORE_KEY || !event.newValue || stopped) return;
      try {
        const db=JSON.parse(event.newValue), row=db.submissions.find(item=>item.id===attempt.id);
        if (row && row.status!=='in_progress') {
          expired=true;void finish();
        }
      } catch { /* The shared adapter reports storage errors on the next operation. */ }
    }
    retry.onclick=()=>void finish();
    save.onclick=()=>{
      if (pending.size) void flush();
      else status(message,dirty?'Bản nháp đã lưu.':'Chưa có thay đổi cần lưu.');
    };
    form.onsubmit=async event=>{
      event.preventDefault();
      if (submitting || expired || stopped) return;
      if (!confirm('Nộp bài kiểm tra? Bạn sẽ không thể sửa câu trả lời sau khi nộp.')) return;
      submitting=true;controls();
      clearTimeout(flushTimer);
      if (saving) await saving;
      try {
        if (stopped || expired) return;
        status(message,'Đang gửi bài…','loading');
        const patch=Object.fromEntries([...pending].map(([field,entry])=>[field,entry.value]));
        const row=await exams.submit(id,attempt.id,patch);
        if (!stopped) transitions(row);
      } catch(error) {
        if (!stopped) status(message,error.message+' Câu trả lời vẫn được giữ để bạn thử nộp lại.','error');
      } finally { submitting=false;controls(); }
    };
    window.addEventListener('storage',storageChanged);
    ticker=setInterval(tick,200);
    tick();
    if (pending.size && !expired) scheduleSave();
  }
}
