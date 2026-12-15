import { tunnelRenderer } from './fold-tunnel';
const root=document.querySelector<HTMLElement>('[data-fold]');
if(root){
 const canvas=root.querySelector<HTMLCanvasElement>('[data-projection]')!;
 const ctx=canvas.getContext('2d');
 if(ctx) start(root,canvas,ctx);
}
function start(root:HTMLElement,canvas:HTMLCanvasElement,ctx:CanvasRenderingContext2D){
 const travel=root.querySelector<HTMLInputElement>('[data-travel]')!;
 const destination=root.querySelector<HTMLAnchorElement>('.fold-destination')!;
 const caption=root.querySelector<HTMLElement>('[data-caption]')!;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tunnel=root.querySelector<HTMLCanvasElement>('[data-tunnel]')!;
 let renderTunnel=tunnelRenderer(tunnel);
 tunnel.addEventListener('webglcontextlost',()=>{renderTunnel=undefined;tunnel.hidden=true;draw();});
 tunnel.hidden=!renderTunnel;
 let x=0,y=0;
 const tau=Math.PI*2;
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(1.6,devicePixelRatio);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const t=+travel.value/100;
  const centerX=w*.5+x*w*.07,centerY=h*.31+y*h*.05;
  const radius=Math.min(w*.45,h*.31);
  const glow=ctx.createRadialGradient(centerX,centerY,4,centerX,centerY,radius*2.4);
  glow.addColorStop(0,'#172957');glow.addColorStop(.45,'#09172e');glow.addColorStop(1,'#050b17');
  if(renderTunnel)renderTunnel(w,h,t,x,y);else {ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);}
  const rings=Array.from({length:30},(_,j)=>{
   const depth=.07+((j/30+1-t*.89)%1);
   return Array.from({length:81},(_,i)=>{
    const theta=i/80*tau;
    const scale=radius*.22/depth;
    const twist=theta+depth*1.9+t*2;
    const r=scale*(1+.09*Math.sin(5*theta+depth*12));
    return [centerX+Math.sin(depth*6+t*2)*radius*.29+Math.cos(twist)*r,
      centerY+Math.cos(depth*5+t*3)*radius*.16+Math.sin(twist)*r*.76];
   });
  });
  if(!renderTunnel){
   rings.forEach((ring,j)=>{
    ctx.beginPath();ring.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));
    ctx.strokeStyle='rgba(126,188,255,'+(.15+(j%5===0?.28:0))+')';
    ctx.lineWidth=j%5===0?1.8:.8;ctx.stroke();
   });
   for(let strand=0;strand<80;strand+=4){
    ctx.beginPath();
    rings.forEach((ring,j)=>{const [u,v]=ring[strand];if(!j||Math.abs(ring[0][0]-rings[j-1][0][0])>radius)ctx.moveTo(u,v);else ctx.lineTo(u,v);});
    ctx.strokeStyle='rgba(83,146,234,'+.25+')';ctx.lineWidth=.85;ctx.stroke();
   }
  }
  destination.textContent=t>=.9?'Entrar a las líneas de investigación ↗':'Ir directamente a las líneas de investigación ↗';
  caption.textContent=t<.25?'Entrada · Investigación':t<.90?'Tránsito por la garganta':'Llegada · Líneas de investigación';
 }
 travel.addEventListener('input',draw);
 root.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType!=='mouse')return;
  const r=canvas.getBoundingClientRect();x=(event.clientX-r.left)/r.width-.5;y=(event.clientY-r.top)/r.height-.5;draw();
 });
 new ResizeObserver(draw).observe(canvas);
 draw();
}
