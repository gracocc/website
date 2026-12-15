const front = document.querySelector<HTMLElement>('.front:has([data-observatory])');

if (front) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const selectors = ['[data-inquiry-chapter]', '.agenda-band', '.team-spread', '.publications-band', '#proyectos-pic'];
  const colors = [[22,51,107],[183,215,244],[239,246,252],[112,166,220],[29,63,120],[196,222,243],[29,57,101],[232,242,251],[181,206,232],[227,239,250]];
  const chapters = [...front.querySelectorAll<HTMLElement>(selectors.join(','))].sort((a,b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  );
  let frame = 0;
  const lerp = (a:number,b:number,t:number) => a+(b-a)*t;
  const luma = (rgb: number[]) => rgb.map(c => c/255).map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4)
    .reduce((value,c,i)=>value+c*[.2126,.7152,.0722][i],0);

  function update() {
    frame = 0;
    const middle = innerHeight * .49;
    const stops = [
      { at:front!.getBoundingClientRect().top, rgb:[5,11,22] },
      ...chapters.map((node,i)=>{ const r=node.getBoundingClientRect(); return { at:r.top+r.height*.5, rgb:colors[i]??colors.at(-1)! }; })
    ];
    let i = stops.findIndex(stop=>stop.at>=middle)-1;
    if (middle <= stops[0].at) i=0;
    else if (i<0) i=stops.length-2;
    const a=stops[i],b=stops[i+1];
    const fraction=Math.min(1,Math.max(0,(middle-a.at)/Math.max(1,b.at-a.at)));
    const t=reduced.matches ? Math.round(fraction) : fraction*fraction*(3-2*fraction);
    const rgb=a.rgb.map((channel,j)=>Math.round(lerp(channel,b.rgb[j],t)));
    const light=luma(rgb) > .175;
    front!.style.setProperty('--front-light', 'rgb('+rgb.join(',')+')');
    front!.style.setProperty('--front-ink', light?'#03060c':'#ffffff');
    front!.style.setProperty('--front-detail', light?'#03060c':'#ffffff');
    front!.style.setProperty('--front-rule', light?'#17294c65':'#c4d6ff85');
    front!.style.setProperty('--point-rgb', light?'12,39,83':'157,199,255');
    front!.style.setProperty('--lockup-filter',light?'brightness(0)':'none');
    front!.toggleAttribute('data-light',light);
  }
  function schedule() { if (!frame) frame=requestAnimationFrame(update); }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  schedule();
}
