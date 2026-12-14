export function animateSpaceflight(cover: HTMLElement, reducedMotion: MediaQueryList) {
  const ship = cover.querySelector<HTMLElement>('.hero-spacecraft');
  const hole = cover.querySelector<HTMLElement>('.hero-black-hole');
  if (!ship || !hole) return;

  // Entry point, two bend points and duration. All positions are relative to the cover.
  const routes = [
    { from: [-.06, .28], through: [[.32, .10], [.58, .93]], duration: 11 },
    { from: [1.07, .23], through: [[.76, .09], [.54, .60]], duration: 9 },
    { from: [-.06, .81], through: [[.44, 1.02], [.58, .38]], duration: 12 },
    { from: [.46, -.07], through: [[.11, .37], [.59, .77]], duration: 10 }
  ];
  let routeIndex = 0;
  let elapsed = 0;
  let frame = 0;
  let lastTime = 0;
  let inView = true;
  let position = { x: 0, y: 0 };
  let heading = 0;
  let gust = 0;
  let pointer: { x: number; y: number } | undefined;

  function wake() {
    if (!frame && inView && !reducedMotion.matches && !cover.classList.contains('hero-animation-paused')) {
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(now: number) {
    frame = 0;
    if (!inView || reducedMotion.matches || cover.classList.contains('hero-animation-paused')) {
      lastTime = 0;
      return;
    }
    const dt = lastTime ? Math.min(.5, (now - lastTime) / 1000) : 0;
    lastTime = now;
    elapsed += dt;
    const route = routes[routeIndex];
    if (elapsed >= route.duration + 2.5) {
      elapsed = 0;
      routeIndex = (routeIndex + 1) % routes.length;
      gust = 0;
    }
    const current = routes[routeIndex];
    const bounds = cover.getBoundingClientRect();
    const accretion = hole.getBoundingClientRect();
    const centerX = accretion.left - bounds.left + accretion.width / 2;
    const centerY = accretion.top - bounds.top + accretion.height / 2;
    const radius = Math.min(64, accretion.width * .22);
    const direction = routeIndex % 2 ? -1 : 1;
    const entryAngle = direction > 0 ? Math.PI : 0;
    const entryX = centerX + radius * Math.cos(entryAngle);
    const entryY = centerY;
    let x: number, y: number, opacity: number, scale: number;

    if (elapsed < current.duration) {
      const t = elapsed / current.duration;
      const inverse = 1 - t;
      const blend = (a: number, b: number, c: number, d: number) =>
        inverse ** 3 * a + 3 * inverse ** 2 * t * b + 3 * inverse * t ** 2 * c + t ** 3 * d;
      x = blend(current.from[0] * bounds.width, current.through[0][0] * bounds.width, current.through[1][0] * bounds.width, entryX);
      y = blend(current.from[1] * bounds.height, current.through[0][1] * bounds.height, current.through[1][1] * bounds.height, entryY);
      const distance = pointer ? Math.hypot(pointer.x - x, pointer.y - y) : Infinity;
      const nearby = Math.max(0, 1 - distance / 115);
      gust = Math.max(0, gust - dt * 1.45);
      const shake = Math.sin(now / 37) * (nearby * 3 + gust * 15);
      x += shake * .45;
      y += shake;
      opacity = Math.min(1, t * 10);
      scale = 1;
    } else {
      const t = Math.min(1, (elapsed - current.duration) / 2);
      const orbit = radius * (1 - t) ** 1.35;
      const angle = entryAngle + direction * (t * 3.2 + t ** 2 * 10);
      x = centerX + Math.cos(angle) * orbit;
      y = centerY + Math.sin(angle) * orbit * .65;
      scale = 1 - t * .92;
      opacity = 1 - t;
    }

    const dx = x - position.x, dy = y - position.y;
    if (Math.hypot(dx, dy) > .1) heading = Math.atan2(dy, dx);
    position = { x, y };
    ship.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${heading}rad) scale(${scale})`;
    ship.style.opacity = String(opacity);
    wake();
  }

  cover.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const rect = cover.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }, { passive: true });
  cover.addEventListener('pointerleave', () => { pointer = undefined; });
  cover.addEventListener('click', event => {
    if (reducedMotion.matches || cover.classList.contains('hero-animation-paused') ||
      (event.target instanceof Element && event.target.closest('a, button, input, summary'))) return;
    const rect = cover.getBoundingClientRect();
    if (Math.hypot(event.clientX - rect.left - position.x, event.clientY - rect.top - position.y) <= 44) gust = 1;
  });
  cover.querySelector('.hero-animation-control')?.addEventListener('click', wake);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      ship.style.removeProperty('transform');
      ship.style.removeProperty('opacity');
    }
    wake();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) wake();
    });
    observer.observe(cover);
  }
  wake();
}
