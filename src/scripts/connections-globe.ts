const root = document.querySelector<HTMLElement>('[data-connections]');

if (root) {
  const viewport = root.querySelector<HTMLElement>('[data-globe]')!;
  const canvas = viewport.querySelector('canvas')!;
  const city = root.querySelector<HTMLSelectElement>('[data-places]')!;
  const directory = root.querySelector<HTMLSelectElement>('[data-directory]')!;
  const locationLabel = root.querySelector<HTMLElement>('[data-location-label]')!;
  const announcement = root.querySelector<HTMLElement>('[data-announcement]')!;
  const pause = root.querySelector<HTMLButtonElement>('[data-animation]')!;
  const pins = [...root.querySelectorAll<HTMLButtonElement>('[data-pin]')];
  const avatars = [...root.querySelectorAll<HTMLButtonElement>('.connection-person')];
  const profiles = [...root.querySelectorAll<HTMLElement>('[data-profile]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const angle = Math.PI / 180;
  const coordinates = pins.map(pin => ({ pin, lat: Number(pin.dataset.lat) * angle, lon: Number(pin.dataset.lon) * angle }));
  let lat = -18 * angle;
  let lon = -68 * angle;
  let selectedPlace = city.value;
  let paused = false;
  let visible = true;
  let dirty = true;
  let nextFrame = 0;
  let lastFrame = 0;
  let texture: ImageData | undefined;
  const ctx = canvas.getContext('2d', { alpha: true });
  const size = canvas.width;
  const radius = size / 2 - 4;
  const picture = ctx?.createImageData(size, size);
  const pixels = [];

  for (let iy = 0; iy < size; iy++) for (let ix = 0; ix < size; ix++) {
    const x = (ix + .5 - size / 2) / radius;
    const y = (size / 2 - iy - .5) / radius;
    const edge = 1 - x * x - y * y;
    if (edge > 0) {
      const z = Math.sqrt(edge);
      pixels.push({ x, y, z, at: (iy * size + ix) * 4, light: .67 + .32 * Math.max(0, -.34*x + .36*y + .87*z) });
    }
  }

  const wrap = (value: number) => value - Math.floor(value);
  function render(time: number) {
    const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
    if (ctx && picture && texture) {
      const source = texture.data, data = picture.data;
      const width = texture.width, height = texture.height;
      const phase = motion.matches ? 0 : time * .002;
      for (const { x, y, z, at, light } of pixels) {
        const phi = Math.asin(y * cosLat + z * sinLat);
        const u = wrap((lon + Math.atan2(x, z * cosLat - y * sinLat)) / (2 * Math.PI) + .5);
        const v = .5 - phi / Math.PI;
        const i = ((Math.min(height - 1, Math.floor(v * height)) * width) + Math.floor(u * width)) * 4;
        const r = source[i], g = source[i + 1], b = source[i + 2];
        const sea = b > r * 1.2 && b > g * 1.08 && r < 98;
        const ripple = sea ? Math.max(0, Math.sin(v * 150 + u * 32 + 1.6 * Math.sin(u * 53 - phase * .35) - phase) + .42 * Math.sin(v * 214 - u * 37 + phase * .7)) * 4.5 : 0;
        data[at] = r * light + ripple * .5;
        data[at + 1] = g * light + ripple;
        data[at + 2] = b * light + ripple * 1.45 + (1 - z) * 11;
        data[at + 3] = 255;
      }
      ctx.putImageData(picture, 0, 0);
    }
    for (const { pin, lat: phi, lon: lambda } of coordinates) {
      const delta = lambda - lon;
      const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
      const facing = sinLat * sinPhi + cosLat * cosPhi * Math.cos(delta);
      pin.hidden = facing < .06;
      pin.style.left = (50 + 100 * radius / size * cosPhi * Math.sin(delta)) + '%';
      pin.style.top = (50 - 100 * radius / size * (cosLat * sinPhi - sinLat * cosPhi * Math.cos(delta))) + '%';
      pin.toggleAttribute('data-active', pin.dataset.pin === selectedPlace);
    }
  }

  function schedule() {
    if (!nextFrame && visible) nextFrame = requestAnimationFrame(tick);
  }

  function tick(time: number) {
    nextFrame = 0;
    const animated = !!texture && !motion.matches && !paused;
    if (dirty || (animated && time - lastFrame >= 55)) {
      render(time);
      dirty = false;
      lastFrame = time;
    }
    if (animated) schedule();
  }

  function refresh() {
    dirty = true;
    schedule();
  }

  function selectPerson(slug: string, recenter = false, announce = false) {
    const avatar = avatars.find(button => button.dataset.person === slug);
    if (!avatar) return;
    selectedPlace = avatar.dataset.place ?? '';
    const location = coordinates.find(item => item.pin.dataset.pin === selectedPlace);
    if (location) {
      city.value = selectedPlace;
      locationLabel.textContent = location.pin.getAttribute('aria-label');
      if (recenter) { lat = location.lat; lon = location.lon; }
    } else {
      city.selectedIndex = -1;
      locationLabel.textContent = root?.closest('html')?.lang === 'en' ? 'Academic location unconfirmed' : 'Sede académica por confirmar';
    }
    for (const button of avatars) {
      button.hidden = selectedPlace ? button.dataset.place !== selectedPlace : button !== avatar;
      button.setAttribute('aria-pressed', String(button === avatar));
    }
    for (const profile of profiles) profile.hidden = profile.dataset.profile !== slug;
    directory.value = slug;
    if (announce) announcement.textContent = avatar.textContent?.trim() ?? '';
    refresh();
  }

  for (const avatar of avatars) {
    const select = (announce = false) => selectPerson(avatar.dataset.person ?? '', false, announce);
    avatar.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') select(); });
    avatar.addEventListener('focus', () => select());
    avatar.addEventListener('click', () => select(true));
  }
  for (const pin of pins) pin.addEventListener('click', () => selectPerson(pin.dataset.person ?? '', false, true));
  city.addEventListener('change', () => selectPerson(city.selectedOptions[0]?.dataset.person ?? '', true, true));
  directory.addEventListener('change', () => selectPerson(directory.value, true, true));
  for (const turn of root.querySelectorAll<HTMLButtonElement>('[data-turn]')) {
    turn.addEventListener('click', () => { lon += Number(turn.dataset.turn) * angle; refresh(); });
  }
  function syncMotion() { pause.hidden = motion.matches; refresh(); }
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? '▶' : '⏸';
    refresh();
  });
  motion.addEventListener('change', syncMotion);

  let drag: { id: number; x: number; y: number } | undefined;
  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button'))) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    lon -= (event.clientX - drag.x) * .008;
    lat = Math.max(-1.52, Math.min(1.52, lat + (event.clientY - drag.y) * .008));
    drag.x = event.clientX;
    drag.y = event.clientY;
    refresh();
  });
  viewport.addEventListener('lostpointercapture', () => { drag = undefined; });

  const image = new Image();
  image.addEventListener('load', () => {
    if (!ctx) return;
    const flat = document.createElement('canvas');
    flat.width = image.naturalWidth;
    flat.height = image.naturalHeight;
    const source = flat.getContext('2d', { willReadFrequently: true });
    if (!source) return;
    source.drawImage(image, 0, 0);
    texture = source.getImageData(0, 0, flat.width, flat.height);
    refresh();
  });
  image.src = root.dataset.texture ?? '';
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) refresh();
    });
    observer.observe(viewport);
  }
  syncMotion();
  selectPerson(root.dataset.initial ?? '');
}
