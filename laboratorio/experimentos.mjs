import * as m from './calculos.mjs';
import {bounds, colors as c, num, trace} from './graficos.mjs';

const range = (id,label,min,max,step,unit='') => ({id,label,min,max,step,unit,type:'range'});
const select = (id,label,options) => ({id,label,options,type:'select'});
const toggle = (id,label) => ({id,label,type:'checkbox'});
const choice = (objects,field='text') => Object.entries(objects).map(([key,obj])=>[key,obj[field]]);
const line = (xy,color=c.curve,dash=[],width=2.4) => ({xy,color,dash,width});
const legend = (name,color=c.curve,dash=false) => ({name,color,dash});
const dot = (x,y,label,color=c.orange,align='right',open=false) => ({x,y,label,color,align,open});
const table = (heading,columns,rows) => ({heading,columns,rows});
const metric = (label,value,unit='') => [label,typeof value === 'number' ? num(value)+(unit?' '+unit:'') : value ?? '—'];
const interval = (a,b) => '['+num(a)+'; '+num(b)+']';
const section = (f,g,a,b,fill) => ({
  xy:[...trace(f,a,b,32),...trace(g,b,a,32)],fill
});
function segment(key, models, x, color=c.curve) {
  const f=models[key].f;
  const pole=models[key].pole;
  if (pole === undefined || pole<=x[0] || pole>=x[1]) return [line(trace(f,...x),color)];
  return [line(trace(f,x[0],pole-.005),color),line(trace(f,pole+.005,x[1]),color)];
}

const D1 = {
  title:'Secante e tangente', chapters:'C01–C02', prompt:'O que acontece com a inclinação quando Q se aproxima de P pelos dois lados?',
  initial:{fn:'square',a:1,h:.5}, controls:()=>[
    select('fn','Função',choice(m.curves)),range('a','Ponto a',-2,2,.05),range('h','Incremento h',-1.5,1.5,.05)],
  result(s) {
    const f=m.curves[s.fn], z=m.secant(s.fn,s.a,s.h);
    const x=bounds(Math.min(s.a,z.x,-1.6),Math.max(s.a,z.x,1.6),.12);
    const y=bounds(Math.min(...trace(f.f,...x).map(p=>p[1])),Math.max(...trace(f.f,...x).map(p=>p[1])),.06);
    const lines=[line(trace(f.f,...x))];
    for (const [slope,color,dash] of [[z.slope,c.orange,[8,4]],[z.tangent,c.green,[2,4]]]) {
      if (slope!==null) lines.push(line(x.map(t=>[t,z.p+slope*(t-s.a)]),color,dash));
    }
    return {
      graph:{x,y,lines,dots:[dot(s.a,z.p,'P',c.green,'left'),...(s.h?[dot(z.x,z.q,'Q')]:[])]},
      legends:[legend('Função'),legend('Secante',c.orange,true),legend('Tangente',c.green,true)],
      metrics:[metric('P', '('+num(s.a)+'; '+num(z.p)+')'),metric('Q', '('+num(z.x)+'; '+num(z.q)+')'),
        metric('Inclinação da secante',z.slope===null?'Indisponível em h = 0':z.slope),
        metric('Derivada em a',z.tangent===null?'Inexistente':z.tangent)],
      note:z.tangent===null?'Em a = 0, |x| tem taxas laterais −1 e 1. Elas não definem uma derivada bilateral.':
        s.h===0?'P e Q coincidem. A tangente usa o limite do quociente. A secante exige h ≠ 0.':
        'A secante usa dois pontos. Troque o sinal de h para comparar com a derivada pela outra direção.',
      ref:{square:'C01 · EX-C01-07, Recurso 1a. O mesmo quociente vale para x².',cube:'C01 · EX-C01-08',abs:'C01, §2.2.3 · Figura 2'}[s.fn],
      data:table('Aproximação pelos dois lados',['|h|','Secante à esquerda','Secante à direita'],
        [.5,.25,.1,.05,.01].map(h=>[h,m.secant(s.fn,s.a,-h).slope,m.secant(s.fn,s.a,h).slope]))
    };
  }
};

const D2 = {
  title:'Composição e sensibilidade',chapters:'C02–C05',prompt:'Qual etapa amplifica uma pequena mudança na entrada?',
  initial:{model:'loss',w:2,node:'final'}, structural:['model'],
  controls:s=>{
    const model=m.chainModels[s.model];
    const stages=model.stages(s.w===model.pole?1:s.w);
    return [select('model','Composição',choice(m.chainModels)),range('w','Entrada w',-3,3,.01),
      select('node','Etapa em foco',[['final','Saída final'],...stages.slice(0,-1).map(([name],i)=>[String(i),name])])];
  },
  change(s,id){if(id==='model') {s.node='final';s.w={loss:2,polynomial:1,sine:.3,descent:1}[s.model];}},
  result(s){
    const model=m.chainModels[s.model], z=m.chain(s.model,s.w);
    const x=bounds(s.w-1,s.w+1,.07);
    const read=(t)=>m.chain(s.model,t)?.at(s.node==='final'?-1:Number(s.node)) ?? [];
    const f=t=>read(t)[1] ?? NaN;
    const asCurve={probe:{ f,pole:model.pole }};
    const anchor=m.chain(s.model,s.w)?.at(s.node==='final'?-1:Number(s.node));
    const properRange = model.pole === undefined ? trace(f,...x) : trace(f,...x).filter(([t,v])=>Math.abs(t-model.pole)>.13 && Number.isFinite(v));
    const values=properRange.map(p=>p[1]).sort((a,b)=>a-b);
    const y=values.length ? bounds(Math.min(values[0],anchor?.[1] ?? Infinity),Math.max(values.at(-1),anchor?.[1] ?? -Infinity),.12) : [-1,1];
    const [,value,derivative,local]=anchor ?? [];
    return {
      graph:{x,y,lines:segment('probe',asCurve,x),dots:z?[dot(s.w,value,'etapa')]:[],vlines:model.pole===undefined?[]:[model.pole]},
      legends:[legend(anchor?.[0] ?? 'Composição')],
      metrics:[metric('Valor da etapa',value),metric('Derivada em relação a w',derivative),
        metric('Valor final',z?.at(-1)[1]),metric('Derivada final',z?.at(-1)[2])],
      note:z? model.domain+' '+local+'. A tabela distingue a taxa local da taxa acumulada em relação a w.':'Em w = −2 o denominador se anula. O quociente e a perda não têm valor nesse ponto.',
      error:!z,ref:model.ref,formula:model.text,
      data:table('Propagação da sensibilidade',['Etapa','Valor','Taxa em relação a w','Regra local'],z ?? [])
    };
  }
};

const D3 = {
  title:'Extremos e indeterminações',chapters:'C06–C07',prompt:'Que hipótese decide se um ponto é extremo ou se um quociente admite L’Hôpital?',
  initial:{topic:'extrema',objective:'revenue',x:25,order:'f',limit:'common',power:2},structural:['topic','objective','limit'],
  controls:s=>{
    const top=select('topic','Investigação',[['extrema','Extremos e concavidade'],['limits','Limites e L’Hôpital']]);
    if(s.topic==='limits') return [top,select('limit','Quociente',choice(m.limits)),range('power',s.limit==='infinity'?'Expoente k em x = 10ᵏ':'Precisão k em h = 10⁻ᵏ⁄²',1,10,1)];
    const f=m.extremaModels[s.objective];
    return [top,select('objective','Função',choice(m.extremaModels)),
      range('x','Ponto de inspeção',f.min,f.max,f.step),select('order','Gráfico',[['f','Função'],['d','Primeira derivada'],['dd','Segunda derivada']])];
  },
  change(s,id){if(id==='objective') s.x=m.extremaModels[s.objective].at;},
  result(s){
    if(s.topic==='limits'){
      const f=m.limits[s.limit], z=m.limitSample(s.limit,s.power);
      const legends=[legend('Quociente'),...(f.d?[legend('Quociente das derivadas',c.green,true)]:[])];
      if(s.limit==='infinity'){
        const x=[0,Math.max(2,s.power)];
        const samples=[1,2,4,6,10].map(p=>{const k=m.limitSample(s.limit,p);return [k.x,k.original,k.ratio];});
        return {graph:{x,y:[-.05,1.05],xLabel:'log₁₀(x)',lines:[line(trace(t=>f.f(10**t),...x)),line(trace(t=>f.d(10**t),...x),c.green,[5,4])],dots:[dot(s.power,z.original,'x',c.orange,'left')]},
          legends,metrics:[metric('Forma',f.form),metric('x',z.x),metric('Quociente',z.original),metric('Limite',f.result)],
          note:f.hint,ref:f.ref,formula:f.text,data:table('Aproximação no infinito',['x','f/g','f′/g′'],samples)};
      }
      const x=[f.c-.95,f.c+.95], lines=[line(trace(f.f,x[0],f.c-.00001)),line(trace(f.f,f.c+.00001,x[1]))];
      if(f.d) lines.push(line(trace(f.d,...x),c.green,[5,4]));
      const y=f.d ? [-.05,2.05] : [-50,50];
      const dots=[dot(z.x1,z.left,'E',c.plum,'left'),dot(z.x2,z.right,'D')];
      if(f.exact!==undefined) dots.push(dot(f.c,f.exact,'',c.curve,'right',true));
      const rows=[2,4,6,8,10].map(p=>{const a=m.limitSample(s.limit,p);return [a.h,a.left,a.right,a.dLeft,a.dRight];});
      return {graph:{x,y,lines,dots,vlines:[f.c]},legends,
        metrics:[metric('Forma',f.form),metric('Pela esquerda',z.left),metric('Pela direita',z.right),metric('Limite',f.result)],
        note:f.hint,ref:f.ref,formula:f.text,data:table('Quocientes laterais',['h','f/g à esquerda','f/g à direita','f′/g′ à esquerda','f′/g′ à direita'],rows)};
    }
    const f=m.extremaModels[s.objective], z=m.extrema(s.objective,s.x), x=[f.min,f.max];
    const label={f:'Função',d:'Primeira derivada',dd:'Segunda derivada'}[s.order];
    const y0=f[s.order](s.x);
    const rows=f.landmarks.map(([x,name])=>[x,f.f(x),f.d(x),f.dd(x),name]);
    return {graph:{x,lines:[line(trace(f[s.order],...x))],dots:[dot(s.x,y0,'P',c.orange,s.x>(f.max+f.min)/2?'left':'right')],
      vlines:f.landmarks.map(([x])=>x)},legends:[legend(label)], metrics:[metric('Valor',z.f),metric('f′ (sinal da taxa)',z.d),metric('f″ (sinal da concavidade)',z.dd),metric('Classificação',z.type)],
      note:f.hint,ref:f.ref,formula:f.text,data:table('Pontos de referência',['x','f','f′','f″','Classificação'],rows)};
  }
};

const D4 = {
  title:'Diferencial e erro',chapters:'C08',prompt:'Quando a tangente é uma boa estimativa da variação real?',
  initial:{fn:'root',a:4,h:.1,view:'tangent'},
  controls:()=>[select('fn','Função',choice(m.differentials)),range('a','Ponto a',-2,6,.01),range('h','Incremento dx',-2,2,.01),
    select('view','Gráfico',[['tangent','Função e tangente'],['error','Erro com sinal']])],
  change(s,id){if(id==='fn') [s.a,s.h]={root:[4,.1],log:[0,.02],square:[2,.1]}[s.fn];},
  result(s){
    const f=m.differentials[s.fn], z=m.differential(s.fn,s.a,s.h);
    const x=bounds(Math.min(s.a,s.a+s.h)-.12,Math.max(s.a,s.a+s.h)+.12,.16);
    const valid=t=>f.inDomain(t)?f.f(t):NaN;
    const L=t=>z?z.y+z.slope*(t-s.a):NaN;
    const e=t=>m.differential(s.fn,s.a,t-s.a)?.error ?? NaN;
    const d=!z?[]:[[s.a,z.y],[z.x,z.linear],[z.x,z.exact]];
    const visible=trace(valid,...x).concat(trace(L,...x)).map(p=>p[1]).filter(Number.isFinite);
    const y=visible.length?bounds(Math.min(...visible),Math.max(...visible),.1):[-1,1];
    const graph=s.view==='error' ? {x:x.map(t=>t-s.a),xLabel:'dx',yLabel:'E(dx)',lines:[line(trace(h=>e(s.a+h),x[0]-s.a,x[1]-s.a),c.plum)],
      dots:z?[dot(s.h,z.error,'E')]:[]} : {x,y,lines:[line(trace(valid,...x)),line(trace(L,...x),c.green,[6,4]),
        ...(z?[line([[z.x,z.linear],[z.x,z.exact]],c.orange,[],3)]:[])],
      dots:d.map(([x,y],i)=>dot(x,y,i===0?'P':'',i===1?c.green:c.orange))};
    return {graph,legends:s.view==='error'?[legend('Erro E = Δy − dy',c.plum)]:[legend('Função'),legend('Tangente',c.green,true),legend('Diferença',c.orange)],
      metrics:[metric('Δy real',z?.change),metric('dy previsto',z?.dy),metric('Estimativa pela tangente',z?.linear),metric('Valor real',z?.exact),
        metric('Erro E com sinal',z?.error),metric('Cota de |E|',z?.bound)],
      note:!z?'Escolha um ponto com derivada finita e um destino dentro do domínio. '+f.domain:
        f.domain+' E = Δy − dy. '+(z.bound===null?'A segunda derivada não é limitada no segmento, portanto esta cota de Taylor fica indisponível.':'A cota usa o maior |f″| no segmento inteiro.'),
      error:!z,ref:f.ref,formula:'f(x) = '+f.text,data:table('Comparação numérica',['a','a + dx','dy','Δy','Erro absoluto','Erro relativo à saída (%)'],
        z?[[s.a,z.x,z.dy,z.change,Math.abs(z.error),z.relative===null?null:100*z.relative]]:[])};
  }
};

const I1 = {
  title:'Riemann e acumulação',chapters:'C09–C10',prompt:'Como a partição aproxima uma integral e como o integrando aparece na derivada da acumulação?',
  initial:{fn:'square',view:'sum',a:0,b:1,n:2,sample:'start',constant:0},
  structural:['view'],controls:s=>[select('fn','Integrando',choice(m.integrands)),select('view','Investigar',[['sum','Retângulos de Riemann'],['acc','Função de acumulação']]),
    range('a','Limite inicial a',-2,3,.1),range('b',s.view==='acc'?'Ponto x':'Limite final b',-2,3,.1),
    ...(s.view==='sum'?[range('n','Subintervalos',1,64,1),select('sample','Amostra no percurso',[['start','Início de cada trecho'],['middle','Ponto médio'],['end','Fim de cada trecho']])]:
      [range('constant','Constante inicial C',-3,3,.25)])],
  change(s,id){if(id==='fn' && s.fn==='jump') {s.a=0;s.b=2;}},
  result(s){
    const f=m.integrands[s.fn], z=m.riemann(s.fn,s.a,s.b,s.n,s.sample);
    const x=bounds(Math.min(s.a,s.b),Math.max(s.a,s.b),.16);
    const F=t=>m.accumulate(s.fn,s.a,t,s.constant).value;
    const A=m.accumulate(s.fn,s.a,s.b,s.constant);
    const acc=s.view==='acc';
    const fLines=s.fn==='jump'&&x[0]<1&&x[1]>1?
      [line([[x[0],2],[1,2]]),line([[1,-1],[x[1],-1]])]:[line(trace(f.f,...x))];
    const jumpDots=s.fn==='jump'&&x[0]<1&&x[1]>1?[dot(1,2,'',c.curve,'left',true),dot(1,-1,'',c.curve)]:[];
    const regions = acc || s.a===s.b ? []:z.cells.map(t=>({xy:[[t.start,0],[t.start,t.y],[t.end,t.y],[t.end,0]],
      fill:t.contribution>=0?'#4ea89448':'#d78a574a',stroke:'#517a7f82'}));
    return {graph:{x,lines:[...fLines,...(acc?[line(trace(F,...x),c.green,[6,4])]:[])],regions,
      dots:[...jumpDots,...(acc?[dot(s.b,A.value,'A(x)',c.green,'left')]:z.cells.map(t=>dot(t.x,t.y,'',c.orange)))],
      vlines:[s.a,s.b]},legends:[legend('Integrando'),...(acc?[legend('Acumulação',c.green,true)]:[legend('Amostras',c.orange)])],
      metrics:acc?[metric('A(x) = C + integral',A.value),metric('Derivada A′(x)',A.derivative===null?'Inexistente no salto':A.derivative),metric('Integral orientada',z.exact)]:
        [metric('Soma de Riemann',z.sum),metric('Integral exata',z.exact),metric('Erro da soma',z.sum-z.exact),metric('Malha |Δx|',z.width)],
      note:s.a>s.b?'O percurso está invertido. As larguras orientadas são negativas. '+(acc?'A derivada no limite móvel continua seguindo o integrando nos pontos de continuidade.':'Início e fim da amostragem seguem esse percurso.'):
        acc?(A.derivative===null?'No salto, as taxas laterais da acumulação são 2 e −1. A derivada bilateral não existe.':'A constante desloca a acumulação. A taxa local não depende dela. A′(x) = f(x) onde f é contínua.'):
          'As alturas dependem da amostra escolhida. Refine a partição e compare a soma à integral exata.',
      ref:f.ref,formula:'f(x) = '+f.text,
      data:acc?table('Valores da acumulação',['x','A(x)','A′(x)'],m.points(s.a,s.b,4).map(t=>{const v=m.accumulate(s.fn,s.a,t,s.constant);return[t,v.value,v.derivative];})):
        table('Retângulos orientados',['Início','Fim','Amostra','Altura','Contribuição'], z.cells.map(t=>[t.start,t.end,t.x,t.y,t.contribution]))};
  }
};

const I2 = {
  title:'Áreas e sinal',chapters:'C11',prompt:'O que se cancela na integral orientada e o que continua contando para a área?',
  initial:{fn:'identity',a:-1,b:1,mode:'signed'},
  controls:()=>[select('fn','Par de curvas',choice(m.areaModels)),range('a','Limite inicial a',-3,4,.1),range('b','Limite final b',-3,4,.1),
    select('mode','Sombreamento',[['signed','Contribuições com sinal'],['geometric','Área geométrica']])],
  change(s,id){if(id==='fn') {s.a=m.areaModels[s.fn].a;s.b=m.areaModels[s.fn].b;}},
  result(s){
    const f=m.areaModels[s.fn], z=m.area(s.fn,s.a,s.b);
    const x=bounds(s.a,s.b,.18), signed=s.mode==='signed', orient=s.a<=s.b?1:-1;
    const regions=z.pieces.map(p=>section(f.f,f.g,p.left,p.right,!signed||orient*p.integral>=0?'#41a18e61':'#d7824f64'));
    return {graph:{x,regions,lines:[line(trace(f.f,...x)),line(trace(f.g,...x),c.plum,[5,4])],vlines:[s.a,s.b],
      dots:z.roots.map((r,i)=>dot(r,f.f(r),'I'+(i+1),c.orange))},
      legends:[legend('Curva f'),legend('Curva g',c.plum,true),legend(signed?'Contribuição ≥ 0':'Área',c.green),...(signed?[legend('Contribuição < 0',c.orange)]:[])],
      metrics:[metric('Integral orientada de f − g',z.integral),metric('Área geométrica',z.geometric,'u.a.'),
        metric('Interseções no intervalo',z.roots.map(num).join(' · ')||'Nenhuma')],
      note:s.a===s.b?'O intervalo tem largura zero, por isso as duas medidas são nulas.':
        (orient===-1?'Inverter os limites troca o sinal da integral. A área continua a mesma. ':
          'Corte o intervalo nas interseções em que muda a curva superior. ')+
        'Some os módulos das parcelas para medir a área geométrica.',
      ref:f.ref,formula:f.text,
      data:table('Parcelas entre interseções',['Subintervalo','Função superior','Contribuição orientada','Área da parcela'],
        z.pieces.map(p=>[interval(p.left,p.right),p.top,orient*p.integral,Math.abs(p.integral)]))};
  }
};

const methodNames=[['none','Escolha um método'],['substitution','Substituição'],['parts','Integração por partes'],['fractions','Frações parciais']];
const I3 = {
  title:'Escolha do método de integração',chapters:'C12–C14',prompt:'A estrutura do integrando indica qual transformação vale a pena tentar?',
  initial:{example:'substitute',hypothesis:'none',a:0,b:2,step:0}, action:'Próximo passo',
  controls:()=>[select('example','Integrando',choice(m.methods)),select('hypothesis','Minha previsão',methodNames),
    range('a','Limite inicial a',-3,4,.1),range('b','Limite final b',-3,4,.1)],
  change(s,id){if(id==='example'){const f=m.methods[s.example];Object.assign(s,{a:f.a,b:f.b,step:0,hypothesis:'none'});}},
  advance(s){s.step=(s.step+1)%4;},
  result(s){
    const f=m.methods[s.example], z=m.integralMethod(s.example,s.a,s.b), x=bounds(s.a,s.b,.17);
    const poles=(f.poles??[]).filter(p=>p>x[0]&&p<x[1]);
    const cuts=[x[0],...poles,x[1]];
    const lines=cuts.slice(0,-1).map((left,i)=>line(trace(f.f,left+(i?.004:0),cuts[i+1]-(i<cuts.length-2?.004:0))));
    const values=lines.flatMap(l=>l.xy.map(p=>p[1])).filter(Number.isFinite).sort((a,b)=>a-b);
    const y=poles.length?bounds(Math.min(-1,values[Math.floor(values.length*.1)]),Math.max(1,values[Math.floor(values.length*.9)]),.05):undefined;
    const regions=z&&s.step===3?[section(f.f,()=>0,Math.min(s.a,s.b),Math.max(s.a,s.b),'#54ac9955')]:[];
    let note;
    if(!z) note='O intervalo contém um polo do integrando. A integral própria é inválida, mesmo que os valores da primitiva nos extremos sejam finitos.';
    else if(!s.step) note='Observe a expressão, escolha uma previsão e avance para comparar com a resolução. Os limites também podem ser invertidos.';
    else note='Passo '+s.step+'/3. '+f.steps[s.step-1];
    const feedback=s.hypothesis==='none'?'Aguardando escolha':!s.step?'Previsão registrada':
      s.hypothesis===f.method?'Combina com a resolução':'A resolução usa '+methodNames.find(([id])=>id===f.method)[1].toLowerCase();
    const shown=s.step===3 && z;
    return {graph:{x,y,lines,regions,vlines:[s.a,s.b,...poles]},legends:[legend('Integrando')],
      metrics:[metric('Previsão',feedback),metric('Limites em x',interval(s.a,s.b)),metric('Integral pela primitiva',shown?z.exact:null),
        metric('Quadratura de Simpson',shown?z.approx:null)],
      note,error:!z,ref:f.ref,formula:'f(x) = '+f.text,
      button:s.step===3?'Recomeçar os passos':'Próximo passo',
      data:table(s.step?'Etapas e conferência':'Limites escolhidos',['Verificação','Valor'],[
        ['Percurso em x',num(s.a)+' → '+num(s.b)],
        ...(s.step>=2 && z?.transformed?[['Percurso em u',[
          z.transformed[0],...(s.a*s.b<0?[f.limits(s.a,0)[1]]:[]),z.transformed[1]
        ].map(num).join(' → ')]]:[]),
        ...(shown?[['Integrando no ponto médio',z.f],['Derivada da primitiva no mesmo ponto',z.df],
          ['Diferença entre avaliações',z.exact-z.approx]]:[])
      ])};
  }
};

const I4 = {
  title:'Arco e revolução',chapters:'C15–C17',prompt:'Como a discretização muda a medida de uma curva ou de um sólido de revolução?',
  initial:{mode:'revolution',preset:'cylinder',arc:'bezier',n:8,panels:24,yaw:32,pitch:24,view:'solid',caps:false,section:.6,...m.revolutionPresets.cylinder},
  structural:['mode','view'],
  controls:s=>[select('mode','Experimento',[['revolution','Sólido de revolução'],['arc','Comprimento de arco']]),
    ...(s.mode==='arc'?[select('arc','Curva geradora',choice(m.arcModels)),range('n','Segmentos da poligonal',1,64,1)]:
      [select('preset','Modelo de referência',[['cylinder','Cilindro (plano digital)'],['coneVolume','Cone (C16, volume)'],['coneArea','Cone (C17, área)'],['frustum','Tronco em eixo vertical'],['bushing','Bucha cônica'],['mesh','Cilindro com malha']]),
        select('view','Vista',[['solid','Sólido em 3D'],['slice','Seção transversal em 3D'],['profile','Perfil em 2D']]),
        select('axis','Eixo de rotação',[['horizontal','Horizontal (x)'],['vertical','Vertical (y)']]),
        range('L','Comprimento axial',.5,10,.1,'cm'),range('r0','Raio inicial',0,5,.05,'cm'),range('r1','Raio final',0,5,.05,'cm'),
        range('hole','Raio do furo',0,5,.05,'cm'),range('n','Seções para o volume',1,64,1),range('panels','Faces angulares da malha',3,72,1),
        ...(s.view==='slice'?[range('section','Fração do avanço axial',0,1,.01)]:[]),
        ...(s.view!=='profile'?[range('yaw','Giro da câmera',-180,180,1,'°'),range('pitch','Inclinação da câmera',-85,85,1,'°')]:[]),
        toggle('caps','Contar as faces das extremidades')])],
  change(s,id){if(id==='preset'){Object.assign(s,m.revolutionPresets[s.preset]);s.caps=false; s.panels=s.preset==='mesh'?8:24;}},
  result(s){
    if(s.mode==='arc'){
      const f=m.arcModels[s.arc], z=m.arc(s.arc,s.n), p=z.polygon;
      const x=bounds(p[0][0],p.at(-1)[0],.11);
      return {graph:{x,lines:[line(m.points(0,f.end,160).map(f.point)),line(p,c.orange,[6,3])],
        dots:p.length<=18?p.map(([x,y])=>dot(x,y,'',c.orange)):[]},
        legends:[legend('Curva'),legend('Poligonal',c.orange,true)],
        metrics:[metric('Comprimento da poligonal',z.length,f.units),metric('Comprimento exato',z.exact,f.units),metric('Diferença',Math.max(0,z.exact-z.length),f.units)],
        note:s.arc==='bezier'?'Cada corda aproxima a curva Bézier entre duas posições. Incrementos iguais em t não implicam distâncias iguais.':
          'Todos os pontos pertencem à mesma reta, portanto a soma das cordas coincide com o comprimento exato.',
        ref:f.ref,formula:f.text,data:table('Vértices da poligonal',['x','y'],p)};
    }
    const z=m.revolution(s);
    if(!z) return {graph:{x:[0,Math.max(s.L,1)],y:[0,Math.max(s.r0,s.r1,s.hole,1)],lines:[]},legends:[],metrics:[],
      note:'Os raios externos não podem ser ambos nulos. O furo deve caber no menor raio externo e deixar material. O comprimento deve ser positivo.',
      error:true,ref:s.ref, data:table('Restrição',['Parâmetro','Valor'],[['Raio do furo',s.hole],['Menor raio externo',Math.min(s.r0,s.r1)]])};
    const area=z.lateral+(s.caps?z.caps:0), vertical=s.axis==='vertical';
    const extent=vertical?bounds(0,Math.max(s.r0,s.r1),.17):bounds(0,s.L,.14);
    const pair=(x,r)=>vertical?[r,x]:[x,r];
    const region=section(x=>z.radius(x/s.L),()=>s.hole,0,s.L,'#51a99050');
    const graph={ x:extent, xLabel:'x (cm)', yLabel:'y (cm)',
      regions:[{...region,xy:region.xy.map(([x,r])=>pair(x,r))}],
      lines:[line([pair(0,s.r0),pair(s.L,s.r1)]),line([pair(0,s.hole),pair(s.L,s.hole)],c.plum,[5,4])] };
    const error=(z.lateral-z.mesh)/z.lateral*100;
    const isVariant=['L','r0','r1','hole','axis'].some(k=>s[k]!==m.revolutionPresets[s.preset][k]);
    return {graph,solid:s.view==='profile'?null:z,
      legends:s.view==='profile'?[legend('Perfil externo'),legend('Perfil interno',c.plum,true)]:
        [legend(s.view==='slice'?'Seção selecionada':'Superfície da malha',s.view==='slice'?c.orange:c.green)],
      metrics:[metric('Volume exato',z.volume,'cm³'),metric('Volume por discos/anéis',z.midpoint,'cm³'),
        metric(s.caps?'Área com extremidades':'Área lateral exata',area,'cm²'),metric('Área lateral da malha',z.mesh,'cm²'),
        ...(s.view==='slice'?[metric('Área da seção selecionada',z.sliceArea,'cm²')]:[metric('Erro relativo da malha',error,'%')])],
      note:(s.view==='profile'?'O perfil mostra a região que gira. ':'Arraste a figura ou use os controles de câmera. ')+
        'As seções usam pontos médios. As faces angulares são planas. '+(s.caps?'A área exata inclui as faces das extremidades. A área da malha exibida é lateral.':'A área lateral inclui a parede interna quando há furo.'),
      ref:(isVariant?'Variante interativa de ':'')+s.ref,
      formula:s.hole?'Seção anular π(R² − r²). A rotação do perfil gera a parede externa e o furo gera uma parede interna.':
        'Seção circular πR². A área lateral soma 2πR vezes o comprimento de cada trecho do perfil.',
      data:table('Seções do volume',['Posição axial (cm)','Raio externo (cm)','Parcela do volume (cm³)'],z.discs.map(p=>[p.x,p.r,p.volume]))};
  }
};

export const modules={d1:D1,d2:D2,d3:D3,d4:D4,i1:I1,i2:I2,i3:I3,i4:I4};
