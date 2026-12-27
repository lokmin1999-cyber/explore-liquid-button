const btn = document.querySelector('.blob-btn');
const svg = btn.querySelector('svg');
const shapes = btn.querySelectorAll('.shape');
const ripple = btn.querySelector('.ripple');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Outline points around the centre (220,140). Edit these to reshape the button.
const points = [[-180,-5],[-170,-64],[-118,-100],[-52,-94],[20,-76],[102,-74],
  [164,-46],[180,8],[152,62],[92,84],[0,82],[-92,84],[-156,62]]
  .map(([x, y]) => ({ x, y, offset: 0, speed: 0 }));

let pointer = null, hover = 0, rippleStart = 0, rippleAt = null;

function toSvg(e) {
  const r = svg.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 440 / r.width - 220,
           y: (e.clientY - r.top) * 280 / r.height - 140 };
}

// Smooth closed curve through all points
function path(p) {
  const n = p.length;
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ` +
         `${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
  }
  return d + 'Z';
}

function frame(t) {
  hover += ((pointer ? 1 : 0) - hover) * .08;
  const d = path(points.map((p, i) => {
    let target = calm ? 0 : Math.sin(t / 600 + i * 1.7) * (1.5 + hover * 4);
    if (pointer && !calm) {
      const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
      target += Math.max(0, 1 - dist / 140) * 18;
    }
    p.speed = (p.speed + (target - p.offset) * .09) * .84; // spring
    p.offset += p.speed;
    const k = 1 + p.offset / Math.hypot(p.x, p.y);
    return [220 + p.x * k, 140 + p.y * k];
  }));
  shapes.forEach(s => s.setAttribute('d', d));

  if (rippleAt) {
    const k = Math.max(0, Math.min((t - rippleStart) / 650, 1));
    ripple.setAttribute('cx', rippleAt.x + 220);
    ripple.setAttribute('cy', rippleAt.y + 140);
    ripple.setAttribute('r', 380 * (1 - (1 - k) ** 3));
    ripple.style.opacity = .5 * (1 - k);
    if (k === 1) rippleAt = null;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

btn.addEventListener('pointermove', e => pointer = toSvg(e));
btn.addEventListener('pointerleave', () => pointer = null);
btn.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointer = null; });
btn.addEventListener('pointercancel', () => pointer = null);

btn.addEventListener('click', e => {
  rippleAt = e.detail ? toSvg(e) : { x: 0, y: 0 }; // detail 0 = keyboard
  rippleStart = performance.now();
  if (!calm) points.forEach((p, i) => p.speed += i % 2 ? 9 : -9); // jelly wobble
  btn.classList.add('pressing');
  setTimeout(() => btn.classList.remove('pressing'), 120);
  btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true');
  // Add your action here, e.g. location.href = 'explore.html';
});
