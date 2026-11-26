export const throwerPreset = Object.freeze({
  id:'thrower-v1', lead:-1.1, initialHeight:1.65, speed:8, angleDeg:38
});

// Metres in the same x–y plane as the engine. Wrist remains behind the held ball.
const grip=[.085,.02,0];
const upper=.33, lower=.36;
const keys=[
  [-1.1,-.54,1.39,-.41,1.12],
  [-.66,-.62,1.42,-.96,1.56],
  [-.08,-.50,1.43,-.28,1.47],
  [0,-.48,1.43,0,1.65],
  [.20,-.44,1.38,-.09,1.40],
  [.48,-.46,1.37,-.16,1.15]
];

export function hasThrower(scene,params) {
  return scene===throwerPreset.id && params?.initialHeight===throwerPreset.initialHeight;
}

function elbowFor(shoulder,wrist) {
  const dx=wrist[0]-shoulder[0],dy=wrist[1]-shoulder[1],d=Math.hypot(dx,dy);
  const along=(upper*upper-lower*lower+d*d)/(2*d);
  const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
  return [shoulder[0]+(along*dx+bend*dy)/d,shoulder[1]+(along*dy-bend*dx)/d,0];
}

export function throwPose(time, launch={vx:0,vy:0}) {
  const next=keys.findIndex(row=>row[0]>time);
  const last=keys.length-1;
  const a=keys[next<0?last:Math.max(0,next-1)],b=keys[next<0?last:next];
  const fraction=a===b?0:(time-a[0])/(b[0]-a[0]);
  const mix=fraction*fraction*(3-2*fraction);
  const blend=index=>a[index]+(b[index]-a[index])*mix;
  const shoulder=[blend(1),blend(2),0];
  const releaseTangent=time<0 && b[0]===0 ? (fraction**3-fraction**2)*(b[0]-a[0]) : 0;
  const anchor=[blend(3)+releaseTangent*Math.min(8,launch.vx),blend(4)+releaseTangent*Math.min(6.5,launch.vy),0];
  const wrist=anchor.map((value,index)=>value-grip[index]);
  const phase=time<-.66?'Chuẩn bị':time<0?'Đưa tay':time<.08?'Thả bóng':'Kết thúc động tác';
  return {shoulder,elbow:elbowFor(shoulder,wrist),wrist,held:time<0?anchor:null,phase};
}
