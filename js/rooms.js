import { evaluate, PhysicsError } from './physics.js';

export const labRooms={};
const forceFields=[
  ['mass','Khối lượng (kg)',2,.1,20,.1],
  ['appliedForce','Lực kéo sang phải (N)',10,0,150,.1],
  ['muS','Hệ số ma sát nghỉ',.35,0,1,.01],
  ['muK','Hệ số ma sát trượt',.2,0,1,.01],
  ['initialSpeed','Vận tốc ban đầu sang phải (m/s)',0,0,5,.1]
];

labRooms.force={
  key:'force',simulationId:'sim-forces',sampleLesson:'l2',engineVersion:'horizontal-motion-v2',
  title:'Lực và chuyển động',discipline:'Cơ học · Newton',
  goal:'Tìm ngưỡng lực để khối vật bắt đầu trượt và quan sát hợp lực làm đổi vận tốc.',
  assumption:'Vật trên mặt phẳng ngang, lực kéo không đổi hướng sang phải, g = 9,8 m/s². Hệ số ma sát nghỉ phải lớn hơn hoặc bằng hệ số ma sát trượt.',
  prompt:'Nếu lực kéo chưa thắng ma sát nghỉ cực đại, bạn dự đoán vật có dịch chuyển không?',
  fields:forceFields,steps:12,stepLabel:'Thời điểm mô phỏng',startStep:0,
  inputAt:(values,step)=>({...values,g:9.8,time:step/4}),
  stepText:step=>String(step/4).replace('.',',')+' s',
  metrics:[
    ['state','Trạng thái',''],['pull','Lực kéo','N'],['normal','Phản lực','N'],
    ['frictionMagnitude','Ma sát','N'],['netForce','Hợp lực theo x','N'],['ax','Gia tốc','m/s²'],
    ['speed','Vận tốc theo x','m/s'],['position','Vị trí','m']
  ],
  graph:{x:'t (s)',y:'vₓ (m/s)',sample:(values,step)=>({x:step/4,y:evaluate('horizontal-motion-v2',{...values,g:9.8,time:step/4}).speed})}
};

const circuitGraph={
  x:'U nguồn (V)',y:'I (A)',steps:24,
  sample:(params,voltage)=>({x:voltage,y:evaluate('dc-single-v1',{...params,voltage}).current}),
  current:(params,frame)=>({x:params.voltage,y:frame.current})
};
labRooms.ohm={
  key:'ohm',simulationId:'sim-ohm',sampleLesson:'l5',engineVersion:'dc-single-v1',
  title:'Mạch điện một điện trở',discipline:'Điện học · Ohm',
  goal:'Đo dòng điện và hiệu điện thế, rồi kiểm tra I = U/R khi mạch kín.',
  assumption:'Nguồn DC, dây dẫn, công tắc và đồng hồ lý tưởng. Ampe kế nối tiếp, vôn kế song song với điện trở. Mũi tên chỉ chiều dòng điện quy ước.',
  prompt:'Khi giữ điện áp và tăng điện trở gấp đôi, dòng điện và công suất thay đổi ra sao?',
  fields:[['voltage','Điện áp nguồn (V)',12,0,24,.1],['resistance','Điện trở (Ω)',6,1,100,.1],['closed','Đóng công tắc',true]],
  steps:2,stepLabel:'Bước đọc sơ đồ mạch',startStep:2,
  inputAt:values=>values,
  stepText:step=>['Nguồn và công tắc','Nhánh nối tiếp · A','Nhánh song song · V'][step],
  metrics:[['closed','Mạch kín',''],['voltage','Điện áp nguồn','V'],['current','Ampe kế','A'],
    ['resistorVoltage','Vôn kế','V'],['power','Công suất trên điện trở','W']],
  graph:circuitGraph,
  graphs:[
    ['I theo điện áp nguồn',circuitGraph],
    ['I theo điện trở',{
      x:'R (Ω)',y:'I (A)',steps:99,
      sample:(params,i)=>({x:i+1,y:evaluate('dc-single-v1',{...params,resistance:i+1}).current}),
      current:(params,frame)=>({x:params.resistance,y:frame.current})
    }]
  ]
};

labRooms.optics={
  key:'optics',simulationId:'sim-refraction',sampleLesson:'l7',engineVersion:'refraction-v1',
  title:'Khúc xạ và phản xạ toàn phần',discipline:'Quang học · Snell',
  goal:'Đo góc từ pháp tuyến, so sánh đường tia qua hai môi trường và tìm góc giới hạn.',
  assumption:'Hai môi trường đồng nhất, mặt phân cách phẳng. Nét tia chỉ đường truyền; mức sáng mang tính minh họa. Các góc đo từ pháp tuyến.',
  prompt:'Khi ánh sáng đi từ môi trường có chiết suất lớn sang nhỏ, điều gì xảy ra khi tăng góc tới qua góc giới hạn?',
  fields:[['n1','Chiết suất n₁',1,1,2.5,.01],['n2','Chiết suất n₂',1.5,1,2.5,.01],['incidenceDeg','Góc tới từ pháp tuyến (°)',30,0,89,.01]],
  steps:4,stepLabel:'Bước phân tích tia',startStep:0,
  inputAt:values=>values,
  stepText:step=>['Tia tới','Dựng pháp tuyến','Đo góc tới và phản xạ','Xác định tia khúc xạ','Đối chiếu kết quả'][step],
  metrics:[['incidenceDeg','Góc tới','°'],['reflectedDeg','Góc phản xạ','°'],
    ['refractionDeg','Góc khúc xạ','°'],['criticalDeg','Góc giới hạn','°'],['totalInternalReflection','Phản xạ toàn phần','']],
  graph:{x:'Góc tới (°)',y:'Góc khúc xạ (°)',steps:89,
    sample:(params,incidenceDeg)=>({x:incidenceDeg,y:evaluate('refraction-v1',{...params,incidenceDeg}).refractionDeg}),
    current:(params,frame)=>({x:params.incidenceDeg,y:frame.refractionDeg})}
};

labRooms.heat={
  key:'heat',simulationId:'sim-heat',sampleLesson:'l4',engineVersion:'calorimetry-v1',
  title:'Nhiệt lượng và nhiệt dung',discipline:'Nhiệt học · Nhiệt lượng kế',
  goal:'Đo độ tăng nhiệt khi cấp một lượng nhiệt đã biết và so sánh với Q = mcΔT.',
  assumption:'Nhiệt dung riêng không đổi, không thất thoát nhiệt, không chuyển pha. Thanh trượt biểu diễn phần nhiệt lượng đã cấp. Phạm vi thực hành đến 95 °C.',
  prompt:'Nếu giữ nhiệt lượng và nhiệt dung riêng, việc tăng gấp đôi khối lượng ảnh hưởng thế nào đến độ tăng nhiệt?',
  fields:[['mass','Khối lượng (kg)',.5,.1,5,.01],['specificHeat','Nhiệt dung riêng (J/(kg·K))',4180,100,5000,1],
    ['heat','Ngân sách nhiệt lượng (J)',20900,0,50000,1],['initialTemperature','Nhiệt độ ban đầu (°C)',20,0,80,.1]],
  steps:20,stepLabel:'Phần nhiệt lượng đã cấp',startStep:0,
  inputAt:(values,step)=>({...values,heat:values.heat*step/20}),
  stepText:step=>step*5+'% nhiệt lượng',
  metrics:[['heat','Nhiệt lượng đã cấp','J'],['initialTemperature','Nhiệt độ ban đầu','°C'],
    ['deltaTemperature','Độ tăng nhiệt','K'],['finalTemperature','Nhiệt độ hiện tại','°C']],
  graph:{x:'Q đã cấp (J)',y:'T (°C)',sample:(values,step)=>{
    const heat=values.heat*step/20;
    return {x:heat,y:evaluate('calorimetry-v1',{...values,heat}).finalTemperature};
  }}
};

export function labBySimulation(id){
  return Object.values(labRooms).find(room=>room.simulationId===id);
}

export function roomUrl(key,lessonId){
  const query=new URLSearchParams({lab:key,...(lessonId?{lesson:lessonId}:{demo:'1'})});
  return './simulation.html?'+query;
}

export function roomInputs(room, input){
  const params={};
  for(const [key,,initial,min,max] of room.fields){
    const value=input===undefined?initial:input?.[key];
    if(typeof initial==='boolean' ? typeof value!=='boolean' : !Number.isFinite(value)||value<min||value>max)
      throw new PhysicsError('LAB_PARAMETERS');
    params[key]=value;
  }
  return params;
}

export function roomFrame(room,input,step){
  if(!Number.isInteger(step)||step<0||step>room.steps)throw new PhysicsError('LAB_STEP');
  const params=roomInputs(room,input);
  return evaluate(room.engineVersion,room.inputAt(params,step));
}

export const forceStateNames={
  rest:'Đứng yên · ma sát nghỉ',
  sliding:'Đang trượt sang phải',
  start:'Bắt đầu trượt sang phải',
  stopped:'Đã dừng · ma sát nghỉ'
};

export function fbdUrl(values,step){
  const query=new URLSearchParams({lab:'force',step:String(step)});
  for(const [key] of forceFields)query.set(key,String(values[key]));
  return './practice.html?'+query;
}
