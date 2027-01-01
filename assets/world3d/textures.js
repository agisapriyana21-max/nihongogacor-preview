// Build 25.0 · True Ghibli Alpha-Cutout Botanical Leaf Cards, Soft Painterly Meadow,
// Organic Japanese Country Trail, Atmospheric Sky Dome, Fresnel Water & Volumetric Sunbeams
import * as T from './vendor/three.module.min.js'

function rng(seed){
  let s=seed>>>0
  return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}

function makeCanvas(w,h,draw,repeatX=1,repeatY=1,isColor=true,clampEdge=false){
  const c=document.createElement('canvas'); c.width=w; c.height=h
  draw(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c)
  tex.wrapS=tex.wrapT=clampEdge?T.ClampToEdgeWrapping:T.RepeatWrapping
  tex.repeat.set(repeatX,repeatY)
  tex.anisotropy=8
  if(isColor)tex.colorSpace=T.SRGBColorSpace
  return tex
}

// Draw a crisp 5-petal Japanese Sakura cherry blossom with characteristic notched petal tips!
function drawSakuraFlower(ctx,cx,cy,rad,rot,fill,centerCol){
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot)
  ctx.fillStyle=fill
  for(let p=0;p<5;p++){
    ctx.save(); ctx.rotate((p/5)*Math.PI*2)
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.bezierCurveTo(-rad*0.42,-rad*0.35,-rad*0.36,-rad*0.95,-rad*0.09,-rad*0.98)
    // Authentic sakura petal notch at tip
    ctx.lineTo(0,-rad*0.78)
    ctx.lineTo(rad*0.09,-rad*0.98)
    ctx.bezierCurveTo(rad*0.36,-rad*0.95,rad*0.42,-rad*0.35,0,0)
    ctx.closePath(); ctx.fill()
    ctx.restore()
  }
  // Delicate stamen core
  ctx.fillStyle=centerCol
  ctx.beginPath(); ctx.arc(0,0,rad*0.18,0,Math.PI*2); ctx.fill()
  ctx.restore()
}

// Draw a crisp pointed Ghibli botanical leaf with center vein
function drawBotanicalLeaf(ctx,cx,cy,len,wid,rot,fill,veinCol){
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot)
  ctx.fillStyle=fill
  ctx.beginPath()
  ctx.moveTo(0,len*0.48)
  ctx.bezierCurveTo(-wid,len*0.16,-wid*0.86,-len*0.26,0,-len*0.54)
  ctx.bezierCurveTo(wid*0.86,-len*0.26,wid,len*0.16,0,len*0.48)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle=veinCol; ctx.lineWidth=Math.max(1.2,wid*0.11); ctx.lineCap='round'
  ctx.beginPath(); ctx.moveTo(0,len*0.38); ctx.lineTo(0,-len*0.36); ctx.stroke()
  ctx.restore()
}

let cache=null
export function getTextures(){
  if(cache)return cache

  // =========================================================================
  // 1. ALPHA-CUTOUT BOTANICAL FOLIAGE SPRIG CARDS (Zelda BotW / Ghibli Technique!)
  // =========================================================================
  // A) Sakura Cherry Blossom Sprig Card (transparent gaps between real notched petals!)
  const sakuraCardMap=makeCanvas(512,512,(ctx,w,h)=>{
    const r=rng(801)
    ctx.clearRect(0,0,w,h)
    // Back layer: softer shadowed blossoms inside cluster for rich 3D depth
    for(let i=0;i<24;i++){
      const a=r()*Math.PI*2, dist=Math.sqrt(r())*148
      const x=256+Math.cos(a)*dist, y=256+Math.sin(a)*dist
      const rad=34+r()*24
      drawSakuraFlower(ctx,x,y,rad,r()*Math.PI*2,'#d4c2c8','#9c7a86')
    }
    // Mid layer: lush full-bloom white-neutral blossoms (tinted cleanly by seasonal instanceColor!)
    for(let i=0;i<28;i++){
      const a=(i/28)*Math.PI*2+(r()-.5)*0.4, dist=40+r()*142
      const x=256+Math.cos(a)*dist, y=256+Math.sin(a)*dist
      const rad=32+r()*22
      drawSakuraFlower(ctx,x,y,rad,r()*Math.PI*2,'#f2e9ed','#d29eb2')
    }
    // Top sunlit highlight blossoms on outer rim & center
    for(let i=0;i<18;i++){
      const a=r()*Math.PI*2, dist=Math.sqrt(r())*165
      const x=256+Math.cos(a)*dist, y=256+Math.sin(a)*dist
      const rad=28+r()*20
      drawSakuraFlower(ctx,x,y,rad,r()*Math.PI*2,'#ffffff','#f0c6d6')
    }
  },1,1,true,true)

  // B) Lush Botanical Leaf Sprig Card (for green trees, maple autumn, cypress & hedges!)
  const leafCardMap=makeCanvas(512,512,(ctx,w,h)=>{
    const r=rng(802)
    ctx.clearRect(0,0,w,h)
    // Inner shadowed leaves
    for(let i=0;i<26;i++){
      const a=r()*Math.PI*2, dist=Math.sqrt(r())*136
      const x=256+Math.cos(a)*dist, y=256+Math.sin(a)*dist
      drawBotanicalLeaf(ctx,x,y,72+r()*32,32+r()*14,a+Math.PI/2+(r()-.5)*0.6,'#b6c2b2','rgba(255,255,255,0.16)')
    }
    // Mid-layer leaves radiating organically outward
    for(let i=0;i<34;i++){
      const a=(i/34)*Math.PI*2+(r()-.5)*0.3, dist=45+r()*135
      const x=256+Math.cos(a)*dist, y=256+Math.sin(a)*dist
      drawBotanicalLeaf(ctx,x,y,68+r()*30,30+r()*13,a+Math.PI/2+(r()-.5)*0.5,'#e2eadc','rgba(255,255,255,0.28)')
    }
    // Crisp bright sunlit outer leaf tips
    for(let i=0;i<20;i++){
      const a=r()*Math.PI*2, dist=30+r()*155
      const x=256+Math.cos(a)*dist, y=256+Math.sin(a)*dist
      drawBotanicalLeaf(ctx,x,y,58+r()*26,26+r()*11,a+Math.PI/2+(r()-.5)*0.4,'#ffffff','rgba(235,245,220,0.4)')
    }
  },1,1,true,true)

  // =========================================================================
  // 2. SILKY PAINTERLY GHIBLI MEADOW GROUND (ZERO "Burik" Speckle Noise!)
  // =========================================================================
  const grassMap=makeCanvas(512,512,(ctx,w,h)=>{
    const r=rng(121)
    // Smooth warm painterly neutral-white base (tinted gently by natural sage-meadow green!)
    ctx.fillStyle='#f4f6ee'; ctx.fillRect(0,0,w,h)
    // Large soft watercolor sunlit & gentle shadow rolls (seamless painterly feel!)
    for(let i=0;i<28;i++){
      const x=r()*w, y=r()*h, rad=65+r()*115
      const g=ctx.createRadialGradient(x,y,6,x,y,rad)
      const sunlit=r()<.52
      g.addColorStop(0,sunlit?'rgba(255,255,232,0.26)':'rgba(182,202,164,0.20)')
      g.addColorStop(1,'rgba(255,255,255,0)')
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,rad,0,Math.PI*2); ctx.fill()
    }
    // Very subtle soft painterly brush sweeps (NO sharp dark micro-dots!)
    ctx.lineCap='round'
    for(let i=0;i<140;i++){
      const x=r()*w, y=r()*h, len=18+r()*28
      ctx.strokeStyle=r()<.5?'rgba(255,255,240,0.16)':'rgba(165,190,145,0.14)'
      ctx.lineWidth=3+r()*3
      ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+len*0.5,y-4,x+len,y+2); ctx.stroke()
    }
  },1,1,true)

  // =========================================================================
  // 3. ORGANIC JAPANESE COUNTRY PATH (Warm Earth + Soft Irregular River Stones — NO Stiff Grid!)
  // =========================================================================
  const trailMap=makeCanvas(512,512,(ctx,w,h)=>{
    const r=rng(222)
    ctx.fillStyle='#e7d3b0'; ctx.fillRect(0,0,w,h)
    // Soft organic feathered grass-to-dirt edges on left & right shoulders
    const edge=ctx.createLinearGradient(0,0,w,0)
    edge.addColorStop(0,'rgba(146,120,82,0.52)')
    edge.addColorStop(0.10,'rgba(202,175,134,0.20)')
    edge.addColorStop(0.50,'rgba(255,248,232,0.28)')
    edge.addColorStop(0.90,'rgba(202,175,134,0.20)')
    edge.addColorStop(1,'rgba(146,120,82,0.52)')
    ctx.fillStyle=edge; ctx.fillRect(0,0,w,h)

    // Soft sunlit sandy watercolor variations along the trail
    for(let i=0;i<24;i++){
      const x=70+r()*(w-140), y=r()*h, rad=45+r()*75
      const g=ctx.createRadialGradient(x,y,4,x,y,rad)
      g.addColorStop(0,r()<.5?'rgba(255,250,236,0.28)':'rgba(198,168,124,0.22)')
      g.addColorStop(1,'rgba(255,255,255,0)')
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,rad,0,Math.PI*2); ctx.fill()
    }

    // Organic, naturally spaced rounded Kyoto garden stepping stones (NOT a stiff grid!)
    for(let i=0;i<18;i++){
      const px=115+r()*(w-230), py=(i/18)*h+(r()-.5)*18
      const rx=22+r()*22, ry=14+r()*12, ang=(r()-.5)*0.45
      ctx.save(); ctx.translate(px,py); ctx.rotate(ang)
      ctx.fillStyle=r()<.5?'rgba(222,202,172,0.68)':'rgba(236,220,194,0.72)'
      ctx.strokeStyle='rgba(148,120,86,0.28)'; ctx.lineWidth=2
      ctx.beginPath(); ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2); ctx.fill(); ctx.stroke()
      ctx.restore()
    }
    // Delicate warm fine sand speckles (soft, never harsh)
    for(let i=0;i<500;i++){
      ctx.fillStyle=r()<.5?'rgba(165,134,94,0.16)':'rgba(255,252,242,0.24)'
      ctx.fillRect(r()*w,r()*h,1.8,1.8)
    }
  },1,1,true)

  const trailBump=makeCanvas(256,256,(ctx,w,h)=>{
    const r=rng(223)
    ctx.fillStyle='#7c7c7c'; ctx.fillRect(0,0,w,h)
    for(let i=0;i<18;i++){
      const px=58+r()*(w-116), py=(i/18)*h
      ctx.fillStyle='#9e9e9e'
      ctx.beginPath(); ctx.ellipse(px,py,12+r()*10,7+r()*6,0,0,Math.PI*2); ctx.fill()
    }
  },1,1,false)

  // 4. Clean Japanese City Stone Promenade (Kota Harukaze & Metropolis)
  const cityMap=makeCanvas(512,512,(ctx,w,h)=>{
    const r=rng(323)
    ctx.fillStyle='#ded9ce'; ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='rgba(95,98,106,0.22)'; ctx.lineWidth=2
    const step=64
    for(let y=0;y<h;y+=step){
      const off=(y/step)%2?step/2:0
      for(let x=-step;x<w+step;x+=step){
        const shade=212+Math.floor(r()*16)
        ctx.fillStyle=`rgb(${shade},${shade-3},${shade-8})`
        ctx.fillRect(x+off+1,y+1,step-2,step-2)
        ctx.strokeRect(x+off,y,step,step)
      }
    }
  },1,1,true)

  // 5. Japanese Cedar Wood Grain (Warm clean architectural timber)
  const woodMap=makeCanvas(256,256,(ctx,w,h)=>{
    const r=rng(525)
    ctx.fillStyle='#e4d7c8'; ctx.fillRect(0,0,w,h)
    for(let py=0;py<h;py+=32){
      const v=214+Math.floor(r()*22)
      ctx.fillStyle=`rgb(${v},${v-7},${v-15})`
      ctx.fillRect(0,py,w,31)
      ctx.fillStyle='rgba(70,44,28,0.28)'; ctx.fillRect(0,py,w,2)
      for(let k=0;k<12;k++){
        const y=py+4+r()*24
        ctx.strokeStyle=r()<.5?'rgba(105,70,44,0.14)':'rgba(255,246,232,0.16)'
        ctx.lineWidth=1.2
        ctx.beginPath(); ctx.moveTo(0,y); ctx.bezierCurveTo(w*.33,y+(r()-.5)*3,w*.66,y+(r()-.5)*3,w,y); ctx.stroke()
      }
    }
  },2,2,true)

  const woodBump=makeCanvas(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#808080'; ctx.fillRect(0,0,w,h)
    for(let py=0;py<h;py+=32){ ctx.fillStyle='#444444'; ctx.fillRect(0,py,w,2) }
  },2,2,false)

  // 6. Glazed Kawara Ceramic Roof Tiles
  const roofBump=makeCanvas(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#787878'; ctx.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=16){
      const g=ctx.createLinearGradient(x,0,x+16,0)
      g.addColorStop(0,'#464646'); g.addColorStop(0.5,'#dadada'); g.addColorStop(1,'#464646')
      ctx.fillStyle=g; ctx.fillRect(x,0,16,h)
    }
    for(let y=0;y<h;y+=32){ ctx.fillStyle='rgba(30,30,30,0.38)'; ctx.fillRect(0,y,w,3) }
  },3,2,false)

  // 7. Subtle Clean Shikkui Plaster Micro-Grain
  const clayBump=makeCanvas(256,256,(ctx,w,h)=>{
    const r=rng(626)
    ctx.fillStyle='#808080'; ctx.fillRect(0,0,w,h)
    for(let i=0;i<900;i++){
      const v=116+Math.floor(r()*28)
      ctx.fillStyle=`rgb(${v},${v},${v})`; ctx.fillRect(r()*w,r()*h,2,2)
    }
  },2,2,false)

  // 8. Plush Velvet Fur Micro-Bump for Koro/Momo/Yuki
  const furBump=makeCanvas(256,256,(ctx,w,h)=>{
    const r=rng(727)
    ctx.fillStyle='#808080'; ctx.fillRect(0,0,w,h)
    ctx.lineCap='round'
    for(let i=0;i<1800;i++){
      const x=r()*w, y=r()*h
      ctx.strokeStyle=r()<.5?'rgba(192,192,192,0.28)':'rgba(78,78,78,0.24)'
      ctx.lineWidth=1.1
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+(r()-.5)*2.2,y+3+r()*3); ctx.stroke()
    }
  },3,3,false)

  cache={sakuraCardMap,leafCardMap,grassMap,trailMap,trailBump,cityMap,woodMap,woodBump,roofBump,clayBump,furBump}
  return cache
}

// =========================================================================
// FRESNEL REFLECTIVE ANIMATED WATER SHADER
// =========================================================================
const waterUniforms={
  uTime:{value:0},
  uDeepColor:{value:new T.Color(0x166d7e)},
  uShallowColor:{value:new T.Color(0x42bfb8)},
  uSkyColor:{value:new T.Color(0xd2efff)},
  uSunColor:{value:new T.Color(0xfff2cc)},
  uSunDir:{value:new T.Vector3(-0.45,0.72,0.52).normalize()},
  uNight:{value:0}
}
export function getWaterUniforms(){ return waterUniforms }

export function createWaterMaterial(){
  return new T.ShaderMaterial({
    uniforms:waterUniforms,
    vertexShader:`
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main(){
        vUv=uv;
        vec4 wp=modelMatrix*vec4(position,1.0);
        vWorldPos=wp.xyz;
        gl_Position=projectionMatrix*viewMatrix*wp;
      }
    `,
    fragmentShader:`
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uNight;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      float wave(vec2 p, float t){
        return sin(p.x*1.55+t*1.35)*0.45+cos(p.y*2.0-t*1.1)*0.35+sin((p.x+p.y)*3.0+t*1.9)*0.20;
      }
      void main(){
        vec2 p=vWorldPos.xz;
        float e=0.09;
        float h0=wave(p,uTime);
        vec3 N=normalize(vec3((h0-wave(p+vec2(e,0.0),uTime))*0.52,1.0,(h0-wave(p+vec2(0.0,e),uTime))*0.52));
        vec3 V=normalize(cameraPosition-vWorldPos);
        float edgeDist=min(min(vUv.x,1.0-vUv.x),min(vUv.y,1.0-vUv.y));
        float shallow=smoothstep(0.0,0.24,edgeDist);
        float caustic=smoothstep(0.55,0.98,sin(p.x*1.65+sin(p.y*1.25+uTime*0.8)*1.5+uTime*1.35)*0.5+0.5);
        vec3 baseCol=mix(uShallowColor,uDeepColor,shallow)+vec3(0.09,0.16,0.16)*caustic*(1.0-uNight*0.7);
        float fresnel=pow(1.0-max(dot(N,V),0.0),3.0);
        vec3 col=mix(baseCol,mix(uSkyColor,uSunColor,0.2*(1.0-uNight)),clamp(0.18+fresnel*0.72,0.0,0.86));
        vec3 H=normalize(uSunDir+V);
        col+=uSunColor*pow(max(dot(N,H),0.0),82.0)*(uNight>0.5?0.6:1.25);
        float foam=smoothstep(0.10,0.0,edgeDist-0.014*sin(p.x*3.8+uTime*1.8));
        col=mix(col,mix(vec3(0.95,0.99,1.0),vec3(0.48,0.62,0.78),uNight),foam*0.44);
        gl_FragColor=vec4(col,0.94);
      }
    `,
    transparent:true
  })
}

// =========================================================================
// 360° ATMOSPHERIC GHIBLI SKY DOME
// =========================================================================
const skyUniforms={
  uTopColor:{value:new T.Color(0x3686e6)},
  uMidColor:{value:new T.Color(0x90d2fa)},
  uHorizonColor:{value:new T.Color(0xffedd4)},
  uSunColor:{value:new T.Color(0xfff5d4)},
  uSunDir:{value:new T.Vector3(-0.42,0.34,-0.84).normalize()},
  uNight:{value:0},
  uTime:{value:0}
}
export function getSkyUniforms(){ return skyUniforms }

export function createSkyDome(){
  const g=new T.SphereGeometry(86,32,20)
  const m=new T.ShaderMaterial({
    uniforms:skyUniforms,
    side:T.BackSide,
    depthWrite:false,
    fog:false,
    vertexShader:`varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`
      uniform vec3 uTopColor; uniform vec3 uMidColor; uniform vec3 uHorizonColor;
      uniform vec3 uSunColor; uniform vec3 uSunDir; uniform float uNight; uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
      void main(){
        vec3 d=normalize(vDir);
        float h=clamp(d.y,0.0,1.0);
        vec3 sky=mix(uHorizonColor,uMidColor,smoothstep(0.0,0.32,h));
        sky=mix(sky,uTopColor,smoothstep(0.24,0.85,h));
        float sunAmt=max(dot(d,normalize(uSunDir)),0.0);
        sky+=uSunColor*pow(sunAmt,12.0)*(uNight>0.5?0.18:0.32);
        sky+=uSunColor*smoothstep(0.9965,0.999,sunAmt)*(uNight>0.5?0.9:1.15);
        if(h>0.06){
          vec2 cuv=d.xz/(h+0.28)*1.75+vec2(uTime*0.007,0.0);
          float c1=sin(cuv.x*2.0+sin(cuv.y*1.8))*cos(cuv.y*2.3-cos(cuv.x*1.4));
          float cloud=smoothstep(0.30,0.78,c1*0.5+0.5)*smoothstep(0.06,0.22,h)*(1.0-smoothstep(0.65,0.95,h));
          sky=mix(sky,mix(vec3(1.0,0.98,0.95),vec3(0.24,0.33,0.48),uNight),cloud*(uNight>0.5?0.22:0.42));
        }
        if(uNight>0.2 && h>0.12){
          vec2 sg=floor(d.xz/(h+0.35)*44.0);
          float st=hash(sg);
          if(st>0.986){
            float tw=0.55+0.45*sin(uTime*2.8+st*90.0);
            sky+=vec3(0.92,0.96,1.0)*tw*uNight*smoothstep(0.12,0.4,h);
          }
        }
        gl_FragColor=vec4(sky,1.0);
      }
    `
  })
  const mesh=new T.Mesh(g,m); mesh.frustumCulled=false; return mesh
}

// =========================================================================
// VOLUMETRIC SUNBEAM LIGHT SHAFTS
// =========================================================================
const beamUniforms={uColor:{value:new T.Color(0xffecc0)},uOpacity:{value:0.10},uTime:{value:0}}
export function getBeamUniforms(){ return beamUniforms }
export function createSunbeamMaterial(){
  return new T.ShaderMaterial({
    uniforms:beamUniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`
      uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying vec2 vUv;
      void main(){
        float fadeY=smoothstep(0.0,0.35,vUv.y)*smoothstep(1.0,0.18,vUv.y);
        float fadeX=sin(vUv.x*3.14159);
        gl_FragColor=vec4(uColor,uOpacity*fadeY*fadeX*fadeX*(0.85+0.15*sin(vUv.x*12.0+uTime*0.8)));
      }
    `
  })
}

// =========================================================================
// CRISP CERAMIC STEPPING-STONE BADGE TEXTURES (Lessons + Golden Star Row Review!)
// =========================================================================
const badgeCache=new Map()
export function makeBadgeTexture(label,sub='',state='locked',variant='lesson'){
  const key=label+'|'+sub+'|'+state+'|'+variant
  if(badgeCache.has(key))return badgeCache.get(key)
  const c=document.createElement('canvas'); c.width=c.height=256
  const ctx=c.getContext('2d')
  const isStar=variant==='review'
  const bg=state==='done'?'#1a8754'
    :state==='active'?(isStar?'#d4860a':'#e03e24')
    :state==='ready'?'#d98b16'
    :(isStar?'#5c527a':'#4e6078')
  const ring=state==='done'?'#8bf5bd'
    :state==='active'?'#ffe082'
    :isStar?'#e6c56e':'#9eb2c8'
  ctx.fillStyle=bg; ctx.fillRect(0,0,256,256)
  const g=ctx.createRadialGradient(96,86,10,128,128,126)
  g.addColorStop(0,'rgba(255,255,255,0.32)'); g.addColorStop(1,'rgba(0,0,0,0.22)')
  ctx.fillStyle=g; ctx.fillRect(0,0,256,256)
  ctx.strokeStyle=ring; ctx.lineWidth=isStar?13:11
  ctx.beginPath(); ctx.arc(128,128,106,0,Math.PI*2); ctx.stroke()
  ctx.strokeStyle='rgba(255,255,255,0.28)'; ctx.lineWidth=3
  ctx.beginPath(); ctx.arc(128,128,90,0,Math.PI*2); ctx.stroke()
  ctx.fillStyle='#ffffff'; ctx.textAlign='center'; ctx.textBaseline='middle'
  ctx.shadowColor='rgba(0,0,0,0.28)'; ctx.shadowBlur=6; ctx.shadowOffsetY=3
  const big=label.length>=2?76:108
  ctx.font=`800 ${big}px "Plus Jakarta Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif`
  ctx.fillText(label,128,sub?110:128)
  if(sub){
    ctx.fillStyle='rgba(255,255,255,0.96)'
    ctx.font='800 30px "Plus Jakarta Sans",sans-serif'
    ctx.fillText(sub,128,184)
  }
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=8
  badgeCache.set(key,tex)
  return tex
}

const signPostCache=new Map()
export function makeSignpostTexture(line1,line2=''){
  const key=line1+'|'+line2
  if(signPostCache.has(key))return signPostCache.get(key)
  const c=document.createElement('canvas'); c.width=384; c.height=160
  const ctx=c.getContext('2d')
  ctx.fillStyle='#faf0dc'; ctx.fillRect(0,0,384,160)
  ctx.strokeStyle='#6a432a'; ctx.lineWidth=12; ctx.strokeRect(6,6,372,148)
  ctx.fillStyle='#8c2d23'; ctx.fillRect(18,18,10,124)
  ctx.fillStyle='#2a2220'; ctx.textAlign='left'; ctx.textBaseline='middle'
  ctx.font='800 40px "Plus Jakarta Sans","Noto Sans JP",sans-serif'
  ctx.fillText(line1,44,line2?62:82,320)
  if(line2){
    ctx.fillStyle='#6d4b37'
    ctx.font='700 26px "Plus Jakarta Sans","Noto Sans JP",sans-serif'
    ctx.fillText(line2,44,112,320)
  }
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=8
  signPostCache.set(key,tex)
  return tex
}

export function createStudioEnv(renderer){
  const c=document.createElement('canvas'); c.width=512; c.height=256
  const ctx=c.getContext('2d')
  const g=ctx.createLinearGradient(0,0,0,256)
  g.addColorStop(0,'#5698e6'); g.addColorStop(0.40,'#c2e2fa')
  g.addColorStop(0.52,'#ffefd8'); g.addColorStop(0.64,'#a89a7e'); g.addColorStop(1,'#524b3c')
  ctx.fillStyle=g; ctx.fillRect(0,0,512,256)
  const sun=ctx.createRadialGradient(135,66,6,135,66,92)
  sun.addColorStop(0,'rgba(255,248,220,1)'); sun.addColorStop(1,'rgba(255,248,220,0)')
  ctx.fillStyle=sun; ctx.fillRect(0,0,512,256)
  const tex=new T.CanvasTexture(c)
  tex.mapping=T.EquirectangularReflectionMapping; tex.colorSpace=T.SRGBColorSpace
  const pmrem=new T.PMREMGenerator(renderer)
  const env=pmrem.fromEquirectangular(tex).texture
  tex.dispose(); pmrem.dispose()
  return env
}
