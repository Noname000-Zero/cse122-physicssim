import { action, button, element, field, notice, status } from './ui.js';

export function selectOf(options) {
  const select=element('select');
  for(const [value,label] of options)select.append(element('option',label,{value}));
  return select;
}

export function editor(fields,saveLabel,onSave){
  const form=element('form','',{class:'stack bounded-form'});
  const controls={};
  for(const [key,label,type,options={}] of fields){
    let control;
    if(type==='select')control=selectOf(options.choices);
    else if(type==='textarea')control=element('textarea','',{rows:options.rows??4,maxlength:options.max??1800});
    else control=element('input','',{type,...(options.attrs??{})});
    control.name=key;
    if(options.required)control.required=true;
    controls[key]=control;
    const wrapper=field(label,control);
    if(type==='checkbox')wrapper.className='inline-field';
    form.append(wrapper);
  }
  const submit=element('button',saveLabel,{type:'submit',class:'primary'});
  const message=notice();
  form.append(submit,message);
  const input=()=>Object.fromEntries(Object.entries(controls).map(([key,control])=>[key,
    control.type==='checkbox'?control.checked:control.type==='number'?control.valueAsNumber:control.value]));
  const fill=(values={})=>{
    form.reset();
    for(const [key,control] of Object.entries(controls)){
      if(!Object.hasOwn(values,key))continue;
      if(control.type==='checkbox')control.checked=Boolean(values[key]);
      else control.value=values[key]??'';
    }
  };
  form.onsubmit=event=>{
    event.preventDefault();
    void action(submit,message,async()=>onSave(input(),message));
  };
  return {form,controls,submit,message,fill,input};
}

export function mutation(label,operation,result,success){
  const control=button(label);
  control.onclick=()=>void action(control,result,async()=>{
    await operation();
    status(result,success,'success');
  });
  return control;
}

export const searchable=value=>String(value??'').toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d');
export const lines=value=>String(value??'').split('\n').map(line=>line.trim()).filter(Boolean);

export function recordList(list,rows,render,empty='Chưa có mục phù hợp.'){
  list.replaceChildren();
  if(!rows.length)list.append(element('p',empty,{class:'status'}));
  else for(const row of rows)list.append(render(row));
}
