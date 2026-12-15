import fragment from './fold-tunnel.frag?raw';

export function tunnelRenderer(canvas: HTMLCanvasElement){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false});
  if(!gl)return;
  const program=gl.createProgram();
  const buffer=gl.createBuffer();
  if(!program||!buffer)return;
  for(const [kind,source] of [[gl.VERTEX_SHADER,'attribute vec2 point; void main(){gl_Position=vec4(point,0.,1.); }'],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(kind);
    if(!shader)return;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const vertex=gl.getAttribLocation(program,'point');
  gl.vertexAttribPointer(vertex,2,gl.FLOAT,false,0,0);
  gl.enableVertexAttribArray(vertex);
  const size=gl.getUniformLocation(program,'size'),travel=gl.getUniformLocation(program,'travel'),look=gl.getUniformLocation(program,'look');
  const time=gl.getUniformLocation(program,"time"), scene=gl.getUniformLocation(program,"scene");
  return (w:number,h:number,t:number,x:number,y:number,seconds=0,chapter=0)=>{
    const width=Math.min(850,Math.round(w)),height=Math.max(1,Math.round(h*width/w));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    gl.viewport(0,0,width,height);
    gl.uniform2f(size,width,height);
    gl.uniform1f(travel,t);gl.uniform1f(time,seconds);gl.uniform1f(scene,chapter);
    gl.uniform2f(look,x,y);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
