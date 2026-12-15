const atlas = document.querySelector<HTMLElement>('[data-inquiry]');
const canvas = atlas?.querySelector('canvas');
const ctx = canvas?.getContext('2d');
if (atlas && canvas && ctx) {
  const scene = canvas;
  const surface = ctx;
  const chapters = [...atlas.querySelectorAll<HTMLElement>('[data-inquiry-chapter]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = true;
  let frame = 0;
  const TAU = Math.PI * 2;
  const clamp = (a: number) => Math.max(0, Math.min(1, a));
  const blend = (a: number, b: number, t: number) => a + (b-a)*t;
  const ease = (t: number) => t*t*(3-2*t);

  // Each chapter shares the same vertex set and camera, with a different field.
  const points = Array.from({length: 620}, (_,i)=>{
    const angle = i * Math.PI * (3-Math.sqrt(5));
    const radius = Math.sqrt((i+.5)/620);
    return {i,angle,radius,x:Math.cos(angle)*radius,z:Math.sin(angle)*radius};
  });
  type Vertex = [number,number,number];
  function field(point: typeof points[number], chapter: number): Vertex {
    const { i, angle:a, radius:r, x, z } = point;
    if (chapter === 0) {
      const arm = i%5 * TAU/5 + r*5.4 + Math.sin(i*3.19)*.35;
      return [Math.cos(arm)*r, Math.sin(i*2.6)*.22*(1-r), Math.sin(arm)*r];
    }
    if (chapter === 1) {
      const lane = i % 10;
      const orbit = .26 + lane * .082;
      const theta = Math.floor(i / 10) / 61 * TAU;
      return [Math.cos(theta)*orbit, -.31 * Math.exp(-orbit*orbit*2.9), Math.sin(theta)*orbit];
    }
    if (chapter === 2) {
      const shell = i % 4;
      const sample = Math.floor(i / 4) / 155;
      const latitude = 2 * sample - 1;
      const radius = [.27,.47,.72,1.06][shell];
      const ring = radius * Math.sqrt(1-latitude*latitude);
      return [Math.cos(a)*ring, latitude*radius, Math.sin(a)*ring];
    }
    if (chapter === 3) {
      const lane = i%11-5;
      const along = (Math.floor(i/11)/56-.5)*2;
      const impact = (Math.abs(lane)+1)*.105;
      return [along, lane*.12 + Math.sign(lane)*.33*Math.exp(-along*along*6)/(1+impact*8), .22*Math.sin(along*2)];
    }
    if (chapter === 4) {
      const along = (Math.floor(i/10)/61-.5)*2;
      const row = i%10;
      return [along, Math.sin(along*6.4+row*.42)*.28, (row-5)*.16];
    }
    const theta = i / points.length * 2 * TAU;
    const line = .72 + .27*Math.cos(3*theta);
    return [line*Math.cos(2*theta), .37*Math.sin(3*theta), line*Math.sin(2*theta)];
  }
  const geometries = chapters.map((_,i)=>points.map(point=>field(point,i)));

  function draw() {
    frame=0;
    if (!active || document.hidden || reduced.matches) return;
    const bounds=scene.getBoundingClientRect();
    const width=Math.max(1,Math.min(840,Math.round(bounds.width)));
    const height=Math.max(1,Math.round(width*bounds.height/Math.max(1,bounds.width)));
    if(scene.width!==width||scene.height!==height){scene.width=width;scene.height=height;}
    const center=innerHeight*.51;
    const centers=chapters.map(chapter=>{const r=chapter.getBoundingClientRect(); return r.top+r.height*.5;});
    let index=centers.findIndex(value=>value>center)-1;
    if(centers[0]>center)index=0;
    else if(centers.at(-1)!<=center)index=centers.length-2;
    const t=ease(clamp((center-centers[index])/Math.max(1,centers[index+1]-centers[index])));
    const progress=index+t;
    const labelIndex=Math.round(progress);

    const ink = getComputedStyle(atlas!.closest('.front')!).getPropertyValue('--point-rgb').trim() || '157,199,255';
    const yaw=-.28+progress*.32, pitch=.67-progress*.045;
    const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
    const radius=Math.min(width,height)*.41;
    const cameraX=width*.55, cameraY=height*.49;
    surface.clearRect(0,0,width,height);
    const halo=surface.createRadialGradient(cameraX,cameraY,0,cameraX,cameraY,radius*1.38);
    halo.addColorStop(0,'rgba(84,132,199,.17)');halo.addColorStop(1,'rgba(37,66,117,0)');
    surface.fillStyle=halo;surface.fillRect(0,0,width,height);
    const projected: Array<[number,number,number]> = [];
    for (let i=0;i<points.length;i++){
      const a=geometries[index][i],b=geometries[index+1][i];
      const x=blend(a[0],b[0],t),y=blend(a[1],b[1],t),z=blend(a[2],b[2],t);
      const cx=x*cy-z*sy, cz=x*sy+z*cy;
      const py=y*cp-cz*sp, depth=y*sp+cz*cp;
      const scale=3.15/(3.15+depth);
      const light=.35+(1-depth)*.23;
      projected.push([cameraX+cx*radius*scale,cameraY-py*radius*scale,scale]);
      surface.fillStyle='rgba('+ink+','+(i%13===0 ? .96 : light)+')';
      surface.beginPath();surface.arc(cameraX+cx*radius*scale,cameraY-py*radius*scale,(i%13===0?2.2:1)*scale,0,TAU);surface.fill();
    }
    const lines = [0,10,0,11,10,1][labelIndex];
    if (lines) {
      surface.lineWidth = .65;
      surface.strokeStyle = 'rgba('+ink+',' + (.49 * Math.max(0, 1 - Math.abs(progress - labelIndex) * 2)) + ')';
      for (let lane=0;lane<lines;lane++) {
        surface.beginPath();
        for (let i=lane;i<projected.length;i+=lines) {
          const [x,y] = projected[i];
          if (i===lane) surface.moveTo(x,y); else surface.lineTo(x,y);
        }
        surface.stroke();
      }
    }
  }
  const schedule=()=>{if(active&&!frame&&!reduced.matches)frame=requestAnimationFrame(draw);};
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;schedule();},{rootMargin:'180px'}).observe(atlas);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  schedule();
}
