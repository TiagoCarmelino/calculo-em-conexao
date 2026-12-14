const pi = Math.PI;
export const points = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * (i / n));
const finite = (...values) => values.every(Number.isFinite);

export const curves = {
  square: { f: x => x*x + 4, df: x => 2*x, slope: (a,h) => 2*a + h, text: 'x² + 4' },
  cube: { f: x => 2*x**3, df: x => 6*x*x, slope: (a,h) => 6*a*a + 6*a*h + 2*h*h, text: '2x³' },
  abs: { f: Math.abs, df: x => x === 0 ? null : Math.sign(x),
    slope: (a,h) => a*(a+h) >= 0 ? Math.sign(a || h) : (Math.abs(a+h) - Math.abs(a))/h, text: '|x|' }
};

export function secant(key, a, h) {
  const model = curves[key];
  if (!model || !finite(a,h)) return null;
  const x = a+h;
  return { x, p: model.f(a), q: model.f(x), tangent: model.df(a), slope: h ? model.slope(a,h) : null };
}

export const chainModels = {
  loss: {
    text: 'L(w) = (q − 1)², q = (2w + 1)/(w + 2)',
    ref: 'C02, §3.8.1 · Diferenciação automática em modo direto',
    domain: 'w ≠ −2. Os termos do quociente dependem do mesmo parâmetro.',
    pole: -2,
    stages(w) {
      const a = 2*w + 1, b = w + 2;
      const q = a/b, dq = 3/(b*b);
      return [
        ['Numerador a', a, 2, 'da/dw = 2'],
        ['Denominador b', b, 1, 'db/dw = 1'],
        ['Quociente q', q, dq, 'dq/dw = (2b − a)/b²'],
        ['Perda L', (q - 1)**2, 2*(q - 1)*dq, 'dL/dq = 2(q − 1)']
      ];
    }
  },
  polynomial: {
    text: 'f(w) = (w³ + 4w² + 3w − 2)²', ref: 'C03 · EX-C03-01',
    domain: 'Todo w real. A derivada do quadrado depende do valor da camada interna.',
    stages(w) {
      const u = w**3 + 4*w*w + 3*w - 2, du = 3*w*w + 8*w + 3;
      return [['Polinômio u', u, du, 'du/dw = 3w² + 8w + 3'], ['Quadrado f', u*u, 2*u*du, 'df/du = 2u']];
    }
  },
  sine: {
    text: 'f(w) = sen⁷(2w)', ref: 'C04 · EX-C04-01',
    domain: 'Todo w real, com ângulos em radianos.',
    stages(w) {
      const s = Math.sin(2*w), c = Math.cos(2*w);
      return [['Argumento u', 2*w, 2, 'du/dw = 2'], ['Seno v', s, 2*c, 'dv/du = cos(u)'], ['Potência f', s**7, 14*s**6*c, 'df/dv = 7v⁶']];
    }
  },
  descent: {
    text: 'G(w) = w − 0,1 J′(w), J(w) = (w² − 1)²', ref: 'C05, §6.6.1 · Atualização por gradiente',
    domain: 'G′ mede a propagação local de perturbações. Nos pontos fixos, |G′| < 1 contrai perturbações pequenas.',
    stages(w) {
      const gradient = 4*w*(w*w - 1), curvature = 12*w*w - 4;
      return [['Perda J', (w*w - 1)**2, gradient, 'J′(w) = 4w(w² − 1)'],
        ['Gradiente J′', gradient, curvature, 'J″(w) = 12w² − 4'],
        ['Atualização G', w - .1*gradient, 1 - .1*curvature, 'G′(w) = 1 − 0,1 J″(w)']];
    }
  }
};

export function chain(key, w) {
  const model = chainModels[key];
  return model && finite(w) && w !== model.pole ? model.stages(w) : null;
}

export const extremaModels = {
  revenue: {
    text: 'R(q) = −2q² + 100q, 0 ≤ q ≤ 50', ref: 'C02 · EX-C02-05; interpretação pelos critérios do C06',
    f: q => q*(100-2*q), d: q => 100-4*q, dd: () => -4, min: 0, max: 50, at: 25, step: 1,
    landmarks: [[25,'máximo absoluto'],[0,'mínimo absoluto na fronteira'],[50,'mínimo absoluto na fronteira']],
    hint: 'Em q = 25, R′ troca de positivo para negativo. Compare com os extremos do intervalo para classificar o máximo absoluto.'
  },
  inflection: {
    text: 'f(x) = x⁵ + 5x³ + 5', ref: 'C06 · EX-C06-16',
    f: x => x**5 + 5*x**3 + 5, d: x => 5*x*x*(x*x+3), dd: x => 10*x*(2*x*x+3), min: -1.5, max: 1.5, at: 0, step: .05,
    landmarks: [[0,'inflexão estacionária']],
    hint: 'f′ é positiva dos dois lados de 0. A mudança de sinal em f″ produz uma inflexão com tangente horizontal.'
  },
  boundary: {
    text: 'J(w) = (w − 4)² + 2, 0 ≤ w ≤ 3', ref: 'C06 · EX-C06-24',
    f: w => (w-4)**2+2, d: w => 2*(w-4), dd: () => 2, min: 0, max: 3, at: 3, step: .1,
    landmarks: [[3,'mínimo viável'],[0,'máximo na fronteira']],
    hint: 'J decresce no intervalo viável. O mínimo está na fronteira, onde J′(3) = −2.'
  }
};
export function extrema(key, x) {
  const m = extremaModels[key];
  if (!m || !finite(x) || x < m.min || x > m.max) return null;
  return { f: m.f(x), d: m.d(x), dd: m.dd(x), type: m.landmarks.find(([z]) => z === x)?.[1] ?? 'ponto comum' };
}

export const limits = {
  common: { c: 1, form: '0/0', result: '2/3', exact: 2/3, ref: 'C07 · EX-C07-02',
    text: '(x³ − 3x² + 5x − 3)/(x² + x − 2)',
    f: x => x === 1 || x === -2 ? NaN : ((x-1)**2 + 2)/(x+2),
    d: x => (3*x*x - 6*x + 5)/(2*x+1),
    hint: 'Os polinômios são deriváveis e 2x + 1 é não nulo perto de 1. L’Hôpital dá 2/3. Cancelar x − 1 dá o mesmo limite, preservado o furo.' },
  pole: { c: -2, form: '12/0', result: 'esq. +∞ · dir. −∞', ref: 'C07 · EX-C07-09',
    text: '(2x² − 3x − 2)/[(x + 2)(3x − 7)]',
    f: x => (2*x*x-3*x-2)/((x+2)*(3*x-7)),
    hint: 'O numerador tende a 12. O denominador troca de sinal em −2, por isso separe os limites laterais. A regra de L’Hôpital não se aplica.' },
  infinity: { form: '∞/∞', result: '0', exact: 0, ref: 'C07 · EX-C07-12',
    text: 'ln(x)/x, quando x → +∞', f: x => Math.log(x)/x, d: x => 1/x,
    hint: 'Para x > 0, ambas as funções são deriváveis e a derivada do denominador é 1. O quociente das derivadas é 1/x e tende a 0.' }
};
export function limitSample(key, power) {
  const m = limits[key];
  if (!m || !finite(power)) return null;
  if (m.c === undefined) {
    const x = 10**power;
    return { x, original: m.f(x), ratio: m.d(x) };
  }
  const h = 10**(-power/2);
  const x1 = m.c-h, x2 = m.c+h;
  return { h, x1, x2, left: m.f(x1), right: m.f(x2), dLeft: m.d?.(x1), dRight: m.d?.(x2) };
}

export const differentials = {
  root: { text: '√x', f: Math.sqrt, df: x => .5/Math.sqrt(x), inDomain: x => x >= 0,
    secondBound: lo => lo > 0 ? 1/(4*lo**1.5) : null, increment: (a,h) => h/(Math.sqrt(a+h)+Math.sqrt(a)),
    ref: 'C08 · EX-C08-17', domain: 'x ≥ 0. A tangente usada na aproximação exige a > 0.' },
  log: { text: 'ln(1 + x)', f: Math.log1p, df: x => 1/(1+x), inDomain: x => x > -1,
    secondBound: lo => 1/(1+lo)**2, increment: (a,h) => Math.log1p(h/(1+a)),
    ref: 'C08 · EX-C08-22', domain: 'Mantenha a e a + dx estritamente acima de −1.' },
  square: { text: '3x² − 5', f: x => 3*x*x-5, df: x => 6*x, inDomain: () => true,
    secondBound: () => 6, increment: (a,h) => 3*h*(2*a+h),
    ref: 'C08 · EX-C08-16', domain: 'O polinômio e a tangente são definidos em toda a reta.' }
};
export function differential(key, a, h) {
  const m = differentials[key], x = a+h;
  if (!m || !finite(a,h,x) || !m.inDomain(a) || !m.inDomain(x) || !finite(m.df(a))) return null;
  const y = m.f(a), slope = m.df(a), change = m.increment(a,h), dy = slope*h;
  const exact = m.f(x), bound = m.secondBound(Math.min(a,x));
  return { x,y,slope,dy,change,exact, linear: y+dy, error: change-dy,
    relative: exact === 0 ? null : Math.abs((change-dy)/exact), bound: bound === null ? null : bound*h*h/2 };
}

export const integrands = {
  square: { f: x => x*x, F: x => x**3/3, text: 'x²', ref: 'C10 · EX-C10-01' },
  linear: { f: x => 2*x, F: x => x*x, text: '2x', ref: 'C09 · EX-C09-01' },
  jump: { f: x => x < 1 ? 2 : -1, F: x => x <= 1 ? 2*x : 3-x, text: '2 antes de 1, −1 a partir de 1', ref: 'C10 · EX-C10-10' }
};
export function riemann(key,a,b,n,sample) {
  const m = integrands[key];
  const offsets = { start: 0, middle: .5, end: 1 };
  if (!m || !finite(a,b) || !Number.isInteger(n) || n < 1 || n > 128 || !Object.hasOwn(offsets,sample)) return null;
  const grid = points(a,b,n);
  const cells = grid.slice(0,-1).map((start,i) => {
    const end = grid[i+1], x = start+(end-start)*offsets[sample];
    return { start,end,x,y: m.f(x), contribution: m.f(x)*(end-start) };
  });
  return { cells, sum: cells.reduce((sum,c) => sum+c.contribution,0), exact: m.F(b)-m.F(a), width: Math.abs(b-a)/n };
}
export function accumulate(key,a,x,c=0) {
  const m = integrands[key];
  if (!m || !finite(a,x,c)) return null;
  return { value: c+m.F(x)-m.F(a), derivative: key === 'jump' && x === 1 ? null : m.f(x) };
}

export const areaModels = {
  identity: { f: x => x, g: () => 0, H: x => x*x/2, roots: [0], a:-1,b:1, text: 'f(x) = x, g(x) = 0',
    ref: 'C11, §12.2–12.3 · Exemplo do plano digital' },
  line: { f: x => 5*x+1, g: () => 0, H: x => 2.5*x*x+x, roots: [-.2], a:-3,b:1, text: 'f(x) = 5x + 1, g(x) = 0',
    ref: 'C11 · EX-C11-01, Recurso 11b' },
  pa55: { f: x => 5*x-x*x, g: x => 2*x, H: x => 1.5*x*x-x**3/3, roots: [0,3], a:0,b:3, text: 'f(x) = 5x − x², g(x) = 2x',
    ref: 'C11 · EX-C11-07, PA-055' },
  pa56: { f: x => x, g: x => x*x-2*x, H: x => 1.5*x*x-x**3/3, roots: [0,3], a:0,b:3, text: 'f(x) = x, g(x) = x² − 2x',
    ref: 'C11 · EX-C11-07, PA-056' }
};
export function area(key,a,b) {
  const m = areaModels[key];
  if (!m || !finite(a,b)) return null;
  const lo = Math.min(a,b), hi = Math.max(a,b);
  const roots = m.roots.filter(r => r >= lo && r <= hi);
  const cuts = [lo,...roots.filter(r => r > lo && r < hi),hi];
  const pieces = cuts.slice(0,-1).map((left,i) => {
    const right = cuts[i+1], x = (left+right)/2;
    return { left,right, integral: m.H(right)-m.H(left), top: left === right ? '—' : m.f(x) >= m.g(x) ? 'f' : 'g' };
  });
  return { roots,pieces, integral: m.H(b)-m.H(a), geometric: pieces.reduce((sum,p) => sum+Math.abs(p.integral),0) };
}

export function simpson(f,a,b,n=160) {
  const h = (b-a)/n;
  let sum = f(a)+f(b);
  for (let i=1; i<n; i++) sum += (i%2 ? 4 : 2)*f(a+i*h);
  return h*sum/3;
}

export const methods = {
  substitute: {
    f: x => x*(1+x*x)**3, F: x => (1+x*x)**4/8, dF: x => 8*x*(1+x*x)**3/8,
    a:0,b:2, text: 'x(1 + x²)³', method: 'substitution', ref: 'C12 · EX-C12-17',
    steps: ['Escolha u = 1 + x². O fator x acompanha a derivada da expressão interna.',
      'Como du = 2x dx, a integral passa a ∫u³ du/2. Troque os limites por u(a) e u(b), na ordem do percurso.',
      'Use a primitiva u⁴/8. Em x, F(x) = (1 + x²)⁴/8, cuja derivada recupera o integrando.'],
    limits: (a,b) => [1+a*a,1+b*b]
  },
  reverse: {
    f: x => 2*x*Math.cos(x*x), F: x => Math.sin(x*x), dF: x => Math.cos(x*x)*2*x,
    a:-1,b:2, text: '2x cos(x²)', method: 'substitution', ref: 'C12 · EX-C12-19',
    steps: ['Use u = x², com du = 2x dx. O novo integrando é cos(u).',
      'Se atravessar x = 0, o percurso em u muda de sentido. As partes percorridas em sentidos opostos se cancelam.',
      'O saldo é sen(b²) − sen(a²). A primitiva composta fornece a mesma avaliação.'],
    limits: (a,b) => [a*a,b*b]
  },
  parts: {
    f: x => x*Math.exp(-x), F: x => -(x+1)*Math.exp(-x),
    dF: x => -Math.exp(-x)+(x+1)*Math.exp(-x),
    a:0,b:1, text: 'x exp(−x)', method: 'parts', ref: 'C13 · EX-C13-06, Recurso 13a',
    steps: ['Separe u = x e dv = exp(−x) dx. Derivar u reduz seu grau.',
      'Use du = dx e v = −exp(−x). A regra ∫u dv = uv − ∫v du conserva o sinal de v.',
      'A primitiva é −(x + 1)exp(−x). O termo extra da regra do produto cancela ao derivar.']
  },
  fractions: {
    f: x => 1/((x-1)*(x+2)), F: x => (Math.log(Math.abs(x-1))-Math.log(Math.abs(x+2)))/3,
    dF: x => 1/(3*(x-1))-1/(3*(x+2)), poles:[-2,1],
    a:2,b:3, text: '1/[(x − 1)(x + 2)]', method: 'fractions', ref: 'C14 · EX-C14-01, Plano 14 (limites acrescentados no laboratório)',
    steps: ['O denominador tem dois fatores lineares distintos. Escreva A/(x − 1) + B/(x + 2).',
      'Multiplique pelo denominador: 1 = A(x + 2) + B(x − 1). Em 1 e −2, obtemos A = 1/3 e B = −1/3.',
      'Em cada componente do domínio, F(x) = [ln|x − 1| − ln|x + 2|]/3. A diferença só pode ser avaliada sem cruzar polos.']
  },
  repeated: {
    f: x => x**3/(x+1)**2, F: x => x*x/2-2*x+3*Math.log(Math.abs(x+1))+1/(x+1),
    dF: x => x-2+3/(x+1)-1/(x+1)**2, poles:[-1],
    a:1,b:3, text: 'x³/(x + 1)²', method: 'fractions', ref: 'C14 · EX-C14-17, PA-064',
    steps: ['Como o grau do numerador é maior, comece pela divisão polinomial.',
      'A decomposição é x − 2 + 3/(x + 1) − 1/(x + 1)². Recomponha o denominador para conferi-la.',
      'Integre termo a termo. F(x) = x²/2 − 2x + 3 ln|x + 1| + 1/(x + 1).']
  }
};
export function integralMethod(key,a,b) {
  const m = methods[key];
  if (!m || !finite(a,b) || m.poles?.some(p => p >= Math.min(a,b) && p <= Math.max(a,b))) return null;
  const x = (a+b)/2;
  return { exact: m.F(b)-m.F(a), approx: simpson(m.f,a,b), x, f: m.f(x), df: m.dF(x), transformed: m.limits?.(a,b) };
}

export const revolutionPresets = {
  cylinder: { L:2, r0:3,r1:3,hole:0,axis:'horizontal', ref:'Plano digital · cilindro de raio 3 e comprimento 2' },
  coneVolume: { L:6,r0:0,r1:3,hole:0,axis:'horizontal', ref:'C16 · EX-C16-04' },
  coneArea: { L:4,r0:0,r1:3,hole:0,axis:'horizontal', ref:'C17 · EX-C17-01' },
  frustum: { L:4,r0:1,r1:3,hole:0,axis:'vertical', ref:'C17 · EX-C17-02' },
  bushing: { L:8,r0:3,r1:2,hole:1,axis:'horizontal', ref:'C16 · EX-C16-13 e C17 · EX-C17-07 (convertidos de mm para cm)' },
  mesh: { L:5,r0:2,r1:2,hole:0,axis:'horizontal', ref:'C17 · EX-C17-06' }
};

export const arcModels = {
  line: { point: t => [t,2*t], end:3, exact:3*Math.sqrt(5), units:'u.c.', text:'y = 2x, 0 ≤ x ≤ 3', ref:'Plano digital · reta. Compare com C15, EX-C15-01' },
  chapterLine: { point: t => [1+t,1+2*t], end:1, exact:Math.sqrt(5), units:'u.c.', text:'y = 2x − 1, 1 ≤ x ≤ 2', ref:'C15 · EX-C15-01' },
  bezier: { point: t => [400*t,200*t*t], end:1, exact:200*(Math.SQRT2+Math.asinh(1)), units:'px', text:'B(t) = (400t, 200t²), 0 ≤ t ≤ 1', ref:'C15 · EX-C15-09' }
};
export function arc(key,n) {
  const m = arcModels[key];
  if (!m || !Number.isInteger(n) || n < 1 || n > 128) return null;
  const polygon = points(0,m.end,n).map(m.point);
  const length = polygon.slice(1).reduce((s,[x,y],i) => s+Math.hypot(x-polygon[i][0],y-polygon[i][1]),0);
  return { polygon,length,exact:m.exact };
}

export function revolution({ L,r0,r1,hole,n,panels,section }) {
  if (!finite(L,r0,r1,hole,section) || L <= 0 || r0 < 0 || r1 < 0 || Math.max(r0,r1) === 0 ||
      hole < 0 || hole > Math.min(r0,r1) || (hole === r0 && hole === r1) ||
      section < 0 || section > 1 || !Number.isInteger(n) || n < 1 || n > 128 ||
      !Number.isInteger(panels) || panels < 3 || panels > 128) return null;
  const radius = t => r0+(r1-r0)*t;
  const slant = Math.hypot(L,r0-r1);
  const outer = pi*(r0+r1)*slant;
  const inner = 2*pi*hole*L;
  const lateral = outer+inner, caps = pi*(r0*r0+r1*r1-2*hole*hole);
  const volume = pi*L*((r0*r0+r0*r1+r1*r1)/3-hole*hole);
  const discs = Array.from({ length:n }, (_,i) => {
    const x = L*(i+.5)/n, r = radius(x/L);
    return { x,r,volume: pi*(r*r-hole*hole)*L/n };
  });
  const facetedSlant = Math.hypot(L,(r1-r0)*Math.cos(pi/panels));
  const mesh = panels*Math.sin(pi/panels)*((r0+r1)*facetedSlant+2*hole*L);
  return { radius,slant,volume,outer,inner,lateral,caps,mesh,discs, midpoint:discs.reduce((s,d)=>s+d.volume,0),
    sliceArea:pi*(radius(section)**2-hole*hole) };
}
