import*as e from"../vendor/three.module.js?v=202610102033";import{gpuName as x}from"./gpu-name.js?v=202610102033";import{RENDER as s}from"./render.js?v=202610102033";import{EffectComposer as b}from"../vendor/addons/postprocessing/EffectComposer.js?v=202610102033";import{RenderPass as w}from"../vendor/addons/postprocessing/RenderPass.js?v=202610102033";import{UnrealBloomPass as P}from"../vendor/addons/postprocessing/UnrealBloomPass.js?v=202610102033";import{SMAAPass as D}from"../vendor/addons/postprocessing/SMAAPass.js?v=202610102033";import{ShaderPass as m}from"../vendor/addons/postprocessing/ShaderPass.js?v=202610102033";import{OutputPass as M}from"../vendor/addons/postprocessing/OutputPass.js?v=202610102033";import{BokehPass as S}from"../vendor/addons/postprocessing/BokehPass.js?v=202610102033";import{RGBELoader as _}from"../vendor/addons/loaders/RGBELoader.js?v=202610102033";const T={uniforms:{tPrev:{value:null},uPos:{value:new e.Vector2(-10,-10)},uVel:{value:new e.Vector2},uAspect:{value:1},uDecay:{value:.955}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }",fragmentShader:`
    uniform sampler2D tPrev; uniform vec2 uPos, uVel; uniform float uAspect, uDecay;
    varying vec2 vUv;
    void main(){
      vec4 p = texture2D(tPrev, vUv) * uDecay;
      vec2 d = (vUv - uPos) * vec2(uAspect, 1.0);
      float r = length(d);
      float s = smoothstep(0.16, 0.0, r) * (0.3 + min(1.2, length(uVel) * 7.0));
      p.r = max(p.r, s);
      p.gb = mix(p.gb, uVel * 0.6, s);
      p = mix(p, texture2D(tPrev, vUv - p.gb * 0.004) * uDecay, 0.5);
      gl_FragColor = p;
    }`},y={uniforms:{tDiffuse:{value:null},uTime:{value:0},uVignette:{value:s.vignette},uGrain:{value:s.grain},uFloor:{value:new e.Vector3(...s.blackFloor)},uFloorGain:{value:s.blackFloorGain},uCurve:{value:s.contrastCurve},uDesat:{value:new e.Vector2(s.highlightDesatStart,s.highlightDesatMax)},uGradeOn:{value:1},uWipe:{value:0},uAspect:{value:1},tPaint:{value:null},uSmear:{value:0},uRadial:{value:0},uWipeTo:{value:new e.Vector3(.887,.896,.93)}},vertexShader:`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime, uVignette, uGrain, uWipe, uAspect, uSmear, uRadial, uFloorGain, uCurve, uGradeOn;
    uniform vec3 uFloor, uWipeTo; uniform vec2 uDesat;
    uniform sampler2D tPaint;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec4 pk = texture2D(tPaint, vUv);
      vec2 grad = vec2(
        texture2D(tPaint, vUv + vec2(0.004, 0.0)).r - texture2D(tPaint, vUv - vec2(0.004, 0.0)).r,
        texture2D(tPaint, vUv + vec2(0.0, 0.004)).r - texture2D(tPaint, vUv - vec2(0.0, 0.004)).r);
      vec2 uv = vUv + grad * 0.11 + pk.gb * 0.03;
      vec4 c = vec4(0.0);
      if (uRadial > 0.001) {
        vec2 dir = (uv - 0.5) * uRadial;
        for (int i = 0; i < 8; i++) c += texture2D(tDiffuse, uv - dir * float(i) * 0.14);
        c /= 8.0;
      } else if (uSmear > 0.0005) {
        for (int i = -3; i <= 3; i++) c += texture2D(tDiffuse, uv + vec2(0.0, float(i) * uSmear));
        c /= 7.0;
      } else {
        c = texture2D(tDiffuse, uv);
      }
      c.rgb += pk.r * 0.05;
      vec3 x = clamp(c.rgb, 0.0, 1.0);
      if (uGradeOn > 0.5) {
        x = x * x * (3.0 - 2.0 * x) * uCurve + x * (1.0 - uCurve);
        x = mix(x, vec3(dot(x, vec3(0.299, 0.587, 0.114))), smoothstep(uDesat.x, 1.0, max(x.r, max(x.g, x.b))) * uDesat.y);
        x = x * uFloorGain + uFloor;
      }
      c.rgb = x;
      vec2 d = vUv - 0.5;
      float v = 1.0 - smoothstep(0.35, 0.95, dot(d, d) * 2.2) * uVignette;
      c.rgb *= v;
      float g = (hash(vUv * 1400.0 + fract(uTime)) - 0.5) * uGrain;
      c.rgb += g * c.rgb;
      if (uWipe > 0.0) {
        vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
        float r = length(q) / 0.75;
        float edge = smoothstep(uWipe - 0.35, uWipe + 0.1, 1.0 - r);
        c.rgb = mix(c.rgb, uWipeTo, (1.0 - edge) * min(1.0, uWipe * 1.4));
      }
      gl_FragColor = c;
    }
  `};export class Engine{constructor(i,{lite:t=!1}={}){const r=matchMedia("(max-width: 768px), (pointer: coarse)").matches;this.mobile=r,this.tier=t||r?0:1,this.dprCap=s.tiers.dprCap[this.tier],this.lite=this.tier===0,this._frames=[],this.renderer=new e.WebGLRenderer({canvas:i,antialias:!1,powerPreference:"high-performance",stencil:!1}),this.renderer.setPixelRatio(Math.min(devicePixelRatio,this.dprCap)),this.renderer.transmissionResolutionScale=this.tier>=2?1:.5,this.renderer.toneMapping=e.ACESFilmicToneMapping,this.renderer.toneMappingExposure=s.exposure,this.renderer.shadowMap.enabled=!this.lite;try{const o=this.renderer.getContext(),n=x(o);/(RTX|GeForce|Radeon RX|Apple M[1-9]|Apple GPU)/i.test(n)&&this.tier===1&&(this.tier=2,this.dprCap=2),/Intel/i.test(n)&&this.tier===1&&(this.tier=0,this.dprCap=s.tiers.dprCap[0],this.lite=!0)}catch{}this.renderer.shadowMap.type=e.PCFSoftShadowMap,this.scene=new e.Scene,this.scene.background=new e.Color(460810),this.scene.fog=new e.FogExp2(460810,0),this.camera=new e.PerspectiveCamera(32,1,.15,600),this.clock=new e.Clock,this.time=0,this._buildPost(),this.resize();let a=0;addEventListener("resize",()=>{clearTimeout(a),a=setTimeout(()=>this.resize(),160)},{passive:!0})}_buildPost(){const i=this.renderer,t=i.getDrawingBufferSize(new e.Vector2),r=Math.min(s.tiers.msaa[this.tier]||0,i.capabilities.isWebGL2?8:0),a=new e.WebGLRenderTarget(Math.max(1,t.x),Math.max(1,t.y),{type:e.HalfFloatType,samples:r});this.msaa=r,this.composer=new b(i,a),this.composer.addPass(new w(this.scene,this.camera)),this.bloom=new P(new e.Vector2(1,1),s.bloom.studio.strength,s.bloom.studio.radius,s.bloom.studio.threshold),this.composer.addPass(this.bloom),this.bokeh=new S(this.scene,this.camera,{focus:6,aperture:s.dof.aperture,maxblur:s.dof.maxblur}),this.bokeh.enabled=this.tier>=2,this.composer.addPass(this.bokeh),this.streak=new m({uniforms:{tDiffuse:{value:null},uTexel:{value:new e.Vector2(1/1920,1/1080)},uStrength:{value:.38},uThreshold:{value:.62},uTint:{value:new e.Color(.62,.86,1)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
        uniform sampler2D tDiffuse; uniform vec2 uTexel; uniform float uStrength, uThreshold; uniform vec3 uTint;
        varying vec2 vUv;
        void main(){
          vec4 base = texture2D(tDiffuse, vUv);
          vec3 acc = vec3(0.0); float wsum = 0.0;
          for (int i = 1; i <= 10; i++) {
            float fi = float(i);
            float w = exp(-fi * fi * 0.030);
            vec2 o = vec2(uTexel.x * fi * 16.0, 0.0);
            vec3 a = texture2D(tDiffuse, vUv + o).rgb;
            vec3 b = texture2D(tDiffuse, vUv - o).rgb;
            acc += (max(a - uThreshold, 0.0) + max(b - uThreshold, 0.0)) * w;
            wsum += 2.0 * w;
          }
          acc /= max(wsum, 0.0001);
          gl_FragColor = vec4(base.rgb + acc * uTint * uStrength, base.a);
        }`}),this.streak.enabled=this.tier>=2,this.composer.addPass(this.streak),this.grade=new m(y),this.composer.addPass(this.grade),this._paintA=new e.WebGLRenderTarget(384,216,{type:e.HalfFloatType}),this._paintB=new e.WebGLRenderTarget(384,216,{type:e.HalfFloatType}),this._paintMat=new e.ShaderMaterial(T),this._paintScene=new e.Scene,this._paintScene.add(new e.Mesh(new e.PlaneGeometry(2,2),this._paintMat)),this._paintCam=new e.OrthographicCamera(-1,1,1,-1,0,1),this.pointer=new e.Vector2(-10,-10),this._pointerPrev=new e.Vector2(-10,-10),addEventListener("pointermove",o=>{this.pointer.set(o.clientX/innerWidth,1-o.clientY/innerHeight)},{passive:!0}),this.smaa=new D(1,1),this.smaa.enabled=!this.lite&&!this.msaa,this.composer.addPass(this.smaa),this.composer.addPass(new M)}async loadEnvironment(i,t){const r=new e.PMREMGenerator(this.renderer);r.compileEquirectangularShader();const a=await new _().loadAsync(i,n=>{t&&n.total&&t(n.loaded/n.total)}),o=r.fromEquirectangular(a).texture;return a.dispose(),r.dispose(),this.scene.environment=o,this.envStudio=o,this.envSpace=this._spaceEnv(),this.world="studio",o}_spaceEnv(){const r=new Float32Array(131072),a=.78,o=.32;for(let h=0;h<128;h++)for(let u=0;u<256;u++){const f=u/256,g=h/128,l=(h*256+u)*4,c=Math.hypot((f-a)*2,g-o),p=Math.exp(-c*c*900)*40+Math.exp(-c*c*30)*.6;r[l]=.004+p*1,r[l+1]=.005+p*.95,r[l+2]=.008+p*.88,r[l+3]=1}const n=new e.DataTexture(r,256,128,e.RGBAFormat,e.FloatType);n.mapping=e.EquirectangularReflectionMapping,n.needsUpdate=!0;const v=new e.PMREMGenerator(this.renderer),d=v.fromEquirectangular(n).texture;return v.dispose(),n.dispose(),d}setWorld(i){if(this.world===i||!this.envSpace)return;this.world=i,this.scene.environment=i==="space"?this.envSpace:this.envStudio;const t=s.bloom[i];this.bloom.threshold=t.threshold,this.bloom.strength=t.strength,this.bloom.radius=t.radius,this.renderer.toneMappingExposure=s.exposureByWorld[i],this.bokeh&&(this.bokeh.enabled=this.tier>=2)}resize(){const i=innerWidth,t=innerHeight,r=Math.min(devicePixelRatio,this.dprCap);this.renderer.setPixelRatio(r),this.renderer.setSize(i,t,!1),this.composer.setSize(i,t),this.smaa.setSize(i*r,t*r),this.streak&&this.streak.uniforms.uTexel.value.set(1/(i*r),1/(t*r));{const a=s.bloom.resolutionScale*(this.tier===0?.5:1);this.bloom.resolution.set(i*a,t*a)}this.camera.aspect=i/t,this.camera.updateProjectionMatrix(),this.grade.uniforms.uAspect.value=i/t}focusOn(i){const t=this.camera.position.distanceTo(i),r=this.bokeh.uniforms.focus;r.value+=(t-r.value)*.08}sample(i){if(this._settled||(this._warm=(this._warm||0)+i,this._warm<4)||i>.08||(this._frames.push(i),this._frames.length<150))return;this._settled=!0;const t=this._frames.slice().sort((a,o)=>a-o),r=t[Math.floor(t.length/2)];if(r<s.tiers.stepUpMedianMs/1e3&&this.tier<2&&!this.mobile){this.tier+=1,this.dprCap=s.tiers.dprCap[this.tier],this.lite=!1,this.bokeh.enabled=this.tier>=2,this.smaa.enabled=!this.msaa,this.streak.enabled=this.tier>=2,this.resize(),this.onTier&&this.onTier(this.tier);return}r>s.tiers.stepDownMedianMs/1e3&&this.tier>0&&(this.tier-=1,this.dprCap=s.tiers.dprCap[this.tier],this.lite=this.tier===0,this.bokeh.enabled=this.tier>=2,this.smaa.enabled=this.tier>=1&&!this.msaa,this.streak.enabled=this.tier>=1,this.resize(),this.onTier&&this.onTier(this.tier))}tick(){const i=this.clock.getDelta();this.rawDelta=Math.min(i,.5);const t=Math.min(i,.05);return this.time+=t,this.grade.uniforms.uTime.value=this.time,t}render(i=0){const t=this._paintMat.uniforms;t.tPrev.value=this._paintA.texture,t.uPos.value.copy(this.pointer),this._pointerPrev.x>-5?t.uVel.value.subVectors(this.pointer,this._pointerPrev):t.uVel.value.set(0,0),this._pointerPrev.copy(this.pointer),t.uAspect.value=innerWidth/innerHeight,this.renderer.setRenderTarget(this._paintB),this.renderer.render(this._paintScene,this._paintCam),this.renderer.setRenderTarget(null);const r=this._paintA;this._paintA=this._paintB,this._paintB=r,this.grade.uniforms.tPaint.value=this._paintA.texture,this.grade.uniforms.uSmear.value=i,this.composer.render()}}
