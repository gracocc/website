import { initSingularity } from './cinematic-singularity';

const journey = document.querySelector<HTMLElement>('[data-research-journey]');
const world = journey?.querySelector<HTMLElement>('.research-world');
const atlas = world?.querySelector<HTMLCanvasElement>('.research-atlas');
const gravity = journey?.querySelector<HTMLElement>('[data-research-chapter="gravitacion"]');
const singularity = world?.querySelector<HTMLCanvasElement>('.research-singularity');
if (gravity && world && singularity) initSingularity(gravity, world, singularity, true);

function attachAtlas(journey: HTMLElement, world: HTMLElement, atlas: HTMLCanvasElement) {
  const ctx = atlas.getContext('2d');
  if (!ctx) return;

  const chapters = [...journey.querySelectorAll<HTMLElement>('.research-chapter')];
  const formulas = [...world.querySelectorAll<HTMLElement>('.research-equations > span')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 725;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const stars = Array.from({ length: 185 }, () => ({ x: random(), y: random(), size: .35 + random() ** 4 * 1.55, light: .12 + random() * .68 }));
  // Illustrative cosmic web. The knots and filaments are procedural, with no survey data.
  const knots = [[-.91,.02],[-.67,-.49],[-.52,.42],[-.25,-.14],[.04,-.58],[.19,.15],[.37,.57],[.55,-.29],[.76,.07],[.96,-.42]];
  const filaments = [[0,1],[0,2],[0,3],[1,3],[1,4],[2,3],[2,6],[3,4],[3,5],[4,7],[5,6],[5,7],[5,8],[6,8],[7,8],[7,9],[8,9]].map(([from,to]) => {
    const [ax,ay] = knots[from], [bx,by] = knots[to];
    const curl = (random()-.5)*.26;
    return Array.from({length:23}, (_, index) => {
      const t = index/22;
      const arch = Math.sin(t*Math.PI);
      return {x:ax+(bx-ax)*t+arch*curl+(random()-.5)*.009,
        y:ay+(by-ay)*t-arch*curl+(random()-.5)*.013, light:.25+random()*.75};
    });
  });
  const colors = [[6, 16, 38], [13, 35, 77], [21, 43, 85]];
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
  let frame = 0;
  let inView = true;

  function draw() {
    frame = 0;
    if (!inView || document.hidden || reduce.matches) return;
    const bounds = world.getBoundingClientRect();
    const width = Math.max(1, Math.min(950, Math.round(bounds.width)));
    const height = Math.max(1, Math.round(bounds.height * width / Math.max(1, bounds.width)));
    if (atlas.width !== width || atlas.height !== height) { atlas.width = width; atlas.height = height; }
    const viewportCenter = innerHeight * .52;
    const centers = chapters.map(chapter => {
      const box = chapter.getBoundingClientRect();
      return box.top + box.height * .5;
    });
    const index = viewportCenter > centers[1] ? 1 : 0;
    const phase = reduce.matches ? 0 : index + clamp((viewportCenter - centers[index]) / Math.max(1, centers[index + 1] - centers[index]));
    const chapter = Math.min(1, Math.floor(phase));
    const finalTravel = reduce.matches ? 0 : Math.max(0, (viewportCenter - centers[2]) / (innerHeight * .62));
    const t = smooth(phase - chapter);
    const color = colors[chapter].map((value, i) => Math.round(value + (colors[chapter + 1][i] - value) * t));
    world.style.setProperty('--research-color', 'rgb(' + color.join(',') + ')');
    world.style.setProperty('--gravity-alpha', String(1 - smooth((phase - .02) / .99)));
    const math = smooth((phase - 1.26) / .62);

    const mathBox = chapters[2].getBoundingClientRect();
    const cue = clamp((innerHeight * .86 - mathBox.top) / (mathBox.height + innerHeight * .35));
    formulas.forEach((formula,index) => {
      const phase = clamp((cue - index*.31) / .31);
      const visible = reduce.matches ? 0 : smooth(phase/.27) * (1 - smooth((phase-.66)/.34));
      formula.style.setProperty('--formula-alpha', String(visible));
      formula.style.setProperty('--formula-x', ((index===1?-1:1)*(1-phase)*36)+'px');
      formula.style.setProperty('--formula-y', (30-phase*86+index*25)+'px');
      formula.style.setProperty('--formula-scale', String(.94+phase*.09));
    });

    const surface = ctx!;
    surface.clearRect(0, 0, width, height);
    for (const star of stars) {
      surface.fillStyle = 'rgba(215,232,255,' + star.light + ')';
      surface.fillRect(star.x * width, ((star.y + phase * .043) % 1) * height, star.size, star.size);
    }

    const narrow = bounds.width < 750;
    // One camera carries the visual anchor from accretion to galaxies to equations.
    const pan = Math.sin(phase * Math.PI * .5);
    const push = Math.sin(phase * Math.PI * .72);
    const gx = width * ((narrow ? .6 : .74) - pan * (narrow ? .11 : .075));
    const gy = height * ((narrow ? .27 : .49) + push * .065);
    const radius = Math.min(width * .31, height * .44) * (1 + pan * .24);
    world.style.setProperty('--research-pan', (-pan * 19) + 'px');
    const nebulaAlpha = smooth((phase - .33) / .54) * (1 - smooth((phase - 1.23) / .72));
    if (nebulaAlpha > 0) {
      const haze = surface.createRadialGradient(gx,gy,0,gx,gy,radius*1.08);
      haze.addColorStop(0,'rgba(150,178,255,' + nebulaAlpha * .27 + ')');
      haze.addColorStop(.44,'rgba(62,102,206,' + nebulaAlpha * .24 + ')');
      haze.addColorStop(1,'rgba(35,55,141,0)');
      surface.fillStyle = haze;
      surface.fillRect(gx-radius*1.08,gy-radius*1.08,radius*2.16,radius*2.16);
      const expansion = radius * (1.04 + phase * .28);
      const tilt = -.32 + phase*.19;
      const project = (x: number, y: number) => [
        gx + expansion*(x*Math.cos(tilt)-y*Math.sin(tilt)),
        gy + expansion*(x*Math.sin(tilt)+y*Math.cos(tilt))
      ];
      for (const filament of filaments) {
        surface.beginPath();
        filament.forEach(({x,y},index) => {
          const [px,py] = project(x,y);
          if (index===0) surface.moveTo(px,py); else surface.lineTo(px,py);
        });
        surface.lineWidth = 6;
        surface.strokeStyle = 'rgba(111,162,229,' + nebulaAlpha*.09 + ')';
        surface.stroke();
        surface.lineWidth = 1;
        surface.strokeStyle = 'rgba(152,194,242,' + nebulaAlpha*.40 + ')';
        surface.stroke();
        for(const {x,y,light} of filament) {
          const [px,py] = project(x,y);
          surface.fillStyle = 'rgba(193,220,255,' + nebulaAlpha*light*.83 + ')';
          surface.fillRect(px,py,.7+light*1.5,.7+light*1.5);
        }
      }
      for (const [x,y] of knots) {
        const [px,py] = project(x,y);
        const mist = surface.createRadialGradient(px,py,0,px,py,14);
        mist.addColorStop(0,'rgba(210,232,255,'+nebulaAlpha*.88+')');
        mist.addColorStop(.22,'rgba(142,183,241,'+nebulaAlpha*.38+')');
        mist.addColorStop(1,'rgba(142,183,241,0)');
        surface.fillStyle = mist;
        surface.fillRect(px-14,py-14,28,28);
      }
    }

    if (math > 0) {
      for (let n = 0; n < 4; n++) {
        surface.beginPath();
        for (let i = 0; i <= 110; i++) {
          const t = i / 110 * Math.PI * 2;
          const x = Math.sin(3*t+n*.3) * radius * (.74+n*.08);
          const y = Math.sin(2*t) * radius * (.52+n*.1);
          if (i === 0) surface.moveTo(gx+x,gy+y); else surface.lineTo(gx+x,gy+y);
        }
        surface.strokeStyle = 'rgba(137,184,255,' + math * (.32 - n*.05) + ')';
        surface.lineWidth = 1;
        surface.stroke();
      }
    }

    // The point follows the same track forward and backward with the page.
    if (!reduce.matches && finalTravel < 1.25) {
      const route = (value: number) => {
        const p = Math.max(0,value);
        return {
          x: gx + radius * (.48 - Math.min(p,2) * .31 + Math.sin(p * Math.PI) * .22),
          y: gy - radius * .35 + Math.min(p,2) * radius * .47 + Math.max(0,p-2) * height * .73
        };
      };
      for (let i = 12; i >= 0; i--) {
        const {x,y} = route(phase + finalTravel - i / 85);
        surface.beginPath();
        surface.arc(x,y, i === 0 ? 4 : Math.max(1, 3.3 - i * .16),0,Math.PI*2);
        surface.fillStyle = 'rgba(218,236,255,' + (1 - i / 13) * .76 * (1 - smooth(finalTravel / 1.2)) + ')';
        surface.fill();
      }
    }
  }

  function schedule() {
    if (!frame && inView) frame = requestAnimationFrame(draw);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(journey);
  }
  journey.addEventListener('pointermove', event => {
    if (reduce.matches || event.pointerType === 'touch') return;
    world.style.setProperty('--formula-pointer-x', ((event.clientX / innerWidth - .5) * 34) + 'px');
    world.style.setProperty('--formula-pointer-y', ((event.clientY / innerHeight - .5) * 24) + 'px');
  }, { passive:true });
  journey.addEventListener('pointerleave', () => {
    world.style.removeProperty('--formula-pointer-x');
    world.style.removeProperty('--formula-pointer-y');
  });
  addEventListener('scroll', () => { if (!reduce.matches) schedule(); }, { passive: true });
  addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      ctx.clearRect(0,0,atlas.width,atlas.height);
      formulas.forEach(formula => formula.style.removeProperty('--formula-alpha'));
    } else schedule();
  });
  schedule();
}
if (journey && world && atlas) attachAtlas(journey, world, atlas);
