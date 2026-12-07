const N="http://www.w3.org/2000/svg",t=(e,c={},r)=>{const o=document.createElementNS(N,e);for(const[b,n]of Object.entries(c))o.setAttribute(b,n);return r&&r.appendChild(o),o},g=e=>new Promise(c=>setTimeout(c,e)),d=["ripgrep","tokio","sd","grex","tokei","and more"],$=570,G=420,L=760,O=1150,T=1330,X=()=>`<div class="sb-ledger">${d.map(e=>`<span class="sb-led"><i>\u2713</i>${e}</span>`).join("")}</div>`,k=`<p class="sb-tm">Rust and the Rust logo are trademarks of the Rust Foundation. crates.io artwork \xA9 the crates.io team.</p>
  <p class="sb-credit">Photo: gnuckx, CC BY 2.0, recoloured by N&Oslash;NOS</p>`;export function initSoftwareBanner(){const e=document.querySelector(".card[data-software-banner]");if(!e)return;const c=matchMedia("(prefers-reduced-motion: reduce)").matches;e.innerHTML=`
    <div class="sb-wide" aria-hidden="true"><div class="sb-art">
      <div class="sb-etna"></div><div class="sb-haze"></div><div class="sb-grid"></div>
      <p class="sb-eyebrow">From crates.io to an attested capsule</p>
      <img class="sb-pallet" src="/assets/img/software/crates-pallet.webp" alt="" decoding="async" loading="lazy">
      <p class="sb-src">From<b>crates.io</b></p>
      <div class="sb-rust"><img src="/assets/img/software/rust-logo.svg" alt=""></div>
      <p class="sb-cmd">cargo build<br><b>--target x86_64-nonos</b><br><span>no source changed</span></p>
      <p class="sb-gate-k">The gate</p>
      <p class="sb-gate-v">signed \xB7 measured<br>checked \xB7 proved</p>
      <img class="sb-capsule" src="/assets/img/gate/capsule-1096.webp" srcset="/assets/img/gate/capsule-1096.webp 1096w, /assets/img/gate/capsule.webp 2192w" sizes="(max-width: 900px) 60vw, 820px" alt="" decoding="async" loading="lazy">
      <svg class="sb-flow" viewBox="0 0 1920 1080"></svg>
      ${X()}
      ${k}
    </div></div>
    <div class="sb-tall">
      <p class="sb-eyebrow">From crates.io to an attested capsule</p>
      <ol class="sb-rail">
        <li class="sb-step"><img class="sb-ico" src="/assets/img/software/crates-pallet.webp" alt=""><div><b>crates.io</b><span>the crate, as published</span></div></li>
        <li class="sb-step"><img class="sb-ico sb-ico-rust" src="/assets/img/software/rust-logo.svg" alt=""><div><b>cargo build</b><span>--target x86_64-nonos \xB7 no source changed</span></div></li>
        <li class="sb-step"><span class="sb-ico sb-ico-gate"></span><div><b>the gate</b><span>signed \xB7 measured \xB7 checked \xB7 proved</span></div></li>
        <li class="sb-step"><img class="sb-ico sb-ico-cap" src="/assets/img/gate/capsule-1096.webp" alt=""><div><b>attested capsule</b><span>runs like everything else</span></div></li>
      </ol>
      ${X()}
      ${k}
    </div>`,e.setAttribute("aria-label","Crates from crates.io, compiled unchanged with the Rust compiler for the N\xD8NOS target, pass the same gate and run as attested capsules: ripgrep, tokio, sd, grex, tokei and more.");const r=e.querySelector(".sb-flow"),o=t("defs",{},r),b=t("linearGradient",{id:"sb-lg",x1:420,x2:1330,y1:0,y2:0,gradientUnits:"userSpaceOnUse"},o);[[0,"#f2a65a",.9],[.36,"#f2a65a",.9],[.4,"#ffffff",1],[.47,"#66ffff",1],[1,"#66ffff",1]].forEach(([s,a,i])=>t("stop",{offset:s,"stop-color":a,"stop-opacity":i},b));const n=t("filter",{id:"sb-gl",filterUnits:"userSpaceOnUse",x:0,y:490,width:1920,height:160},o);t("feGaussianBlur",{stdDeviation:5,result:"b"},n);const p=t("feMerge",{},n);t("feMergeNode",{in:"b"},p),t("feMergeNode",{in:"b"},p),t("feMergeNode",{in:"SourceGraphic"},p),t("line",{x1:420,y1:570,x2:1330,y2:570,stroke:"rgba(242,243,247,.12)","stroke-width":1.5},r);const u=t("line",{x1:420,y1:570,x2:420,y2:570,stroke:"url(#sb-lg)","stroke-width":3,"stroke-linecap":"round",filter:"url(#sb-gl)"},r);for(const s of[-44,44])t("rect",{x:1147,y:570+s-26,width:6,height:52,rx:3,fill:"rgba(242,243,247,.35)"},r);const h=t("circle",{cx:1150,cy:570,r:14,class:"sb-ring"},r),l=t("g",{opacity:0},r),m=t("rect",{x:-60,y:-17,width:120,height:34,rx:8,"stroke-width":1.2},l),A=t("text",{x:0,y:5,"text-anchor":"middle",class:"sb-chip-t"},l),S=s=>{l.setAttribute("transform",`translate(${s} 524)`);const a=s>1150;m.setAttribute("stroke",a?"#66ffff":s>760?"#ffffff":"#f2a65a"),m.setAttribute("fill",a?"rgba(102,255,255,.12)":"rgba(242,166,90,.12)")},C=e.querySelector(".sb-art"),v=()=>{C.style.transform=`scale(${e.clientWidth/1920})`};new ResizeObserver(v).observe(e),v();const w=e.querySelectorAll(".sb-led"),y=e.querySelectorAll(".sb-step"),f=s=>{w[s].classList.add("on"),w[s+d.length]?.classList.add("on")};function R(){u.setAttribute("x2",1330),h.classList.add("on"),e.style.setProperty("--sb-rail","1"),y.forEach(s=>s.classList.add("on")),d.forEach((s,a)=>f(a))}async function Y(){for(let s=420;s<=1330;s+=10){u.setAttribute("x2",s);const a=(s-420)/910;e.style.setProperty("--sb-rail",a.toFixed(3)),y.forEach((i,E)=>{a>=E/3-.01&&i.classList.add("on")}),await g(10)}h.classList.add("on");for(const[s,a]of d.entries()){if(a==="and more"){f(s);break}A.textContent=a,l.setAttribute("opacity",1);for(let i=460;i<=1330;i+=14)S(i),await g(12);l.setAttribute("opacity",0),f(s),await g(160)}}if(c){R();return}let x=!1;new IntersectionObserver(s=>{for(const a of s)a.isIntersecting&&!x&&(x=!0,setTimeout(Y,300))},{threshold:.35}).observe(e)}
