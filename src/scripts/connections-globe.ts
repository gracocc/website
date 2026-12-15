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
  const byId = new Map(coordinates.map(point => [point.pin.dataset.pin, point]));
  const arcs = (JSON.parse(root.dataset.routes || '[]') as [string, string][]).map(([from, to]) => {
    const endpoints = [byId.get(from)!, byId.get(to)!];
    const [a, b] = endpoints.map(({lat, lon}) => [Math.cos(lat)*Math.cos(lon), Math.sin(lat), Math.cos(lat)*Math.sin(lon)]);
    const span = Math.acos(Math.min(1, a.reduce((dot, value, axis) => dot + value*b[axis], 0)));
    const points = Array.from({length:41}, (_, i) => {
      const t = i/40;
      const height = 1 + Math.sin(t*Math.PI) * Math.min(.16,span*.42);
      return a.map((value, axis) => height * (value*Math.sin((1-t)*span) + b[axis]*Math.sin(t*span))/Math.sin(span));
    });
    return {from, to, points};
  });
  let flight: { lat: number; lon: number; dLat: number; dLon: number; start: number } | undefined;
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
  const radius = size * .436;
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
    const sinLon = Math.sin(lon), cosLon = Math.cos(lon);
    ctx?.clearRect(0, 0, size, size);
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
        const ripple = sea ? Math.max(0, Math.sin(v * 150 + u * 32 + 1.6 * Math.sin(u * 53 - phase * .35) - phase) + .42 * Math.sin(v * 214 - u * 37 + phase * .7)) * 2.7 : 0;
        data[at] = r * light + ripple * .5;
        data[at + 1] = g * light + ripple;
        const air = (1-z)**3;
        data[at] += air*10;
        data[at + 1] += air*22;
        data[at + 2] = b * light + ripple * 1.45 + air*48;
        data[at + 3] = Math.min(255,z*2600);
      }
      ctx.putImageData(picture, 0, 0);
      const half = size/2;
      const limb = ctx.createRadialGradient(half,half,radius-1,half,half,radius+12);
      limb.addColorStop(0,'#759ed670');
      limb.addColorStop(1,'#759ed600');
      ctx.fillStyle = limb;
      ctx.beginPath();
      ctx.arc(half,half,radius+12,0,2*Math.PI);
      ctx.arc(half,half,radius-1,0,2*Math.PI);
      ctx.fill('evenodd');
      for (const {from,to,points} of arcs) {
        if (from !== selectedPlace && to !== selectedPlace) continue;
        const path = points.map(([x,y,z]) => {
          const depth = x*cosLon + z*sinLon;
          const px = z*cosLon - x*sinLon;
          const py = y*cosLat - depth*sinLat;
          const facing = y*sinLat + depth*cosLat;
          return {x:half+px*radius,y:half-py*radius, visible:facing>0 || px*px+py*py>1};
        });
        ctx.beginPath();
        path.forEach((p,i) => {
          if (!p.visible) return;
          if (path[i-1]?.visible) ctx.lineTo(p.x,p.y); else ctx.moveTo(p.x,p.y);
        });
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#c4ddffcc';
        ctx.stroke();
        const travel = Math.floor((time/1550 % 1) * (path.length-1));
        const point = path[to === selectedPlace ? path.length-1-travel : travel];
        if (!paused && !motion.matches && point.visible) {
          ctx.beginPath();
          ctx.arc(point.x,point.y,2.4,0,2*Math.PI);
          ctx.fillStyle = '#ffdc91';
          ctx.fill();
        }
      }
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
    if (!nextFrame && visible && !document.hidden) nextFrame = requestAnimationFrame(tick);
  }

  function tick(time: number) {
    nextFrame = 0;
    if (!visible || document.hidden) return;
    const travelling = !!flight;
    if (flight) {
      const t = Math.min(1,(time-flight.start)/780);
      const eased = t*t*(3-2*t);
      lat = flight.lat + flight.dLat*eased;
      lon = flight.lon + flight.dLon*eased;
      if (t === 1) flight = undefined;
    }
    const animated = !!texture && !motion.matches && !paused;
    if (dirty || ((travelling || animated) && time - lastFrame >= (travelling ? 28 : 64)) || (travelling && !flight)) {
      render(time);
      dirty = false;
      lastFrame = time;
    }
    if (animated || flight) schedule();
  }

  function refresh() {
    dirty = true;
    schedule();
  }

  document.addEventListener('visibilitychange', refresh);

  function flyTo(phi: number, lambda: number) {
    if (motion.matches || paused) { lat = phi; lon = lambda; flight = undefined; return; }
    const dLon = Math.atan2(Math.sin(lambda-lon), Math.cos(lambda-lon));
    flight = { lat, lon, dLat: phi-lat, dLon, start: performance.now() };
  }

  function selectPerson(slug: string, recenter = false, announce = false) {
    const avatar = avatars.find(button => button.dataset.person === slug);
    if (!avatar) return;
    selectedPlace = avatar.dataset.place ?? '';
    const location = coordinates.find(item => item.pin.dataset.pin === selectedPlace);
    if (location) {
      city.value = selectedPlace;
      locationLabel.textContent = location.pin.getAttribute('aria-label');
      if (recenter) flyTo(location.lat, location.lon);
    } else {
      city.selectedIndex = -1;
      locationLabel.textContent = root?.closest('html')?.lang === 'en' ? 'Academic location unconfirmed' : 'Sede académica por confirmar';
    }
    for (const button of avatars) {
      button.hidden = selectedPlace ? button.dataset.place !== selectedPlace : button !== avatar;
      button.setAttribute('aria-pressed', String(button === avatar));
    }
    for (const profile of profiles) {
      const wasHidden = profile.hidden;
      profile.hidden = profile.dataset.profile !== slug;
      if (!profile.hidden && wasHidden && !motion.matches) {
        profile.animate([{opacity:.55, transform:'translateY(5px)'},{opacity:1, transform:'none'}], {duration:280, easing:'ease-out'});
      }
    }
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
  for (const pin of pins) pin.addEventListener('click', () => selectPerson(pin.dataset.person ?? '', true, true));
  city.addEventListener('change', () => selectPerson(city.selectedOptions[0]?.dataset.person ?? '', true, true));
  directory.addEventListener('change', () => selectPerson(directory.value, true, true));
  for (const turn of root.querySelectorAll<HTMLButtonElement>('[data-turn]')) {
    turn.addEventListener('click', () => { flyTo(lat, (flight ? flight.lon + flight.dLon : lon) + Number(turn.dataset.turn) * angle); refresh(); });
  }
  function syncMotion() {
    pause.hidden = motion.matches;
    if (motion.matches && flight) flyTo(flight.lat + flight.dLat, flight.lon + flight.dLon);
    refresh();
  }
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
    flight = undefined;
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
