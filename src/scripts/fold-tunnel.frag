precision highp float;
uniform vec2 size;
uniform float travel;
uniform vec2 look;
uniform float time;
vec2 bend(float z){return vec2(.72*sin(z*.39),.44*cos(z*.31));}
float tube(vec3 p){
  vec2 q=p.xy-bend(p.z);
  float a=atan(q.y,q.x);
  return 2.02+.23*sin(p.z*.72)+.14*sin(p.z*1.38)-length(q)+.055*cos(a*11.+p.z*2.7)+.026*sin(a*24.-p.z*4.);
}
float ridge(float x){return .5+.5*cos(x);}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-size)/size.y;
  float z=travel*34.+sin(time*.26)*.47;
  vec3 eye=vec3(bend(z)+look*.17,z);
  vec3 forward=normalize(vec3((bend(z+1.)-bend(z))*.79,1.));
  vec3 right=normalize(cross(vec3(0.,1.,0.),forward));
  vec3 up=cross(forward,right);
  vec3 ray=normalize(forward+uv.x*right*.69+uv.y*up*.69);
  float distance=.04;
  vec3 p=eye;
  for(int i=0;i<82;i++){
    p=eye+ray*distance;
    float wall=tube(p);
    if(wall<.006||distance>38.)break;
    distance+=clamp(wall*.65,.006,1.);
  }
  vec2 q=p.xy-bend(p.z);
  float a=atan(q.y,q.x),u=p.z-time*.82;
  vec3 color=vec3(.018,.039,.085);
  if(distance<38.){
    vec3 e=vec3(.006,0.,0.);
    vec3 normal=normalize(vec3(tube(p+e.xyy)-tube(p-e.xyy),tube(p+e.yxy)-tube(p-e.yxy),tube(p+e.yyx)-tube(p-e.yyx)));
    vec3 lightDirection=normalize(eye+vec3(.32,1.,3.2)-p);
    float diffuse=max(0.,dot(normal,lightDirection));
    float grain=ridge(a*18.+u*3.2+sin(u*1.8+a*5.)*1.4);
    grain=mix(grain,ridge(a*57.-u*12.+sin(u*5.+a*9.)),.21);
    float thread=pow(ridge(a*46.+u*5.4+sin(a*11.-u*1.4)),6.);
    float strata=pow(ridge(u*2.6+a*3.+sin(a*7.)*.5),9.);
    float spec=pow(max(0.,dot(reflect(-lightDirection,normal),-ray)),21.);
    float sheen=pow(1.-abs(dot(normal,ray)),2.);
    vec3 steel=mix(vec3(.045,.095,.19),vec3(.32,.60,.94),grain*.56+strata*.30);
    color+=steel*(.17+diffuse*.64)*(1.+thread*.55);
    color+=vec3(.48,.72,1.)*(spec*.26+sheen*.15+strata*.1);
    color=mix(vec3(.025,.054,.11),color,exp(-distance*.115));
  }
  color+=vec3(.045,.103,.20)*exp(-length(uv)*3.);
  gl_FragColor=vec4(color,1.);
}
