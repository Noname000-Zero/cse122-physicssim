import { api, roleNames } from './api.js';
import { orderedLessons } from './campus-service.js';
import { action, block, button, element, field, link, notice, status } from './ui.js';
import { editor, mutation, recordList, searchable, selectOf } from './editor-ui.js';

const labels={active:'Hoạt động',inactive:'Vô hiệu',pending:'Chờ duyệt',rejected:'Từ chối',archived:'Lưu trữ'};
const userFields=[
 ['name','Tên hiển thị','text',{required:true,attrs:{maxlength:70}}],
 ['email','Email demo','email',{required:true,attrs:{placeholder:'sinhvien@example.invalid',maxlength:120}}]
];
const roles=Object.entries(roleNames).filter(([role])=>role!=='guest');

export function applyPreferences(preferences){
  const settings=preferences??{};
  const html=document.documentElement;
  const media=matchMedia('(prefers-color-scheme: dark)');
  const sync=()=>{html.dataset.theme=settings.theme==='dark'||settings.theme==='system'&&media.matches?'dark':'light';};
  if(window.physicsThemeListener)media.removeEventListener('change',window.physicsThemeListener);
  window.physicsThemeListener=sync;media.addEventListener('change',sync);sync();
  html.dataset.reduceMotion=String(settings.reducedMotion===true);
}

export async function registerPage(root,query){
  const [courses,config]=await Promise.all([api.courseCatalog(),api.registrationInfo()]);
  root.append(element('p','Tạo tài khoản hư cấu trong trình duyệt này. Quản trị viên demo duyệt trước khi bạn vào vai.'));
  if(config.message)root.append(element('p',config.message,{class:'status'}));
  if(!config.open){root.append(element('p','Đăng ký demo đang tạm đóng.',{class:'status'}),link('Về đăng nhập','./login.html'));return;}
  const view=editor([...userFields,['courseId','Khóa muốn học','select',{choices:[['','Chọn sau'],...courses.map(row=>[row.id,row.title])]}]],'Gửi đăng ký',async(input,result)=>{
    await api.register(input);
    view.fill();status(result,'Đã tạo yêu cầu ở trạng thái Chờ duyệt.','success');
  });
  view.controls.courseId.value=courses.some(item=>item.id===query.get('course'))?query.get('course'):'';
  root.append(block('Thông tin đăng ký',view.form),link('Về đăng nhập','./login.html'));
}

export function recoveryPage(root){
  const view=editor([userFields[1]],'Ghi yêu cầu mô phỏng',async(input,result)=>{
    await api.requestRecovery(input.email);
    status(result,'Nếu tài khoản demo có trong kho, yêu cầu đã được ghi cục bộ. Tính năng mô phỏng này không gửi email.','success');
  });
  root.append(block('Khôi phục tài khoản demo',element('p','Vai trò demo được chọn trên trang Đăng nhập. Hệ thống không thu mật khẩu.'),view.form),
    link('Mở đăng nhập demo','./login.html'));
}

export async function profilePage(root){
  const user=await api.personalDetails();
  const view=editor([userFields[0],['bio','Giới thiệu','textarea',{max:300,rows:3}]],'Lưu hồ sơ',async(input,result)=>{
    const saved=await api.updateProfile(input);
    document.querySelector('#identity').textContent=saved.name;
    status(result,'Đã lưu hồ sơ trong trình duyệt.','success');
  });
  view.fill(user);
  root.append(block('Hồ sơ demo',element('p',roleNames[user.role]+' · '+(user.email??'Email chưa khai báo')),view.form));
}

export async function settingsPage(root){
  const user=await api.personalDetails();
  const view=editor([
    ['theme','Giao diện','select',{choices:[['system','Theo hệ thống'],['light','Sáng'],['dark','Tối']]}],
    ['reducedMotion','Giảm chuyển động','checkbox']
  ],'Lưu cài đặt',async(input,result)=>{
    await api.updatePreferences(input);applyPreferences(input);
    status(result,'Đã lưu cài đặt cho tài khoản này.','success');
  });
  view.fill(user.preferences);root.append(block('Tùy chọn cá nhân',view.form));
}

const targets=new Set(['lesson-view.html','my-progress.html','exam-taking.html','courses.html']);
export async function notificationsPage(root){
  let rows=await api.myNotifications();
  const filter=selectOf([['all','Tất cả'],['new','Chưa đọc'],['read','Đã đọc']]);
  const list=element('div','',{class:'list'}),result=notice();
  function draw(){
    recordList(list,rows.filter(row=>filter.value==='all'||row.read===(filter.value==='read')),row=>{
      const card=element('article','',{class:'record stack'});
      card.append(element('strong',row.read?'Đã đọc':'Chưa đọc'),element('p',row.message));
      if(targets.has(row.target))card.append(link('Mở nội dung','./'+row.target));
      if(!row.read)card.append(mutation('Đánh dấu đã đọc',async()=>{
        const changed=await api.readNotification(row.id);
        rows=rows.map(item=>item.id===row.id?changed:item);draw();
      },result,'Đã đánh dấu đã đọc.'));
      return card;
    },'Không có thông báo trong bộ lọc.');
  }
  filter.onchange=draw;draw();
  root.append(block('Hộp thông báo',field('Trạng thái thông báo',filter),result,list));
}

export async function adminUsersPage(root,query,identity){
  let rows=await api.adminUsers();
  const list=element('div','',{class:'list'});
  const name=element('input','',{type:'search'});
  const state=selectOf([['','Mọi trạng thái'],...Object.entries(labels).filter(([key])=>key!=='archived')]);
  const role=selectOf([['','Mọi vai trò'],...roles]);
  const feedback=notice();
  let selected;
  const view=editor([...userFields,['role','Vai trò','select',{choices:roles}]],'Lưu tài khoản',async(input,result)=>{
    const row=await api.saveUser(input,selected);
    sync(row);setEditor(null);
    status(result,'Đã lưu tài khoản demo.','success');
  });
  const clear=button('Tạo tài khoản mới');
  clear.onclick=()=>setEditor(null);
  function setEditor(row){
    selected=row?.id;
    view.fill(row??{role:'student'});
    view.submit.textContent=row?'Lưu thay đổi':'Tạo tài khoản chờ duyệt';
    status(view.message,'');
  }
  function sync(row){
    rows=rows.some(item=>item.id===row.id)?rows.map(item=>item.id===row.id?row:item):[row,...rows];
    draw();
  }
  const transitions={pending:[['active','Duyệt'],['rejected','Từ chối']],active:[['inactive','Vô hiệu hóa']],
    inactive:[['active','Khôi phục']],rejected:[['pending','Đưa về chờ duyệt']]};
  function draw(){
    const search=searchable(name.value);
    recordList(list,rows.filter(row=>(!state.value||row.status===state.value)&&(!role.value||row.role===role.value)
      &&searchable(row.name+' '+(row.email??'')).includes(search)),row=>{
      const actions=element('div','',{class:'actions'});
      const edit=button('Sửa '+row.name);edit.onclick=()=>{setEditor(row);view.controls.name.focus();};actions.append(edit);
      if(row.id!==identity.id)for(const [next,label] of transitions[row.status]??[]){
        const toggle=mutation(label+' '+row.name,async()=>sync(await api.userState(row.id,next)),feedback,'Đã đổi trạng thái.');
        actions.append(toggle);
      }
      const card=element('article','',{class:'record stack'});
      card.append(element('h3',row.name),element('p',roleNames[row.role]+' · '+(labels[row.status]??row.status)+' · '+(row.email??'')),actions);
      return card;
    });
  }
  name.oninput=state.onchange=role.onchange=draw;
  setEditor(null);draw();
  const filters=element('div','',{class:'record-filters'});
  filters.append(field('Tìm theo tên hoặc email',name),field('Lọc vai trò',role),field('Lọc trạng thái',state));
  root.append(block('Biên tập tài khoản',clear,view.form),block('Danh sách tài khoản',filters,feedback,list));
}

export async function adminCurriculumPage(root){
  let {courses,chapters,lessons}=await api.adminCurriculum();
  const list=element('div','',{class:'list'}), result=notice();
  const courseFilter=selectOf([['','Mọi khóa']]);
  const courseStatus=selectOf([['','Mọi trạng thái'],['active','Hoạt động'],['archived','Lưu trữ']]);
  const titleField=['title','Tên khóa','text',{required:true,attrs:{maxlength:100}}];
  let courseId,chapterId;
  const courseForm=editor([titleField,['semester','Học kỳ','text',{required:true}],['description','Giới thiệu khóa','textarea',{required:true,max:350,rows:2}],
    ['syllabus','Đề cương','textarea',{required:true}]],'Lưu khóa',async(input,message)=>{
    await api.saveCourse(input,courseId);
    await reload();pickCourse(null);status(message,'Đã lưu khóa học.','success');
  });
  const chapterForm=editor([['courseId','Khóa của chương','select',{choices:[]}],['title','Tên chương','text',{required:true}]],
    'Lưu chương',async(input,message)=>{
      await api.saveChapter(input,chapterId);
      await reload();pickChapter(null);status(message,'Đã lưu chương.','success');
    });
  function pickCourse(row){courseId=row?.id;courseForm.fill(row?{...row,syllabus:row.syllabus??row.description}:{});status(courseForm.message,'');}
  function pickChapter(row){chapterId=row?.id;chapterForm.fill(row??{courseId:chapterForm.controls.courseId.options[0]?.value});status(chapterForm.message,'');}
  const newCourse=button('Tạo khóa mới'),newChapter=button('Tạo chương mới');
  newCourse.onclick=()=>pickCourse(null);newChapter.onclick=()=>pickChapter(null);
  async function reload(){
    ({courses,chapters,lessons}=await api.adminCurriculum());
    filters();draw();
  }
  function fillOptions(select,items){
    const value=select.value;
    select.replaceChildren(...items.map(([id,title])=>element('option',title,{value:id})));
    if(items.some(([id])=>id===value))select.value=value;
  }
  function filters(){
    fillOptions(courseFilter,[['','Mọi khóa'],...courses.map(row=>[row.id,row.title])]);
    fillOptions(chapterForm.controls.courseId,courses.filter(row=>row.status==='active').map(row=>[row.id,row.title]));
    chapterForm.submit.disabled=chapterForm.controls.courseId.options.length===0;
  }
  function draw(){
    recordList(list,courses.filter(row=>(!courseFilter.value||row.id===courseFilter.value)&&(!courseStatus.value||row.status===courseStatus.value)),row=>{
      const card=element('article','',{class:'record stack'});
      const bar=element('div','',{class:'actions'});
      const edit=button('Sửa khóa '+row.title);edit.onclick=()=>{pickCourse(row);courseForm.controls.title.focus();};
      const archived=row.status==='archived';
      bar.append(edit,mutation((archived?'Khôi phục khóa ':'Lưu trữ khóa ')+row.title,async()=>{
        await api.curriculumState('course',row.id,archived?'active':'archived');await reload();
      },result,'Đã đổi trạng thái khóa.'));
      card.append(element('h3',row.title),element('p',row.semester+' · '+labels[row.status]),bar);
      const chapterRows=chapters.filter(ch=>ch.courseId===row.id).sort((a,b)=>a.order-b.order);
      const active=chapterRows.filter(ch=>ch.status==='active');
      for(const ch of chapterRows){
        const group=element('div','',{class:'admin-chapter'});
        const actions=element('div','',{class:'actions'});const index=active.indexOf(ch);
        const chEdit=button('Sửa chương '+ch.title);chEdit.disabled=archived;
        chEdit.onclick=()=>{pickChapter(ch);chapterForm.controls.title.focus();};actions.append(chEdit);
        for(const [offset,direction] of [[-1,'Lên'],[1,'Xuống']]){
          const move=mutation(direction+' '+ch.title,async()=>{await api.moveChapter(ch.id,offset);await reload();},result,'Đã cập nhật thứ tự chương.');
          move.disabled=archived||index<0||!active[index+offset];actions.append(move);
        }
        const restore=ch.status==='archived';
        const archive=mutation((restore?'Khôi phục chương ':'Lưu trữ chương ')+ch.title,async()=>{
          await api.curriculumState('chapter',ch.id,restore?'active':'archived');await reload();
        },result,'Đã đổi trạng thái chương.');
        archive.disabled=archived;actions.append(archive);
        group.append(element('p',(restore?'':String(ch.order)+'. ')+ch.title+' · '+labels[ch.status]),actions);
        const ordered=orderedLessons(lessons.filter(item=>item.chapterId===ch.id&&item.status!=='archived'));
        for(const [position,lesson] of ordered.entries()){
          const bar=element('div','',{class:'actions'});
          bar.append(element('span',(position+1)+'. '+lesson.title+' · '+lesson.status));
          for(const [offset,direction] of [[-1,'Lên'],[1,'Xuống']]){
            const move=mutation(direction+' bài '+lesson.title,async()=>{await api.moveLesson(lesson.id,offset);await reload();},result,'Đã đổi thứ tự bài học.');
            move.disabled=archived||restore||!ordered[position+offset];bar.append(move);
          }
          group.append(bar);
        }
        card.append(group);
      }
      return card;
    },'Chưa có khóa phù hợp.');
  }
  courseFilter.onchange=courseStatus.onchange=draw;filters();draw();
  const editors=element('div','',{class:'workspace'});
  editors.append(block('Biên tập khóa',newCourse,courseForm.form),block('Biên tập chương',newChapter,chapterForm.form));
  root.append(editors,block('Khóa học và thứ tự chương',field('Lọc khóa',courseFilter),field('Lọc trạng thái khóa',courseStatus),result,list));
}

export async function dashboardSettings(root){
  const config=await api.adminConfig();
  const view=editor([
    ['registrationOpen','Mở đăng ký demo','checkbox'],['autoEnroll','Cho phép sinh viên tự ghi danh','checkbox'],
    ['registrationMessage','Thông báo trên trang đăng ký','textarea',{max:250,rows:2}]
  ],'Lưu cấu hình',async(input,result)=>{
    await api.saveConfig(input);status(result,'Đã lưu cấu hình đăng ký.','success');
  });
  view.fill(config);root.append(block('Cấu hình đăng ký',view.form));
}
