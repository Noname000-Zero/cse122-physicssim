import { adminCurriculumPage, adminUsersPage, applyPreferences, dashboardSettings, notificationsPage,
  profilePage, recoveryPage, registerPage, settingsPage } from './campus-ui.js';
import { api, roleNames } from './api.js';
import { element, button, link, block, field, notice, status, action, table } from './ui.js';
import { lessons, runs } from './learning.js';
import { lessonEditor, presetEditor } from './authoring-ui.js';
import { topicLaboratory } from './rooms-ui.js';
import { simulation } from './simulation.js';
import { studioHome, studioDemo } from './studio.js';
import { instituteCatalog } from './institute.js';
import { mountShell } from './shell.js';
import { studyShelf } from './study.js';
import { practice } from './practice.js';
import { teacherExams, studentResults, assessmentStats } from './exam-ui.js';
import { takeExam } from './exam-taking.js';
const identity = await api.currentUser();
applyPreferences(identity.preferences);
const params = new URLSearchParams(location.search);
const page = document.body.dataset.page;
const root = document.querySelector('#content');
const state = document.querySelector('#page-status');
const roles = {
  'lesson-view':'student',simulation:'student',practice:'student','exam-taking':'student','my-progress':'student',
  'lesson-editor':'teacher','sim-editor':'teacher','assignment-manager':'teacher','class-stats':'teacher',
  'admin-users':'admin','admin-topics':'admin','admin-dashboard':'admin'
};
const footer=mountShell(page,identity);
void fetch('./build-info.json',{cache:'no-cache'}).then(response=>response.ok?response.json():null).then(build=>{
  if(build?.project==='PhysicsSim' && typeof build.version==='string')
    footer.append(element('strong','PhysicsSim · '+(build.buildId??build.version),{class:'build-stamp'}));
}).catch(()=>{ /* Offline without a cached manifest. */ });
const mode = document.querySelector('#mock-mode');
mode.value=api.getMode();
mode.addEventListener('change',()=>{
  api.setMode(mode.value);
  document.querySelector('#mode-status').textContent='Đã chọn chế độ cho thao tác tiếp theo.';
});
document.querySelector('#reload-data').onclick=()=>location.reload();

async function login(target){
  const accounts=await api.accounts();
  const select=element('select','',{id:'demo-account'});
  const options=accounts.map(row=>element('option',roleNames[row.role]+' · '+row.name,{value:row.id}));
  select.append(...options);
  const sign=button('Vào vai trò',true), result=notice();
  sign.onclick=()=>void action(sign,result,async()=>{
    await api.selectUser(select.value);
    const user=await api.currentUser();
    location.href='./'+({student:'lesson-view',teacher:'lesson-editor',admin:'admin-dashboard'}[user.role]||'index')+'.html';
  });
  const guest=button('Về chế độ Khách');
  guest.onclick=()=>{api.signOut();location.href='./index.html';};
  const recovery=button('Đặt lại dữ liệu demo');
  recovery.onclick=()=>void action(recovery,result,async()=>{
    if (!confirm('Thay kho PhysicsSim local bằng seed? Bài và lượt chạy do nhóm vừa tạo trong trình duyệt này sẽ mất.')) {
      status(result,'Đã hủy đặt lại.');return;
    }
    await api.reset(true);location.href='./index.html';
  });
  target.append(block('Chọn tài khoản hư cấu',element('p','Phiên vai trò chỉ lưu trong tab hiện tại. Đổi vai trò để kiểm chứng cùng kho kết quả local.'),
    field('Tài khoản demo',select),element('div','',{class:'actions'}),result));
  target.querySelector('.actions').append(sign,guest,recovery,link('Đăng ký demo','./register.html'),link('Khôi phục demo','./forgot-password.html'));
}
const handlers = {
  index:target=>studioHome(target,identity.role), login,
  register:registerPage,'forgot-password':recoveryPage,profile:profilePage,settings:settingsPage,notifications:notificationsPage,
  courses:target=>instituteCatalog(target,identity.role),
  'sim-library':target=>instituteCatalog(target,identity.role,true),
  'lesson-editor':lessonEditor,'sim-editor':presetEditor,'lesson-view':lessons,
  simulation:(target,query)=>query.has('lab')||query.has('labRun')?topicLaboratory(target,query):simulation(target,query),practice,
  'exam-taking':(target,query)=>takeExam(target,query,identity.id),
  'my-progress':async target=>{
    const shelf=await studyShelf(api,{includeEmpty:true});
    target.append(shelf);
    const chapters=await api.chapterProgress();
    target.append(block('Tiến độ đọc bài theo chương',chapters.length?
      table(['Chương','Đã học','Tổng số bài'],chapters.map(row=>[row.title,row.complete,row.total])):
      element('p','Chưa có chương trong khóa đã ghi danh.',{class:'status empty'})));
    const history=await runs(target,false), scores=await studentResults(target);
    return history===false && scores===false ? false : undefined;
  },
  'class-stats':async target=>{
    const history=await runs(target,true), scores=await assessmentStats(target,false);
    return history===false && scores===false ? false : undefined;
  },
  'admin-dashboard':async target=>{
    const summary=await api.adminSummary();
    target.append(block('Dữ liệu trong kho local',table(['Tài khoản','Khóa học','Lượt mô phỏng','Preset hoạt động'],[[summary.users,summary.courses,summary.runs,summary.activePresets]])));
    await assessmentStats(target,true);
    await dashboardSettings(target);
  },
  'assignment-manager':teacherExams,
  'admin-topics':adminCurriculumPage,
  'admin-users':(target,query)=>adminUsersPage(target,query,identity),
  '403':target=>target.append(block('Sai vai trò demo',link('Đổi vai trò','./login.html',true))),
  '404':target=>target.append(block('Không tìm thấy tài nguyên',link('Về trang chủ','./index.html',true)))
};
if((['profile','settings','notifications'].includes(page)&&!identity.id)
  ||(roles[page] && identity.role!==roles[page] && !(page==='simulation' && studioDemo(params)))){
  location.replace('./403.html');
}else{
  if(identity.storageError)root.before(element('p',identity.storageError,{class:'status error'}));
  try{
    status(state,'Đang tải…','loading');
    const handler=handlers[page];
    if(handler){
      const result=await handler(root,params);
      status(state,result===false?'Chưa có dữ liệu phù hợp.':'',result===false?'empty':'');
    }else{
      status(state,'Màn này có trong danh mục để nhóm rà soát. Nghiệp vụ của màn sẽ được triển khai sau.','empty');
      root.append(link('Về trang chủ','./index.html'));
    }
  } catch(error){
    if(error.code==='NOT_FOUND'){location.replace('./404.html');}
    else if(error.code==='FORBIDDEN_DEMO'){location.replace('./403.html');}
    else{
      status(state,error.message,'error');
      const retry=button('Thử lại');retry.onclick=()=>location.reload();root.append(retry);
    }
  }
}

