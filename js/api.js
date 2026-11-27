import { labRooms, roomFrame, roomInputs } from './rooms.js';
import { studyService } from './study.js';
import { hasThrower } from './thrower.js';
import { AppError, createStore, modes, MODE_KEY, SESSION_KEY } from './store.js';
import { engineVersion, snapshot } from './projectile-lab.js';

export const roleNames = {guest:'Khách', student:'Sinh viên', teacher:'Giảng viên', admin:'Quản trị viên'};
export const projectilePreset = 'sim-projectile';
export const isReviewableLesson = lesson => lesson.status === 'published';

export function createApi({ storage, session, loadSeed, wait, lock }) {
  const store = createStore({ storage, loadSeed, wait, lock, mode: () => getMode() });
  function getMode() { return session.getItem(MODE_KEY) || 'normal'; }
  function account(db) {
    return db.users.find(row => row.id === session.getItem(SESSION_KEY) && row.status === 'active') ??
      { id: null, role: 'guest', name: 'Khách' };
  }
  function requireRole(db, expected) {
    const user = account(db);
    if (user.role !== expected) throw new AppError('FORBIDDEN_DEMO','Vai trò hiện tại không có quyền thao tác.');
    return user;
  }
  function teacherChapters(db, id) {
    const courses = new Set(db.classes.filter(row => row.teacherIds.includes(id)).map(row => row.courseId));
    return db.chapters.filter(row => row.status === 'active' && courses.has(row.courseId) &&
      db.courses.some(course => course.id === row.courseId && course.status === 'active'));
  }
  function studentChapters(db, id) {
    const courses = new Set(db.enrollments.filter(row => row.studentId === id && row.status === 'active').map(row => row.courseId));
    return db.chapters.filter(row => row.status === 'active' && courses.has(row.courseId) &&
      db.courses.some(course => course.id === row.courseId && course.status === 'active'))
      .sort((a,b) => a.order - b.order);
  }
  function getStudentLesson(db, id) {
    const user = requireRole(db,'student');
    const chapterIds = new Set(studentChapters(db,user.id).map(row => row.id));
    const lesson = db.lessons.find(row => row.id === id && chapterIds.has(row.chapterId) && isReviewableLesson(row));
    if (!lesson) throw new AppError('NOT_FOUND','Bài học chưa xuất bản, không tồn tại hoặc không thuộc khóa đã ghi danh.');
    return lesson;
  }
  function teacherLesson(db, id) {
    const user = requireRole(db,'teacher');
    const lesson = db.lessons.find(row => row.id === id && row.authorId === user.id &&
      teacherChapters(db,user.id).some(chapter => chapter.id === row.chapterId));
    if (!lesson) throw new AppError('NOT_FOUND','Không tìm thấy bài do bạn soạn trong khóa đang hoạt động.');
    return lesson;
  }
  function studentRuns(db) {
    const user = requireRole(db,'student');
    return db.simulationRuns.filter(run => run.studentId === user.id);
  }
  function accessibleLessons(db,user) {
    const chapters=studentChapters(db,user.id);
    return db.lessons.filter(row=>isReviewableLesson(row) && chapters.some(ch=>ch.id===row.chapterId));
  }
  return {
    ...studyService(store,account,requireRole,accessibleLessons),
    getMode,
    setMode(value) { if (modes.includes(value)) session.setItem(MODE_KEY,value); },
    async currentUser() {
      // Identity only. For a damaged store return guest and expose recovery through the reset control.
      try { return account(await store.snapshot()); }
      catch (error) { return { id:null, role:'guest', name:'Khách', storageError: error.message }; }
    },
    accounts: async () => (await store.snapshot()).users.filter(row => row.status === 'active'),
    async selectUser(id) {
      const db = await store.snapshot();
      if (!db.users.some(row => row.id === id && row.status === 'active'))
        throw new AppError('FORBIDDEN_DEMO','Tài khoản demo không hoạt động.');
      session.setItem(SESSION_KEY,id);
    },
    signOut() { session.removeItem(SESSION_KEY); },
    async reset(confirmed) {
      if (!await store.reset(confirmed)) return false;
      session.removeItem(MODE_KEY);
      this.signOut();
      return true;
    },
    publicCourses: () => store.read(db => db.courses.filter(row => row.status === 'active'), {empty:[]}),
    sampleSimulations: () => store.read(db => db.simulations.filter(row => row.publicSample && row.status === 'active'), {empty:[]}),
    publisher: () => store.read(db => {
      const user = requireRole(db,'teacher');
      const chapters = teacherChapters(db,user.id);
      return { chapters, lessons:db.lessons.filter(row => row.authorId === user.id && chapters.some(ch => ch.id === row.chapterId)) };
    }, {empty:{ chapters:[], lessons:[] }}),
    createLesson: input => store.write(db => {
      const user = requireRole(db,'teacher');
      const title = input.title.trim(), body = input.body.trim();
      if (title.length < 3 || title.length > 100 || body.length < 10 || body.length > 3000)
        throw new AppError('VALIDATION','Tiêu đề từ 3 đến 100 ký tự, nội dung từ 10 đến 3.000 ký tự sau khi bỏ khoảng trắng.');
      if (!teacherChapters(db,user.id).some(row => row.id === input.chapterId))
        throw new AppError('VALIDATION','Chọn chương đang hoạt động thuộc lớp bạn phụ trách.');
      const row = { id:crypto.randomUUID(), chapterId:input.chapterId, title, content:{overview:body},
        simulationIds:[projectilePreset], sourceRefs:[], objectives:['Đọc và thử thay đổi góc hoặc vận tốc.'],
        authorId:user.id, publicSample:false, status:'draft', createdAt:new Date().toISOString() };
      db.lessons.push(row);
      return row;
    }),
    publishLesson: id => store.write(db => {
      const row = teacherLesson(db,id);
      if (row.status !== 'draft' || !row.simulationIds.includes(projectilePreset))
        throw new AppError('CONFLICT','Chỉ xuất bản bài nháp có preset ném xiên.');
      row.status = 'published';
      row.updatedAt = new Date().toISOString();
      return row;
    }),
    studentDirectory: () => store.read(db => {
      const user = requireRole(db,'student'), chapters = studentChapters(db,user.id);
      const items = accessibleLessons(db,user);
      return { chapters, lessons:items };
    }, {empty:{chapters:[], lessons:[]}}),
    studentLesson: id => store.read(db => getStudentLesson(db,id)),
    simulationForLesson: id => store.read(db => {
      const lesson = getStudentLesson(db,id);
      const sim = db.simulations.find(row => row.id === projectilePreset && row.status === 'active');
      if (!sim || !lesson.simulationIds.includes(sim.id))
        throw new AppError('NOT_FOUND','Bài này chưa có mô phỏng ném xiên trong bản nguyên mẫu.');
      return sim;
    }),
    labForLesson: (key,id) => store.read(db=>{
      const lesson=getStudentLesson(db,id);
      const room=Object.hasOwn(labRooms,key)?labRooms[key]:null;
      if(!room || !lesson.simulationIds.includes(room.simulationId)
        || !db.simulations.some(row=>row.id===room.simulationId && row.status==='active'))
        throw new AppError('NOT_FOUND','Phòng thí nghiệm không thuộc bài học đã chọn.');
      return room.key;
    }),
    saveLabRun: (key,lessonId,input) => store.write(db=>{
      const user=requireRole(db,'student');
      const lesson=getStudentLesson(db,lessonId);
      const room=Object.hasOwn(labRooms,key)?labRooms[key]:null;
      if(!room || !lesson.simulationIds.includes(room.simulationId)
        || !db.simulations.some(row=>row.id===room.simulationId && row.status==='active'))
        throw new AppError('NOT_FOUND','Phòng thí nghiệm không thuộc bài học đang hoạt động.');
      if(![input?.prediction,input?.reflection].every(text=>typeof text==='string' && text.length<=1000))
        throw new AppError('VALIDATION','Dự đoán và kết luận tối đa 1.000 ký tự mỗi ô.');
      const paramsSnapshot=roomInputs(room,input.params);
      const result=roomFrame(room,paramsSnapshot,input.step);
      const row={id:crypto.randomUUID(),studentId:user.id,lessonId,simulationId:room.simulationId,
        labKey:key,engineVersion:room.engineVersion,paramsSnapshot,result,step:input.step,
        prediction:input.prediction.trim(),reflection:input.reflection.trim(),status:'completed',createdAt:new Date().toISOString()};
      db.simulationRuns.push(row);
      return row;
    }),
    labRunForReplay: id => store.read(db=>{
      const row=studentRuns(db).find(record=>record.id===id && record.labKey);
      if(!row)throw new AppError('NOT_FOUND','Không tìm thấy lượt phòng thí nghiệm của tài khoản này.');
      if(!Object.hasOwn(labRooms,row.labKey)||labRooms[row.labKey].engineVersion!==row.engineVersion)
        throw new AppError('REPLAY_UNAVAILABLE','Phiên bản engine của lượt này chưa được hỗ trợ.');
      return row;
    }),
    saveRun: (lessonId, runId, input, {prediction="",reflection="",scene=null}={}) => store.write(db => {
      const user = requireRole(db,'student');
      const lesson = getStudentLesson(db,lessonId);
      const sim = db.simulations.find(row => row.id === projectilePreset && row.status === 'active');
      if (!sim || !lesson.simulationIds.includes(sim.id)) throw new AppError('CONFLICT','Preset không còn hoạt động.');
      const previous = db.simulationRuns.find(row => row.id === runId);
      if (previous) {
        if (previous.studentId === user.id && previous.lessonId === lessonId) return previous;
        throw new AppError('CONFLICT','Mã lượt chạy đã được sử dụng.');
      }
      if(![prediction,reflection].every(text=>typeof text==='string'&&text.length<=1000)
        || (scene!==null && !hasThrower(scene,input)))
        throw new AppError('VALIDATION','Ghi chú tối đa 1.000 ký tự và cảnh phải khớp độ cao thả.');
      const generated = snapshot(input,sim.engine);
      const row = {id:runId, studentId:user.id, lessonId, simulationId:sim.id, ...generated, prediction, reflection, scene,
        units:{range:'m',maxHeight:'m',timeOfFlight:'s'}, status:'completed', createdAt:new Date().toISOString()};
      db.simulationRuns.push(row);
      return row;
    }),
    myRuns: () => store.read(db => studentRuns(db).map(row => ({...row, lessonTitle:db.lessons.find(l => l.id === row.lessonId)?.title})), {empty:[]}),
    runForReplay: id => store.read(db => {
      const row = studentRuns(db).find(run => run.id === id && !run.labKey);
      if (!row) throw new AppError('NOT_FOUND','Không tìm thấy lượt của sinh viên này.');
      const sim = db.simulations.find(item => item.id === row.simulationId);
      const version = row.engineVersion ?? (sim?.id === projectilePreset ? engineVersion : null);
      if (version !== engineVersion || !row.paramsSnapshot)
        throw new AppError('REPLAY_UNAVAILABLE','Lượt cũ thiếu snapshot hoặc dùng engine chưa hỗ trợ. Kết quả lịch sử vẫn được giữ.');
      return {...row, engineVersion:version, lessonId:row.lessonId ?? sim?.lessonId ?? null};
    }),
    myComparisons: () => store.read(db => {
      const user=requireRole(db,'student');
      return (db.comparisons ?? []).filter(row=>row.studentId===user.id).map(row=>({...row,
        lessonTitle:db.lessons.find(lesson=>lesson.id===row.lessonId)?.title}));
    }, {empty:[]}),
    comparisonForReplay: id => store.read(db => {
      const user=requireRole(db,'student');
      const row=(db.comparisons ?? []).find(item=>item.id===id && item.studentId===user.id);
      if (!row) throw new AppError('NOT_FOUND','Không tìm thấy phiên so sánh.');
      if (row.experiments?.length!==2 || row.experiments.some(item=>item.engineVersion!==engineVersion || !item.paramsSnapshot))
        throw new AppError('REPLAY_UNAVAILABLE','Phiên so sánh chưa đủ snapshot để phát lại. Dữ liệu đã lưu vẫn được giữ.');
      return row;
    }),
    saveComparison: (lessonId,id,inputs,prediction,reflection) => store.write(db => {
      const user=requireRole(db,'student');
      const lesson=getStudentLesson(db,lessonId);
      if(!lesson.simulationIds.includes(projectilePreset) || !db.simulations.some(sim=>sim.id===projectilePreset&&sim.status==='active') ||
        !Array.isArray(inputs) || inputs.length!==2 || ![prediction,reflection].every(text=>typeof text==='string'&&text.length<=1000))
        throw new AppError('VALIDATION','Phiên so sánh cần hai lượt ném xiên hợp lệ; ghi chú tối đa 1.000 ký tự mỗi ô.');
      db.comparisons ??= [];
      const previous=db.comparisons.find(row=>row.id===id);
      if(previous){
        if(previous.studentId===user.id && previous.lessonId===lessonId)return previous;
        throw new AppError('CONFLICT','Mã phiên so sánh đã được sử dụng.');
      }
      const row={id,lessonId, studentId:user.id, experiments:inputs.map(input=>snapshot(input)),
        prediction:prediction.trim(), reflection:reflection.trim(), createdAt:new Date().toISOString()};
      db.comparisons.push(row);
      return row;
    }),
    classRuns: () => store.read(db => {
      const user = requireRole(db,'teacher');
      const scope = db.classes.filter(row => row.teacherIds.includes(user.id));
      return db.simulationRuns.flatMap(run => {
        const lesson = db.lessons.find(row => row.id === (run.lessonId ?? db.simulations.find(sim => sim.id === run.simulationId)?.lessonId));
        const chapter = db.chapters.find(row => row.id === lesson?.chapterId);
        if (!scope.some(row => row.courseId === chapter?.courseId && row.studentIds.includes(run.studentId))) return [];
        return [{...run, lessonTitle:lesson.title, studentName:db.users.find(row => row.id === run.studentId)?.name}];
      });
    }, {empty:[]}),
    adminSummary: () => store.read(db => {
      requireRole(db,'admin');
      return { users:db.users.length, courses:db.courses.length, runs:db.simulationRuns.length };
    }),
    // Reserved for the two member-owned services. Mutations must be synchronous and validate all inputs.
    queryAs: (role, select, options) => store.read(db => select(db, requireRole(db,role)), options),
    transactAs: (role, update) => store.write(db => update(db, requireRole(db,role)))
  };
}

export const api = typeof window === 'undefined' ? undefined : createApi({
  storage: window.localStorage, session: window.sessionStorage,
  loadSeed: async () => {
    const response = await fetch(new URL('../data/db.json',import.meta.url));
    if (!response.ok) throw new AppError('STORAGE_ERROR','Không tải được dữ liệu mẫu.');
    return response.json();
  },
  wait: ms => new Promise(resolve => setTimeout(resolve,ms)),
  lock: fn => navigator.locks ? navigator.locks.request('physicssim.prototype.v1.write',fn) : fn()
});

