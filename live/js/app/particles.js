import*as r from"../vendor/three.module.js?v=202610102033";import{GPUComputationRenderer as h}from"../vendor/addons/misc/GPUComputationRenderer.js?v=202610102033";let t=256;const m=`
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  vec3 curl(vec3 p){
    const float e=0.1;
    float dx=snoise(p+vec3(e,0,0))-snoise(p-vec3(e,0,0));
    float dy=snoise(p+vec3(0,e,0))-snoise(p-vec3(0,e,0));
    float dz=snoise(p+vec3(0,0,e))-snoise(p-vec3(0,0,e));
    float dx2=snoise(p+vec3(e,0,0)+31.7)-snoise(p-vec3(e,0,0)+31.7);
    float dy2=snoise(p+vec3(0,e,0)+31.7)-snoise(p-vec3(0,e,0)+31.7);
    float dz2=snoise(p+vec3(0,0,e)+31.7)-snoise(p-vec3(0,0,e)+31.7);
    return vec3(dy2-dz, dz2-dx, dx2-dy)/(2.0*e);
  }
`,y=`
  uniform float uTime, uDt, uMode, uBurst, uSeed;
  uniform vec3 uFocus, uCentre;
  ${m}
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
    vec2 uv=gl_FragCoord.xy/resolution.xy;
    vec3 p=texture2D(texturePosition,uv).xyz;
    vec4 vv=texture2D(textureVelocity,uv);
    vec3 v=vv.xyz;
    float id=hash(uv);

    vec3 flow=curl(p*0.35+uTime*0.06)*0.9;

    vec3 target=uCentre;
    float pull=0.6;
    if(uMode<0.5){
      float ang=uTime*0.8+id*6.2831;
      target=vec3(cos(ang)*(0.6+id*1.4), 1.35+sin(ang)*(0.6+id*1.4), -3.0+id*8.0);
      flow+=vec3(0.0,0.0,-1.4);
      pull=0.9;
    }else if(uMode<1.5){
      target=uFocus+vec3((id-0.5)*1.6,(hash(uv+0.3)-0.2)*1.4,1.0+hash(uv+0.7)*5.0);
      pull=1.6;
    }else if(uMode<2.5){
      vec3 g=floor(vec3(id*14.0-7.0, hash(uv+0.1)*10.0, hash(uv+0.9)*11.0));
      target=uCentre+vec3(g.x*0.8, 0.25+g.y*0.42, 4.0-g.z*1.9);
      flow*=0.25; pull=2.2;
    }else if(uMode<3.5){
      target=uCentre+vec3((id-0.5)*3.4, 0.9+hash(uv+0.2)*3.0, (hash(uv+0.5)-0.5)*2.4);
      flow+=vec3(0.0,0.35,0.0);
      pull=1.0;
    }
    vec3 acc=(target-p)*pull;
    acc+=normalize(p-uCentre+vec3(0.001))*uBurst*40.0;
    v+= (acc+flow)*uDt;
    v*=pow(0.12,uDt);
    float far=length(p-target);
    if(far>28.0){ v=vec3(0.0); }
    gl_FragColor=vec4(v,1.0);
  }
`,g=`
  uniform float uDt;
  uniform vec3 uCentre;
  void main(){
    vec2 uv=gl_FragCoord.xy/resolution.xy;
    vec4 pp=texture2D(texturePosition,uv);
    vec3 v=texture2D(textureVelocity,uv).xyz;
    vec3 p=pp.xyz+v*uDt;
    p.y=max(p.y,0.05);
    gl_FragColor=vec4(p,pp.w);
  }
`,z=`
  uniform sampler2D tPos;
  uniform float uSize, uPixel;
  attribute vec2 ref;
  varying float vDepth, vId;
  void main(){
    vec3 p=texture2D(tPos,ref).xyz;
    vec4 mv=modelViewMatrix*vec4(p,1.0);
    gl_Position=projectionMatrix*mv;
    float d=-mv.z;
    vDepth=d; vId=ref.x*13.0+ref.y*7.0;
    gl_PointSize=uSize*uPixel/max(d,0.5);
  }
`,w=`
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vDepth, vId;
  void main(){
    vec2 q=gl_PointCoord-0.5;
    float r=length(q);
    if(r>0.5) discard;
    float a=smoothstep(0.5,0.05,r);
    float fade=smoothstep(30.0,4.0,vDepth);
    gl_FragColor=vec4(uColor*(0.6+0.4*fract(vId)),a*uAlpha*fade);
  }
`;export class Particles{constructor(i,p,s=1){t=s>=2?512:s===1?256:128,this.gpu=new h(t,t,i);const c=this.gpu.createTexture(),l=this.gpu.createTexture(),v=c.image.data,u=l.image.data;for(let e=0;e<t*t;e++)v[e*4]=(Math.random()-.5)*12,v[e*4+1]=Math.random()*4,v[e*4+2]=(Math.random()-.5)*16-2,v[e*4+3]=1,u[e*4]=u[e*4+1]=u[e*4+2]=0,u[e*4+3]=1;this.velVar=this.gpu.addVariable("textureVelocity",y,l),this.posVar=this.gpu.addVariable("texturePosition",g,c),this.gpu.setVariableDependencies(this.velVar,[this.posVar,this.velVar]),this.gpu.setVariableDependencies(this.posVar,[this.posVar,this.velVar]);const o=this.velVar.material.uniforms;o.uTime={value:0},o.uDt={value:.016},o.uMode={value:0},o.uBurst={value:0},o.uSeed={value:Math.random()},o.uFocus={value:new r.Vector3},o.uCentre={value:new r.Vector3(0,1.3,0)};const a=this.posVar.material.uniforms;a.uDt={value:.016},a.uCentre=o.uCentre;const d=this.gpu.init();d&&console.error(d);const n=new r.BufferGeometry,x=new Float32Array(t*t*2),f=new Float32Array(t*t*3);for(let e=0;e<t*t;e++)x[e*2]=e%t/t+.5/t,x[e*2+1]=Math.floor(e/t)/t+.5/t;n.setAttribute("position",new r.BufferAttribute(f,3)),n.setAttribute("ref",new r.BufferAttribute(x,2)),n.boundingSphere=new r.Sphere(new r.Vector3,1e3),this.mat=new r.ShaderMaterial({uniforms:{tPos:{value:null},uSize:{value:9},uPixel:{value:Math.min(devicePixelRatio,1.75)},uColor:{value:new r.Color(10483189)},uAlpha:{value:.22}},vertexShader:z,fragmentShader:w,transparent:!0,depthWrite:!1,blending:r.AdditiveBlending}),this.points=new r.Points(n,this.mat),this.points.frustumCulled=!1,p.add(this.points),this.burst=0}update(i,p,{mode:s,focus:c,centre:l,burst:v,alpha:u,color:o}){const a=this.velVar.material.uniforms;a.uTime.value=p,a.uDt.value=i,a.uMode.value=s,a.uFocus.value.copy(c),a.uCentre.value.copy(l),this.burst+=(v-this.burst)*.3,a.uBurst.value=this.burst,this.posVar.material.uniforms.uDt.value=i,this.gpu.compute(),this.mat.uniforms.tPos.value=this.gpu.getCurrentRenderTarget(this.posVar).texture,this.mat.uniforms.uAlpha.value=u,o&&this.mat.uniforms.uColor.value.copy(o)}}
