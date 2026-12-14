import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../laboratorio/calculos.mjs';

const close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,'Esperado '+b+', obtido '+a);
const pi=Math.PI;

test('D1: secantes bilaterais e derivada de EX-C01-07',()=>{
  assert.equal(m.secant('square',1,.5).slope,2.5);
  assert.equal(m.secant('square',1,-.5).slope,1.5);
  const a=m.secant('square',1,0);
  assert.equal(a.tangent,2);
  assert.equal(a.slope,null);
});
test('D1: vértice de |x| e cúbica de EX-C01-08',()=>{
  assert.equal(m.secant('abs',0,.5).slope,1);
  assert.equal(m.secant('abs',0,-.5).slope,-1);
  assert.equal(m.secant('abs',0,0).tangent,null);
  close(m.secant('cube',2,.25).slope,(2*2.25**3-16)/.25);
  assert.equal(m.secant('cube',2,0).tangent,24);
});
test('D2: diferenciação em modo direto de C02, §3.8.1',()=>{
  const t=m.chain('loss',2);
  assert.deepEqual(t[2].slice(1,3),[5/4,3/16]);
  assert.deepEqual(t[3].slice(1,3),[1/16,3/32]);
  assert.equal(m.chain('loss',-2),null);
});
test('D2: composição polinomial, trigonométrica e atualização por gradiente',()=>{
  assert.deepEqual(m.chain('polynomial',1).at(-1).slice(1,3),[36,168]);
  close(m.chain('sine',pi/8).at(-1)[2],7*Math.SQRT2/8);
  close(m.chain('descent',0).at(-1)[2],1.4);
  close(m.chain('descent',1).at(-1)[2],.2);
  close(m.chain('descent',.01).at(-1)[1],.0139996);
});
test('D3: vértice, inflexão estacionária e ótimo na fronteira',()=>{
  const r=m.extrema('revenue',25);
  assert.deepEqual(r,{f:1250,d:0,dd:-4,type:'máximo absoluto'});
  assert.equal(m.extrema('inflection',0).type,'inflexão estacionária');
  assert.ok(m.extrema('inflection',-.1).dd<0 && m.extrema('inflection',.1).dd>0);
  assert.equal(m.extrema('boundary',3).f,3);
  assert.equal(m.extrema('boundary',3).d,-2);
  assert.equal(m.extrema('boundary',4),null);
});
test('D3: 0/0, 12/0 e ∞/∞ de C07',()=>{
  const a=m.limitSample('common',10);
  close(a.left,2/3,3e-6);close(a.right,2/3,3e-6);
  assert.equal(m.limits.common.d(1),2/3);
  const p=m.limitSample('pole',10);
  assert.ok(p.left>1e4 && p.right< -1e4);
  assert.equal(p.dLeft,undefined);
  assert.ok(m.limitSample('infinity',9).original<3e-8);
});
test('D4: raiz, tangente, resto e cota em EX-C08-17',()=>{
  const r=m.differential('root',4,.1);
  close(r.linear,2.025);
  close(r.exact,2.0248456731316584);
  close(r.error,-.0001543268683416);
  close(r.bound,.00015625);
  assert.ok(Math.abs(r.error)<=r.bound);
});
test('D4: log1p, erro com sinal e restrições',()=>{
  const r=m.differential('log',0,.02);
  close(r.error,-.000197372703820287);
  close(r.bound,.0002);
  assert.equal(m.differential('log',0,-1),null);
  assert.equal(m.differential('root',0,.1),null);
  assert.equal(m.differential('root',1,-1).bound,null);
  close(m.differential('square',2,.1).change,1.23);
});
test('I1: quadrados com duas amostras e percurso invertido',()=>{
  assert.equal(m.riemann('square',0,1,2,'start').sum,1/8);
  assert.equal(m.riemann('square',0,1,2,'end').sum,5/8);
  close(m.riemann('square',0,1,2,'middle').sum,5/16);
  close(m.riemann('square',0,1,2,'start').exact,1/3);
  close(m.riemann('square',1,0,2,'start').sum,-5/8);
  close(m.riemann('square',1,0,2,'start').exact,-1/3);
  assert.equal(m.riemann('square',1,1,2,'middle').sum,0);
  assert.equal(m.riemann('square',0,1,0,'middle'),null);
});
test('I1: família de primitivas e acumulação com salto',()=>{
  assert.deepEqual(m.accumulate('linear',0,2,3),{value:7,derivative:4});
  assert.deepEqual(m.accumulate('jump',0,1),{value:2,derivative:null});
  assert.deepEqual(m.accumulate('jump',0,1.5),{value:1.5,derivative:-1});
});
test('I2: área e orientação, EX-C11-01 e PA-055/PA-056',()=>{
  assert.equal(m.area('identity',-1,1).integral,0);
  assert.equal(m.area('identity',-1,1).geometric,1);
  const l=m.area('line',-3,1);
  close(l.integral,-16);close(l.geometric,116/5);
  assert.deepEqual(l.pieces.map(p=>p.top),['g','f']);
  for(const key of ['pa55','pa56']){
    close(m.area(key,0,3).geometric,4.5);
    close(m.area(key,3,0).integral,-4.5);
    close(m.area(key,3,0).geometric,4.5);
  }
});
test('I3: substituição, retorno em u e mudança de orientação',()=>{
  const a=m.integralMethod('substitute',0,2);
  assert.deepEqual(a.transformed,[1,5]);
  close(a.exact,78);close(a.approx,78,1e-5);
  const b=m.integralMethod('reverse',-1,2);
  assert.deepEqual(b.transformed,[1,4]);
  close(b.exact,Math.sin(4)-Math.sin(1));
  close(m.integralMethod('reverse',2,-1).exact,-b.exact);
});
test('I3: partes e frações parciais, identidade e polos',()=>{
  const a=m.integralMethod('parts',0,1);
  close(a.exact,1-2/Math.E);close(a.exact,a.approx);
  const b=m.integralMethod('fractions',2,3);
  close(b.f,b.df);
  close(b.exact,Math.log(8/5)/3);
  assert.equal(m.integralMethod('fractions',-3,0),null);
  assert.equal(m.integralMethod('fractions',1,3),null);
  const r=m.integralMethod('repeated',1,3);
  close(r.exact,3*Math.log(2)-.25);
  close(r.f,r.df);
});
test('I4: retas e arco Bézier de EX-C15-09',()=>{
  close(m.arc('line',8).length,3*Math.sqrt(5));
  close(m.arc('chapterLine',3).length,Math.sqrt(5));
  const a=m.arc('bezier',16);
  close(a.length,459.07139034759643);
  close(a.exact,459.1174298785276);
  assert.ok(m.arc('bezier',4).length<a.length);
});
const model=(id,n=16,panels=24)=>m.revolution({...m.revolutionPresets[id],n,panels,section:.5});
test('I4: cilindro do plano, cone de C16 e área de C17',()=>{
  close(model('cylinder').volume,18*pi);
  close(model('cylinder').lateral,12*pi);
  close(model('cylinder').midpoint,18*pi);
  close(model('cylinder').sliceArea,9*pi);
  close(model('coneVolume').volume,18*pi);
  close(model('coneArea').lateral,15*pi);
  close(model('frustum').lateral,8*pi*Math.sqrt(5));
  close(model('frustum').caps,10*pi);
});
test('I4: bucha em cm, convergência da malha e raios inválidos',()=>{
  const b=model('bushing');
  close(b.volume,128*pi/3);
  close(b.lateral+b.caps,(5*Math.sqrt(65)+27)*pi);
  const s=model('mesh',8,8);
  close(s.mesh,61.22934917841435);
  const error=n=>1-model('mesh',8,n).mesh/(20*pi);
  assert.ok(error(40)>.001 && error(41)<.001);
  assert.equal(m.revolution({...m.revolutionPresets.bushing,hole:3,n:8,panels:16,section:.5}),null);
  assert.equal(m.revolution({...m.revolutionPresets.cylinder,L:0,n:8,panels:16,section:.5}),null);
});
