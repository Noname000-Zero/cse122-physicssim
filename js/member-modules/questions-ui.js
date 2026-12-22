import { api } from '../api.js';
import { questionService, quickFeedback } from './questions.js';
import { editor, lines, mutation } from '../editor-ui.js';
import { block, button, element, field, link, notice, status } from '../ui.js';
const service=questionService(api);
export async function manageQuestions(root){
  const data=await service.teacher();
  root.append(link('Quay lại giao đề','./assignment-manager.html'));
  if(!data.lessons.length){root.append(element('p','Chưa có bài học để gắn câu hỏi.'));return;}
  const lessons=data.lessons.map(row=>[row.id,row.title]);
  let editing=null;
  const question=editor([
    ['lessonId','Bài học','select',{choices:lessons}],
    ['type','Loại câu','select',{choices:[['choice','Lựa chọn'],['numeric','Định lượng'],['free_response','Tự luận']]}],
    ['prompt','Câu hỏi','textarea',{required:true,max:300}],['explanation','Lời giải','textarea',{required:true,max:2000}],
    ['difficulty','Độ khó','select',{choices:[['easy','Dễ'],['medium','Vừa'],['hard','Khó']]}],
    ['choices','Lựa chọn (mỗi dòng một phương án)','textarea'],['correct','Số thứ tự đáp án đúng (bắt đầu từ 1)','number'],
    ['expected','Đáp số','number',{attrs:{step:'any'}}],['tolerance','Dung sai','number',{attrs:{min:0,step:'any'}}],['unit','Đơn vị','text'],
    ['rubric','Rubric (mỗi dòng: tiêu chí | điểm tối đa)','textarea'],['sourceRefs','Nguồn (mỗi dòng một nguồn)','textarea']
  ],'Lưu câu hỏi',async(values)=>{
    const choices=lines(values.choices).map((text,index)=>({id:'o'+index,text}));
    const rubric=lines(values.rubric).map(line=>{const split=line.lastIndexOf('|');return {criterion:split<0?'':line.slice(0,split).trim(),maxScore:split<0?NaN:Number(line.slice(split+1))};});
    await service.saveQuestion({...values,choices,correctChoiceId:'o'+(values.correct-1),rubric,sourceRefs:lines(values.sourceRefs)},editing?.id);location.reload();
  });
  const types={choice:['choices','correct'],numeric:['expected','tolerance','unit'],free_response:['rubric']};
  function sync(){
    for(const keys of Object.values(types))for(const key of keys){const node=question.controls[key];node.closest('label').hidden=true;node.disabled=true;}
    for(const key of types[question.controls.type.value]){const node=question.controls[key];node.closest('label').hidden=false;node.disabled=false;}
  }
  question.controls.type.onchange=sync;sync();
  function pick(row=null){
    editing=row;
    question.fill(row?{...row,choices:row.choices?.map(item=>item.text).join('\n'),correct:row.choices?.findIndex(item=>item.id===row.correctChoiceId)+1,rubric:row.rubric?.map(item=>item.criterion+' | '+item.maxScore).join('\n'),sourceRefs:row.sourceRefs?.join('\n')}:{lessonId:lessons[0][0],difficulty:'medium'});
    question.controls.type.disabled=Boolean(row);question.controls.lessonId.disabled=Boolean(row);sync();question.controls.prompt.focus();
  }
  const newQuestion=button('Câu mới');newQuestion.onclick=()=>pick();
  let cardId=null;
  const card=editor([['lessonId','Bài học của thẻ','select',{choices:lessons}],['front','Mặt trước','textarea',{required:true,max:300}],['back','Mặt sau','textarea',{required:true,max:300}],['sourceRefs','Nguồn của thẻ','textarea']], 'Lưu flashcard',async(values)=>{
    await service.saveFlashcard({...values,sourceRefs:lines(values.sourceRefs)},cardId);location.reload();
  });
  function pickCard(row=null){cardId=row?.id;card.fill(row?{...row,sourceRefs:row.sourceRefs?.join('\n')}:{lessonId:lessons[0][0]});card.controls.lessonId.disabled=Boolean(row);card.controls.front.focus();}
  const newCard=button('Thẻ mới');newCard.onclick=()=>pickCard();
  root.append(block('Quản lý câu hỏi',newQuestion,question.form),block('Quản lý flashcard',newCard,card.form));
  for(const [rows,isCard] of [[data.questions,false],[data.flashcards,true]]){
    const panel=block(isCard?'Flashcard':'Câu hỏi');
    for(const row of rows){
      const result=notice(), item=element('article','',{class:'record'});
      item.append(element('h3',isCard?row.front:row.prompt),element('p',isCard?row.back:row.explanation),element('p',row.status??'active'));
      if(row.status!=='archived'&&(isCard||types[row.type])){
        const edit=button('Sửa');edit.onclick=()=>isCard?pickCard(row):pick(row);
        item.append(edit,mutation('Lưu trữ',async()=>{
          if(!confirm('Lưu trữ học liệu này?'))return;
          await (isCard?service.archiveFlashcard(row.id):service.archiveQuestion(row.id));location.reload();
        },result,'Đã xử lý.'));
      }
      item.append(result);panel.append(item);
    }
    root.append(panel);
  }
}
export async function practiceBank(root){
  const data=await service.student();
  const cards=block('Flashcard'), quiz=block('Trắc nghiệm nhanh');
  const filter=element('select');filter.append(element('option','Mọi bài học',{value:''}),...data.lessons.map(row=>element('option',row.title,{value:row.id})));
  const visible=rows=>rows.filter(row=>!filter.value||row.lessonId===filter.value);
  function draw(){
    cards.replaceChildren(element('h2','Flashcard'));quiz.replaceChildren(element('h2','Trắc nghiệm nhanh'));
    const rows=visible(data.flashcards);
    if(!rows.length)cards.append(element('p','Chưa có thẻ phù hợp.'));
    for(const row of rows){
      const answer=element('p',row.back,{hidden:''}), flip=button('Lật thẻ');
      flip.setAttribute('aria-expanded','false');flip.onclick=()=>{answer.hidden=!answer.hidden;flip.setAttribute('aria-expanded',String(!answer.hidden));};
      cards.append(block(row.front,flip,answer));
    }
    const questions=visible(data.questions);
    if(!questions.length)quiz.append(element('p','Chưa có câu phù hợp.'));
    for(const row of questions){
      const answer=element(row.type==='choice'?'select':'input','',row.type==='numeric'?{type:'text',inputmode:'decimal'}:{});
      if(row.type==='choice')answer.append(element('option','Chọn đáp án',{value:''}),...row.choices.map(choice=>element('option',choice.text,{value:choice.id})));
      const result=notice(),check=button('Kiểm tra đáp án');check.onclick=()=>{
        if(!answer.value.trim()){status(result,'Hãy nhập đáp án.','error');return;}
        const correct=quickFeedback(row,answer.value);
        status(result,(correct?'Chính xác. ':'Chưa đúng. ')+row.explanation,correct?'success':'error');
      };
      quiz.append(block(row.prompt,field(row.unit?'Đáp số ('+row.unit+')':'Đáp án',answer),check,result));
    }
  }
  filter.onchange=draw;draw();root.append(block('Ôn theo bài',field('Lọc bài học',filter)),cards,quiz);
}
