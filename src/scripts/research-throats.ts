import { tunnelRenderer } from './fold-tunnel';

const stage=document.querySelector<HTMLElement>('[data-research-throat]');
if(stage) mount(stage);

function mount(stage:HTMLElement){
  const canvas=stage.querySelector('canvas')!;
  const nav=stage.querySelector('nav')!;
  const links=[...nav.querySelectorAll('a')];
  const panels=[...stage.querySelectorAll<HTMLElement>('[data-research-chapter]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(v:number)=>Math.max(0,Math.min(1,v));
  const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
  let renderer:ReturnType<typeof tunnelRenderer>,visible=false,failed=false,frame=0,timer=0;
  let active=-1,x=0;
  const start=performance.now();
  const distance=()=>Math.max(1,stage.offsetHeight-canvas.clientHeight);
  function select(index:number){
    if(active===index)return;
    active=index;
    panels.forEach((panel,i)=>{panel.hidden=i!==index;});
    links.forEach((link,i)=>{if(i===index)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  function go(index:number, focus=false){
    if(index<0||!stage.hasAttribute('data-live'))return;
    scrollTo({top:scrollY+stage.getBoundingClientRect().top+distance()*((index+.57)/panels.length),behavior:'instant'});
    select(index);
    if(focus)panels[index].focus({preventScroll:true});
    schedule();
  }
  function draw(){
    frame=0;
    if(!renderer||!visible||document.hidden||!stage.hasAttribute('data-live'))return;
    const overall=clamp(-stage.getBoundingClientRect().top/distance());
    const journey=overall*panels.length;
    const index=Math.min(panels.length-1,Math.floor(journey));
    const beat=journey-index;
    // The scene advances with scroll. A stationary scroll position keeps the same text.
    const arrive=ease((beat-.08)/.49);
    const leave=index===panels.length-1?0:ease((beat-.57)/.43);
    select(index);
    stage.style.setProperty('--arrival',String(arrive*(1-leave)));
    stage.style.setProperty('--room',String(arrive*(1-leave)));
    stage.style.setProperty('--approach-scale',String(.24+.76*arrive));
    stage.dataset.progress=String(overall);
    renderer(canvas.clientWidth,canvas.clientHeight,(index+beat)/panels.length,x,0,(performance.now()-start)/1000);
    if(!timer)timer=window.setTimeout(()=>{timer=0;schedule();},innerWidth<700?100:65);
  }
  function schedule(){
    if(!frame&&visible&&!document.hidden&&stage.hasAttribute('data-live'))frame=requestAnimationFrame(draw);
  }
  function sync(){
    const wasLive=stage.hasAttribute('data-live');
    if(!failed&&!reduced.matches&&visible)renderer??=tunnelRenderer(canvas);
    const live=!!renderer&&!reduced.matches;
    stage.toggleAttribute('data-live',live);
    nav.hidden=!live;
    if(!live){active=-1;panels.forEach(panel=>{panel.hidden=false;});return;}
    if(!wasLive){
      const index=panels.findIndex(panel=>'#'+panel.id===location.hash);
      if(index>=0)go(index);
    }
    schedule();
  }
  links.forEach((link,index)=>link.addEventListener('click',event=>{
    event.preventDefault();history.replaceState(null,'',link.hash);go(index,true);
  }));
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{rootMargin:'140px'}).observe(stage);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('hashchange',()=>go(panels.findIndex(panel=>'#'+panel.id===location.hash)));
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',sync);
  canvas.addEventListener('webglcontextlost',()=>{failed=true;renderer=undefined;sync();});
  stage.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse')return;
    x=event.clientX/innerWidth-.5;schedule();
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{x=0;schedule();});
}
