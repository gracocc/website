const cover = document.querySelector<HTMLElement>('[data-observatory]');
const stars = cover?.querySelector<HTMLCanvasElement>('.observatory-stars');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

if (cover && stars) {
  const sky = cover;
  const canvas = stars;
  const context = canvas.getContext('2d');
  function drawStars() {
    if (!context) return;
    const width = Math.max(1, Math.min(1400, sky.clientWidth));
    const height = Math.max(1, Math.round(width * sky.clientHeight / Math.max(1, sky.clientWidth)));
    canvas.width = width;
    canvas.height = height;
    let seed = 1879;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const count = width < 600 ? 95 : 215;
    for (let index = 0; index < count; index++) {
      const x = random() * width, y = random() * height, light = random();
      context.globalAlpha = .28 + light * .62;
      context.fillStyle = index % 6 ? '#e2ecff' : '#8eb9ff';
      context.beginPath();
      context.arc(x, y, .36 + light ** 3 * 1.02, 0, 2 * Math.PI);
      context.fill();
    }
  }
  function move(x: number,y: number) {
    sky.style.setProperty('--mist-x', x * 49 + 'px');
    sky.style.setProperty('--mist-y', y * 36 + 'px');
    sky.style.setProperty('--stars-x', x * 17 + 'px');
    sky.style.setProperty('--stars-y', y * 12 + 'px');
  }
  sky.addEventListener('pointermove', event => {
    if (reduce.matches) return;
    const bounds = sky.getBoundingClientRect();
    move((event.clientX - bounds.left) / bounds.width - .5, (event.clientY - bounds.top) / bounds.height - .5);
  }, {passive:true});
  for (const event of ['pointerleave','pointercancel']) sky.addEventListener(event, () => move(0,0));
  sky.addEventListener('pointerup', event => { if (event.pointerType === 'touch') move(0,0); });
  reduce.addEventListener('change', () => move(0,0));
  new ResizeObserver(drawStars).observe(sky);
  drawStars();
}
