import { DEFAULT_ERRORS, NO_ERRORS, observedPoint, reconstructPoint, estimatedErrors, parameters, sampleArc, arcMetrics } from '../lib/inverse-geometry.js';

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
// Ambos paneles usan exactamente la misma escala y los mismos centros.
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
function render() {
  const level = Number($('level').value), count = 2 ** level;
  const errors = Object.fromEntries(keys.map(key => [key, Number(errorControls[key].value)]));
  const correction = Object.fromEntries(keys.map(key => [key, Number(controls[key].value)]));
  const guess = estimatedErrors(errors, correction);
  const p = parameters(errors), g = parameters(guess);
  const observation = t => observedPoint(t, errors);
  const reconstruction = t => reconstructPoint(observation(t), guess);

  $('level-value').textContent = level + ' · ' + count + ' arcos por lado';
  for (const key of keys) {
    $(key+'-value').textContent = correction[key] + '%';
    $('error-'+key+'-value').textContent = signed(errors[key]);
  }
  $('source-params').textContent = 'π usado = '+fmt(p.angle,5)+' · seno × '+fmt(p.sin,2)+' · coseno × '+fmt(p.cos,2);
  $('estimated-params').textContent = 'π estimado = '+fmt(g.angle,5)+' · seno × '+fmt(g.sin,2)+' · coseno × '+fmt(g.cos,2);

  const observed = arcMetrics(observation), recovered = arcMetrics(reconstruction);
  $('observed-length').textContent = fmt(observed.length,5);
  $('recovered-length').textContent = fmt(recovered.length,5);
  $('residual').textContent = fmt(100*recovered.maxError,2)+'%';
  $('last-height').textContent = fmt(1/count,5)+' R';
  $('status').textContent = recovered.maxError < 1e-10
    ? '¡Reconstruido! Las curvas coinciden con la geometría de referencia.'
    : 'Deshaz los errores y compara la reconstrucción con el patrón euclídeo.';

  const ideal = $('ideal'), inverse = $('overlay');
  plotBase(ideal);
  draw(ideal, level, t => observedPoint(t));
  guide(ideal);
  plotBase(inverse);
  draw(inverse, level, t => observedPoint(t), '#e6edf7', { dashed:true, opacity:.42 });
  draw(inverse, level, observation, '#efa55b', { opacity:.87, width:2.4 });
  draw(inverse, level, reconstruction, '#62e4cf');
  guide(inverse);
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
Object.entries(DEFAULT_ERRORS).forEach(([key, value]) => { errorControls[key].value = value; });
render();
