import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PHYSICSIM_URL || 'http://127.0.0.1:5180/';
const output=new URL('../.test-results/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const context=await browser.newContext({viewport:{width:1366,height:950}});
const errors=[],checks=[];
async function tab(){
  const page=await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror',error=>errors.push(error.message));
  return page;
}
const teacher=await tab(), student=await tab(), other=await tab(), admin=await tab();
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const visit=(page,path)=>page.goto(new URL(path,origin).href);
const key='physicssim.prototype.v1';
const store=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const shown=(page,text)=>page.getByText(text,{exact:true}).waitFor();
const examCard=(page,title)=>page.locator('article').filter({has:page.getByRole('heading',{name:title,exact:true})});
const checked=message=>{checks.push(message);console.log('PASS '+message);};
const idOf=async title=>(await store(teacher)).exams.find(row=>row.title===title).id;
async function choose(page,user){
  await visit(page,'login.html');
  await page.getByLabel('Tài khoản demo').selectOption(user);
  await Promise.all([page.waitForURL(/\/(lesson-editor|lesson-view|admin-dashboard)\.html$/),button(page,'Vào vai trò').click()]);
}
async function mode(page,value){
  const summary=page.getByText('Điều kiện mock',{exact:true});
  if (!(await page.locator('.mock').evaluate(node=>node.open))) await summary.click();
  await page.getByLabel('Chế độ dữ liệu').selectOption(value);
}
async function accept(page,control) {
  page.once('dialog',dialog=>dialog.accept());
  await control.click();
}
async function create(title,policy='after_grading',mixed=true){
  await visit(teacher,'assignment-manager.html');
  await teacher.getByLabel('Tên đề').fill(title);
  await teacher.getByLabel('Thời lượng (phút)').fill(mixed?'5':'1');
  await teacher.getByLabel('Chính sách công bố').selectOption(policy);
  await teacher.locator('input[value=q1]').check();
  if (mixed) {
    await teacher.locator('input[value=q2]').check();
    await teacher.locator('input[value=q11]').check();
  }
  await button(teacher,'Xem trước').click();
  await teacher.getByRole('heading',{name:'Xem trước · '+title,exact:true}).waitFor();
  await button(teacher,'Lưu nháp').click();
  await shown(teacher,'Đã lưu nháp “'+title+'”.');
  return idOf(title);
}
async function assign(title){
  await accept(teacher,examCard(teacher,title).getByRole('button',{name:'Giao đề',exact:true}));
  await shown(teacher,'Đã giao “'+title+'”.');
}
const assessmentRow=(page,title)=>page.locator('tr').filter({has:page.getByRole('cell',{name:'Lớp Demo A / '+title,exact:true})});
async function assertFit(page,width){
  await page.setViewportSize({width,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width)+'px overflow '+page.url());
}
try{
  const version=await (await teacher.request.get(new URL('build-info.json',origin).href)).json();
  assert.equal(version.version,JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version);
  assert.equal(version.pages.length,23);
  for (const file of version.pages) assert.equal((await teacher.request.get(new URL(file,origin).href)).status(),200,file);
  await visit(other,'assignment-manager.html');
  await other.waitForURL('**/403.html');
  await choose(teacher,'u-t1');
  await choose(student,'u-s1');
  await choose(other,'u-s2');
  await choose(admin,'u-admin');

  const title='Đề mới · cơ học và lập luận';
  const id=await create(title);
  await visit(student,'exam-taking.html');
  await student.getByRole('heading',{name:'Đề được giao',exact:true}).waitFor();
  assert.equal(await examCard(student,title).count(),0);
  await assign(title);
  checked('23 HTML HTTP 200; guest rejected; teacher preview and new draft hidden before assignment');

  await visit(student,'exam-taking.html');
  await examCard(student,title).getByRole('link',{name:'Mở đề',exact:true}).click();
  await accept(student,button(student,'Bắt đầu làm bài'));
  const numeric=student.getByLabel('Đáp số (m)',{exact:true});
  await numeric.waitFor();
  const startRow=(await store(student)).submissions.find(row=>row.examId===id && row.studentId==='u-s1');
  assert.equal(Date.parse(startRow.deadline)-Date.parse(startRow.startedAt),300000);
  assert.ok(await student.evaluate(()=>!!navigator.locks));
  assert.equal(await student.getByText('Đáp án đã lưu:',{exact:false}).count(),0);
  await student.getByRole('radio',{name:'Thẳng đứng xuống, độ lớn g',exact:true}).check();
  await numeric.fill('40,82');
  await student.getByLabel('Câu trả lời',{exact:true}).fill('Giữ cùng vận tốc và cùng độ cao.');
  await shown(student,'Đã lưu nháp.');
  await student.reload();
  assert.equal(await numeric.inputValue(),'40,82');
  assert.equal((await store(student)).submissions.find(row=>row.id===startRow.id).deadline,startRow.deadline);
  await choose(other,'u-s2');
  await visit(other,'exam-taking.html?exam='+id);
  await button(other,'Bắt đầu làm bài').waitFor();
  assert.equal(await other.getByLabel('Đáp số (m)').count(),0);
  await other.evaluate(({key,id})=>{
    const db=JSON.parse(localStorage.getItem(key));
    db.enrollments.find(row=>row.studentId==='u-s2').status='inactive';
    localStorage.setItem(key,JSON.stringify(db));
  },{key,id});
  await visit(other,'exam-taking.html');
  await shown(other,'Chưa có đề cho lớp của bạn.');
  await visit(other,'exam-taking.html?exam='+id);
  await other.waitForURL('**/404.html');
  checked('New assigned exam respects class enrollment and account isolation; saved draft and deadline survive reload');

  await mode(student,'error');
  await student.getByLabel('Câu trả lời',{exact:true}).fill('Tự luận giữ được khi lỗi lưu.');
  await student.getByText('Câu vừa nhập vẫn ở đây.',{exact:false}).waitFor();
  await accept(student,button(student,'Nộp bài'));
  await student.getByText('Câu trả lời vẫn được giữ để bạn thử nộp lại.',{exact:false}).waitFor();
  await mode(student,'normal');
  await student.reload();
  assert.equal(await student.getByLabel('Câu trả lời',{exact:true}).inputValue(),'Tự luận giữ được khi lỗi lưu.');
  await shown(student,'Đã lưu nháp.');
  const second=await tab();
  await choose(second,'u-s1');
  await visit(second,'exam-taking.html?exam='+id);
  await second.getByLabel('Câu trả lời',{exact:true}).waitFor();
  await Promise.all([student,second].map(page=>page.evaluate(()=>{
    window.confirm=()=>true;
    document.querySelector('#content form').requestSubmit();
  })));
  await student.getByRole('heading',{name:'Chờ chấm',exact:true}).waitFor();
  await second.getByRole('heading',{name:'Chờ chấm',exact:true}).waitFor();
  assert.equal((await store(student)).submissions.filter(row=>row.examId===id).length,1);
  await shown(student,'Điểm và nhận xét sẽ hiện sau khi giảng viên công bố.');
  checked('Save and submit errors preserve in-tab draft across reload; Web Locks and repeated cross-tab submit persist one submission');

  await teacher.evaluate(key=>{
    const db=JSON.parse(localStorage.getItem(key));
    const choice=db.questions.find(row=>row.id==='q1');
    choice.prompt='Câu đã sửa trong ngân hàng';choice.correctChoiceId='o0';
    db.questions.find(row=>row.id==='q11').rubric[0].maxScore=1;
    localStorage.setItem(key,JSON.stringify(db));
  },key);
  await visit(teacher,'assignment-manager.html?exam='+id);
  await shown(teacher,'Điểm tạm phần đã chấm · 6,67 / 10');
  assert.equal(await button(teacher,'Công bố điểm').isDisabled(),true);
  await teacher.getByLabel(/Đúng quan hệ vật lý/).fill('6');
  await teacher.getByLabel(/Giải thích bằng lập luận/).fill('2');
  await teacher.getByLabel('Nhận xét',{exact:true}).fill('Giải thích rõ giả thiết. Bổ sung ví dụ.');
  await button(teacher,'Lưu chấm').focus();
  await teacher.keyboard.press('Enter');
  await shown(teacher,'Đã lưu điểm tạm và nhận xét.');
  await teacher.reload();
  await shown(teacher,'Điểm tạm · 9,33 / 10');
  assert.equal(await teacher.getByLabel('Nhận xét',{exact:true}).inputValue(),'Giải thích rõ giả thiết. Bổ sung ví dụ.');
  await visit(student,'my-progress.html');
  await shown(student,'Đã chấm · chưa công bố');
  assert.equal(await student.getByText('Giải thích rõ giả thiết. Bổ sung ví dụ.',{exact:true}).count(),0);
  const inspect=await tab();
  await choose(inspect,'u-t1');
  await visit(inspect,'class-stats.html');
  const row=assessmentRow(inspect,title);
  await row.getByRole('cell',{name:'—',exact:true}).waitFor();
  await accept(teacher,button(teacher,'Công bố điểm'));
  await shown(teacher,'Đã công bố điểm.');
  await student.reload();
  await shown(student,'Điểm chính thức · 9,33 / 10');
  await shown(student,'Giải thích rõ giả thiết. Bổ sung ví dụ.');
  await inspect.reload();
  await row.getByRole('cell',{name:'93,3%',exact:true}).waitFor();
  await visit(admin,'admin-dashboard.html');
  await assessmentRow(admin,title).getByRole('cell',{name:'93,3%',exact:true}).waitFor();
  assert.deepEqual(await row.getByRole('cell').allTextContents(),await assessmentRow(admin,title).getByRole('cell').allTextContents());
  checked('Bank edit after submit leaves answer key and rubric unchanged; Enter saves grading, reload preserves it; release updates student, class and admin');

  const timeoutTitle='Đề mới · hết giờ và đóng đề';
  const timeoutId=await create(timeoutTitle,'after_close',false);
  await assign(timeoutTitle);
  await visit(student,'exam-taking.html?exam='+timeoutId);
  await accept(student,button(student,'Bắt đầu làm bài'));
  await student.getByRole('timer').waitFor();
  const initial=(await store(student)).submissions.find(row=>row.examId===timeoutId);
  await student.getByRole('radio',{name:'Bằng 0',exact:true}).check();
  await shown(student,'Đã lưu nháp.');
  await student.clock.setFixedTime(Date.parse(initial.deadline)+1000);
  await shown(student,'Tự nộp khi hết giờ.');
  const timeout=(await store(student)).submissions.find(row=>row.id===initial.id);
  assert.equal(timeout.submittedAt,initial.deadline);
  assert.equal(timeout.submitReason,'timeout');
  await visit(teacher,'assignment-manager.html?exam='+timeoutId);
  await button(teacher,'Công bố điểm').waitFor();
  assert.equal(await button(teacher,'Công bố điểm').isDisabled(),true);
  await visit(teacher,'assignment-manager.html');
  await accept(teacher,examCard(teacher,timeoutTitle).getByRole('button',{name:'Đóng đề',exact:true}));
  await shown(teacher,'Đã đóng “'+timeoutTitle+'”.');
  await visit(teacher,'assignment-manager.html?exam='+timeoutId);
  await accept(teacher,button(teacher,'Công bố điểm'));
  await shown(teacher,'Đã công bố điểm.');
  checked('Browser clock reaches saved deadline and auto-submits last saved answers; close policy blocks release until teacher closes');

  await choose(other,'u-s3');
  await mode(other,'empty');
  await visit(other,'exam-taking.html');
  await shown(other,'Chưa có đề cho lớp của bạn.');
  await choose(second,'u-s5');
  await visit(second,'exam-taking.html?exam='+id);
  await accept(second,button(second,'Bắt đầu làm bài'));
  await second.getByRole('timer').waitFor();
  await visit(other,'assignment-manager.html');
  await other.waitForURL('**/403.html');
  const authoring=await tab();
  await choose(authoring,'u-t1');
  await visit(authoring,'assignment-manager.html');
  await button(authoring,'Lưu nháp').waitFor();
  for (const width of [375,768,1366]) {
    for (const page of [teacher,student,second,inspect,admin,authoring]) await assertFit(page,width);
  }
  assert.deepEqual(errors,[]);
  checked('Empty view and new exam/result/grade/class/dashboard layouts pass 375/768/1366px with no page errors');
  await writeFile(new URL('browser-v04.json',output),JSON.stringify({origin,browser:browser.version(),checks,errors},null,2));
}finally{
  await browser.close();
}
