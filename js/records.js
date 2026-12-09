import { AppError } from './store.js';

export function reject(message,code='VALIDATION'){throw new AppError(code,message);}

export function cleanText(value,label,min,max){
  const text=typeof value==='string'?value.trim():'';
  if(text.length<min||text.length>max)reject(label+' cần '+min+'–'+max+' ký tự.');
  return text;
}

export function findRow(rows,id,label){
  const row=rows.find(item=>item.id===id);
  if(!row)reject('Không tìm thấy '+label+'.','NOT_FOUND');
  return row;
}

export const stamp=()=>new Date().toISOString();

export function appendRow(rows,values){
  const row={id:crypto.randomUUID(),...values,createdAt:stamp(),updatedAt:stamp()};
  rows.push(row);
  return row;
}

export function updateRow(row,values){
  Object.assign(row,values,{updatedAt:stamp()});
  return row;
}

export function safeRefs(text){
  if(!Array.isArray(text)||text.length>12)reject('Tối đa 12 nguồn tham khảo.');
  return text.map(value=>{
    const source=cleanText(value,'Nguồn',2,350);
    if(/^PHY\d{2}$/i.test(source))return source;
    try{
      const url=new URL(source);
      if(['https:','http:'].includes(url.protocol)&&!url.username&&!url.password)return url.href;
    }catch{}
    reject('Nguồn phải là mã PHY hoặc URL HTTP(S) hợp lệ.');
  });
}

export function notify(db,userId,message,target){
  return appendRow(db.notifications,{userId,message,target,read:false});
}
