const vertexSource = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }
`;

const fragmentSource = `
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float progress;
uniform float ambientTime;
uniform float researchMode;
uniform float observatory;
uniform sampler2D materialMap;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float grain(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(cell), hash(cell + vec2(1.,0.)), f.x),
             mix(hash(cell + vec2(0.,1.)), hash(cell + vec2(1.,1.)), f.x), f.y);
}

void main() {
  vec2 screen = gl_FragCoord.xy / resolution;
  vec2 uv = (screen - vec2(.5 + .20*researchMode*smoothstep(1.,1.5,resolution.x/resolution.y),.5)) * vec2(resolution.x/resolution.y,1.);
  float approach = smoothstep(.08, .96, progress);
  float azimuth = -.65 + progress * 4.5 + pointer.x * .32;
  float elevation = .22 + sin(progress * 6.283) * .23 + pointer.y * .15;
  float distance = mix(mix(12.2, 1.98, approach), mix(13.8, 1.24, approach), observatory);
  float desktop = smoothstep(.92, 1.37, resolution.x / resolution.y);
  uv.x -= observatory * mix(0., .16 * desktop, approach * 0.78) * resolution.x / resolution.y;
  uv.x -= observatory * .14 * desktop * (1.-approach) * resolution.x / resolution.y;
  uv.y -= observatory * (1.-desktop) * .18 * (1.-approach);
  float crossing = observatory * smoothstep(.65, 1., progress);
  if (observatory > .5) {
    float advance = smoothstep(.19, .96, progress);
    float bank = smoothstep(.34, .76, progress);
    azimuth = -.65 + .62 * advance + 1.08 * bank + pointer.x * .22 + sin(ambientTime * .47) * .07 * (1. - .7 * advance);
    elevation = mix(.30, .10, bank) + .24 * crossing + pointer.y * .10;
    distance = mix(mix(14.6, 4.25, advance), 1.64, smoothstep(.78, 1., progress));
  }
  uv *= mix(1., .53, observatory * smoothstep(.79, 1., progress));
  float roll = observatory * (.15 + .34 * approach + .14 * crossing);
  uv = mat2(cos(roll),sin(roll),-sin(roll),cos(roll)) * uv;
  vec3 camera = distance * vec3(cos(elevation) * sin(azimuth), sin(elevation), cos(elevation) * cos(azimuth));
  vec3 forward = normalize(-camera);
  vec3 right = normalize(cross(forward, vec3(0., 1., 0.)));
  vec3 up = cross(right, forward);
  vec3 direction = normalize(forward * 1.12 + uv.x * right + uv.y * up);
  vec3 ray = camera;
  vec3 light = vec3(0.);
  float alpha = 0.;
  bool captured = false;
  float closest = distance;

  // Approximate light bending and sample the glowing disk at plane crossings.
  for (int i = 0; i < 82; i++) {
    float radius = length(ray);
    closest = min(closest, radius);
    if (radius < .94) {
      captured = true;
      if (observatory < .5 || radius < .865) break;
    }
    if (radius > 24.) break;
    float stepSize = clamp(radius * .12, .095, .50);
    direction = normalize(direction - ray * (.70 * stepSize / (radius * radius * radius)));
    vec3 nextRay = ray + direction * stepSize;
    if (observatory > .5 && radius < 2.) {
      float along = clamp(-dot(ray,direction),0.,stepSize);
      closest = min(closest,length(ray + direction*along));
    }
    if (ray.y * nextRay.y < 0. && !captured) {
      vec3 p = mix(ray, nextRay, ray.y / (ray.y - nextRay.y));
      float r = length(p.xz);
      float edge = smoothstep(1.08, 1.48, r) * (1. - smoothstep(3., 4.7, r));
      float theta = atan(p.z, p.x);
      vec2 gas = vec2(r * 8., theta * 1.7 + r * 3. - progress * 2.);
      float turbulence = .7 * grain(gas) + .3 * grain(gas * 2.1);
      float bands = .22 + turbulence * .57 + .12 * sin(r * 22. + 4. * turbulence);
      float flow = .72 + .28 * sin(theta - azimuth + .75);
      float temperature = 1. - smoothstep(1.1, 3.8, r);
      float filaments = grain(vec2(r * 17. + theta, theta * 11. + r));
      float dust = mix(1., .62 + .65 * filaments, researchMode);
      float beaming = mix(1., .68 + .48 * pow(max(0., sin(theta - azimuth)), 2.), researchMode);
      float emission = edge * bands * flow * dust * beaming * (.35 + temperature * .65);
      vec3 tint = mix(vec3(.16,.32,.71), vec3(.62,.79,1.), temperature);
      if (observatory > .5) {
        float rotation = (progress * 1.9 + ambientTime * .09) / pow(max(r, 1.1), .65) + .28 * log(max(r, 1.)) + turbulence * .055;
        vec2 mapUV = mat2(cos(rotation),sin(rotation),-sin(rotation),cos(rotation)) * p.xz / 9.5 + .5;
        vec3 material = texture2D(materialMap,mapUV).rgb;
        float density = dot(material,vec3(.22,.45,.33));
        float strand = texture2D(materialMap, .5 + (mapUV - .5) * 1.78 + vec2(.13,-.19)).r;
        float braid = .5 + .5 * sin(45. * log(max(r, 1.)) + 3. * theta + 7. * density + 2. * strand);
        float filament = pow(clamp(density * .8 + strand * .2, 0., 1.), 1.55);
        float core = exp(-abs(r-1.49)*4.6);
        emission = min(.89, edge * (.065 + filament * 1.38 + braid * .075 + core * .22) * (.64 + .48 * flow));
        tint = mix(vec3(.23,.4,.65),vec3(.74,.85,1.), clamp(density*1.24+core*.49,0.,1.));
      }
      light += (1. - alpha) * emission * tint;
      alpha += (1. - alpha) * emission;
    }
    ray = nextRay;
  }
  float edgeFade = mix(1., smoothstep(0.,.09,min(min(screen.x,1.-screen.x),min(screen.y,1.-screen.y))), researchMode);
  if (observatory > .5) {
    // Open the frame from the direction of the incoming chapter.
    float reveal = smoothstep(.68, 1., progress);
    float aperture = length((screen - vec2(.17,.06)) * vec2(.92,1.));
    edgeFade *= smoothstep(reveal * 1.53 - .27, reveal * 1.53 + .13, aperture);
    edgeFade *= 1. - smoothstep(.93, 1., progress);
    float shadow = 1. - smoothstep(.887,.969,closest);
    float occlusion = (1. - alpha) * shadow;
    float coverage = alpha + occlusion;
    vec3 color = (light + vec3(.005,.009,.021)*occlusion) / max(.001,coverage);
    gl_FragColor = vec4(color,coverage*edgeFade);
    return;
  }
  if (captured) {
    gl_FragColor = vec4(light + vec3(.005,.009,.021) * (1. - alpha), edgeFade);
  } else {
    gl_FragColor = vec4(light / max(.001, alpha), alpha * edgeFade);
  }
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

export function initSingularity(stage: HTMLElement, cover: HTMLElement, canvas: HTMLCanvasElement, research = false) {
  const material = cover.dataset.material;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!vertex || !fragment || !program || !buffer) return;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(position);
  const resolution = gl.getUniformLocation(program, 'resolution');
  const cameraPointer = gl.getUniformLocation(program, 'pointer');
  const travel = gl.getUniformLocation(program, 'progress');
  const ambientTime = gl.getUniformLocation(program, 'ambientTime');
  const started = performance.now();
  let ambientTimer = 0;
  gl.uniform1f(gl.getUniformLocation(program, 'researchMode'), research ? 1 : 0);
  gl.uniform1f(gl.getUniformLocation(program, 'observatory'), material ? 1 : 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([64, 94, 139, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(program, 'materialMap'), 0);
  let materialReady = !material;
  let frame = 0;
  let onStage = true;
  let lost = false;
  let x = 0, y = 0;
  let drag: number | undefined;
  function render() {
    frame = 0;
    if (!onStage || lost || motion.matches || document.hidden) return;
    const bounds = stage.getBoundingClientRect();
    const range = Math.max(1, bounds.height - cover.offsetHeight);
    const progress = research ? Math.max(0, Math.min(.52, (innerHeight - bounds.top) / (bounds.height + innerHeight) * .62)) : Math.max(0, Math.min(1, -bounds.top / range));
    if (material && !materialReady) return;
    cover.style.setProperty('--journey', String(progress));
    const size = canvas.getBoundingClientRect();
    const width = Math.min(innerWidth < 700 ? 440 : 880, Math.max(240, Math.round(size.width * .68)));
    const height = Math.max(1, Math.round(width * size.height / Math.max(1, size.width)));
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
      gl!.viewport(0, 0, width, height);
    }
    gl!.uniform2f(resolution, width, height);
    gl!.uniform2f(cameraPointer, x, y);
    gl!.uniform1f(travel, progress);
    gl!.uniform1f(ambientTime, (performance.now() - started) / 1000);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (material && materialReady && progress < .995 && !ambientTimer) {
      ambientTimer = window.setTimeout(() => {
        ambientTimer = 0;
        schedule();
      }, innerWidth < 700 ? 125 : 65);
    }
    if (material && materialReady) cover.setAttribute('data-rendered', '');
  }

  function schedule() {
    if (!frame && onStage && !lost && !motion.matches && !document.hidden) frame = requestAnimationFrame(render);
  }
  function applyMotion() {
    cover.classList.toggle('has-live-singularity', !motion.matches && !lost && !material);
    if (motion.matches || lost) cover.removeAttribute('data-rendered');
    if (motion.matches || lost) cover.style.removeProperty('--journey');
    else schedule();
  }
  function reset() { x = y = 0; drag = undefined; schedule(); }
  cover.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary) drag = event.clientX;
  }, { passive: true });
  cover.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' && drag === undefined) return;
    const bounds = cover.getBoundingClientRect();
    x = event.pointerType === 'touch' ? Math.max(-.5, Math.min(.5, (event.clientX - (drag ?? event.clientX)) / 200)) : (event.clientX - bounds.left) / bounds.width - .5;
    y = event.pointerType === 'touch' ? 0 : (event.clientY - bounds.top) / bounds.height - .5;
    schedule();
  }, { passive: true });
  cover.addEventListener('pointerleave', reset);
  cover.addEventListener('pointercancel', reset);
  cover.addEventListener('pointerup', event => { if (event.pointerType === 'touch') reset(); });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  if (material) document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', applyMotion);
  canvas.addEventListener('webglcontextlost', () => { lost = true; applyMotion(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onStage = entry.isIntersecting;
      if (onStage) schedule();
    }).observe(stage);
  }
  if (material) {
    const image = new Image();
    image.decoding = 'async';
    const loadMaterial = () => {
      if (motion.matches || image.src) return;
      image.src = material;
      image.decode().then(() => {
        if (lost) return;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        materialReady = true;
        schedule();
      }).catch(() => {});
    };
    if ('requestIdleCallback' in window) requestIdleCallback(loadMaterial, {timeout: 900});
    else setTimeout(loadMaterial, 130);
    motion.addEventListener('change', loadMaterial);
  }
  applyMotion();
}

const stage = document.querySelector<HTMLElement>('[data-cinematic-stage]');
const cover = stage?.querySelector<HTMLElement>('.cinematic-cover');
const canvas = cover?.querySelector<HTMLCanvasElement>('.cinematic-depth');
if (stage && cover && canvas) initSingularity(stage, cover, canvas);
