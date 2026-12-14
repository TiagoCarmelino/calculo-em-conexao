import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const url=process.env.LAB_URL || 'http://127.0.0.1:8735/calculo-em-conexao/';
const artifacts=process.env.LAB_CAPTURAS;
if(artifacts) await mkdir(artifacts,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.LAB_NAVEGADOR,headless:true});
const errors=[];
const checked=[];
const warm=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
async function contains(page,selector,pattern){
  await page.waitForFunction(({selector,source,flags})=>{
    const element=document.querySelector(selector);
    return element && new RegExp(source,flags).test(element.innerText);
  },{selector,source:pattern.source,flags:pattern.flags},{timeout:5000});
}
const val=(page,id)=>page.locator('#controle-'+id);
async function set(page,id,value){
  await val(page,id).evaluate((input,v)=>{
    input.value=String(v);
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  },value);
  await warm(page);
}
async function readLegacy(page,id,value){
  await page.locator('#'+id).evaluate((input,v)=>{input.value=String(v);input.dispatchEvent(new Event('input',{bubbles:true}));},value);
}
async function go(page,id){
  await page.locator('[data-module='+id+']').click();
  await page.waitForFunction(id=>document.querySelector('#titulo').textContent.startsWith(id.toUpperCase()),id);
  await warm(page);
}
async function capture(page,name){
  if(artifacts) await page.screenshot({path:join(artifacts,name+'.png'),fullPage:true});
}
async function synced(page){
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Largura com rolagem lateral');
  assert.ok(await page.locator('#controles input, #controles select').evaluateAll(nodes=>nodes.every(el=>el.labels.length>0)));
  assert.equal(await page.locator('#navegacao [aria-current=location]').count(),1);
  assert.ok(await page.locator('#visualizacao').evaluate(c=>c.width>200 && c.height>150));
}
function wire(page){
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',re=>{if(re.status()>=400) errors.push(re.status()+' '+re.url());});
}
try{
  const page=await browser.newPage({viewport:{width:1440,height:920},deviceScaleFactor:1});
  wire(page);
  await page.goto(url+'laboratorio/#d1');
  await contains(page,'#medidas',/2,5/);
  const image=()=>page.locator('#visualizacao').evaluate(c=>c.toDataURL());
  const before=await image();
  await set(page,'h',-.5);
  await contains(page,'#medidas',/1,5/);
  assert.notEqual(await image(),before);
  await val(page,'h').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await val(page,'h').inputValue(),'-0.45');
  await set(page,'h',0);
  await contains(page,'#medidas',/Indisponível/);
  await page.locator('#restaurar').click();
  await contains(page,'#medidas',/2,5/);
  await synced(page);await capture(page,'D1-desktop');checked.push('D1, gráfico, setas, h zero e restauração');

  await go(page,'d2');
  await contains(page,'#medidas',/0,09375/);
  await set(page,'w',-2);
  await contains(page,'#contexto',/denominador se anula/);
  await val(page,'model').selectOption('polynomial');
  await warm(page);
  await contains(page,'#medidas',/168/);
  await val(page,'node').selectOption('0');
  await warm(page);
  await contains(page,'#medidas',/14/);
  await synced(page);await capture(page,'D2-desktop');checked.push('D2, etapas, derivada e polo');

  await go(page,'d3');
  await contains(page,'#medidas',/máximo absoluto/);
  await val(page,'objective').selectOption('inflection');
  await contains(page,'#medidas',/inflexão estacionária/);
  await val(page,'topic').selectOption('limits');
  await val(page,'limit').selectOption('pole');
  await contains(page,'#contexto',/não se aplica/);
  await val(page,'limit').selectOption('infinity');
  await contains(page,'#medidas',/∞\/∞/);
  await synced(page);await capture(page,'D3-desktop');checked.push('D3, extremos, inflexão e limites');

  await go(page,'d4');
  await contains(page,'#medidas',/2,025/);
  await val(page,'view').selectOption('error');
  await contains(page,'#legenda',/Erro E/);
  await set(page,'a',0);
  await contains(page,'#contexto',/derivada finita/);
  await page.locator('#restaurar').click();
  await synced(page);await capture(page,'D4-desktop');checked.push('D4, tangente, resto e domínio');

  await go(page,'i1');
  await contains(page,'#medidas',/0,125/);
  await val(page,'sample').selectOption('end');
  await contains(page,'#medidas',/0,625/);
  await val(page,'view').selectOption('acc');
  await val(page,'fn').selectOption('jump');
  await set(page,'b',1);
  await contains(page,'#medidas',/Inexistente no salto/);
  await set(page,'constant',1);
  assert.equal(await page.locator('#medidas dd').first().innerText(),'3');
  await synced(page);await capture(page,'I1-desktop');checked.push('I1, partições, salto e constante');

  await go(page,'i2');
  assert.equal(await page.locator('#medidas dd').first().innerText(),'0');
  await val(page,'fn').selectOption('pa55');
  await set(page,'a',3);
  await set(page,'b',0);
  await contains(page,'#medidas',/−4,5/);
  await contains(page,'#medidas',/4,5 u\.a\./);
  await page.locator('#dados-titulo').click();
  assert.ok(await page.locator('#tabela tbody tr').count());
  await synced(page);await capture(page,'I2-desktop');checked.push('I2, parcelas, orientação invertida e tabela');

  await go(page,'i3');
  await val(page,'hypothesis').selectOption('substitution');
  await contains(page,'#medidas',/Previsão registrada/);
  for(let i=0;i<3;i++) await page.locator('#avancar').click();
  await contains(page,'#medidas',/78/);
  await val(page,'example').selectOption('fractions');
  await set(page,'a',0);
  await contains(page,'#contexto',/polo/);
  assert.equal(await page.locator('#avancar').getAttribute('aria-disabled'),'true');
  await val(page,'example').selectOption('repeated');
  for(let i=0;i<3;i++) await page.locator('#avancar').click();
  await contains(page,'#medidas',/1,82944154/);
  await synced(page);await capture(page,'I3-desktop');checked.push('I3, previsão, três passos, polos e avaliação');

  await go(page,'i4');
  await contains(page,'#medidas',/56,54866776/);
  const solid=await image();
  await val(page,'yaw').focus();
  await page.keyboard.press('ArrowRight');
  await warm(page);
  assert.notEqual(await image(),solid);
  const turned=await image();
  await page.locator('#visualizacao').focus();
  await page.keyboard.press('ArrowUp');
  await warm(page);
  assert.notEqual(await image(),turned);
  await capture(page,'I4-solido-desktop');
  const box=await page.locator('#visualizacao').boundingBox(), yaw=await val(page,'yaw').inputValue();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();await page.mouse.move(box.x+box.width/2+60,box.y+box.height/2+20,{steps:8});await page.mouse.up();
  await warm(page);
  assert.notEqual(await val(page,'yaw').inputValue(),yaw);
  await val(page,'preset').selectOption('bushing');
  await val(page,'view').selectOption('slice');
  await contains(page,'#medidas',/Área da seção selecionada/);
  await capture(page,'I4-secao-desktop');
  await set(page,'hole',4);
  await contains(page,'#contexto',/furo deve caber/);
  await val(page,'mode').selectOption('arc');
  await set(page,'n',16);
  await contains(page,'#medidas',/459,07139035/);
  await synced(page);await capture(page,'I4-arco-desktop');
  checked.push('I4, 3D por mouse e teclado, seção, raios e Bézier');
  await page.goBack();
  await contains(page,'#titulo',/I3/);

  for(const id of ['funcao-quadratica','aproximacao-limites','busca-binaria','distancia-parada']){
    await page.goto(url+'#'+id);assert.equal(await page.locator('#'+id+' canvas').count(),1);
    assert.equal(new URL(page.url()).hash,'#'+id);
  }
  await page.goto(url);
  await readLegacy(page,'qa',0);await contains(page,'#quad-note',/constante/);
  await readLegacy(page,'qb',1);await contains(page,'#quad-note',/afim/);
  await page.locator('#quad-reset').click();await contains(page,'#quad-note',/Concavidade/);
  await readLegacy(page,'delta',4);
  await contains(page,'#limit-left',/1,999/);await contains(page,'#limit-right',/2,001/);await contains(page,'#limit-note',/não esteja definida/);
  await page.locator('#search-step').click();
  await contains(page,'#search-count',/1/);
  for(let i=0;i<10 && await page.locator('#search-step').isEnabled();i++) await page.locator('#search-step').click();
  await contains(page,'#search-message',/19/);
  await page.locator('#search-reset').click();await contains(page,'#search-count',/0/);
  await contains(page,'#total-distance',/39,8 m/);
  await readLegacy(page,'speed',72);
  await readLegacy(page,'speed',70);
  await contains(page,'#total-distance',/51,0 m/);
  await capture(page,'Inicio-desktop');
  await page.locator('#trabalho-semestral a').click();
  await page.waitForURL('**/laboratorio/');
  await page.getByRole('link',{name:'Introdução ao Cálculo'}).click();
  await page.waitForURL('**/#laboratorio');
  checked.push('Regressão das quatro âncoras, controles antigos e navegação entre os volumes');

  const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  wire(mobile);
  await mobile.goto(url+'laboratorio/#d1');
  await mobile.keyboard.press('Tab');
  await contains(mobile,':focus',/Pular para o experimento/);
  await mobile.keyboard.press('Enter');
  assert.equal(await mobile.locator('#modulo').evaluate(el=>el===document.activeElement),true);
  for(const id of ['d1','d2','d3','d4','i1','i2','i3','i4']){
    await go(mobile,id);await synced(mobile);
    await capture(mobile,id.toUpperCase()+'-mobile');
  }
  const canvas=mobile.locator('#visualizacao');
  await canvas.scrollIntoViewIfNeeded();
  const b=await canvas.boundingBox();
  const touch=await mobile.context().newCDPSession(mobile);
  const cx=b.x+b.width/2, cy=b.y+b.height/2;
  const oldYaw=await val(mobile,'yaw').inputValue();
  for(const [type,x] of [['touchStart',cx],['touchMove',cx+30],['touchMove',cx+55],['touchEnd',0]]){
    await touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:cy}]});
  }
  await warm(mobile);
  assert.notEqual(await val(mobile,'yaw').inputValue(),oldYaw);
  await mobile.setViewportSize({width:320,height:700});
  await synced(mobile);
  await mobile.goto(url);
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  checked.push('Oito módulos em 390 px, I4 em 320 px, toque 3D, rótulos e atalho por teclado');
  assert.deepEqual(errors,[]);
  for(const result of checked) console.log('OK · '+result);
  console.log((process.env.LAB_NOME_NAVEGADOR || 'Chromium')+' '+browser.version()+' · nenhum erro JavaScript ou resposta HTTP ≥ 400');
} finally {
  await browser.close();
}
