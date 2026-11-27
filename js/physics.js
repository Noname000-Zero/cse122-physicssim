const radians = Math.PI / 180;
export class PhysicsError extends Error {
  constructor(code) { super(code); this.code = code; }
}
function limit(value, min, max, code) {
  if (!Number.isFinite(value) || value < min || value > max) throw new PhysicsError(code);
}
export function projectile(input) {
  const { speed, angleDeg, initialHeight, g } = input;
  limit(speed, 0, 50, 'VALIDATION_SPEED');
  limit(angleDeg, 0, 90, 'VALIDATION_ANGLE');
  limit(initialHeight, 0, 20, 'VALIDATION_HEIGHT');
  limit(g, 1, 20, 'VALIDATION_GRAVITY_POSITIVE');
  const vx = angleDeg === 90 ? 0 : speed * Math.cos(angleDeg * radians);
  const vy = speed * Math.sin(angleDeg * radians);
  const timeOfFlight = (vy + Math.sqrt(vy * vy + 2 * g * initialHeight)) / g;
  return { range: vx * timeOfFlight, maxHeight: initialHeight + vy * vy / (2 * g),
    timeOfFlight, vx, vy, initialHeight, g };
}
export function positionAt(model, seconds) {
  if (!Number.isFinite(seconds)) throw new PhysicsError('VALIDATION_TIME');
  const t = Math.max(0, Math.min(seconds, model.timeOfFlight));
  return { t, x: model.vx * t, y: Math.max(0, model.initialHeight + model.vy * t - model.g * t * t / 2),
    vx: model.vx, vy: model.vy - model.g * t };
}
function forces({ mass, g, appliedForce, muK, scenario }) {
  limit(mass, 0.01, 100, 'VALIDATION_MASS_POSITIVE');
  limit(g, 1, 20, 'VALIDATION_GRAVITY_POSITIVE');
  limit(appliedForce, 0, 1000, 'VALIDATION_FORCE');
  limit(muK, 0, 1, 'VALIDATION_FRICTION');
  if (scenario !== 'sliding_right') throw new PhysicsError('VALIDATION_SCENARIO');
  const normal = mass * g;
  const frictionMagnitude = muK * normal;
  return { normal, frictionMagnitude, ax: (appliedForce - frictionMagnitude) / mass };
}
function ohm({ voltage, resistance }) {
  limit(voltage, 0, 24, 'VALIDATION_VOLTAGE');
  limit(resistance, 1, 100, 'VALIDATION_RESISTANCE_POSITIVE');
  const current = voltage / resistance;
  return { current, power: voltage * current };
}
function refract({ n1, n2, incidenceDeg }) {
  limit(n1, 1, 2.5, 'VALIDATION_REFRACTIVE_INDEX');
  limit(n2, 1, 2.5, 'VALIDATION_REFRACTIVE_INDEX');
  limit(incidenceDeg, 0, 89, 'VALIDATION_ANGLE');
  const sine = n1 / n2 * Math.sin(incidenceDeg * radians);
  const totalInternalReflection = sine > 1 + 1e-12;
  return { incidenceDeg, reflectedDeg:incidenceDeg, totalInternalReflection, refractionDeg: totalInternalReflection ? null : Math.asin(Math.min(sine, 1)) / radians,
    criticalDeg: n1 > n2 ? Math.asin(n2 / n1) / radians : null };
}
function heat({ mass, specificHeat, heat, initialTemperature }) {
  limit(mass, 0.1, 5, 'VALIDATION_MASS_POSITIVE');
  limit(specificHeat, 100, 5000, 'VALIDATION_SPECIFIC_HEAT');
  limit(heat, 0, 50000, 'VALIDATION_HEAT');
  limit(initialTemperature, 0, 80, 'VALIDATION_TEMPERATURE');
  const deltaTemperature = heat / (mass * specificHeat);
  const finalTemperature = initialTemperature + deltaTemperature;
  if (finalTemperature > 95) throw new PhysicsError('MODEL_TEMPERATURE_LIMIT');
  return { heat, initialTemperature, deltaTemperature, finalTemperature };
}
export function horizontalMotion({mass,g,appliedForce,muS,muK,initialSpeed,time}) {
  limit(muS,0,1,'VALIDATION_FRICTION');
  limit(initialSpeed,0,5,'VALIDATION_SPEED');
  limit(time,0,3,'VALIDATION_TIME');
  if(muS<muK)throw new PhysicsError('FRICTION_ORDER');
  // The legacy engine already validates inputs and gives the rightward sliding acceleration.
  const sliding=forces({mass,g,appliedForce,muK,scenario:'sliding_right'});
  const canStart=appliedForce>muS*sliding.normal;
  const moves=initialSpeed>0||canStart;
  const stopTime=sliding.ax<0 ? initialSpeed/-sliding.ax : Infinity;
  const elapsed=moves?Math.min(time,stopTime):0;
  const position=(initialSpeed+.5*sliding.ax*elapsed)*elapsed;
  const speed=!moves||time>=stopTime?0:Math.max(0,initialSpeed+sliding.ax*elapsed);
  const state=!moves?'rest':time>=stopTime?'stopped':speed===0?'start':'sliding';
  const kinetic=state==='start'||state==='sliding';
  const frictionMagnitude=kinetic?sliding.frictionMagnitude:appliedForce;
  const netForce=kinetic?appliedForce-frictionMagnitude:0;
  return {state,kinetic,normal:sliding.normal,weight:sliding.normal,pull:appliedForce,
    frictionMagnitude,netForce,ax:netForce/mass,speed,position,time};
}

function dcSingle(input) {
  const {voltage,resistance,closed}=input;
  const powered=ohm({voltage,resistance});
  if(typeof closed!=='boolean')throw new PhysicsError('VALIDATION_SWITCH');
  return {voltage,resistance,closed,current:closed?powered.current:0,
    resistorVoltage:closed?voltage:0,power:closed?powered.power:0};
}

const engines = new Map([['dc-single-v1', dcSingle], ['horizontal-motion-v2', horizontalMotion],['projectile-v1', projectile], ['forces-horizontal-v1', forces], ['ohm-v1', ohm],
  ['refraction-v1', refract], ['calorimetry-v1', heat]]);
export function evaluate(engine, input) {
  const fn = engines.get(engine);
  if (!fn) throw new PhysicsError('UNKNOWN_ENGINE');
  return fn(input);
}

