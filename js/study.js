import { labRooms } from './rooms.js';
import { AppError } from './store.js';
import { action, button, element, link, notice, status } from './ui.js';

function profile(db, user) {
  return db.studyProfiles?.find(row => row.id === user.id);
}

function ensureProfile(db,user) {
  let row=profile(db,user);
  if(!row) {
    row={id:user.id,favorites:[]};
    (db.studyProfiles ??= []).push(row);
  }
  return row;
}



export function studyService(store, account, requireRole, accessibleLessons) {
  function targets(db,user) {
    const lessons=accessibleLessons(db,user);
    const links=lessons.flatMap(row => [
      {type:'lesson',id:row.id,title:row.title,url:'./lesson-view.html?lesson='+encodeURIComponent(row.id)},
      ...(row.simulationIds.includes('sim-projectile') ? [{
        type:'lab',id:row.id,title:'Ném xiên · '+row.title,url:'./simulation.html?lesson='+encodeURIComponent(row.id)
      }] : [])
    ]);
    for(const [type,records] of [['run',db.simulationRuns],['comparison',db.comparisons ?? []]]) {
      for(const row of records) {
        if(row.studentId!==user.id || row.isFixture || typeof row.createdAt!=='string') continue;
        const title=labRooms[row.labKey]?.title ?? lessons.find(lesson => lesson.id===row.lessonId)?.title ?? 'Ném xiên';
        links.push({type,id:row.id,title:(type==='run'?'Phát lại · ':'Phát lại A/B · ')+title,
          url:'./simulation.html?'+(row.labKey?'labRun':type)+'='+encodeURIComponent(row.id),time:row.createdAt});
      }
    }
    return links;
  }
  function match(items,target) {
    return target && items.find(item=>item.type===target.type && item.id===target.id);
  }
  return {
    studySummary: () => store.read(db=>{
      const user=account(db);
      if(user.role!=='student') return {favorites:[]};
      const saved=profile(db,user);
      const items=targets(db,user);
      return {
        favorites:(saved?.favorites ?? []).map(item=>match(items,item)).filter(Boolean),
        last:match(items,saved?.last),
        recent:items.filter(item=>item.time).sort((a,b)=>b.time.localeCompare(a.time))[0],
        guideSeen:saved?.guideSeen === true
      };
    },{empty:{favorites:[]}}),
    visitStudy: target => store.write(db=>{
      const user=requireRole(db,'student');
      const item=match(targets(db,user),target);
      if(!item) throw new AppError('NOT_FOUND','Hoạt động học không còn khả dụng.');
      ensureProfile(db,user).last={type:item.type,id:item.id};
    }),
    setFavorite: (target,enabled) => store.write(db=>{
      const user=requireRole(db,'student');
      const item=match(targets(db,user),target);
      if(!item || typeof enabled!=='boolean') throw new AppError('NOT_FOUND','Mục yêu thích không còn khả dụng.');
      const saved=ensureProfile(db,user);
      saved.favorites=saved.favorites.filter(favorite=>!match([item],favorite));
      if(enabled) saved.favorites.push({type:item.type,id:item.id});
    }),
    finishGuide: () => store.write(db=>{
      ensureProfile(db,requireRole(db,'student')).guideSeen=true;
    })
  };
}

export function favoriteControl(api,target,summary) {
  const group=element('div','',{class:'study-favorite'});
  const control=button('Đánh dấu yêu thích'), message=notice();
  let active=summary.favorites.some(row=>row.type===target.type && row.id===target.id);
  function refresh(){
    control.textContent=active?'Bỏ đánh dấu yêu thích':'Đánh dấu yêu thích';
    control.setAttribute('aria-pressed',String(active));
  }
  refresh();
  control.onclick=()=>void action(control,message,async()=>{
    await api.setFavorite(target,!active);
    active=!active;
    refresh();
    status(message,active?'Đã đánh dấu. Mở Tiến độ để xem.':'Đã bỏ đánh dấu.','success');
  });
  group.append(control,message);
  return group;
}

export async function visitStudy(api,target,message) {
  try { await api.visitStudy(target); }
  catch(error) { status(message,'Chưa lưu được vị trí học. '+error.message,'error'); }
}

export async function studyShelf(api,{includeEmpty=false}={}) {
  const shelf=element('section','',{class:'study-shelf','aria-label':'Bàn học của tôi'});
  try {
    const {last,recent,favorites}=await api.studySummary();
    if(!includeEmpty && !last && !recent && !favorites.length) return null;
    const heading=element('h2','Bàn học của tôi');
    const slots=element('div','',{class:'study-slots'});
    for(const [label,item] of [['Học tiếp',last],['Thí nghiệm gần đây',recent]]) {
      if(!item) continue;
      const cell=element('div');
      cell.append(element('h3',label),link(item.title,item.url));
      slots.append(cell);
    }
    const marked=element('div');
    marked.append(element('h3','Yêu thích'));
    if(!favorites.length) marked.append(element('p','Các bài hoặc lượt được đánh dấu sẽ xuất hiện ở đây.'));
    else {
      const list=element('ul');
      for(const item of favorites) {
        const row=element('li');row.append(link(item.title,item.url));list.append(row);
      }
      marked.append(list);
    }
    slots.append(marked);
    shelf.append(heading,slots);
  } catch(error) {
    const message=notice();status(message,error.message,'error');shelf.append(message);
  }
  return shelf;
}
