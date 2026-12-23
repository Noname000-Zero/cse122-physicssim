import { api } from './api.js';
import { presetFields, selectableEngines, roomForEngine } from './authoring-model.js';
import { editor, lines, mutation } from './editor-ui.js';
import { element, block, button, field, link, notice, status, action } from './ui.js';

const engineLabel=engine=>roomForEngine(engine)?.title??'Ném xiên';
const names={draft:'Nháp',published:'Đã xuất bản',active:'Đang hoạt động',closed:'Đã đóng',archived:'Đã lưu trữ'};
const refresh=()=>location.reload();

export async function presetEditor(root){
  const rows=await api.authorPresets();
  let selected=null;
  const box=element('div','',{class:'stack'});
  const form=editor([
    ['engine','Mô hình','select',{choices:selectableEngines().map(key=>[key,engineLabel(key)])}],
    ['title','Tên preset','text',{required:true}],
    ['description','Mô tả','textarea',{required:true,max:500}],
    ['goal','Mục tiêu','text',{required:true}],
    ['assumption','Giả thiết','textarea',{required:true,max:500}],
    ['publicSample','Cho khách chạy bản mẫu','checkbox']
  ],'Lưu preset',async()=>{await api.savePreset(input(),selected?.id);refresh();});
  const values=new Map(), ranges=new Map();
  function fields(row){
    box.replaceChildren();values.clear();ranges.clear();
    for(const [key,label,initial,min,max,step] of presetFields(form.controls.engine.value)){
      const bool=typeof initial==='boolean';
      const control=element('input','',{type:bool?'checkbox':'number',...(bool?{}:{min,max,step:'any',required:''})});
      if(bool)control.checked=row?.params[key]??initial;
      else control.value=row?.params[key]??initial;
      values.set(key,control);box.append(field(label,control));
      if(!bool){
        const lo=element('input','',{type:'number',min,max,step:'any',required:''});
        const hi=element('input','',{type:'number',min,max,step:'any',required:''});
        lo.value=row?.bounds?.[key]?.[0]??min;hi.value=row?.bounds?.[key]?.[1]??max;
        ranges.set(key,[lo,hi]);box.append(field(label+' tối thiểu',lo),field(label+' tối đa',hi));
      }
    }
  }
  function input(){
    return {...form.input(),params:Object.fromEntries([...values].map(([key,node])=>[key,node.type==='checkbox'?node.checked:node.valueAsNumber])),
      bounds:Object.fromEntries([...ranges].map(([key,pair])=>[key,pair.map(node=>node.valueAsNumber)]))};
  }
  const preview=button('Xem trước'), output=element('pre','',{class:'preserve'});
  preview.onclick=()=>{if(form.form.reportValidity())void action(preview,form.message,async()=>{
    const result=await api.previewPreset(input());output.textContent=JSON.stringify(result.computed,null,2);
    status(form.message,'Đã tính kết quả bằng engine.','success');
  });};
  form.controls.engine.onchange=()=>{fields();output.textContent='';};
  function edit(row=null){
    selected=row;form.fill(row??{});form.controls.engine.disabled=Boolean(row);fields(row);
    output.textContent='';form.controls.title.focus();
  }
  form.form.insertBefore(box,form.submit);form.form.insertBefore(preview,form.submit);
  const fresh=button('Preset mới');fresh.onclick=()=>edit();
  const list=block('Preset do bạn tạo',fresh);
  for(const row of rows){
    const result=notice(), card=block(row.title,element('p',names[row.status]??row.status));
    if(row.status!=='archived'){
      const update=button('Sửa '+row.title);update.onclick=()=>edit(row);card.append(update);
      for(const [next,label] of row.status==='active'?[['closed','Đóng']]:[['active','Kích hoạt'],['archived','Lưu trữ']]){
        card.append(mutation(label+' '+row.title,async()=>{await api.presetState(row.id,next);refresh();},result,'Đã cập nhật.'));
      }
    }
    card.append(result);list.append(card);
  }
  fields();root.append(block('Thiết kế preset',form.form,output),list);
}

export async function lessonEditor(root,params){
  const {chapters,lessons,simulations}=await api.publisher();
  if(!chapters.length)return false;
  let selected=null;
  const form=editor([
    ['title','Tiêu đề bài','text',{required:true,max:100}],
    ['chapterId','Chương','select',{choices:chapters.map(row=>[row.id,row.title])}],
    ['body','Nội dung và giả thiết','textarea',{required:true,max:3000}],
    ['formula','Công thức','text'],['example','Ví dụ','textarea'],
    ['objectives','Mục tiêu (mỗi dòng một mục)','textarea'],
    ['sourceRefs','Nguồn tham khảo (mỗi dòng một nguồn)','textarea']
  ],'Tạo bài nháp',async()=>{
    if(selected)await api.updateLesson(selected.id,input());else await api.createLesson(input());
    location.search='notice=created';
  });
  const options=element('fieldset','',{class:'stack'});
  options.append(element('legend','Preset đang hoạt động'));
  const checks=simulations.map(row=>{const node=element('input','',{type:'checkbox',value:row.id});options.append(field(row.title,node));return node;});
  function input(){const fields=form.input();return {...fields,objectives:lines(fields.objectives),sourceRefs:lines(fields.sourceRefs),simulationIds:checks.filter(node=>node.checked).map(node=>node.value)};}
  function edit(row=null){
    selected=row;
    form.fill(row?{...row,body:row.content.overview,formula:row.content.formula,example:row.content.example,objectives:row.objectives.join('\n'),sourceRefs:(row.sourceRefs??[]).join('\n')}:{chapterId:chapters[0].id});
    checks.forEach(node=>node.checked=(row?.simulationIds??['sim-projectile']).includes(node.value));
    form.submit.textContent=row?'Lưu chỉnh sửa':'Tạo bài nháp';form.controls.title.focus();
  }
  const preview=button('Xem trước'), display=element('div');
  preview.onclick=()=>{if(form.form.reportValidity())void action(preview,form.message,async()=>{
    const row=await api.previewLesson(input());display.replaceChildren(block(row.title,element('p',row.content.overview),element('p',row.content.formula),element('p',row.content.example)));
  });};
  form.form.insertBefore(options,form.submit);form.form.insertBefore(preview,form.submit);
  checks.forEach(node=>node.checked=node.value==='sim-projectile');
  const list=block('Bài do bạn soạn'), fresh=button('Bài mới');fresh.onclick=()=>edit();list.append(fresh);
  for(const row of [...lessons].reverse()){
    const card=block(row.title,element('p',names[row.status]??row.status)), result=notice();
    if(row.status!=='archived'){
      const change=button('Sửa '+row.title);change.onclick=()=>edit(row);card.append(change);
      if(['draft','closed'].includes(row.status)){
        const publish=mutation('Xuất bản',async()=>{await api.publishLesson(row.id);location.search='notice=published';},result,'Đã xuất bản.');
        publish.setAttribute('aria-label','Xuất bản '+row.title);card.append(publish);
        card.append(mutation('Lưu trữ',async()=>{await api.lessonState(row.id,'archived');refresh();},result,'Đã lưu trữ.'));
      }else card.append(mutation('Đóng bài',async()=>{await api.lessonState(row.id,'closed');refresh();},result,'Đã đóng.'));
    }
    card.append(result);list.append(card);
  }
  if(params.get('notice'))status(form.message,params.get('notice')==='published'?'Đã xuất bản.':'Đã lưu bài.','success');
  root.append(block('Soạn bài giảng',link('Thiết kế thí nghiệm','./sim-editor.html'),form.form,display),list);
}
