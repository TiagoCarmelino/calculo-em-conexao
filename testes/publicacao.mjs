import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const base=new URL(process.env.LAB_URL || 'http://127.0.0.1:8735/calculo-em-conexao/');
assert.match(base.pathname,/\/calculo-em-conexao\/$/,'Use o caminho de projeto do GitHub Pages');
const assets=process.env.LAB_CAPTURAS;
const a11yScript=process.env.AXE_PATH;
const modules=['d1','d2','d3','d4','i1','i2','i3','i4'];
const devices=[
  {name:'Desktop',viewport:{width:1440,height:920}},
  {name:'Celular',viewport:{width:390,height:844},isMobile:true,hasTouch:true}
];
const results={browser:'',visits:[],accessibility:[],errors:[],stress:null};
const browser=await chromium.launch({executablePath:process.env.LAB_NAVEGADOR,headless:true});
results.browser=(process.env.LAB_NOME_NAVEGADOR || 'Chromium')+' '+browser.version();

function monitor(page){
  page.on('pageerror',error=>results.errors.push(error.message));
  page.on('request',req=>{
    const requested=new URL(req.url());
    if(['https:','http:'].includes(requested.protocol) &&
      (requested.origin!==base.origin || !requested.pathname.startsWith(base.pathname))) results.errors.push('Recurso fora do prefixo: '+req.url());
  });
  page.on('response',response=>{
    if(response.status()>=400) results.errors.push(response.status()+' '+response.url());
    if(response.url().endsWith('.mjs') && !/javascript/.test(response.headers()['content-type'] || '')){
      results.errors.push('MIME de módulo: '+response.url());
    }
  });
}
const idle=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));

async function auditAccessibility(page,route,device){
  if(!a11yScript) return;
  await page.addScriptTag({path:a11yScript});
  const audit=await page.evaluate(()=>window.axe.run({
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
  }));
  results.accessibility.push({route,device,passes:audit.passes.length,
    violations:audit.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))});
}

async function navigationMetrics(page,route,device){
  results.visits.push(await page.evaluate(({route,device})=>{
    const nav=performance.getEntriesByType('navigation')[0];
    const resources=performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin));
    return {route,device,ms:Math.round(nav.domContentLoadedEventEnd),bytes:nav.encodedBodySize+
      resources.reduce((sum,r)=>sum+r.encodedBodySize,0),resources:resources.length+1};
  },{route,device}));
}

async function capture(page,device,filename){
  if(assets){
    const path=join(assets,device);
    await mkdir(path,{recursive:true});
    await page.screenshot({path:join(path,filename+'.png'),fullPage:true,animations:'disabled'});
  }
}

async function noOverflow(page){
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Rolagem horizontal do documento');
}

async function testHome(page,device){
  await page.goto(base.href,{waitUntil:'load'});
  await page.getByRole('heading',{name:'Cálculo em Conexão',exact:true}).waitFor();
  assert.deepEqual(await page.locator('.hero-stats dt').allTextContents(),['427','479','12']);
  assert.deepEqual(await page.locator('#introducao dd').allTextContents(),['páginas','exercícios resolvidos','ferramentas interativas']);
  assert.deepEqual(await page.locator('#introducao dt').allTextContents(),['195','170','4']);
  assert.deepEqual(await page.locator('#trabalho-semestral dt').allTextContents(),['232','309','8']);
  assert.match(await page.locator('#introducao .obra-creditos').innerText(),/Docente da disciplina.*Rosane Maria Lima Araújo/s);
  assert.doesNotMatch(await page.locator('#introducao .obra-creditos').innerText(),/Fátima|Orientadora/);
  assert.match(await page.locator('#trabalho-semestral .obra-creditos').innerText(),/Rosane Maria Lima Araújo e Prof.ª Fátima Regina Lima Ribeiro/);
  assert.equal(await page.locator('#trabalho-semestral .obra-version').innerText(),'Versão definitiva · 16 de dezembro de 2026');
  for(const id of await page.locator('a[href^="#"]').evaluateAll(anchors=>anchors.map(a=>a.hash.slice(1)))){
    assert.ok(await page.locator('[id="'+id+'"]').count(), 'Âncora ausente: '+id);
  }
  await noOverflow(page);
  await capture(page,device,'Inicio');
  await navigationMetrics(page,'início',device);
  await auditAccessibility(page,'início',device);
}

async function testModules(page,device){
  for(const id of modules){
    await page.goto('about:blank');
    await page.goto(new URL('laboratorio/#'+id,base).href,{waitUntil:'load'});
    await page.waitForFunction(id=>{
      const heading=document.querySelector('#titulo');
      return heading?.textContent.startsWith(id.toUpperCase()+' —') && document.querySelector('#medidas dd');
    },id);
    assert.equal(new URL(page.url()).hash,'#'+id);
    assert.equal(await page.locator('#navegacao [aria-current=location]').getAttribute('href'),'#'+id);
    assert.ok(await page.locator('#controles input,#controles select').evaluateAll(all=>all.every(input=>input.labels.length)));
    await noOverflow(page);
    await capture(page,device,id.toUpperCase());
    await navigationMetrics(page,id,device);
    await auditAccessibility(page,id,device);
  }
}

async function stress(page){
  await page.goto(new URL('laboratorio/#i4',base).href);
  await page.waitForSelector('#controle-panels');
  await page.locator('#controle-panels').focus();
  await page.keyboard.press('End');
  await page.locator('#controle-n').focus();
  await page.keyboard.press('End');
  await idle(page);
  assert.equal(await page.locator('#controle-panels').inputValue(),'72');
  assert.equal(await page.locator('#controle-n').inputValue(),'64');
  const values=await page.evaluate(async()=>{
    const control=document.querySelector('#controle-yaw');
    const elapsed=[];
    for(let i=0;i<30;i++){
      const t=performance.now();
      control.value=String(3*i);
      control.dispatchEvent(new Event('input',{bubbles:true}));
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      elapsed.push(performance.now()-t);
    }
    return elapsed.sort((a,b)=>a-b);
  });
  assert.equal(await page.locator('#controle-yaw').inputValue(),'87');
  results.stress={runs:values.length,medianMs:Math.round(values[15]),p95Ms:Math.round(values[28]),facesAngulares:72,secoes:64};
}

try{
  for(const {name,...device} of devices){
    const page=await browser.newPage({...device,deviceScaleFactor:1,reducedMotion:'reduce'});
    monitor(page);
    await testHome(page,name);
    await testModules(page,name);
    if(name==='Desktop') await stress(page);
    else{
      await page.setViewportSize({width:320,height:720});
      await idle(page);await noOverflow(page);
      await page.goto(base.href);await noOverflow(page);
    }
    await page.close();
  }
  assert.deepEqual(results.errors,[]);
  const failures=results.accessibility.filter(r=>r.violations.length);
  assert.equal(failures.length,0,JSON.stringify(failures,null,2));
}finally{
  const output=JSON.stringify(results,null,2);
  if(process.env.LAB_JSON) await writeFile(process.env.LAB_JSON,output);
  const failed=results.accessibility.flatMap(a=>a.violations.map(x=>({route:a.route,device:a.device,...x})));
  console.log(JSON.stringify({browser:results.browser,routes:results.visits.length,accessibility:results.accessibility.length,
    maxBytes:Math.max(0,...results.visits.map(v=>v.bytes)),maxResources:Math.max(0,...results.visits.map(v=>v.resources)),
    stress:results.stress,failures:failed,errors:results.errors},null,2));
  await browser.close();
}
