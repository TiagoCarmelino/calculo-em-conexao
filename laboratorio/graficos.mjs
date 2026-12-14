import {points} from './calculos.mjs';
export const colors = { curve:'#185985', green:'#08796a', orange:'#a65120', plum:'#7a4b94', axis:'#526e7b' };
const format = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 8});
const scientific = new Intl.NumberFormat('pt-BR', {notation:'scientific', maximumFractionDigits: 5});
export function num(x) {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  if (!Number.isFinite(x)) return x > 0 ? '+∞' : '−∞';
  const a = Math.abs(x);
  return (a > 0 && a < 1e-7 || a >= 1e7 ? scientific : format).format(Object.is(x,-0) ? 0 : x).replaceAll('-', '−');
}
export function trace(f,a,b,n=160) {
  return points(a,b,n).map(x => [x,f(x)]);
}
export function bounds(a,b,pad=.1) {
  const lo = Math.min(a,b), hi = Math.max(a,b);
  const d = hi-lo || 1;
  return [lo-d*pad,hi+d*pad];
}
function prepare(canvas) {
  const box = canvas.getBoundingClientRect();
  const ratio = Math.min(2,window.devicePixelRatio || 1);
  const w = Math.max(220,box.width), h = Math.max(170,box.height);
  const width = Math.round(w*ratio), height = Math.round(h*ratio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  return {ctx,w,h};
}
function ticks(a,b,count=6) {
  const target = (b-a)/count;
  const mag = 10**Math.floor(Math.log10(target));
  const step = [1,2,2.5,5,10].map(x=>x*mag).find(x=>x>=target);
  const n = Math.ceil((a-step*1e-8)/step), max = Math.floor((b+step*1e-8)/step);
  return Array.from({length:Math.max(0,max-n+1)},(_,i)=>Number(((i+n)*step).toPrecision(12)));
}
export function plot(canvas, graph) {
  const {ctx,w,h} = prepare(canvas);
  const {x, lines=[], regions=[], dots=[], vlines=[], xLabel='x', yLabel='y'} = graph;
  const ys = [...lines.flatMap(l=>l.xy.map(p=>p[1])),...regions.flatMap(r=>r.xy.map(p=>p[1])),...dots.map(p=>p.y)].filter(Number.isFinite);
  const [ya,yb] = graph.y ?? bounds(Math.min(0,...ys),Math.max(0,...ys),.09);
  ctx.font = '12px system-ui';
  const labels = ticks(ya,yb);
  const left = Math.max(42,...labels.map(v=>ctx.measureText(num(v)).width+13));
  const right = w-13, top = 23, bottom = h-38;
  const xp = a => left+(a-x[0])*(right-left)/(x[1]-x[0]);
  const yp = b => bottom-(b-ya)*(bottom-top)/(yb-ya);
  function path(poly,color,fill,width=1,dash=[]) {
    ctx.beginPath();
    let connected=false;
    for (const [x,y] of poly) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) { connected=false; continue; }
      if (connected) ctx.lineTo(xp(x),yp(y)); else ctx.moveTo(xp(x),yp(y));
      connected=true;
    }
    if (fill) { ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); }
    if (color) { ctx.strokeStyle=color; ctx.lineWidth=width; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); }
  }
  ctx.fillStyle='#425d69';
  ctx.textAlign='right';
  for (const v of labels) {
    path([[x[0],v],[x[1],v]],v===0 ? '#839aa3' : '#e1ebea');
    ctx.fillText(num(v),left-7,yp(v)+4);
  }
  ctx.textAlign='center';
  for (const v of ticks(x[0],x[1],w<400?4:6)) {
    path([[v,ya],[v,yb]],v===0 ? '#839aa3' : '#e1ebea');
    ctx.fillText(num(v),xp(v),bottom+15);
  }
  ctx.fillText(xLabel,(left+right)/2,h-6);
  ctx.textAlign='left'; ctx.fillText(yLabel,left,15);
  ctx.save();
  ctx.beginPath(); ctx.rect(left,top,right-left,bottom-top); ctx.clip();
  for (const r of regions) path(r.xy,r.stroke,r.fill,r.width);
  for (const v of vlines) path([[v,ya],[v,yb]],colors.axis,null,1.1,[3,5]);
  for (const l of lines) path(l.xy,l.color,null,l.width ?? 2.4,l.dash ?? []);
  for (const dot of dots) {
    if (!Number.isFinite(dot.y)) continue;
    ctx.beginPath(); ctx.arc(xp(dot.x),yp(dot.y),dot.open?5:4,0,Math.PI*2);
    ctx.fillStyle=dot.open?'#f9fcfb':dot.color ?? colors.axis;
    ctx.fill(); ctx.strokeStyle=dot.color ?? colors.axis; ctx.lineWidth=1.7; ctx.stroke();
  }
  ctx.restore();
  for (const dot of dots) {
    if (!dot.label || !Number.isFinite(dot.y) || dot.y<ya || dot.y>yb) continue;
    ctx.fillStyle=dot.color ?? colors.axis;
    ctx.textAlign=dot.align==='left'?'right':'left';
    ctx.fillText(dot.label,Math.max(left+10,Math.min(right-6,xp(dot.x)+(dot.align==='left'?-7:7))),Math.max(top+13,Math.min(bottom-6,yp(dot.y)-8)));
  }
}

export function solid(canvas, state, model) {
  const {ctx,w,h} = prepare(canvas);
  if (!model) return;
  const yaw = state.yaw*Math.PI/180, pitch = state.pitch*Math.PI/180;
  const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
  const vertical = state.axis === 'vertical';
  const project = ([u,y,z]) => {
    const x=u-state.L/2, horizontal=cy*x+sy*z, depth=cy*z-sy*x;
    const screenY=cp*y-sp*depth;
    return vertical ? [screenY,-horizontal,sp*y+cp*depth] : [horizontal,screenY,sp*y+cp*depth];
  };
  const circle = (u,r,j) => [u,r*Math.cos(j*2*Math.PI/state.panels),r*Math.sin(j*2*Math.PI/state.panels)];
  const faces=[];
  function face(corners, color) {
    const ps=corners.map(project);
    faces.push({ps,color,z:ps.reduce((a,p)=>a+p[2],0)/ps.length});
  }
  const steps = Math.min(8,state.n);
  for (let j=0; j<state.panels; j++) {
    const shade = Math.round(14*Math.cos((j+.5)*2*Math.PI/state.panels+yaw));
    for (let i=0; i<steps; i++) {
      const lo=i/steps, hi=(i+1)/steps;
      face([circle(state.L*lo,model.radius(lo),j),circle(state.L*hi,model.radius(hi),j),
        circle(state.L*hi,model.radius(hi),j+1),circle(state.L*lo,model.radius(lo),j+1)],
      'hsl(168 46% '+(48+shade)+'%)');
      if (state.hole > 0) face([circle(state.L*lo,state.hole,j),circle(state.L*hi,state.hole,j),
        circle(state.L*hi,state.hole,j+1),circle(state.L*lo,state.hole,j+1)],'hsl(201 36% '+(38+shade/2)+'%)');
    }
    for (const t of [0,1]) {
      const u=state.L*t, r=model.radius(t);
      face([circle(u,r,j),circle(u,r,j+1),circle(u,state.hole,j+1),circle(u,state.hole,j)],
        state.caps?'#a3d6c9':'#d8ece6');
    }
  }
  const frame = Math.hypot(state.L/2,Math.max(state.r0,state.r1));
  const scale = .42*Math.min(w,h)/frame;
  function draw(ps, fill, stroke) {
    ctx.beginPath();
    ps.forEach(([x,y],i)=>(i?ctx.lineTo(w/2+x*scale,h/2-y*scale):ctx.moveTo(w/2+x*scale,h/2-y*scale)));
    if (fill) { ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=.75; ctx.stroke(); }
  }
  faces.sort((a,b)=>a.z-b.z);
  if (state.view === 'solid') {
    for (const f of faces) draw(f.ps,f.color,'#164c4c54');
  }
  if (state.view === 'slice') {
    const u = state.L*state.section, r = model.radius(state.section);
    for (let j=0; j<state.panels; j++) {
      draw([circle(u,r,j),circle(u,r,j+1),circle(u,state.hole,j+1),circle(u,state.hole,j)].map(project),'#e89b517d','#98501f');
    }
    for (const t of [0,1]) {
      draw(points(0,state.panels,state.panels).map(j=>project(circle(t*state.L,model.radius(t),j))),null,'#1b665f87');
    }
    for (let j=0; j<state.panels; j+=Math.ceil(state.panels/12)) {
      draw([project(circle(0,state.r0,j)),project(circle(state.L,state.r1,j))],null,'#1b665f59');
    }
  }
  ctx.setLineDash([4,4]);
  draw([project([-frame*.15,0,0]),project([state.L+frame*.15,0,0])],null,'#224b5f');
  ctx.setLineDash([]);
  ctx.fillStyle='#345663'; ctx.font='12px system-ui'; ctx.fillText('Eixo '+(vertical?'y':'x'),13,h-13);
}
