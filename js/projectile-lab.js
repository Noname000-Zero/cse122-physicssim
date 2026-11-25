import { evaluate, positionAt } from './physics.js';

export const engineVersion = 'projectile-v1';
export const series = [
  { label: 'A', color: '#157669', dash: '' },
  { label: 'B', color: '#974722', dash: '7 5' }
];

export function experiment(input, version = engineVersion) {
  if (version !== engineVersion) throw Error('Phiên bản engine này chưa được hỗ trợ để phát lại. Bản lưu vẫn được giữ.');
  const params = Object.fromEntries(['speed','angleDeg','initialHeight','g'].map(key=>[key,input?.[key]]));
  const model = evaluate(version,params);
  const result = {range:model.range,maxHeight:model.maxHeight,timeOfFlight:model.timeOfFlight};
  const peak = Math.min(model.timeOfFlight, model.vy / model.g);
  const at = time => {
    const point = positionAt(model,time);
    return {...point, z:0, landed:time >= model.timeOfFlight, acceleration:{x:0,y:-model.g,z:0}};
  };
  const path=Array.from({length:81},(_,index)=>at(index === 80 ? model.timeOfFlight : index*model.timeOfFlight/80));
  const milestones=[
    {name:'Đỉnh', time:peak, point:at(peak)},
    {name:'Chạm đất', time:model.timeOfFlight, point:at(model.timeOfFlight)}
  ];
  return {params, engineVersion:version, result, path, milestones, at};
}
export function laboratory(inputs) {
  const runs=inputs.map(({params,engineVersion:version},i)=>({...experiment(params,version),...series[i]}));
  const extent={
    x:Math.max(1,...runs.map(r=>r.result.range)),
    y:Math.max(1,...runs.map(r=>r.result.maxHeight)),
    time:Math.max(...runs.map(r=>r.result.timeOfFlight))
  };
  return {runs,extent,frame(time){return runs.map(run=>({...run.at(time),label:run.label}));}};
}
export function snapshot(input,version = engineVersion) {
  const {params, result, engineVersion:versionUsed} = experiment(input,version);
  return {paramsSnapshot:params, result, engineVersion:versionUsed};
}

