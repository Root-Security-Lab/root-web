export const vertexShader = `
attribute vec3 signal;
uniform float time;
uniform float wave;
uniform float scale;
uniform vec3 weights;
uniform vec3 cursor;
uniform vec2 origin;
uniform float aspect;
varying float gold;
varying float light;
varying float height;

const float tau=6.2831853;
float hash(float n){
  vec3 p=fract(vec3(n)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}

// Three tilted electron orbits surrounding a rippling nucleus.
vec3 orbit(vec3 r){
  float a=r.x*tau+time*.21;
  float phi=acos(2.*r.y-1.);
  if(r.z<.5){
    float radius=1.14+.09*sin(9.*phi+time*1.7)*cos(a*6.)+.09*r.z;
    return radius*vec3(cos(a)*sin(phi),cos(phi),sin(a)*sin(phi));
  }
  float band=floor(6.*r.z)-3.;
  float width=.024+.22*pow(fract(r.z*6.),5.);
  vec3 p=vec3(2.9*cos(a),.85*sin(a),1.98*sin(a));
  p.xy+=width*(r.y-.5)*vec2(cos(a),sin(a));
  p.xy=turn(band*tau/6.+.16*sin(time*.32))*p.xy;
  return p;
}

// Convex shield with a double rim and a lifted check mark.
vec3 shield(vec3 r){
  if(r.z<.15){
    vec2 p=r.x<.34 ? mix(vec2(-1.,.08),vec2(-.32,-.64),r.x/.34)
                      : mix(vec2(-.32,-.64),vec2(1.1,.8),(r.x-.34)/.66);
    return vec3(p+vec2(r.y-.5,r.z/.15-.5)*.19,.88);
  }
  float t=r.x*3.;
  vec2 p;
  if(t<1.)p=vec2(2.14*t,2.48-.72*t*(2.-t));
  else if(t<2.)p=vec2(2.14,1.76*(2.-t));
  else {float u=t-2.; p=vec2(2.14*(1.-u*u),-2.66*u);}
  float depth=r.z>.62 ? sqrt(r.y)*.9 : (r.y>.5?1.:.92)+.026*fract(r.y*2.);
  p*=depth;
  p.x*=r.z<.15+.47*.5 || (r.z>.62 && r.z<.81) ? -1.:1.;
  return vec3(p,.78*(1.-depth*depth)+.09*sin(16.*depth-time*2.));
}

void main(){
  float id=float(gl_VertexID);
  vec3 r=vec3(hash(id),hash(id+183.3),hash(id+41.1));
  float transition=1.-dot(weights,weights);
  vec3 pos=position*weights.x;
  if(weights.y>.001)pos+=orbit(r)*weights.y;
  if(weights.z>.001)pos+=shield(r)*weights.z;
  pos+=transition*(r-.5)*2.1;
  vec4 p=modelViewMatrix*vec4(pos,1.);
  float pulse=pow(max(0.,cos(tau*(signal.z-time*.24))),12.);
  light=signal.y*(.58+pulse*.95)*(1.-smoothstep(3.,6.,length(pos.xz)));
  light*=dot(weights,vec3(1.,.54,.66));
  height=pos.y*.2+.48+signal.z*.1;
  gl_PointSize=max(1.,signal.x*scale*(1.+.4*pulse)*10./-p.z);
  // Measure in viewport-height units so circular waves stay round across aspect ratios.
  vec4 clip=projectionMatrix*p;
  vec2 screen=clip.xy/clip.w*vec2(aspect,1.);
  vec2 away=screen-cursor.xy;
  float distanceToCursor=length(away);
  float field=cursor.z*(1.-smoothstep(0.,.28,distanceToCursor));
  float halo=cursor.z*(1.-smoothstep(.0,.065,abs(distanceToCursor-.18)));
  vec2 ray=screen-origin;
  float crest=(1.-smoothstep(0.,.11,abs(length(ray)-wave)))*(1.-smoothstep(.3,1.45,wave));

  // A tap sends light up the tree, around the orbits or down the shield.
  float response=0.;
  if(wave<2.) {
    float progress=wave*.5;
    float rise=(pos.y+2.)/5.;
    float orbitPhase=abs(fract(r.x-progress+.5)-.5);
    vec3 gap=vec3(abs(rise-progress),orbitPhase,abs(.5-pos.y/5.3-progress));
    vec3 bands=1.-smoothstep(vec3(.012),vec3(.095),gap);
    bands.y*=step(.5,r.z);
    response=dot(weights,bands)*smoothstep(0.,.12,progress)*(1.-smoothstep(.82,1.,progress));
  }
  // Keep the text and actions quiet even during a pulse.
  float room=smoothstep(.14,.55,length(screen*vec2(.65,1.)));
  float strength=mix(.42,1.,smoothstep(.8,1.6,aspect));
  float glow=(.45*crest+.33*response+.21*halo)*room*strength;
  vec2 motion=turn(.72)*away*(field*.85)+ray/max(length(ray),.01)*crest*.022;
  clip.xy+=motion/vec2(aspect,1.)*clip.w;
  gl_PointSize*=1.+.42*glow+.18*field;
  light+=glow+.22*field*room;
  gold=clamp(glow+.32*field*room,0.,1.);
  gl_Position=clip;
}`
export const fragmentShader = `
uniform vec3 blue;
uniform vec3 ice;
uniform vec3 star;
varying float gold;
varying float light;
varying float height;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float intensity=max(0.,1.-d);
  gl_FragColor=vec4(mix(mix(blue,ice,clamp(height*.66+light*.28,0.,1.)),star,gold),light*intensity*intensity);
}`
