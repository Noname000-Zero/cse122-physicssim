import { api, roleNames, projectilePreset } from './api.js';
import { element, button, link, block, field, notice, status, action, table } from './ui.js';
import { publisher, lessons, runs } from './learning.js';
import { simulation } from './simulation.js';
import { studioHome, studioDemo } from './studio.js';
import { practice } from './practice.js';
import { teacherExams, studentResults, assessmentStats } from './exam-ui.js';
import { takeExam } from './exam-taking.js';
const identity = await api.currentUser();
const params = new URLSearchParams(location.search);
const page = document.body.dataset.page;
const root = document.querySelector('#content');
const state = document.querySelector('#page-status');
const roles = {
  'lesson-view':'student',simulation:'student',practice:'student','exam-taking':'student','my-progress':'student',
  'lesson-editor':'teacher','sim-editor':'teacher','assignment-manager':'teacher','class-stats':'teacher',
  'admin-users':'admin','admin-topics':'admin','admin-dashboard':'admin'
};
const menus = {
  guest:[['Khóa học','courses'],['Thí nghiệm mẫu','sim-library']],
  student:[['Học bài','lesson-view'],['Thí nghiệm','simulation'],['Luyện tập','practice'],['Làm đề','exam-taking'],['Kết quả của tôi','my-progress']],
  teacher:[['Soạn bài','lesson-editor'],['Thiết kế thí nghiệm','sim-editor'],['Giao bài và chấm','assignment-manager'],['Kết quả lớp','class-stats']],
  admin:[['Tổng quan','admin-dashboard'],['Tài khoản','admin-users'],['Chương','admin-topics']]
};
const nav = document.querySelector('#nav');
for (const [label,name] of menus[identity.role] ?? []) {
  const item = link(label,'./'+name+'.html');
  if (page===name) item.setAttribute('aria-current','page');
  nav.append(item);
}
document.querySelector('#identity').textContent=identity.name;
if(['index','simulation'].includes(page))document.querySelector('footer').append(document.querySelector('.mock'));
void fetch('./build-info.json',{cache:'no-cache'}).then(response=>response.ok?response.json():null).then(build=>{
  if(build?.project==='PhysicsSim' && typeof build.version==='string')
    document.querySelector('footer').prepend(element('strong','PhysicsSim v'+build.version+' · ',{class:'build-stamp'}));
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
  target.querySelector('.actions').append(sign,guest,recovery);
}
const handlers = {
  index:target=>studioHome(target,identity.role), login,
  courses:async target=>{
    const items=await api.publicCourses();if(!items.length)return false;
    for(const row of items)target.append(block(row.title,element('p',row.semester+' · '+row.description)));
  },
  'sim-library':async target=>{
    const items=await api.sampleSimulations();if(!items.length)return false;
    const catalog=block('Preset công khai',table(['Thí nghiệm','Engine'],items.map(row=>[row.title,row.engine])));
    if(items.some(row=>row.id===projectilePreset))
      catalog.append(link('Thử ném xiên','./simulation.html?demo=1',true));
    target.append(catalog,link('Chọn vai trò để lưu kết quả','./login.html'));
  },
  'lesson-editor':publisher,'lesson-view':lessons,simulation,practice,
  'exam-taking':(target,query)=>takeExam(target,query,identity.id),
  'my-progress':async target=>{
    const history=await runs(target,false), scores=await studentResults(target);
    return history===false && scores===false ? false : undefined;
  },
  'class-stats':async target=>{
    const history=await runs(target,true), scores=await assessmentStats(target,false);
    return history===false && scores===false ? false : undefined;
  },
  'admin-dashboard':async target=>{
    const summary=await api.adminSummary();
    target.append(block('Dữ liệu trong kho local',table(['Tài khoản','Khóa học','Lượt mô phỏng'],[[summary.users,summary.courses,summary.runs]])));
    await assessmentStats(target,true);
  },
  'assignment-manager':teacherExams,
  'admin-topics':target=>target.append(block('Quản lý chương · điểm tích hợp',
    element('p','Phần CRUD và sắp xếp chương do Thành viên phụ 2 thực hiện. Danh sách học đã dùng cùng kho chương.',{'data-member-module':'chapters'}))),
  '403':target=>target.append(block('Sai vai trò demo',link('Đổi vai trò','./login.html',true))),
  '404':target=>target.append(block('Không tìm thấy tài nguyên',link('Về trang chủ','./index.html',true)))
};
if(roles[page] && identity.role!==roles[page] && !(page==='simulation' && studioDemo(params))){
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

