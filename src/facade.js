// One material that draws every building in the city: procedural facades with interior-mapped rooms, cracks and blackouts.
import { THREE } from './util.js';
import { std, U, GLSL_U, GLSL_FN, GLSL_BD } from './core.js';
export const STY = { SHOP: 0, CONDO: 1, GLASS: 2, OFFICE: 3, HOTEL: 4, PIXEL: 5, HOUSE: 6, PLAIN: 7, MALL: 8 };
const vPars = `
attribute vec3 aDim,aOff,aFull; attribute vec4 aSty;
varying vec3 vL; varying vec3 vN0; varying vec3 vVL; flat varying vec3 vFull; flat varying vec4 vSty;
`;
const fPars = `
varying vec3 vL; varying vec3 vN0; varying vec3 vVL; flat varying vec3 vFull; flat varying vec4 vSty;
float fcEm=0.; vec3 fcE=vec3(0.); float fcR=.85; float fcM=0.; 
float boxm(vec2 p, vec2 a, vec2 b, vec2 w){ vec2 s=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p)); return s.x*s.y; }
vec3 room(vec2 q, vec3 dim, vec3 rd, float seed, vec3 lc){ // q in metres within the cell
  vec3 ro=vec3(q,0.); vec3 ir=1./(abs(rd)+1e-4); 
  float tx=(rd.x>0.? dim.x-ro.x : ro.x)*ir.x, ty=(rd.y>0.? dim.y-ro.y : ro.y)*ir.y, tz=dim.z*ir.z;
  float t=min(tz,min(tx,ty)); vec3 h=ro+rd*t; vec3 c;
  if(t==tz){ c=mix(vec3(.75,.68,.55),vec3(.5,.62,.6),h11(seed*7.)); float sh=boxm(h.xy/dim.xy,vec2(.15+.3*h11(seed),.0),vec2(.5+.4*h11(seed+2.),.35+.3*h11(seed+4.)),vec2(.02)); c*=1.-.65*sh; }
  else if(t==ty) c= rd.y>0.? vec3(1.15) : vec3(.35,.25,.18); else c=vec3(.62,.58,.5);
  float lamp=exp(-length(h-vec3(dim.x*.5,dim.y*.95,dim.z*.5))*.45)*2.2+.12;
  return c*lc*lamp;
}`;
const fColor = `{
  float sty=floor(vSty.x+.5), seed=vSty.y, dmg=vSty.z, pw=max(vSty.w,0.), burn=max(-vSty.w,0.); vec3 n=vN0,p=vL; vec3 tint=diffuseColor.rgb; vec3 base=tint;
  float gn=texture2D(uNoise,(p.xz+p.y)*vec2(.021,.027)+seed).r, fn=texture2D(uNoise,vec2(p.x+p.z,p.y)*.19).g;
  bool sx=abs(n.x)>.5; bool top=n.y>.5; 
  bool ext= top? abs(p.y-vFull.y)<.06 : (sx? abs(abs(p.x)-vFull.x*.5)<.06 : abs(abs(p.z)-vFull.z*.5)<.06); if(n.y<-.5) ext=false;
  float u= sx? (n.x>0.? -p.z : p.z)+vFull.z*.5 : (n.z>0.? p.x : -p.x)+vFull.x*.5; float W= sx? vFull.z:vFull.x; float v=p.y; float H=vFull.y;
  if(!ext){ // torn-open interior: slabs, rebar, dark rooms
    float f=fract(v/3.4); float slab=smoothstep(.0,.03,f)*(1.-smoothstep(.12,.15,f)); vec2 c2= abs(n.y)>.5? p.xz : vec2(u,v);
    float nz=texture2D(uNoise,c2*.07).r; float col_=step(.9,fract(u/4.2));
    base= abs(n.y)>.5? vec3(.42,.4,.37)*(.5+nz) : mix(vec3(.12,.1,.09)*(.6+nz*.8), vec3(.52,.5,.46)*(.55+nz*.8), max(slab,col_*.8));
    base=mix(base,vec3(.35,.13,.06),step(.93,texture2D(uNoise,c2*vec2(.9,.13)).g)*.7); 
  } else if(top){
    float e=min(min(vFull.x*.5-abs(p.x),vFull.z*.5-abs(p.z)),9.);
    base=mix(vec3(.36,.35,.33),tint,.25)*(.55+.7*gn)*(.85+.3*fn); base*=mix(1.25,1.,smoothstep(.25,.4,e)); base*=mix(.55,1.,smoothstep(.4,1.6,e)*.6+.4);
    if(sty==5.) base*=.5;
  } else {
    float fh=3.3,bay=3.2,d0=3.5; vec2 a=vec2(.18,.28),b=vec2(.82,.8); float glass=0.; float band=0.; float lf=mix(.10,.5,uNight); 
    if(sty==0.){ fh=3.5; bay=4.6; a=vec2(.14,.26); b=vec2(.86,.74); }
    else if(sty==1.){ fh=3.1; bay=3.6; a=vec2(.08,.12); b=vec2(.92,.86); lf=mix(.08,.55,uNight); }
    else if(sty==2.){ fh=4.; bay=1.6; a=vec2(.04,.05); b=vec2(.96,.93); glass=1.; lf=mix(.12,.42,uNight); }
    else if(sty==3.){ fh=3.6; bay=2.6; a=vec2(.2,.3); b=vec2(.8,.82); }
    else if(sty==4.){ fh=3.3; bay=2.1; a=vec2(.28,.1); b=vec2(.95,.9); lf=mix(.1,.6,uNight); }
    else if(sty==5.){ fh=3.6; bay=1.5; a=vec2(.03,.04); b=vec2(.97,.96); glass=1.; lf=mix(.08,.36,uNight); }
    else if(sty==6.){ fh=2.9; bay=2.6; a=vec2(.25,.3); b=vec2(.75,.78); }
    else if(sty==8.){ fh=6.; bay=8.; a=vec2(.03,.1); b=vec2(.97,.95); glass=1.; lf=mix(.5,.97,uNight); d0=9.; }
    float nb=max(1.,floor(W/bay+.5)), bw=W/nb, nf=max(1.,floor(H/fh+.5)); fh=H/nf;
    vec2 g=vec2(u/bw,v/fh); vec2 id=floor(g), f=g-id; vec2 fw=max(fwidth(g),vec2(1e-4)); float far=smoothstep(.25,.8,max(fw.x,fw.y));
    lf*=.3+.75*h11(seed*51.); float face= sx? (n.x>0.?1.:2.):(n.z>0.?3.:4.); float ws=h21(id+vec2(seed*91.+face*17.,face*7.3));
    bool shopf=(sty==0.||sty==3.||sty==1.||sty==4.)&&id.y<.5&&H>5.;
    if(shopf){ a=vec2(.05,.02); b=vec2(.95,.82); lf=mix(.45,.9,uNight); }
    float cov=(b.x-a.x)*(b.y-a.y);
    float wm=mix(boxm(f,a,b,fw*.7),cov,far);
    // wall
    float streak=texture2D(uNoise,vec2(u*.11+seed,v*.012)).r;
    if(glass>.5) base=mix(vec3(.10,.12,.14),tint*.35,.5); 
    else { base=tint*(.72+.42*gn)*(.9+.2*fn); base*=mix(1.,smoothstep(.2,.62,streak)*.55+.5,.75*(sty==2.?0.:1.)); base*=mix(.6,1.,smoothstep(0.,3.5,v)); }
    // floor slab lines and occlusion under slabs
    float sl=(1.-smoothstep(.0,.06+fw.y,f.y))*(1.-far); 
    if(sty==1.){ // balconies: bright parapet, dark recess
      float par=mix(smoothstep(.0,.02+fw.y,f.y)*(1.-smoothstep(.3,.32+fw.y,f.y)),.3,far); float hasB=step(.35,h11(id.x+seed*13.)); 
      vec3 rail=mix(tint*1.12,vec3(.5,.6,.62),step(.5,h11(seed*3.))); base=mix(base,rail*(.8+.3*gn),par*hasB); wm*=1.-par*hasB*.95; base*=1.-.45*hasB*(1.-par)*(1.-far)*smoothstep(.5,1.,f.y); }
    if(sty==4.){ float fin=mix(1.-smoothstep(.2,.24,f.x),.22,far); base=mix(base,tint*1.25,fin); }
    if(sty!=2.&&sty!=5.) base*=1.-.35*sl;
    // sill highlight & window recess shadow
    float rec=boxm(f,a-vec2(.02,.03),b+vec2(.02,.01),fw*.7)*(1.-far); base*=1.-.35*rec*(1.-wm);
    // windows
    float lit=step(ws,lf)*pw*step(dmg*.9,h11(ws*31.)+.12); float far2=far;
    vec3 lc=mix(vec3(1.,.62,.28),vec3(.75,.9,1.),step(.62,h11(ws*57.))); lc=mix(lc,vec3(1.,.35,.6),step(.982,h11(ws*77.))); if(sty==8.||shopf) lc=mix(vec3(1.,.82,.6),vec3(.8,.95,1.),h11(ws*3.));
    float bri=.22+1.05*pow(h11(ws*131.),1.6); 
    vec3 gcol=vec3(.035,.045,.05); vec3 wc=gcol, we=vec3(0.);
    if(glass>.5){ gcol=mix(tint*.55,vec3(.3,.36,.4),.35); }
    float curt=step(.55,h11(ws*19.))*step(f.x,a.x+(b.x-a.x)*h11(ws*23.)); 
    if(max(fw.x,fw.y)<.22){ vec3 rd=normalize(-vVL); vec3 r3=vec3(sx?(n.x>0.?-rd.z:rd.z):(n.z>0.?rd.x:-rd.x), rd.y, -dot(rd,n)); 
      vec3 rm=room(f*vec2(bw,fh),vec3(bw,fh,d0),r3,ws,lc*bri); rm=mix(rm,lc*bri*vec3(.75,.6,.5)*.7,curt); 
      vec3 dark=rm*.035*(1.-uNight); we=rm*(lit*(.6+1.2*uNight))+dark; 
    } else we=lc*bri*lit*(.42+.62*uNight);
    we=mix(we,lc*bri*lit*(.42+.62*uNight),smoothstep(.12,.22,max(fw.x,fw.y)));
    if(far>.01){ vec3 avg=vec3(.92,.68,.42)*lf*pw*(1.-dmg)*(.38+.42*uNight); float big=h21(floor(vec2(u/11.,v/9.))+seed*37.); avg*=.35+1.3*big; we=mix(we,avg,far); }
    float brk=step(1.05-dmg*.85,h11(ws*211.)); wc=mix(gcol,vec3(.01),brk); we*=1.-brk*.9;
    if(shopf){ float sh=step(.74,h11(ws*41.)); float ln=.75+.25*sin(f.y*90.); wc=mix(wc,mix(vec3(.45,.47,.5),tint,.4)*ln*.7,sh); we*=1.-sh; if(sty==0.) {float aw=smoothstep(.8,.83,f.y)*(1.-smoothstep(.97,1.,f.y)); base=mix(base,.55*cos(vec3(0.,2.1,4.2)+ws*6.3)+.5,aw*.8);} }
    base=mix(base,wc,wm); fcE=we*wm; 
    float gl=wm*(1.-far*.35)*(1.-brk)*(shopf?.4:1.); fcR=mix(.88, glass>.5? .1:.16, gl); fcM=mix(0., glass>.5? .85:.3, gl);
    // parapet
    base*=1.+.25*smoothstep(H-.9,H-.85,v)*(glass>.5?2.:1.);
    if(glass>.5 && sty==5.) { fcE+=vec3(.9,.95,1.)*step(.995,h21(id+3.))*pw*uNight*.8; }
  }
  if(burn>.01){ vec2 q= abs(n.y)>.5? p.xz : vec2(u,v); float b1=texture2D(uNoise,q*vec2(.045,.018)+seed).r, b2=texture2D(uNoise,q*.12+seed*3.).a; float up=smoothstep(.75,.25,b1+(b2-.5)*.5-burn*.35); base*=mix(1.,.13,up*min(1.,burn*1.6)); fcM*=1.-up; fcR=mix(fcR,.95,up);
    if(burn>.42&&abs(n.y)<.5){ vec2 c1=vec2(u/3.2,v/3.4); vec2 id=floor(c1), f=fract(c1); float cl=texture2D(uNoise,id*vec2(.031,.023)+seed*2.).r; float on=step(h21(id+seed*17.),(burn-.36)*1.3*smoothstep(.36,.60,cl+(burn-.6)*.25)); float fl=texture2D(uNoise,vec2(u*.10+seed,v*.05-uTime*.55)).a; float w2=smoothstep(.12,.3,f.x)*smoothstep(.9,.72,f.x)*smoothstep(.1,.3,f.y)*smoothstep(1.,.75,f.y); float k2=on*w2*(.35+1.5*smoothstep(.35,.7,fl)); fcE=mix(fcE,vec3(2.6,.72*fl+.25,.08)*k2,min(1.,on*w2*1.3)); fcE+=vec3(.9,.22,.03)*on*(1.-w2)*.10*fl; } }
  if(dmg>.01){ vec2 q= abs(n.y)>.5? p.xz : vec2(u,v); float s=clamp(28./max(vFull.y,12.),.12,1.)*.055; float c=texture2D(uNoise,q*s+seed).b; float c2=texture2D(uNoise,q*s*3.1+seed*2.).b; float cw=dmg*.22;
    float cr=1.-smoothstep(cw*.3,cw*.3+.05,c); cr=max(cr,(1.-smoothstep(cw*.25,cw*.25+.06,c2))*smoothstep(.3,.9,dmg)); base*=1.-.88*cr; fcE*=1.-cr; fcR=mix(fcR,.95,cr); fcM*=1.-cr;
    base=mix(base,vec3(.16,.14,.12)*(.4+gn),smoothstep(.35,1.1,dmg*gn*2.)*.7); }
  diffuseColor.rgb=base;
}`;
export function facadeMaterial() {
  return std({ vertexColors: false }, {
    key: 'facade', scar: 1, vPars, fPars, fColor,
    vBegin: `vL=position*aDim+aOff; vN0=normal; vFull=aFull; vSty=aSty;
      { mat3 r3=mat3(normalize(instanceMatrix[0].xyz),normalize(instanceMatrix[1].xyz),normalize(instanceMatrix[2].xyz)); vec3 w0=(instanceMatrix*vec4(position,1.)).xyz; vVL=transpose(r3)*(cameraPosition-w0); }`,
    fRough: 'roughnessFactor=min(roughnessFactor,fcR);', fMetal: 'metalnessFactor=fcM;', fEmis: 'totalEmissiveRadiance+=fcE*1.9*(1.-uBlk*step(.16,h11(vSty.y*77.))*.93);',
  });
}
// depth-only copy drawn first, so each pixel pays for one facade instead of every tower behind it
export function depthTwin(m) {
  const mat = new THREE.ShaderMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, uniforms: U,
    vertexShader: GLSL_U + GLSL_BD + 'varying vec3 vWP; void main(){ vec4 wp_=vec4(position,1.); wp_=instanceMatrix*wp_; wp_=modelMatrix*wp_; vec4 wb_=wp_; float bs_; wb_.xyz=bend(wp_.xyz,bs_); vWP=wb_.xyz; vec4 mvPosition=viewMatrix*wb_; gl_Position=projectionMatrix*mvPosition; }',
    fragmentShader: GLSL_U + GLSL_FN + 'varying vec3 vWP; void main(){ if(uCut>.5){ vec3 ab=uPl-cameraPosition; float t=dot(vWP-cameraPosition,ab)/dot(ab,ab); if(t<.93){ float dd=length(vWP-(cameraPosition+ab*clamp(t,0.,1.)))/uCutR; float th=smoothstep(.55,1.1,dd); if(th<.99&&bayer(gl_FragCoord.xy)>=th) discard; } } gl_FragColor=vec4(0.); }' });
  const z = new THREE.InstancedMesh(m.geometry, mat, 1); z.instanceMatrix = m.instanceMatrix; z.count = m.count; z.frustumCulled = false; z.renderOrder = -10; z.name = 'bldZ'; return z;
}
export function boxInstanced(mat, cap) {
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, .5, 0);
  const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const m = new THREE.InstancedMesh(g, mat, cap); m.aDim = at('aDim', 3); m.aOff = at('aOff', 3); m.aFull = at('aFull', 3); m.aSty = at('aSty', 4);
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; return m;
}
