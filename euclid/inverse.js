import { DEFAULT_ERRORS, observedPoint, estimatedErrors, parameters, sampleArc, observedMeshPoint, reconstructMeshPoint, meshMetrics, appearance } from '../lib/inverse-geometry.js';

const root = document.getElementById('inverse-geometry');
const $ = id => root.querySelector('#ig-' + id);
const keys = ['pi', 'sin', 'cos'];
const controls = Object.fromEntries(keys.map(key => [key, $(key)]));
const errorControls = Object.fromEntries(keys.map(key => [key, $('error-' + key)]));
const fmt = (n, digits = 3) => n.toLocaleString('es-ES', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const signed = n => (n > 0 ? '+' : '') + fmt(n, 0) + '%';
const colors = ['#7addd0', '#88bdeb', '#d2adf0', '#f0ce84'];
const ns = 'http://www.w3.org/2000/svg';
function element(tag, attributes) {
  const node = document.createElementNS(ns, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}
// El panel izquierdo conserva la construcción original de circunferencias.
const centerX = 160, centerY = 160, R = 108;
function pathFor(points, level) {
  const count = 2 ** level, radius = R / count;
  const parts = [];
  for (let j = 0; j < count; j++) {
    const cx = centerX - R + (2 * j + 1) * radius;
    for (const sign of [-1, 1]) {
      parts.push(points.map(([x, y], i) =>
        (i ? 'L' : 'M') + (cx + radius * x).toFixed(2) + ' ' + (centerY + sign * radius * y).toFixed(2)
      ).join(''));
    }
  }
  return parts.join('');
}
function draw(svg, level, pointAt, color, options = {}) {
  const frag = document.createDocumentFragment();
  for (let k = 0; k <= level; k++) {
    const points = sampleArc(pointAt, k < 4 ? 48 : k < 6 ? 24 : 12);
    frag.append(element('path', {
      d: pathFor(points, k), fill: 'none',
      stroke: color ? color : colors[k % colors.length],
      'stroke-width': options.width ?? (k === level ? 1.6 : 1),
      opacity: options.opacity ?? (k === level ? 1 : .82),
      'stroke-dasharray': options.dashed ? '3 3' : 'none'
    }));
  }
  svg.append(frag);
}
function plotBase(svg) {
  svg.replaceChildren();
  const grid = element('g', { stroke: '#c0d0e0', opacity: .14, 'stroke-width': .65 });
  for (let pos = 16; pos < 320; pos += 24) {
    grid.append(element('path', { d: 'M'+pos+' 10V310 M10 '+pos+'H310' }));
  }
  svg.append(grid, element('path', { d: 'M52 160H268', stroke: '#eee1b8', 'stroke-width': 1.3, 'stroke-dasharray': '4 3' }));
}
function guide(svg) {
  for (const x of [52,160,268]) svg.append(element('circle', { cx:x, cy:160, r:1.75, fill:'#eee1b8' }));
  const label = element('text', { x:160, y:306, 'text-anchor':'middle', fill:'#eee1b8', 'font-size':12 });
  label.textContent = 'Diámetro = 2R';
  svg.append(label);
}
// Malla regular y mallas esquemáticas de espaciamiento geodésico.
// El panel principal solo transforma coordenadas, no la métrica intrínseca.
function meshPath(pointAt, cx, cy, scale, divisions = 8, samples = 32) {
  const path = [];
  for (let i = 0; i <= divisions; i++) {
    const fixed = 2*i/divisions-1;
    for (const axis of [0,1]) {
      for (let j = 0; j <= samples; j++) {
        const t = 2*j/samples-1;
        const [x,y] = pointAt(axis===0 ? [fixed,t] : [t,fixed]);
        path.push((j?'L':'M')+(cx+scale*x).toFixed(2)+' '+(cy-scale*y).toFixed(2));
      }
    }
  }
  return path.join('');
}
function meshLayer(svg, pointAt, cx, cy, scale, color, width, opacity, divisions = 8, dashed = false) {
  svg.append(element('path', {
    d:meshPath(pointAt,cx,cy,scale,divisions), fill:'none', stroke:color,
    'stroke-width':width, opacity,
    'stroke-linecap':'round','stroke-linejoin':'round',
    'stroke-dasharray':dashed?'3 3':'none'
  }));
}
function svgText(svg,x,y,content,size=11,fill='#dbe6f2') {
  const el=element('text',{x,y,fill,'font-size':size,'font-weight':500,'text-anchor':'middle'});
  el.textContent=content; svg.append(el);
}
function meshPanel(svg, observation, reconstruction, observed, recovered) {
  svg.replaceChildren();
  const identity = point => point;
  const scale = Math.min(87,136/Math.max(1,observed.maxX,recovered.maxX),100/Math.max(1,observed.maxY,recovered.maxY));
  meshLayer(svg,identity,160,119,scale,'#cbd9e9',1.05,.55,8,true);
  meshLayer(svg,observation,160,119,scale,'#efa55b',2,.9);
  meshLayer(svg,reconstruction,160,119,scale,'#62e4cf',1.15,.98);
  svgText(svg,160,12,'Malla de referencia y reconstrucción',11);
  svg.append(element('path',{d:'M16 228H304',stroke:'#c0d0e0',opacity:.25}));
  const refs=[
    {cx:56, sign:'K > 0', color:'#a7c7ef', f:y=>Math.cos(.9*y)},
    {cx:160, sign:'K = 0', color:'#7addd0', f:()=>1},
    {cx:264, sign:'K < 0', color:'#dab6eb', f:y=>Math.cosh(.9*y)}
  ];
  for (const ref of refs) {
    // Mismo intervalo de comparación. Se representa únicamente el
    // espaciamiento transversal de geodésicas con separación inicial paralela.
    meshLayer(svg,([x,y])=>[x*ref.f(y),y],ref.cx,259,20,ref.color,1.05,.9,4);
    svgText(svg,ref.cx,296,ref.sign,15,ref.color);
  }
}
function render() {
  const level = Number($('level').value), count = 2 ** level;
  const errors = Object.fromEntries(keys.map(key => [key, Number(errorControls[key].value)]));
  const correction = Object.fromEntries(keys.map(key => [key, Number(controls[key].value)]));
  const guess = estimatedErrors(errors, correction);
  const p = parameters(errors), g = parameters(guess);
  const observation = point => observedMeshPoint(point, errors);
  const reconstruction = point => reconstructMeshPoint(observation(point), guess);

  $('level-value').textContent = level + ' · ' + count + ' arcos por lado';
  for (const key of keys) {
    $(key+'-value').textContent = correction[key] + '%';
    $('error-'+key+'-value').textContent = signed(errors[key]);
  }
  $('source-params').textContent = 'π usado = '+fmt(p.angle,5)+' · seno × '+fmt(p.sin,2)+' · coseno × '+fmt(p.cos,2);
  $('estimated-params').textContent = 'π estimado = '+fmt(g.angle,5)+' · seno × '+fmt(g.sin,2)+' · coseno × '+fmt(g.cos,2);

  const observed = meshMetrics(observation), recovered = meshMetrics(reconstruction);
  $('observed-ratio').textContent = fmt(observed.ratio,2);
  $('recovered-ratio').textContent = fmt(recovered.ratio,2);
  $('appearance').textContent = appearance(observed.ratio)+' → '+appearance(recovered.ratio);
  $('residual').textContent = fmt(100*recovered.maxError,2)+'%';
  $('last-height').textContent = fmt(1/count,5)+' R';
  $('status').textContent = recovered.maxError < 1e-10
    ? '¡Reconstruido! La malla vuelve a ser regular y paralela.'
    : 'Deshaz los errores y compara la reconstrucción con el patrón euclídeo.';

  const ideal = $('ideal'), inverse = $('overlay');
  plotBase(ideal);
  draw(ideal, level, t => observedPoint(t));
  guide(ideal);
  meshPanel(inverse, observation, reconstruction, observed, recovered);
}
let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; render(); });
}
root.querySelectorAll('input[type=range]').forEach(input => input.addEventListener('input', schedule));
$('correct-all').addEventListener('click', () => {
  keys.forEach(key => { controls[key].value = 100; });
  schedule();
});
$('reset').addEventListener('click', () => {
  keys.forEach(key => { controls[key].value = 0; errorControls[key].value = DEFAULT_ERRORS[key]; });
  $('level').value = 3;
  schedule();
});
const presets = {
  convergent: {pi:12,sin:-18,cos:15},
  flat: {pi:0,sin:0,cos:0},
  divergent: DEFAULT_ERRORS
};
for (const [id, values] of Object.entries(presets)) {
  $('preset-'+id).addEventListener('click', () => {
    keys.forEach(key => { errorControls[key].value = values[key]; controls[key].value = 0; });
    schedule();
  });
}
Object.entries(DEFAULT_ERRORS).forEach(([key, value]) => { errorControls[key].value = value; });
render();
