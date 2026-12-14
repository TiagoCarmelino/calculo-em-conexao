import {modules} from './experimentos.mjs';
import {num, plot, solid} from './graficos.mjs';

const host=document.querySelector('#modulo');
const menu=document.querySelector('#navegacao');
const saved={};
let active, current, state, fields, frame=0, drag=null;
const add=(tag,content='',className='')=>{
  const e=document.createElement(tag);
  if(content) e.textContent=content;
  if(className) e.className=className;
  return e;
};
const groups=[
  ['Derivadas e diferenciais',['d1','d2','d3','d4']],
  ['Integrais e aplicações',['i1','i2','i3','i4']]
];
for(const [name,ids] of groups){
  const list=add('ul');
  menu.append(add('h2',name),list);
  for(const id of ids){
    const anchor=add('a');anchor.href='#'+id;anchor.dataset.module=id;
    anchor.append(add('span',id.toUpperCase(),'code'),add('span',modules[id].title));
    const li=add('li');li.append(anchor);list.append(li);
  }
}

function createPanel(){
  host.innerHTML='<article class="module"><header class="module-head"><p class="tag" id="capitulos"></p><h2 id="titulo"></h2>'+
    '<p id="pergunta"></p></header><div class="module-body"><div><figure class="plot"><canvas id="visualizacao" role="img" '+
    'aria-label="Visualização do experimento" aria-describedby="contexto" width="650" height="435">Consulte a tabela de valores do experimento.</canvas>'+
    '<figcaption><ul class="legend" id="legenda"></ul></figcaption></figure><p id="contexto" class="concept"></p>'+
    '<p id="fonte" class="reference"></p></div><form id="controles" aria-label="Parâmetros do experimento" class="controls"></form></div>'+
    '<section class="resultados" aria-labelledby="resultado-titulo"><h3 id="resultado-titulo">Resultados</h3><dl class="metrics" id="medidas"></dl>'+
    '<details class="details" id="dados"><summary id="dados-titulo"></summary><div class="table-wrap"><table id="tabela"></table></div></details>'+
    '<span class="visually-hidden" id="anuncio" aria-live="polite"></span></section></article>';
  fields=Object.fromEntries([...host.querySelectorAll('[id]')].map(e=>[e.id,e]));
  fields.titulo.textContent=active.toUpperCase()+' — '+current.title;
  fields.capitulos.textContent='Volume revisado · '+current.chapters;
  fields.pergunta.textContent=current.prompt;
  fields.controles.addEventListener('submit',e=>e.preventDefault());
  fields.controles.addEventListener('input',e=>onInput(e.target));
  fields.controles.addEventListener('change',()=>{
    const data=current.result(state);
    fields.anuncio.textContent=data.error?data.note:data.metrics.slice(0,2).map(([a,b])=>a+' '+b).join('. ');
  });
  fields.controles.addEventListener('click',onButton);
  controlPanel();
  assignPointer(fields.visualizacao);
  paint();
}

function controlPanel(){
  const panel=fields.controles;
  panel.replaceChildren();
  for(const spec of current.controls(state)){
    const wrapper=add('div','','control'+(spec.type==='select'?' choice':'')+(spec.type==='checkbox'?' toggle':''));
    const label=add('label',spec.label);label.htmlFor='controle-'+spec.id;
    const input=add(spec.type==='select'?'select':'input');
    input.id=label.htmlFor;input.dataset.state=spec.id;input.dataset.unit=spec.unit??'';
    if(spec.type==='select'){
      for(const [value,name] of spec.options){
        const option=add('option',name);
        option.value=value;
        input.append(option);
      }
      input.value=state[spec.id];
      wrapper.append(label,input);
    }else{
      input.type=spec.type;
      if(spec.type==='range'){
        input.min=spec.min; input.max=spec.max; input.step=spec.step; input.value=state[spec.id];
        const row=add('div','','control-line'), output=add('output');
        output.id='valor-'+spec.id;output.htmlFor.add(input.id);
        row.append(label,output);wrapper.append(row,input);
        showRange(input,output);
      }else{
        input.checked=state[spec.id];
        label.prepend(input);wrapper.append(label);
      }
    }
    panel.append(wrapper);
  }
  const buttons=add('div','','buttons');
  if(current.action){
    const next=add('button',current.action); next.id='avancar';next.type='button';buttons.append(next);
  }
  const reset=add('button','Restaurar exemplo');reset.id='restaurar';reset.type='button';
  buttons.append(reset);panel.append(buttons);
}
function showRange(input,output=host.querySelector('#valor-'+input.dataset.state)){
  const unit=input.dataset.unit;
  const label=num(input.valueAsNumber)+(unit?' '+unit:'');
  if(output) output.textContent=label;
  input.setAttribute('aria-valuetext',label);
}
function onInput(input){
  const id=input.dataset.state;
  if(!id) return;
  const value=input.type==='range'?input.valueAsNumber:input.type==='checkbox'?input.checked:input.value;
  const previous={...state};
  state[id]=value;
  current.change?.(state,id);
  const rebuild=current.structural?.includes(id) || Object.keys(state).some(k=>k!==id && previous[k]!==state[k]);
  if(rebuild){
    const focused=document.activeElement===input;
    controlPanel();
    if(focused) host.querySelector('#controle-'+id)?.focus({preventScroll:true});
  }else if(input.type==='range') showRange(input);
  schedule();
}
function onButton(e){
  if(e.target.id==='restaurar'){
    state=saved[active]={...current.initial};
    controlPanel();
    host.querySelector('#restaurar')?.focus({preventScroll:true});
    fields.anuncio.textContent='Parâmetros iniciais restaurados.';
  } else if(e.target.id==='avancar'){
    current.advance(state);
    const data=current.result(state);
    fields.anuncio.textContent=data.note;
  } else return;
  schedule();
}
function makeTable(data){
  fields['dados-titulo'].textContent=data.heading;
  const head=add('thead'), header=add('tr'), body=add('tbody');
  head.append(header);
  for(const col of data.columns){
    const th=add('th',col);th.scope='col';header.append(th);
  }
  for(const row of data.rows){
    const tr=add('tr');
    for(const val of row) tr.append(add('td',typeof val==='number'?num(val):val??'—'));
    body.append(tr);
  }
  if(!data.rows.length){
    const tr=add('tr'),td=add('td','Valores indisponíveis para esta configuração.');
    td.colSpan=data.columns.length;tr.append(td);body.append(tr);
  }
  fields.tabela.replaceChildren(head,body);
}
function paint(){
  if(!active) return;
  const data=current.result(state);
  const canvas=fields.visualizacao;
  canvas.classList.toggle('rotatable',Boolean(data.solid));
  canvas.tabIndex=data.solid?0:-1;
  canvas.setAttribute('aria-label',data.solid?
    'Vista tridimensional. Use as setas para girar ou consulte os resultados numéricos.':
    'Gráfico de '+current.title+'. Os valores estão na tabela após os resultados.');
  if(data.solid) solid(canvas,state,data.solid); else plot(canvas,data.graph);
  fields.contexto.textContent=[data.formula,data.note].filter(Boolean).join(' · ');
  fields.contexto.classList.toggle('error',Boolean(data.error));
  fields.fonte.textContent='No trabalho: '+data.ref;
  fields.legenda.replaceChildren(...data.legends.map(item=>{
    const li=add('li'), mark=add('span','','swatch'+(item.dash?' dashed':''));
    mark.style.setProperty('--swatch',item.color);mark.setAttribute('aria-hidden','true');
    li.append(mark,document.createTextNode(item.name));return li;
  }));
  fields.medidas.replaceChildren(...data.metrics.map(([key,val])=>{
    const item=add('div');item.append(add('dt',key),add('dd',val));return item;
  }));
  if(!data.metrics.length) fields.medidas.append(add('div','Ajuste os parâmetros para calcular.'));
  makeTable(data.data);
  const next=host.querySelector('#avancar');
  if(next){
    next.textContent=data.button;
    next.disabled=Boolean(data.error);
    next.setAttribute('aria-disabled',String(Boolean(data.error)));
  }
}
function schedule(){
  if(frame) return;
  frame=requestAnimationFrame(()=>{frame=0;paint();});
}
function rotate(dx,dy){
  const wrap=value=>((Math.round(value)+180)%360+360)%360-180;
  state.yaw=wrap(state.yaw+dx);
  state.pitch=Math.max(-85,Math.min(85,Math.round(state.pitch+dy)));
  for(const id of ['yaw','pitch']){
    const input=host.querySelector('#controle-'+id);
    if(input){input.value=state[id];showRange(input);}
  }
  schedule();
}
function assignPointer(canvas){
  canvas.addEventListener('pointerdown',e=>{
    if(!canvas.classList.contains('rotatable') || (e.pointerType==='mouse'&&e.button!==0)) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    rotate(.65*(e.clientX-drag.x),.65*(e.clientY-drag.y));
    drag.x=e.clientX;drag.y=e.clientY;
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(name,()=>{drag=null;});
  canvas.addEventListener('keydown',e=>{
    if(!canvas.classList.contains('rotatable')) return;
    const movement={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];
    if(movement){e.preventDefault();rotate(...movement);}
  });
}
function route(){
  const hash=location.hash.slice(1).toLowerCase();
  if(hash==='modulo' && active) return;
  const id=Object.hasOwn(modules,hash)?hash:'d1';
  if(id===active) return;
  drag=null;active=id;current=modules[id];
  state=saved[id]??={...current.initial};
  for(const anchor of menu.querySelectorAll('a')){
    if(anchor.dataset.module===id) anchor.setAttribute('aria-current','location');
    else anchor.removeAttribute('aria-current');
  }
  document.title=current.title+' | Cálculo em Conexão';
  createPanel();
}
window.addEventListener('hashchange',route);
window.addEventListener('resize',schedule);
if('ResizeObserver' in window) new ResizeObserver(schedule).observe(host);
route();
