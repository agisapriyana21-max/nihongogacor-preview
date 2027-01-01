// Build 24.0 · Lightweight GPU Selective Emissive Bloom + Ghibli Filmic Color Grading Pass
// Zero external dependencies — pure Three.js r170 WebGLRenderTarget + 2-pass separable bloom + color grading!
import * as T from './vendor/three.module.min.js'

export function createPostFX(renderer){
  const rtOpts={minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.HalfFloatType}
  let sceneRT=new T.WebGLRenderTarget(1,1,{...rtOpts,depthBuffer:true,stencilBuffer:false})
  let bloomA=new T.WebGLRenderTarget(1,1,{...rtOpts,depthBuffer:false,stencilBuffer:false})
  let bloomB=new T.WebGLRenderTarget(1,1,{...rtOpts,depthBuffer:false,stencilBuffer:false})

  const quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const quadGeo=new T.PlaneGeometry(2,2)

  // Pass 1: Bright-extract HDR emissive pixels (> threshold: glowing lanterns, windows, gold chests, active rings)
  const brightMat=new T.ShaderMaterial({
    uniforms:{tDiffuse:{value:null},uThreshold:{value:0.96}},
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader:`
      uniform sampler2D tDiffuse;
      uniform float uThreshold;
      varying vec2 vUv;
      void main(){
        vec3 c=texture2D(tDiffuse,vUv).rgb;
        float lum=dot(c,vec3(0.2126,0.7152,0.0722));
        float soft=smoothstep(uThreshold,uThreshold+0.42,lum);
        gl_FragColor=vec4(c*soft,1.0);
      }
    `
  })

  // Pass 2 & 3: Separable 9-tap Gaussian Blur (Horizontal + Vertical on 1/4 resolution target)
  const blurMat=new T.ShaderMaterial({
    uniforms:{tDiffuse:{value:null},uDir:{value:new T.Vector2(1,0)},uTexel:{value:new T.Vector2(1/256,1/256)}},
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader:`
      uniform sampler2D tDiffuse;
      uniform vec2 uDir;
      uniform vec2 uTexel;
      varying vec2 vUv;
      void main(){
        vec2 off=uDir*uTexel*1.65;
        vec3 s=texture2D(tDiffuse,vUv).rgb*0.227027;
        s+=texture2D(tDiffuse,vUv+off*1.0).rgb*0.1945946;
        s+=texture2D(tDiffuse,vUv-off*1.0).rgb*0.1945946;
        s+=texture2D(tDiffuse,vUv+off*2.0).rgb*0.1216216;
        s+=texture2D(tDiffuse,vUv-off*2.0).rgb*0.1216216;
        s+=texture2D(tDiffuse,vUv+off*3.0).rgb*0.054054;
        s+=texture2D(tDiffuse,vUv-off*3.0).rgb*0.054054;
        s+=texture2D(tDiffuse,vUv+off*4.0).rgb*0.016216;
        s+=texture2D(tDiffuse,vUv-off*4.0).rgb*0.016216;
        gl_FragColor=vec4(s,1.0);
      }
    `
  })

  // Pass 4: Composite + ACES Filmic Tone Mapping + Ghibli Warm-Rich Color Grading + Subtle Vignette
  const compMat=new T.ShaderMaterial({
    uniforms:{
      tScene:{value:null},
      tBloom:{value:null},
      uBloomStrength:{value:0.46},
      uExposure:{value:0.96},
      uSaturation:{value:1.15},
      uContrast:{value:1.06},
      uWarmth:{value:0.04},
      uVignette:{value:0.16}
    },
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader:`
      uniform sampler2D tScene;
      uniform sampler2D tBloom;
      uniform float uBloomStrength;
      uniform float uExposure;
      uniform float uSaturation;
      uniform float uContrast;
      uniform float uWarmth;
      uniform float uVignette;
      varying vec2 vUv;

      vec3 acesFilm(vec3 x){
        float a=2.51, b=0.03, c=2.43, d=0.59, e=0.14;
        return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.0,1.0);
      }
      void main(){
        vec3 hdr=texture2D(tScene,vUv).rgb+texture2D(tBloom,vUv).rgb*uBloomStrength;
        hdr*=uExposure;

        // Warm-highlight / subtle cool-shadow Ghibli split-grade
        vec3 col=acesFilm(hdr);
        float lum=dot(col,vec3(0.2126,0.7152,0.0722));
        col=mix(vec3(lum),col,uSaturation);
        col=(col-0.5)*uContrast+0.5;
        col.r+=uWarmth*smoothstep(0.35,1.0,lum);
        col.b+=uWarmth*0.45*(1.0-smoothstep(0.0,0.45,lum));

        // Gentle cinematic corner vignette
        vec2 p=(vUv-0.5)*vec2(1.0,0.85);
        float vig=1.0-dot(p,p)*uVignette*1.65;
        col=clamp(col*vig,0.0,1.0);

        // Linear -> sRGB output encoding
        col=pow(col,vec3(1.0/2.2));
        gl_FragColor=vec4(col,1.0);
      }
    `
  })

  const brightScene=new T.Scene(); brightScene.add(new T.Mesh(quadGeo,brightMat))
  const blurScene=new T.Scene(); blurScene.add(new T.Mesh(quadGeo,blurMat))
  const compScene=new T.Scene(); compScene.add(new T.Mesh(quadGeo,compMat))

  let enabled=true
  function setSize(w,h,dpr=1){
    const pw=Math.max(2,Math.round(w*dpr)), ph=Math.max(2,Math.round(h*dpr))
    sceneRT.setSize(pw,ph)
    const bw=Math.max(2,Math.round(pw/4)), bh=Math.max(2,Math.round(ph/4))
    bloomA.setSize(bw,bh); bloomB.setSize(bw,bh)
    blurMat.uniforms.uTexel.value.set(1/bw,1/bh)
  }

  function setGrade({night=false,warm=false,bloom=true}={}){
    enabled=bloom
    brightMat.uniforms.uThreshold.value=night?0.78:1.02
    compMat.uniforms.uBloomStrength.value=night?0.68:0.36
    compMat.uniforms.uExposure.value=night?0.88:warm?0.97:0.96
    compMat.uniforms.uSaturation.value=night?1.08:warm?1.04:1.02
    compMat.uniforms.uContrast.value=night?1.07:1.04
    compMat.uniforms.uWarmth.value=night?-0.02:warm?0.035:0.015
    compMat.uniforms.uVignette.value=night?0.22:0.11
  }

  function render(scene,camera){
    if(!enabled){
      renderer.setRenderTarget(null)
      renderer.render(scene,camera)
      return
    }
    const prevTone=renderer.toneMapping
    renderer.toneMapping=T.NoToneMapping
    // 1. Render main HDR scene into offscreen RT
    renderer.setRenderTarget(sceneRT)
    renderer.clear()
    renderer.render(scene,camera)
    // 2. Extract selective HDR bright pixels
    brightMat.uniforms.tDiffuse.value=sceneRT.texture
    renderer.setRenderTarget(bloomA)
    renderer.render(brightScene,quadCam)
    // 3. Horizontal + Vertical Gaussian blur
    blurMat.uniforms.tDiffuse.value=bloomA.texture
    blurMat.uniforms.uDir.value.set(1,0)
    renderer.setRenderTarget(bloomB)
    renderer.render(blurScene,quadCam)
    blurMat.uniforms.tDiffuse.value=bloomB.texture
    blurMat.uniforms.uDir.value.set(0,1)
    renderer.setRenderTarget(bloomA)
    renderer.render(blurScene,quadCam)
    // 4. Final composite + ACES Filmic Color Grading to screen
    compMat.uniforms.tScene.value=sceneRT.texture
    compMat.uniforms.tBloom.value=bloomA.texture
    renderer.setRenderTarget(null)
    renderer.render(compScene,quadCam)
    renderer.toneMapping=prevTone
  }

  return {setSize,setGrade,render,isEnabled:()=>enabled}
}
