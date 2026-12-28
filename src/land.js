// Colours of Thailand seen from the height of a very large lizard. Shared by the outskirts and the far country.
export const landU = { uTown: { value: [] } };
export const LAND_GLSL = `
uniform vec4 uTown[12];
float coastZ(float x){ return 7000.+900.*sin(x/2600.+.7)+260.*sin(x/700.); }
vec4 landCol(vec2 w, float y, float slope){ float n=texture2D(uNoise,w*.00023).r, n2=texture2D(uNoise,w*.0011).a, n3=texture2D(uNoise,w*.011).g;
  vec2 q=mat2(.96,.28,-.28,.96)*w; float row=floor(q.y/190.); vec2 c=vec2(q.x/430.+h11(row)*7.,q.y/190.); vec2 id=floor(c), f=fract(c); float h=h21(id); vec3 a=mix(vec3(.075,.135,.022),vec3(.13,.19,.035),h); a=mix(a,vec3(.33,.26,.085),step(.66,h)*.85); a=mix(a,vec3(.15,.10,.055),step(.88,h)); a*=.72+.4*n3+.25*n2; float pond=step(.93,h21(id+7.)); float e=min(min(f.x,1.-f.x)*430.,min(f.y,1.-f.y)*190.); float ed=1.-smoothstep(3.,9.+fwidth(e),e); a=mix(a,vec3(.06,.085,.03),ed*.7);
  vec2 rd=abs(fract(w/vec2(1730.,2110.)+.31)-.5)*vec2(1730.,2110.); float rr=min(rd.x,rd.y); float road=1.-smoothstep(11.,14.+fwidth(rr),rr); a=mix(a,vec3(.12,.118,.11),road);
  float ur=1.-smoothstep(1500.,5600.,length((w-vec2(-300.,-60.))*vec2(1.,1.1))+n*1500.-600.); for(int i=0;i<12;i++) ur=max(ur,(1.-smoothstep(uTown[i].z*.8,uTown[i].z*1.7,length(w-uTown[i].xy)+n2*uTown[i].z*.6))*uTown[i].w);
  vec2 g=fract(w/vec2(92.,71.)); float st=1.-smoothstep(.06,.10,min(min(g.x,1.-g.x),min(g.y,1.-g.y))); vec3 ub=mix(vec3(.27,.245,.215),vec3(.15,.148,.145),st)*(.6+.6*n3); ub=mix(ub,vec3(.06,.10,.03),step(.72,h21(floor(w/vec2(92.,71.))))*.8*(1.-st)); a=mix(a,ub,smoothstep(.25,.75,ur+(n3-.5)*.5)); pond*=1.-ur;
  float hill=smoothstep(12.,90.,y); vec3 fo=mix(vec3(.028,.062,.018),vec3(.06,.10,.028),n2)*(.6+.8*n3); fo=mix(fo,vec3(.20,.17,.13),smoothstep(.42,.75,slope)*.8); a=mix(a,fo,hill); a=mix(a,vec3(.33,.31,.29),smoothstep(1500.,2100.,y+n3*300.)*.7);
  float dz=w.y-coastZ(w.x); a=mix(a,vec3(.52,.43,.29)*(.8+.3*n3),smoothstep(-150.,-60.,dz)*(1.-hill)); float ri=1.-smoothstep(118.,126.,abs(w.x+960.+22.*sin(w.y/300.)+smoothstep(5000.,9000.,abs(w.y))*600.*sin(w.y/2700.))); float wt=max(step(0.,dz),max(ri*step(5190.,abs(w.y)),pond*.9*step(6.,e)*(1.-hill))); if(wt>.5){ float dp=smoothstep(0.,1500.,dz); a=mix(vec3(.075,.085,.055),vec3(.012,.052,.062),dp); a=mix(a,vec3(.5),smoothstep(26.,4.,abs(dz-14.-10.*sin(uTime*.5+w.x*.004)))*step(0.,dz)*.6); } return vec4(a,wt); }
`;
