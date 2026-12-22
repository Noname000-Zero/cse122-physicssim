import { appendRow, cleanText, findRow, notify, reject, updateRow } from './records.js';
import { classAvailable } from './exam-model.js';

const roles=['student','teacher','admin'];
const states=['pending','active','rejected','inactive'];
const themes=['system','light','dark'];
const defaults={theme:'system',reducedMotion:false};
export function orderedLessons(rows){
  return [...rows].reverse().sort((a,b)=>(a.order??Number.MAX_SAFE_INTEGER)-(b.order??Number.MAX_SAFE_INTEGER));
}
const configDefaults={registrationOpen:true,autoEnroll:true,registrationMessage:''};

function emailAddress(input){
  const text=cleanText(input,'Email demo',6,120).toLowerCase();
  if(!/^[a-z0-9.!_+-]+@[a-z0-9.-]+\.invalid$/.test(text))
    reject('Dùng địa chỉ hư cấu có đuôi .invalid, ví dụ sinhvien@example.invalid.');
  return text;
}
function identityInput(db,input,id){
  const name=cleanText(input.name,'Tên hiển thị',2,70), email=emailAddress(input.email);
  if(db.users.some(row=>row.id!==id&&row.email?.toLowerCase()===email))
    reject('Địa chỉ demo này đã đăng ký.','CONFLICT');
  return {name,email};
}
function currentSettings(db){return {...configDefaults,...db.settings};}
function groupForCourse(db,id){
  return db.classes.find(row=>row.courseId===id&&classAvailable(db,row));
}
function enroll(db,user,courseId){
  const course=findRow(db.courses,courseId,'khóa học');
  if(course.status!=='active')reject('Khóa học đang lưu trữ.','CONFLICT');
  const exists=db.enrollments.find(row=>row.studentId===user.id&&row.courseId===courseId);
  if(exists?.status==='active')return {created:false};
  const group=groupForCourse(db,courseId);
  const values={studentId:user.id,courseId,classId:group?.id??null,status:'active'};
  if(exists)updateRow(exists,values);
  else appendRow(db.enrollments,values);
  if(group&&!group.studentIds.includes(user.id))group.studentIds.push(user.id);
  notify(db,user.id,'Bạn đã ghi danh khóa '+course.title+'.','lesson-view.html');
  return {created:!exists,reactivated:Boolean(exists)};
}
function labelConflict(rows,title,except){
  return rows.some(row=>row.id!==except&&row.status==='active'&&row.title.trim().toLocaleLowerCase('vi')===title.toLocaleLowerCase('vi'));
}

export function campusService(store,account,requireRole){
  const read=(role,fn,empty)=>store.read(db=>fn(db,requireRole(db,role)),{empty});
  const write=(role,fn)=>store.write(db=>fn(db,requireRole(db,role)));
  const personal=(db,fn)=>{
    const user=account(db);
    if(!user.id)reject('Chọn tài khoản demo đang hoạt động.','FORBIDDEN_DEMO');
    return fn(user);
  };
  return {
    courseCatalog:()=>store.read(db=>{
      const user=account(db);
      return db.courses.filter(course=>course.status==='active').map(course=>({
        ...course,autoEnroll:currentSettings(db).autoEnroll,
        enrolled:db.enrollments.some(row=>row.courseId===course.id&&row.studentId===user.id&&row.status==='active'),
        chapters:db.chapters.filter(row=>row.courseId===course.id&&row.status==='active')
          .sort((a,b)=>a.order-b.order).map(row=>row.title)
      }));
    },{empty:[]}),
    enroll:courseId=>write('student',(db,user)=>{
      if(!currentSettings(db).autoEnroll)reject('Đăng ký trực tiếp hiện đang tắt.','CONFLICT');
      return enroll(db,user,courseId);
    }),
    register:input=>write('guest',db=>{
      if(!currentSettings(db).registrationOpen)reject('Đăng ký demo đang tạm đóng.','CONFLICT');
      const values=identityInput(db,input);
      if(input.courseId && !db.courses.some(row=>row.id===input.courseId&&row.status==='active'))
        reject('Khóa học đã chọn không còn mở.');
      return appendRow(db.users,{...values,role:'student',status:'pending',requestedCourseId:input.courseId||null});
    }),
    requestRecovery:input=>store.write(db=>{
      const email=emailAddress(input);
      const user=db.users.find(row=>row.email===email);
      if(user){
        db.recoveryRequests ??= [];
        if(!db.recoveryRequests.some(row=>row.userId===user.id&&row.status==='logged')){
          appendRow(db.recoveryRequests,{userId:user.id,status:'logged'});
        }
      }
      return true;
    }),
    personalDetails:()=>store.read(db=>personal(db,user=>({
      id:user.id,name:user.name,email:user.email,role:user.role,bio:user.bio??'',
      preferences:{...defaults,...user.preferences}
    }))),
    updateProfile:input=>store.write(db=>personal(db,user=>updateRow(user,{
      name:cleanText(input.name,'Tên hiển thị',2,70),bio:cleanText(input.bio,'Giới thiệu',0,300)
    }))),
    updatePreferences:input=>store.write(db=>personal(db,user=>{
      if(!themes.includes(input.theme)||typeof input.reducedMotion!=='boolean')reject('Tùy chọn hiển thị không hợp lệ.');
      return updateRow(user,{preferences:{theme:input.theme,reducedMotion:input.reducedMotion}});
    })),
    myNotifications:()=>store.read(db=>personal(db,user=>db.notifications.filter(row=>row.userId===user.id).reverse()),{empty:[]}),
    readNotification:id=>store.write(db=>personal(db,user=>{
      const row=findRow(db.notifications.filter(row=>row.userId===user.id),id,'thông báo');
      return updateRow(row,{read:true});
    })),
    adminUsers:()=>read('admin',db=>db.users,[]),
    saveUser:(input,id)=>write('admin',(db,actor)=>{
      if(!roles.includes(input.role))reject('Vai trò không hợp lệ.');
      const values={...identityInput(db,input,id),role:input.role};
      if(!id)return appendRow(db.users,{...values,status:'pending'});
      const row=findRow(db.users,id,'tài khoản');
      if(row.role!==values.role && (id===actor.id||db.classes.some(group=>[...group.studentIds,...group.teacherIds].includes(id))
          ||db.lessons.some(lesson=>lesson.authorId===id)||db.submissions.some(item=>item.studentId===id)))
        reject('Vai trò đang gắn với lớp, học liệu hoặc bài nộp. Hãy giữ vai trò để bảo toàn lịch sử.','CONFLICT');
      return updateRow(row,values);
    }),
    userState:(id,next)=>write('admin',(db,actor)=>{
      const row=findRow(db.users,id,'tài khoản');
      const transitions={pending:['active','rejected'],active:['inactive'],inactive:['active'],rejected:['pending']};
      if(id===actor.id||!states.includes(next)||!transitions[row.status]?.includes(next))
        reject('Không thể thực hiện chuyển trạng thái tài khoản này.','CONFLICT');
      updateRow(row,{status:next});
      if(next==='active'&&row.role==='student'&&row.requestedCourseId&&
         db.courses.some(course=>course.id===row.requestedCourseId&&course.status==='active')){
        enroll(db,row,row.requestedCourseId);
        row.requestedCourseId=null;
      }
      return row;
    }),
    adminCurriculum:()=>read('admin',db=>({courses:db.courses,chapters:db.chapters,lessons:db.lessons}),{courses:[],chapters:[],lessons:[]}),
    saveCourse:(input,id)=>write('admin',db=>{
      const title=cleanText(input.title,'Tên khóa',3,100);
      const semester=cleanText(input.semester,'Học kỳ',2,40);
      const description=cleanText(input.description,'Giới thiệu',5,350);
      const syllabus=cleanText(input.syllabus,'Đề cương',5,1800);
      if(labelConflict(db.courses.filter(row=>row.semester===semester),title,id))reject('Khóa đã tồn tại trong học kỳ.','CONFLICT');
      const values={title,semester,description,syllabus};
      return id?updateRow(findRow(db.courses,id,'khóa học'),values):appendRow(db.courses,{...values,status:'active'});
    }),
    saveChapter:(input,id)=>write('admin',db=>{
      const course=findRow(db.courses,input.courseId,'khóa học');
      if(course.status!=='active')reject('Chọn khóa đang hoạt động.');
      const title=cleanText(input.title,'Tên chương',2,100);
      const chapters=db.chapters.filter(row=>row.courseId===course.id);
      if(labelConflict(chapters,title,id))reject('Tên chương đã tồn tại trong khóa.','CONFLICT');
      if(id){
        const row=findRow(db.chapters,id,'chương');
        if(row.courseId!==course.id)reject('Giữ khóa của chương để bảo toàn liên kết.','CONFLICT');
        return updateRow(row,{title});
      }
      const order=Math.max(0,...chapters.map(row=>row.order))+1;
      return appendRow(db.chapters,{title,courseId:course.id,order,status:'active'});
    }),
    moveChapter:(id,direction)=>write('admin',db=>{
      const row=findRow(db.chapters,id,'chương');
      if(![-1,1].includes(direction)||row.status!=='active')reject('Điều chỉnh chương đang hoạt động.');
      const peers=db.chapters.filter(ch=>ch.courseId===row.courseId&&ch.status==='active').sort((a,b)=>a.order-b.order);
      const at=peers.indexOf(row), next=peers[at+direction];
      if(!next)return row;
      [peers[at],peers[at+direction]]=[next,row];
      peers.forEach((item,index)=>updateRow(item,{order:index+1}));
      return row;
    }),
    moveLesson:(id,direction)=>write('admin',db=>{
      const row=findRow(db.lessons,id,'bài học');
      if(![-1,1].includes(direction)||row.status==='archived'||!db.chapters.some(ch=>ch.id===row.chapterId&&ch.status==='active'))reject('Chọn bài và chương đang hoạt động.');
      const peers=orderedLessons(db.lessons.filter(item=>item.chapterId===row.chapterId&&item.status!=='archived'));
      const at=peers.indexOf(row),next=peers[at+direction];
      if(!next)return row;
      [peers[at],peers[at+direction]]=[next,row];
      peers.forEach((item,index)=>updateRow(item,{order:index+1}));
      return row;
    }),
    curriculumState:(type,id,next)=>write('admin',db=>{
      if(!['course','chapter'].includes(type)||!['active','archived'].includes(next))reject('Trạng thái không hợp lệ.');
      const row=type==='course'?findRow(db.courses,id,'khóa học'):findRow(db.chapters,id,'chương');
      if(next===row.status)return row;
      if(next==='archived'){
        const blocked=type==='course'
          ?db.chapters.some(ch=>ch.courseId===id&&ch.status==='active')||db.enrollments.some(item=>item.courseId===id&&item.status==='active')
          :db.lessons.some(lesson=>lesson.chapterId===id&&lesson.status!=='archived');
        if(blocked)reject('Còn chương, bài giảng hoặc lượt ghi danh đang hoạt động.','CONFLICT');
      }else if(type==='chapter'&&!db.courses.some(course=>course.id===row.courseId&&course.status==='active'))
        reject('Khôi phục khóa học trước.','CONFLICT');
      const scope=type==='course'?db.courses.filter(c=>c.semester===row.semester):db.chapters.filter(ch=>ch.courseId===row.courseId);
      if(next==='active'&&labelConflict(scope,row.title,row.id))reject('Tên đã được sử dụng bởi mục đang hoạt động.','CONFLICT');
      return updateRow(row,{status:next});
    }),
    adminConfig:()=>read('admin',db=>currentSettings(db),configDefaults),
    saveConfig:input=>write('admin',db=>{
      if(typeof input.registrationOpen!=='boolean'||typeof input.autoEnroll!=='boolean')reject('Cấu hình đăng ký không hợp lệ.');
      const registrationMessage=cleanText(input.registrationMessage,'Thông báo đăng ký',0,250);
      db.settings={...db.settings,registrationOpen:input.registrationOpen,autoEnroll:input.autoEnroll,registrationMessage};
      return currentSettings(db);
    }),
    registrationInfo:()=>store.read(db=>({open:currentSettings(db).registrationOpen,message:currentSettings(db).registrationMessage}))
  };
}
