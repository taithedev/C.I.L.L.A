export const VERTEX = `
attribute vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}
`;
export const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D backgroundTex;
uniform vec2 size;
uniform vec2 sourceSize;
uniform vec2 pointer;
uniform float hover;
uniform float pressed;
uniform float ratio;
uniform float ior;
uniform float opticalDepth;
float capsule(vec2 p, vec2 halfSize){
 float r=min(halfSize.x,halfSize.y);
 vec2 q=abs(p)-halfSize+vec2(r);
 return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
vec3 scene(vec2 p){
 return texture2D(backgroundTex,clamp(vec2(.5)+p/sourceSize,vec2(.001),vec2(.999))).rgb;
}
void main(){
 vec2 p=gl_FragCoord.xy/ratio-size*.5;
 vec2 hs=size*.5-vec2(.65);
 float d=capsule(p,hs);
 float coverage=1.-smoothstep(-.7,.7,d);
 if(coverage<=0.){gl_FragColor=vec4(0.);return;}
 vec2 g=vec2(capsule(p+vec2(.35,0.),hs)-capsule(p-vec2(.35,0.),hs),capsule(p+vec2(0.,.35),hs)-capsule(p-vec2(0.,.35),hs));
 vec2 n=g/max(length(g),.0001);
 float depth=max(-d,0.);
 float bevel=min(hs.y*.88,27.+pressed*3.);
 float t=clamp(depth/bevel,0.,1.);
 // A rounded optical surface: steep at the edge and flat at its center.
 float u=1.-t;
 float nz=sqrt(max(.025,1.-u*u));
 vec3 N=normalize(vec3(n*u,nz));
 vec3 V=vec3(0.,0.,-1.);
 vec3 R=refract(V,N,1./ior);
 float thickness=opticalDepth+pressed*9.;
 vec2 shift=R.xy/max(-R.z,.22)*thickness;
 vec2 ray=p*(.975-.025*pressed)+shift;
 // Preserve clear detail through the center; soften the edge slightly.
 vec3 c=scene(ray);
 float blur=.9+2.3*u;
 vec3 soft=(scene(ray+vec2(blur,0.))+scene(ray-vec2(blur,0.))+scene(ray+vec2(0.,blur))+scene(ray-vec2(0.,blur)))*.25;
 vec3 transmission=mix(c,soft,.16+.24*u);
 float cosTheta=max(N.z,0.);
 float F=.035+.965*pow(1.-cosTheta,5.);
 // Environment reflection and thin, directionally lit edge highlights.
 vec2 light=normalize(vec2(-.72,1.));
 float top=pow(max(dot(n,light),0.),4.);
 float bottom=pow(max(dot(n,-light),0.),5.);
 float rim=exp(-abs(d+1.1)*1.35);
 float inner=exp(-abs(d+4.2)*.65);
 float darkBand=exp(-abs(d+8.)*.32);
 float hotspot=exp(-length((p-pointer)/vec2(105.,58.))*1.9)*hover;
 vec3 reflection=scene(p+n*(8.+u*25.));
 // Contrast curve preserves bright refracted snow against a near-black core.
 vec3 raw=mix(transmission,reflection*.72,F*.78);
 vec3 contrast=pow(max(raw,vec3(0.)),vec3(.84));
 contrast=clamp((contrast-vec3(.045))*1.42+vec3(.015),0.,1.);
 float edgeZone=1.-smoothstep(5.,23.,depth);
 float vertical=clamp(p.y/size.y+.5,0.,1.);
 float key=pow(max(dot(n,normalize(vec2(-.48,.88))),0.),7.);
 float bounce=pow(max(dot(n,normalize(vec2(.65,-.76))),0.),6.);
 vec3 material=contrast*mix(.46,.91,edgeZone);
 material+=vec3(.016+.030*vertical+.018*pressed);
 material*=1.-darkBand*.38*(1.-.65*max(top,bottom));
 material+=vec3(F*.13+rim*(.08+.92*key+.73*bounce)+inner*(.025+.20*top+.14*bottom));
 material+=vec3(hotspot*(.075+.17*u));
 // Keep the interior behind white lettering below the 4.5:1 contrast threshold.
 float textZone=smoothstep(10.,22.,depth);
 material=mix(material,min(material,vec3(.43)),textZone);
 gl_FragColor=vec4(clamp(material,0.,1.),coverage);
}`;
