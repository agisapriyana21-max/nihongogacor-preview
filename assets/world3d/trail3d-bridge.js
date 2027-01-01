// Build 24.0 · Full-Bleed Cinematic 3D World Bridge for NIHONGOGACOR (source/belajar/)
// Features: 100% Fullscreen 3D Viewport, Floating Glass Top HUD, Upward-Expanding Floating Navigation Dock,
// Ghibli Sky Dome, Fresnel Reflective Water, Volumetric Sunbeams, GPU Selective Bloom + Filmic Color Grading,
// Organic Plush Koro/Momo/Yuki with Live Expressions, and Physical 3D Koban Chests, Exam Torii Gates & Unit Signposts!
import * as T from './vendor/three.module.min.js'
import {GLTFLoader} from './vendor/GLTFLoader.js'
import {DRACOLoader} from './vendor/DRACOLoader.js'
import {vehicle,group,rod,shape,put,box} from './forms.js'
import {buildCompanion3D} from './character3d.js'
import {createPostFX} from './postfx.js'
import {
  gardenView,departure,district,batch,start,end,pathX,pathY,fish,
  buildKobanChest3D,buildExamGate3D,buildUnitSignpost3D
} from './world.js'
import {
  createStudioEnv,makeBadgeTexture,createSkyDome,
  getSkyUniforms,getWaterUniforms,getBeamUniforms
} from './textures.js'

const clamp=T.MathUtils.clamp, pi=Math.PI
const $=id=>document.getElementById(id)
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const models=['koro','momo','yuki','train_local','shinkansen','plane']
const stepStone=new T.LatheGeometry([[0,-.5],[.89,-.5],[.97,-.41],[1,-.23],[1,.19],[.977,.37],[.918,.5],[0,.5]].map(v=>new T.Vector2(...v)),32)
const badgeDisc=new T.CircleGeometry(.76,32)
const draco=new DRACOLoader().setDecoderPath('./assets/world3d/vendor/draco/').setWorkerLimit(2)
const gltf=new GLTFLoader().setDRACOLoader(draco)
const pref=matchMedia('(prefers-reduced-motion: reduce)')

const zoneNames=['Desa Sakura','Bukit Kafe','Kota Harukaze','Metropolis & Bandara']
const zoneLevels=['Hiragana','Katakana','N5 · Bab 1–12','N5 · Bab 13–25']
const zoneIcons=['あ','ア','五','都']
const borderTitles=['','Stasiun Desa Sakura','Stasiun Harukaze','Bandara Internasional']
const borderDest=['','Kota Harukaze','Metropolis','Gerbang N4']
const areaAt=d=>d<288?0:d<579?1:d<701?2:3

const scroller=$('ngJourneyScroller')
const listHost=$('homeSessionRows')
const panel=$('n5MapStage')
const runner=$('view-n5')

if(!scroller || !listHost){
  console.warn('NGTrail3D: #ngJourneyScroller missing')
} else {
  const E=()=>window.NGLearningEngineV103
  const K=()=>window.NGKanaWorkshop
  const N=()=>window.NGN5V130

  let zone=0, running=false, req=0, selected=null, anchorScreen={x:0,y:0}
  let allNodes=[], unitSignposts=[], zoneProgress=[[0,104,'huruf'],[0,104,'huruf'],[0,19,'sesi'],[0,13,'bab']]
  let activePerZone=[0,290,582,704], globalActiveD=0
  let mode='trail', orbit=false, hero=0, pose=0, react=0, moodOverride=null, trip=null, moving=false, changed=true
  let d=0, goal=0, yaw=0, pitch=.68, zoom=1, time=0, last=0, slow=0, glint=null
  let dockOpen=false, zoneMenuOpen=false, bloomOn=true

  // ---------- 1. MOUNT 3D CANVAS + FULLSCREEN FLOATING GLASS HUD + EXPANDING DOCK ----------
  listHost.replaceChildren()
  listHost.className='ng3d-stage-host'
  const canvasBox=document.createElement('div')
  canvasBox.className='ng3d-canvas-box'
  listHost.appendChild(canvasBox)

  // Floating Top Glass HUD (Zero white top header bar!)
  const hudTop=document.createElement('div')
  hudTop.id='ng3dHudTop'
  hudTop.className='ng3d-hud-top'
  hudTop.innerHTML=`
    <div class="ng3d-hud-left">
      <div class="ng3d-zone-wrap">
        <button type="button" class="ng3d-glass-pill ng3d-zone-trigger" id="ng3dZoneBtn" aria-expanded="false">
          <span class="ng3d-zone-badge" id="ng3dZoneGlyph">あ</span>
          <span class="ng3d-zone-meta">
            <strong id="ng3dZoneTitle">Desa Sakura</strong>
            <small id="ng3dZoneSub">Hiragana · 0%</small>
          </span>
          <svg class="ng3d-chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M5 8l5 5 5-5"/></svg>
        </button>
        <div class="ng3d-zone-menu" id="ng3dZoneMenu" role="menu">
          <button type="button" data-jump="hiragana"><b>あ</b><span>Desa Sakura <small>Hiragana</small></span></button>
          <button type="button" data-jump="katakana"><b>ア</b><span>Bukit Kafe <small>Katakana</small></span></button>
          <button type="button" data-jump="n5"><b>五</b><span>Kota Harukaze <small>N5 Bab 1–12</small></span></button>
          <button type="button" data-jump="metropolis"><b>都</b><span>Metropolis <small>Bab 13–25</small></span></button>
        </div>
      </div>
      <button type="button" class="ng3d-glass-pill ng3d-active-pill" id="ng3dActiveBtn" title="Ke Pos Aktif">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2"/><path d="M10 1v4M10 15v4M1 10h4M15 10h4"/></svg>
        <span>Pos Aktif</span>
      </button>
    </div>
    <div class="ng3d-hud-right">
      <div class="ng3d-glass-pill ng3d-stats-pill" title="EXP & Koban">
        <span class="ng3d-stat-exp">⚡ <b id="ng3dExpVal">0</b></span>
        <span class="ng3d-stat-sep"></span>
        <span class="ng3d-stat-koban">🪙 <b id="ng3dKobanVal">150</b></span>
      </div>
      <button type="button" class="ng3d-glass-icon" id="ng3dThemeBtn" title="Ganti Tema (Cerah / Hangat / Malam)">☀️</button>
      <button type="button" class="ng3d-glass-icon" id="ng3dFxBtn" aria-pressed="true" title="Toggle Efek Bloom & Color Grading">✨</button>
    </div>
  `
  listHost.appendChild(hudTop)

  // Bottom-Left Floating Expandable Navigation Dock (Smooth upward spring animation on HP, Tablet & Desktop!)
  const dockWrap=document.createElement('div')
  dockWrap.id='ng3dDockWrap'
  dockWrap.className='ng3d-dock-wrap'
  dockWrap.innerHTML=`
    <div class="ng3d-dock-panel" id="ng3dDockPanel" aria-hidden="true">
      <div class="ng3d-dock-head">
        <div class="ng3d-dock-brand"><span>あ</span><div><strong>NihongoGacor</strong><small>Dunia 3D Interaktif</small></div></div>
        <button type="button" class="ng3d-dock-close" id="ng3dDockClose" aria-label="Tutup menu">×</button>
      </div>
      <div class="ng3d-dock-grid">
        <button type="button" data-nav="home" class="is-cur">🗺️ <span>Belajar</span></button>
        <button type="button" data-nav="latihan">🎯 <span>Latihan</span></button>
        <button type="button" data-nav="huruf">🔤 <span>Peta Huruf</span></button>
        <button type="button" data-nav="arena">⚔️ <span>Arena Duel</span></button>
        <button type="button" data-nav="leaderboard">🏆 <span>Top 100</span></button>
        <button type="button" data-nav="toko">🐾 <span>Koro &amp; Toko</span></button>
        <button type="button" data-nav="profil">👤 <span>Profil</span></button>
        <button type="button" data-nav="pengaturan">⚙️ <span>Pengaturan</span></button>
      </div>
      <div class="ng3d-dock-row">
        <span class="ng3d-dock-lbl">Tema</span>
        <div class="ng3d-seg" id="ng3dDockTheme">
          <button type="button" data-th="light">Putih</button>
          <button type="button" data-th="warm">Hangat</button>
          <button type="button" data-th="dark">Gelap</button>
        </div>
      </div>
      <div class="ng3d-dock-row">
        <span class="ng3d-dock-lbl">Musim</span>
        <div class="ng3d-seg" id="ng3dDockSeason">
          <button type="button" data-se="spring">🌸 Semi</button>
          <button type="button" data-se="summer">☀️ Panas</button>
          <button type="button" data-se="autumn">🍁 Gugur</button>
          <button type="button" data-se="winter">❄️ Salju</button>
        </div>
      </div>
      <button type="button" class="ng3d-dock-auth" id="ng3dDockAuth">
        <span class="ng3d-auth-av">G</span>
        <span id="ng3dDockAuthLabel">Masuk / Daftar Akun</span>
        <span>→</span>
      </button>
    </div>
    <button type="button" class="ng3d-dock-fab" id="ng3dDockFab" aria-expanded="false" aria-controls="ng3dDockPanel">
      <span class="ng3d-fab-ico">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
      </span>
      <span class="ng3d-fab-txt">Menu</span>
      <svg class="ng3d-fab-up" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M5 12l5-5 5 5"/></svg>
    </button>
  `
  listHost.appendChild(dockWrap)

  // Bottom-Right Floating 3D Tools (Orbit, Station/Train, Kamar Koro 360°)
  const toolsEl=document.createElement('div')
  toolsEl.className='ng3d-tools'
  toolsEl.innerHTML=`
    <button type="button" class="ng3d-tool-btn" id="ng3dOrbitBtn" aria-pressed="false" title="Putar kamera 3D">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7C-2 9-1 16 10 17h3m3 0c9-2 9-8 0-10M10 14l3 3-3 3M12 2v9"/></svg>
    </button>
    <button type="button" class="ng3d-tool-btn" id="ng3dStationBtn" title="Stasiun & Kereta">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V6Q5 3 8 3h8q3 0 3 3v10q0 2-2 2H7q-2 0-2-2M5 11h14M9 18l-3 4m9-4 3 4M9 14v.5m6-.5v.5"/></svg>
    </button>
    <button type="button" class="ng3d-tool-btn" id="ng3dRoomBtn" title="Kamar Koro 360°">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12c2-3 4-3 6 0l3 4q2 4-2 4l-4-1-4 1q-4 0-2-4z M10 6a1.7 2.3 0 1 1-3.4 0A1.7 2.3 0 1 1 10 6M17.4 6a1.7 2.3 0 1 1-3.4 0A1.7 2.3 0 1 1 17.4 6M5 10a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0M22 10a1.5 2 0 1 1-3 0 1.5 2 0 1 1 3 0"/></svg>
    </button>
  `
  listHost.appendChild(toolsEl)

  // Floating Hint Toast
  const toastEl=document.createElement('div')
  toastEl.className='ng3d-toast'
  toastEl.setAttribute('role','status')
  listHost.appendChild(toastEl)
  let toastT=0
  function showHint(msg){
    toastEl.textContent=msg; toastEl.classList.add('show')
    clearTimeout(toastT); toastT=setTimeout(()=>toastEl.classList.remove('show'),2600)
  }

  // Cutscene Overlay Bar
  const tripEl=document.createElement('div')
  tripEl.className='ng3d-trip-bar'
  tripEl.innerHTML=`<span id="ng3dTripTitle">🚆 Berangkat…</span><button type="button" id="ng3dSkipBtn">Lewati →</button>`
  listHost.appendChild(tripEl)

  // 360° Kamar Koro Viewer Overlay
  const roomEl=document.createElement('div')
  roomEl.className='ng3d-room-bar'
  roomEl.innerHTML=`
    <div class="ng3d-room-top">
      <button type="button" class="ng3d-pill-btn" id="ng3dBackMap">← Kembali ke Peta</button>
      <div class="ng3d-pick" id="ng3dPetPick">
        <button type="button" data-pet="0" class="is-on">Koro</button>
        <button type="button" data-pet="1">Momo</button>
        <button type="button" data-pet="2">Yuki</button>
      </div>
    </div>
    <div class="ng3d-room-bottom">
      <div class="ng3d-room-hint">Geser untuk memutar 360° · Ketuk karakter untuk reaksi!</div>
      <div class="ng3d-pick" id="ng3dPosePick">
        <button type="button" data-pose="0" class="is-on">Santai</button>
        <button type="button" data-pose="1">Jalan</button>
        <button type="button" data-pose="2">Rayakan</button>
        <button type="button" data-pose="3">Duduk</button>
        <button type="button" data-pose="4">Makan</button>
        <button type="button" data-pose="5">Naik kereta</button>
      </div>
    </div>
  `
  listHost.appendChild(roomEl)

  // Fullscreen 3D Welcome Overlay (for fresh visitors when localStorage cleared)
  const welcomeEl=document.createElement('div')
  welcomeEl.id='ngWelcome3D'
  welcomeEl.className='ng3d-welcome hidden'
  welcomeEl.innerHTML=`
    <div class="ng3d-welcome-card">
      <div class="ng3d-w-kicker" lang="ja"><span></span> 日本語の旅</div>
      <h1>Belajar Jepang<br>bareng <em>Koro.</em></h1>
      <p>Jelajahi Desa Sakura, Bukit Kafe, hingga Kota Harukaze &amp; Metropolis dalam dunia 3D sinematik sambil menguasai Hiragana, Katakana, dan JLPT N5.</p>
      <div class="ng3d-w-actions">
        <button type="button" class="btn-primary ng3d-w-start" id="ng3dWelcomeStart">Mulai Petualangan →</button>
        <button type="button" class="dv-secondary ng3d-w-login" id="ng3dWelcomeLogin">Masuk Akun</button>
      </div>
    </div>
  `
  listHost.appendChild(welcomeEl)

  // ---------- 2. THREE.JS WEBGL SCENE + SKY DOME + POSTFX BLOOM/COLOR GRADING ----------
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
  const canvas=renderer.domElement
  canvasBox.appendChild(canvas)
  renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=0.96
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap

  const postfx=createPostFX(renderer)
  const scene=new T.Scene(), cam=new T.PerspectiveCamera(42,1,.08,110)
  scene.environment=createStudioEnv(renderer)

  // Atmospheric Ghibli Sky Dome
  const skyDome=createSkyDome()
  scene.add(skyDome)

  const sun=new T.DirectionalLight(), hemi=new T.HemisphereLight(), rim=new T.DirectionalLight(0xffe9d4,0.85)
  rim.position.set(4.5,6,-6.5); sun.castShadow=true
  scene.add(sun,sun.target,hemi,rim)

  const gl=renderer.getContext(), dbg=gl.getExtension('WEBGL_debug_renderer_info')
  const software=dbg&&/SwiftShader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  const mobile=matchMedia('(pointer: coarse)').matches||innerWidth<=1024
  sun.shadow.mapSize.setScalar(software?512:mobile?1024:2048)
  sun.shadow.normalBias=.018; sun.shadow.bias=-.00025; sun.shadow.camera.far=80

  let scale=Math.min(devicePixelRatio||1,mobile?1.65:2)
  const home=group(scene), world=group(scene), room=group(scene), actor=group(scene)
  const parts=[], districts=[], rides=[], platforms=[], slots=new Map(), cast=[], coins=[]

  gardenView(home)
  parts.push(batch(home))
  const homePond=fish(home,2.7,-.40,-3.22)
  // Cozy warm wooden circular studio dais for Kamar Koro 360°
  rod(room,0xc8965c,0,-.15,0,1.95,.28,1.95)
  rod(room,0xf5dbb0,0,-.028,0,1.88,.08,1.88)

  // Ground contact shadow under Koro
  const sCan=document.createElement('canvas'); sCan.width=sCan.height=128
  const sCtx=sCan.getContext('2d'), sGr=sCtx.createRadialGradient(64,64,0,64,64,64)
  sGr.addColorStop(0,'#24160cc0'); sGr.addColorStop(.58,'#24160c55'); sGr.addColorStop(1,'#24160c00')
  sCtx.fillStyle=sGr; sCtx.fillRect(0,0,128,128)
  const shade=put(actor,new T.Mesh(new T.PlaneGeometry(1.96,1.16),new T.MeshBasicMaterial({map:new T.CanvasTexture(sCan),transparent:true,depthWrite:false})),0,.016,0)
  shade.rotation.x=-pi/2

  // Procedural Instanced Floating Sakura Petals / Snow / Autumn Leaves / Fireflies
  const bloom=new T.InstancedMesh(new T.PlaneGeometry(.12,.09),new T.MeshBasicMaterial({side:T.DoubleSide}),110)
  bloom.frustumCulled=false; scene.add(bloom)
  const dummy=new T.Object3D()

  // Tap sparkle burst
  const sparkle=group(scene)
  for(let i=0;i<7;i++){
    const st=shape(sparkle,'rock',new T.MeshBasicMaterial({color:i%2?0xffd44d:0xfff6cc,toneMapped:false}),0,0,0,.05,.11,.05)
    st.castShadow=false
  }
  sparkle.visible=false

  // HDR Glowing Active Checkpoint Ring Beacon (blooms softly via postfx!)
  const beaconMat=new T.MeshBasicMaterial({color:new T.Color(0xff9238).multiplyScalar(1.6),transparent:true,opacity:.68,side:T.DoubleSide,depthWrite:false,toneMapped:false})
  const beacon=new T.Mesh(new T.RingGeometry(.98,1.28,36),beaconMat)
  beacon.rotation.x=-pi/2; beacon.visible=false; world.add(beacon)

  function loadModel(index,parent){
    if(slots.has(index))return slots.get(index)
    const slot=group(parent); slots.set(index,slot)
    const name=models[index]
    if(index<3){
      // Build 24.0: Organic Sculpted Plush Companion + Live Expressive Face Rig!
      const charObj=buildCompanion3D(name)
      slot.add(charObj)
      slot.userData.rig=charObj.userData.rig
      slot.userData.glb='organic_v24'
      changed=true
      return slot
    }
    // Vehicles (train_local, shinkansen, plane) use Draco .glb with procedural fallback
    const setVehicle=obj=>{
      slot.clear(); slot.add(obj)
      obj.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}})
      changed=true
    }
    setVehicle(vehicle(name))
    gltf.load('./assets/world3d/models/'+name+'.glb',g=>{
      setVehicle(g.scene); slot.userData.glb=true
    },undefined,()=>{slot.userData.glb=false})
    return slot
  }

  function setFriend(i){
    hero=i; pose=0
    for(let n=0;n<3;n++)if(slots.has(n))slots.get(n).visible=n===i
    loadModel(i,actor).visible=true; changed=true
  }
  setFriend(0)

  // ---------- 3. GHIBLI ATMOSPHERE, COLOR GRADING & SEASON SYNC ----------
  let seasonIdx=0, night=false, themeName='warm'
  function syncAtmosphere(){
    const html=document.documentElement
    const th=html.getAttribute('data-theme')||'warm'
    const se=html.getAttribute('data-season')||'spring'
    seasonIdx={spring:0,summer:1,autumn:2,winter:3}[se]??0
    themeName=th; night=th==='dark'
    const warm=th==='warm'

    // Balanced rich Ghibli key/fill/rim lighting (ZERO overexposed washed-out look!)
    sun.color.set(night?0x7b9ee8:warm?0xffcb85:0xfff1d6)
    sun.intensity=night?.58:warm?2.05:1.95
    hemi.color.set(night?0x4c6cb0:warm?0xd6ecff:0xcce8ff)
    hemi.groundColor.set(night?0x1a2638:warm?0x7a6548:0x6d6854)
    hemi.intensity=night?.42:warm?.72:.76
    rim.color.set(night?0x688ee0:warm?0xffd7a4:0xe6f2ff)
    rim.intensity=night?.45:0.78

    // Update Atmospheric Sky Dome Gradient
    const skyU=getSkyUniforms()
    if(night){
      skyU.uTopColor.value.set(0x071020); skyU.uMidColor.value.set(0x12243d); skyU.uHorizonColor.value.set(0x1f3654); skyU.uSunColor.value.set(0xd8e8ff); skyU.uNight.value=1
    }else if(warm){
      skyU.uTopColor.value.set(0x2872d6); skyU.uMidColor.value.set(0x7cc0f5); skyU.uHorizonColor.value.set(0xffdfb0); skyU.uSunColor.value.set(0xffeeb8); skyU.uNight.value=0
    }else{
      skyU.uTopColor.value.set(0x267be0); skyU.uMidColor.value.set(0x7ecbf8); skyU.uHorizonColor.value.set(0xeef6ff); skyU.uSunColor.value.set(0xfff8de); skyU.uNight.value=0
    }

    // Update Fresnel Reflective Water Shader
    const wU=getWaterUniforms()
    wU.uDeepColor.value.set(night?0x0b2538:seasonIdx===3?0x1f5c78:0x106a78)
    wU.uShallowColor.value.set(night?0x16445c:seasonIdx===3?0x509ab2:0x2cb8a8)
    wU.uSkyColor.value.copy(skyU.uHorizonColor.value)
    wU.uSunColor.value.copy(skyU.uSunColor.value)
    wU.uNight.value=night?1:0

    // Volumetric Sunbeams
    const bU=getBeamUniforms()
    bU.uColor.value.set(night?0x88b0ff:warm?0xffda8a:0xfff2cc)
    bU.uOpacity.value=night?0.05:warm?0.15:0.11

    // Atmospheric distance fog matched seamlessly to horizon
    const fogCol=night?0x132438:warm?0xf5d9b2:0xdcecf8
    scene.background=new T.Color(fogCol)
    scene.fog=new T.FogExp2(fogCol,mode==='welcome'?0.014:0.0135)

    // Floating petals / fireflies
    bloom.material.color.set(night?0xffdf78:[0xff95b6,0xa8e85c,0xf27628,0xf0f8ff][seasonIdx])

    // PostFX Selective Bloom + Ghibli Filmic Color Grading
    postfx.setGrade({night,warm,bloom:bloomOn})
    renderer.toneMappingExposure=night?0.84:0.96

    parts.forEach(u=>u(seasonIdx,night))

    // Update Top HUD theme icon & Dock segmented buttons
    const tBtn=$('ng3dThemeBtn')
    if(tBtn)tBtn.textContent=night?'🌙':warm?'🌅':'☀️'
    $('ng3dDockTheme')?.querySelectorAll('button').forEach(b=>b.classList.toggle('is-on',b.dataset.th===th))
    $('ng3dDockSeason')?.querySelectorAll('button').forEach(b=>b.classList.toggle('is-on',b.dataset.se===se))
    changed=true
  }
  new MutationObserver(syncAtmosphere).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-season']})
  window.addEventListener('ng:seasonchange',syncAtmosphere)

  function syncHudStats(){
    const expEl=$('ng3dExpVal'), kobEl=$('ng3dKobanVal')
    const srcExp=$('topExpVal')?.textContent||$('homeExpVal')?.textContent||'0'
    const srcKob=$('homeKobanBalance')?.textContent||'150'
    if(expEl)expEl.textContent=String(srcExp).replace(/[^\d]/g,'')||'0'
    if(kobEl)kobEl.textContent=String(srcKob).replace(/[^\d]/g,'')||'150'
    const authLbl=$('ng3dDockAuthLabel')
    const uName=window.state?.user?.name||window.state?.user?.username
    if(authLbl)authLbl.textContent=uName?uName:'Masuk / Daftar Akun'
  }

  // ---------- 4. BUILD FULL PRODUCTION CHECKPOINT MODEL (RESTORING CHESTS, EXAM GATES & SIGNPOSTS!) ----------
  function buildProductionModel(){
    const eng=E(), n5=N()
    const nodes=[], posts=[]

    const addZoneNodes=(z,list)=>{
      const span=end[z]-start[z]-8
      const stepDist=list.length>1?Math.max(4.4,Math.min(6.4,span/(list.length-1))):5.2
      let firstActive=start[z], foundActive=false
      list.forEach((item,idx)=>{
        const dist=start[z]+idx*stepDist
        const state=item.isCurrent?'active':item.done?'done':item.unlocked?'ready':'locked'
        if(item.isCurrent&&!foundActive){firstActive=dist;foundActive=true}
        nodes.push({...item,z,idx,d:dist,state})
        if(item.unitSign)posts.push({z,d:Math.max(start[z]-1,dist-2.1),line1:item.unitSign.line1,line2:item.unitSign.line2})
      })
      activePerZone[z]=firstActive
    }

    // Zone 0 (Hiragana) & Zone 1 (Katakana): RESTORE ALL physical checkpoints — Lessons, Row Reviews, Koban Chests, Graduation, AND Unit Signposts!
    ;['hiragana','katakana'].forEach((sc,z)=>{
      const jm=eng?.getJourneyMapModel?.(sc)
      if(!jm){zoneProgress[z]=[0,104,'huruf'];return}
      zoneProgress[z]=[jm.coreMastered||0,jm.coreTotal||104,'huruf']
      const isKata=z===1
      let pendingSign=null
      const mapped=[]
      for(const it of (jm.items||[])){
        if(it.type==='signpost'){
          pendingSign={line1:'Unit '+(it.chapterNum||1),line2:(it.title||'').slice(0,16)}
          continue
        }
        const row=it.row||{}
        if(it.type==='chest'){
          mapped.push({
            kind:'kana_chest',sc,raw:it,
            title:'Peti Harta Koban',
            desc:`Hadiah +${it.koban||25} Koban · Unit ${it.chapterNum||1}`,
            badge:'宝',sub:'+'+(it.koban||25),
            done:!!it.claimed,unlocked:!!it.unlocked,isCurrent:!!(it.unlocked&&!it.claimed),
            unitSign:pendingSign
          })
          pendingSign=null
        }else if(it.type==='row_review'){
          const label=isKata?(row.kLabel||row.label||''):(row.label||'')
          mapped.push({
            kind:'kana_exam',sc,raw:it,
            title:'Ulangan '+label,
            desc:'Uji cepat sebelum lanjut ke baris berikutnya',
            badge:'復',sub:'Ulangan',
            done:!!it.passed,unlocked:!!it.unlocked,isCurrent:!!it.isCurrent,
            unitSign:pendingSign
          })
          pendingSign=null
        }else if(it.type==='lesson'||it.type==='graduation'){
          const chars=isKata?(row.kChars||[]):(row.hChars||[])
          const label=isKata?(row.kLabel||row.label||''):(row.label||'')
          const isGrad=it.type==='graduation'
          mapped.push({
            kind:isGrad?'kana_grad':'kana',sc,raw:it,
            title:isGrad?('Ujian Wisuda '+(isKata?'Katakana':'Hiragana')):label,
            desc:row.title||'',
            badge:isGrad?'卒':(chars[0]||label[0]||'あ'),
            sub:isGrad?'Wisuda':(label.slice(0,4)||row.id||''),
            done:['mastery','completed'].includes(it.status),
            unlocked:!!it.unlocked,isCurrent:!!it.isCurrent,
            unitSign:pendingSign
          })
          pendingSign=null
        }
      }
      addZoneNodes(z,mapped)
    })

    // Zone 2 (Kota Harukaze — N5 Bab 1 real checkpoints + Shiken Exam Gate + Bab 2..12)
    const info=n5?.trailInfo?.()||{done:0,total:19,checkpoints:[],shikenUnlocked:false}
    zoneProgress[2]=[info.done||0,info.total||19,'sesi']
    zoneProgress[3]=[0,13,'bab']

    const z2List=[]
    ;(info.checkpoints||[]).forEach((cp,k)=>{
      const allDone=cp.completed===cp.sessions.length
      z2List.push({
        kind:'n5',raw:cp,
        title:cp.title,desc:cp.desc,
        badge:String(cp.id),sub:'Unit '+cp.id,
        done:allDone,unlocked:!!cp.unlocked,isCurrent:!!(cp.isCurrent&&!info.shikenUnlocked),
        unitSign:k===0?{line1:'JLPT N5',line2:'Bab 1 · Perkenalan'}:null
      })
    })
    z2List.push({
      kind:'n5_exam',raw:{type:'exam',unlocked:info.shikenUnlocked},
      title:'Shiken Bab 1',desc:'Ujian Akhir Bab 1',
      badge:'試',sub:'試験',
      done:false,unlocked:!!info.shikenUnlocked,isCurrent:!!info.shikenUnlocked
    })
    for(let b=2;b<=12;b++){
      z2List.push({
        kind:'n5_preview',raw:{type:'preview',id:b},
        title:'Bab '+b,desc:'Segera hadir di Kota Harukaze',
        badge:String(b),sub:'Bab '+b,
        done:false,unlocked:false,isCurrent:false,
        unitSign:b===2?{line1:'Bab 2–12',line2:'Segera Hadir'}:null
      })
    }
    addZoneNodes(2,z2List)

    // Zone 3 (Metropolis & Bandara — N5 Bab 13..25)
    const z3List=[]
    for(let b=13;b<=25;b++){
      z3List.push({
        kind:'n5_preview',raw:{type:'preview',id:b},
        title:'Bab '+b,desc:'Distrik Metropolis & Bandara',
        badge:String(b),sub:'Bab '+b,
        done:false,unlocked:false,isCurrent:false,
        unitSign:b===13?{line1:'Metropolis',line2:'Bab 13–25'}:null
      })
    }
    addZoneNodes(3,z3List)

    allNodes=nodes; unitSignposts=posts
    globalActiveD=activePerZone[0]??0
  }

  function buildDistrict(i){
    if(i<0||i>3||districts[i])return
    const tile=group(world)
    district(tile,i)
    const update=batch(tile,true)
    parts.push(update); update(seasonIdx,night)

    if(i===0){
      const f1=fish(tile,3.6,-.22,-52), f2=fish(tile,-3.4,-.22,-162)
      tile.userData.tick=t=>{f1(t);f2(t)}
    }
    if(i===2)tile.userData.tick=fish(tile,9.4,2.66,-590)
    if(i===3){
      const tr=vehicle('shinkansen'); tile.add(tr); tr.scale.setScalar(.72); tr.rotation.y=-pi/2
      tile.userData.tick=t=>tr.position.set(-6.2,6.65,-736+Math.sin(t*.37)*14)
    }
    if(i){
      const ride=loadModel(i+2,tile)
      ride.position.set(0,2.768,-end[i]-(i===3?1.648:0)); rides[i]=ride
      if(i!==3){
        const door=group(tile,0,2.768,-end[i]+.698)
        box(door,0x182538,0,.978,0,1.036,1.289,.049)
        box(door,0xf7bf56,0,.364,.05,1.036,.061,.203)
        door.userData.panels=[-1,1].map(s=>{
          const side=group(door,s*.251,0,.049)
          box(side,0xe8dfcb,0,.981,0,.482,1.267,.069)
          box(side,0x223645,0,1.16,.045,.357,.559,.041)
          box(side,i===1?0x286452:0x3065b7,0,.603,.045,.482,.15,.031)
          return side
        })
        ride.userData.door=door
      }
    }
    districts[i]=tile
    mountDistrictNodes(i)
  }

  function mountDistrictNodes(i){
    const tile=districts[i]; if(!tile)return
    for(let idx=0;idx<cast.length;idx++){
      if(cast[idx]&&cast[idx].parent===tile){tile.remove(cast[idx]); cast[idx]=null}
    }
    // Remove old signposts in this tile
    for(const ch of [...tile.children]){if(ch.userData.isSignpost)tile.remove(ch)}

    // Mount Wooden Japanese Unit Signposts neatly set back beside the trail
    unitSignposts.filter(sp=>sp.z===i).forEach((sp,k)=>{
      const side=k%2?-1:1
      const signObj=buildUnitSignpost3D(sp.line1,sp.line2)
      signObj.position.set(pathX(sp.d)+side*3.15,pathY(sp.d),-sp.d)
      signObj.rotation.y=-side*0.22
      signObj.userData.isSignpost=true
      tile.add(signObj)
    })

    // Mount ALL real checkpoints cleanly:
    // - Stepping stones for lessons
    // - Sleek Gold-Rimmed Star Medallions (★ Ulangan) for row_review (zero cluttered Torii wall!)
    // - Real 3D Lacquer Koban Treasure Chests (千両箱) for chests
    // - Grand 3D Exam Torii Gates ONLY for major milestones (Graduation & Shiken!)
    allNodes.forEach((nd,globalIdx)=>{
      if(nd.z!==i)return
      const px=pathX(nd.d), py=pathY(nd.d)+.10, pz=-nd.d
      const b=group(tile,px,py,pz)
      b.userData.nodeIndex=globalIdx

      if(nd.kind==='kana_chest'){
        const chest=buildKobanChest3D(nd.state)
        b.add(chest)
        if(chest.userData.coin)coins.push(chest.userData.coin)
      }else if(nd.kind==='kana_grad'||nd.kind==='n5_exam'){
        const gate=buildExamGate3D(nd.badge,nd.state)
        b.add(gate)
        shape(b,stepStone,0x685748,0,.022,0,.92,.22,.92)
        const disc=new T.Mesh(badgeDisc,new T.MeshBasicMaterial({map:makeBadgeTexture(nd.badge,nd.sub,nd.state,'review')}))
        disc.rotation.x=-pi/2; disc.position.y=.145; b.add(disc)
      }else if(nd.kind==='kana_exam'){
        // Clean royal/gold-rimmed Ulangan stepping stone pedestal!
        shape(b,stepStone,0x7a623c,0,.022,0,.96,.24,.96)
        const capCol=nd.state==='done'?0x1a8754:nd.state==='active'?0xd98b16:0x5c527a
        shape(b,stepStone,capCol,0,.185,0,.90,.15,.90)
        const disc=new T.Mesh(badgeDisc,new T.MeshBasicMaterial({map:makeBadgeTexture('★','Ulangan',nd.state,'review')}))
        disc.rotation.x=-pi/2; disc.position.y=.265; b.add(disc)
      }else{
        shape(b,stepStone,0x6a5748,0,.022,0,.95,.24,.95)
        const capCol=nd.state==='done'?0x1a8754:nd.state==='active'?0xe03e24:nd.state==='ready'?0xd98b16:0x4e6078
        shape(b,stepStone,capCol,0,.185,0,.90,.145,.90)
        const disc=new T.Mesh(badgeDisc,new T.MeshBasicMaterial({map:makeBadgeTexture(nd.badge,nd.sub,nd.state,'lesson')}))
        disc.rotation.x=-pi/2; disc.position.y=.262; b.add(disc)
      }
      cast[globalIdx]=b
    })
    changed=true
  }

  // ---------- 5. SYNC FLOATING GLASS HUD ----------
  function syncZoneUI(z,force=false){
    if(z===zone&&!force)return
    zone=z
    const [n,total,unit]=zoneProgress[z]||[0,100,'huruf']
    const pct=Math.round(n*100/Math.max(total,1))
    const g=$('ng3dZoneGlyph'), t=$('ng3dZoneTitle'), s=$('ng3dZoneSub')
    if(g)g.textContent=zoneIcons[z]
    if(t)t.textContent=zoneNames[z]
    if(s)s.textContent=`${zoneLevels[z]} · ${pct}%`
    // Keep legacy hidden headers synced too
    const tTag=$('topPageTag'), tSub=$('topPageSub'), mTag=$('mobilePageTag')
    if(tTag)tTag.textContent=zoneNames[z]
    if(tSub)tSub.textContent=zoneLevels[z]
    if(mTag)mTag.textContent=zoneNames[z]
    if(z<2&&typeof window.homeSessScript!=='undefined')window.homeSessScript=z===1?'katakana':'hiragana'
    syncHudStats()
  }

  // ---------- 6. POPOVERS & REAL LESSON / CHEST / EXAM LAUNCHERS ----------
  function closePop(){
    req++
    if(panel&&panel.firstChild){N()?.closePortals?.(); panel.replaceChildren()}
  }

  function position(pop){
    if(!pop)return
    const b=$('homeCenterCol').getBoundingClientRect(), box=scroller.getBoundingClientRect()
    const x=clamp(anchorScreen.x-b.left, 175, Math.max(175, b.width-175))
    const w=pop.offsetWidth||308, h=pop.offsetHeight||230
    const cx=Math.min(b.width-w/2-12, Math.max(w/2+12, x))
    const relY=anchorScreen.y-b.top
    const above=anchorScreen.y+h+56>box.bottom && anchorScreen.y-h-24>box.top
    const y=clamp(above?relY-h-22:relY+26, 74, Math.max(74, b.height-h-20))
    pop.style.setProperty('left',cx+'px','important')
    pop.style.top=y+'px'
    pop.classList.toggle('dv-above',above)
    pop.classList.add('dv-fits')
    pop.style.setProperty('--pin',(w/2)+'px')
    pop.querySelector('button')?.focus({preventScroll:true})
  }

  function showPop(title,sub,body,eyebrow=zoneLevels[zone]){
    if(!panel)return
    panel.innerHTML=`<div class="n5-node-popover" role="dialog" aria-label="${safe(title)}">
      <span class="n5-pop-arrow"></span><button class="n5-pop-close" data-action="close" aria-label="Tutup">×</button>
      <div class="n5-pop-eyebrow">${safe(eyebrow)}</div><h3 class="n5-pop-title">${safe(title)}</h3>
      <div class="n5-pop-sub">${safe(sub)}</div>${body}</div>`
    position(panel.firstElementChild)
  }
  const actBtnHtml=(key,label,sec=false)=>`<button type="button" class="${sec?'dv-secondary':'n5-pop-cta'}" data-action="${key}">${label}</button>`

  function openNodePopover(nd){
    selected=nd
    window.NGSfxEngineV11?.play('tap')
    if(nd.kind==='kana_chest'){
      const ch=nd.raw
      if(ch.claimed)return showPop('Peti Harta Koban',`Kamu sudah mengklaim +${ch.koban||25} Koban dari peti ini!`,actBtnHtml('active','Lanjut ke pos aktif',true),'Harta Karun')
      if(!ch.unlocked)return showPop('Peti Harta Koban','Selesaikan semua pos di unit ini dulu untuk membuka peti Koban!',actBtnHtml('active','Ke pos aktif',true),'Terkunci')
      moodOverride='star'; react=performance.now()+1200; changed=true
      return showPop('Peti Harta Koban!',`Unit ${ch.chapterNum||1} selesai! Klaim hadiah +${ch.koban||25} Koban sekarang!`,actBtnHtml('claim_chest',`🪙 Klaim +${ch.koban||25} Koban`),'Harta Karun')
    }
    if(nd.kind==='kana_exam'){
      const d=nd.raw
      if(!nd.unlocked)return showPop(nd.title,'Selesaikan latihan huruf baris ini dulu untuk membuka ulangan.',actBtnHtml('active','Ke pos aktif',true),'Gerbang Ulangan')
      return showPop(nd.title,nd.desc,actBtnHtml('row_review',d.passed?'Ulangi Ulangan':'Mulai Ulangan Baris'),'Gerbang Ulangan')
    }
    if(nd.kind==='kana'||nd.kind==='kana_grad'){
      const eng=E(), sc=nd.sc, d=nd.raw, row=d.row||{}
      const isKata=sc==='katakana'
      let desc=nd.desc, opts=''
      if(!nd.unlocked){
        desc=eng?.getRowPrereqMessage?.(sc,row.id)||'Selesaikan pos sebelumnya dulu.'
        if(d.type==='lesson'&&eng?.canTakeMasteryChallenge?.(sc,row.id)?.eligible)opts+=actBtnHtml('mastery','Tantangan penguasaan')
        opts+=actBtnHtml('active','Ke pos aktif',true)
      }else{
        const snap=eng?.loadSnapshot?.()
        if(snap&&snap.script===sc&&snap.rowId===row.id&&!snap.completed)opts+=actBtnHtml('resume','Lanjutkan sesi')
        if(d.type==='lesson'){
          desc+=' · '+(d.done||0)+'/'+(d.total||5)+' huruf'
          const chars=isKata?(row.kChars||[]):(row.hChars||[])
          opts+=`<div class="dv-chars">${chars.map(ch=>'<span>'+safe(ch)+'</span>').join('')}</div>`
        }
        opts+=actBtnHtml('start',d.type==='graduation'?'Mulai Ujian Wisuda':(d.done?'Latih lagi':'Mulai belajar'))
        if(d.type==='lesson'&&['mastery','completed'].includes(d.status))opts+=actBtnHtml('mini','Latihan kilat',true)
      }
      showPop(nd.title,desc,opts,(isKata?'Katakana':'Hiragana')+' · Unit '+(d.chapterNum||1))
    }else if(nd.kind==='n5_preview'){
      showPop(nd.title,nd.desc,actBtnHtml('active','Ke pos aktif Bab 1'),'Pratinjau N5')
    }else if(nd.kind==='n5_exam'){
      const n5=N(), st=n5?.getSummaryStats?.()||{done:0}
      if(!nd.unlocked)return showPop('Shiken Bab 1',`Selesaikan 19 sesi dulu. Progresmu ${st.done}/19.`,actBtnHtml('active','Ke pos aktif'),'Gerbang Ujian N5')
      showPop('Shiken Bab 1','19 sesi selesai! Siap untuk ujian akhir?',actBtnHtml('exam','Mulai Shiken'),'Gerbang Ujian N5')
    }else if(nd.kind==='n5'){
      const n5=N(), id=++req
      showPop('Kota Harukaze','Memuat Bab 1…','','N5 · Bab 1')
      n5.mount(runner).then(()=>{
        if(id!==req)return
        panel.replaceChildren()
        n5.openCheckpointSheet(nd.raw.id)
      }).catch(err=>{
        if(id===req)showPop('Bab 1 belum termuat',err.message,actBtnHtml('retry','Coba lagi'))
      })
    }
  }

  function openStationPopover(borderIdx){
    const idx=clamp(borderIdx,1,3)
    const rideName=['','Kereta Lokal (桜駅)','Shinkansen (春風駅)','Pesawat (国際空港)'][idx]
    selected={kind:'station',borderIdx:idx}
    showPop(
      borderTitles[idx],
      `${rideName} menuju ${borderDest[idx]}. Yuk naik bersama Koro!`,
      actBtnHtml('depart_train','🚆 Berangkat Sekarang')+actBtnHtml('visit_station','Lihat Stasiun',true),
      'Perbatasan Wilayah'
    )
  }

  if(panel){
    panel.addEventListener('click',ev=>{
      const b=ev.target.closest('button'); if(!b)return
      if(b.matches('[data-n5-review],[data-n5-kanji],[data-n5-countries]')){closePop();return}
      const key=b.dataset.action; if(!key)return
      const sel=selected; closePop()
      if(key==='close')return
      if(key==='active')return jump('active')
      if(key==='depart_train'&&sel?.borderIdx)return rideTo(sel.borderIdx)
      if(key==='visit_station'&&sel?.borderIdx){goal=end[sel.borderIdx]-4.5;changed=true;return}
      if(key==='retry'&&sel)return openNodePopover(sel)
      if(key==='exam')return N()?.openShiken?.()
      if(!sel)return
      const kw=K(), eng=E(), sc=sel.sc, rowId=sel.raw?.row?.id||sel.raw?.rowId
      if(key==='claim_chest'&&sel.kind==='kana_chest'){
        const res=eng?.claimChest?.(sc,sel.raw.id)
        if(res?.ok){
          window.NGSfxEngineV11?.play('celebrate')
          moodOverride='star'; react=performance.now()+1800
          showHint('🎉 +'+(res.added||25)+' Koban berhasil diklaim!')
          render(); syncHudStats()
        }
        return
      }
      if(key==='row_review')return kw?.startTrailTask?.(sc,'row_review',rowId)
      if(key==='resume'||key==='mini'||key==='mastery')return kw?.startTrailTask?.(sc,key,rowId)
      if(key==='start')return kw?.open?.(sc,rowId)
    })
  }

  // ---------- 7. CAMERA, CUTSCENE, ROOM 360° & WELCOME STATE MACHINE ----------
  function setDock(open){
    dockOpen=!!open
    dockWrap.classList.toggle('is-open',dockOpen)
    $('ng3dDockFab')?.setAttribute('aria-expanded',String(dockOpen))
    $('ng3dDockPanel')?.setAttribute('aria-hidden',String(!dockOpen))
    if(dockOpen)syncHudStats()
  }
  function setZoneMenu(open){
    zoneMenuOpen=!!open
    $('ng3dZoneMenu')?.classList.toggle('is-open',zoneMenuOpen)
    $('ng3dZoneBtn')?.setAttribute('aria-expanded',String(zoneMenuOpen))
  }

  function setMode(next,pos=goal){
    mode=next; d=goal=pos
    setDock(false); setZoneMenu(false)
    document.body.classList.toggle('ng3d-welcome-open',mode==='welcome')
    home.visible=mode==='welcome'
    room.visible=mode==='room'
    world.visible=mode==='trail'
    welcomeEl.classList.toggle('hidden',mode!=='welcome')
    hudTop.style.display=mode==='trail'?'flex':'none'
    dockWrap.style.display=mode==='trail'?'block':'none'
    roomEl.classList.toggle('show',mode==='room')
    tripEl.classList.toggle('show',mode==='trip')
    toolsEl.style.display=mode==='trail'?'flex':'none'
    yaw=0; zoom=1; pitch=mode==='room'?.14:.66; pose=0; orbit=false
    $('ng3dOrbitBtn')?.setAttribute('aria-pressed','false')
    actor.visible=true; react=0; moodOverride=null
    if(mode==='trail'){
      buildDistrict(areaAt(pos))
      syncZoneUI(areaAt(pos),true)
    }else if(mode==='trip'){
      const i=clamp(areaAt(pos),1,3)
      buildDistrict(i)
      if(!platforms[i]){
        const pf=group(scene); departure(pf,i); parts.push(batch(pf)); platforms[i]=pf
      }
      platforms[i].visible=true
      if(rides[i]){
        platforms[i].add(rides[i])
        if(i!==3&&rides[i].userData.door)platforms[i].add(rides[i].userData.door)
      }
    }
    const r=mode==='trail'?16:mode==='welcome'?7.5:4.0
    Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r}); sun.shadow.camera.updateProjectionMatrix()
    resize(); requestAnimationFrame(resize); syncAtmosphere()
  }

  function rideTo(i){
    if(trip)return
    const idx=clamp(i,1,3)
    $('ng3dTripTitle').textContent=`🚆 ${['','Kereta Lokal','Shinkansen','Pesawat'][idx]} → ${borderDest[idx]}…`
    setMode('trip',end[idx])
    trip={i:idx,start:performance.now()}
    if(pref.matches)finishTrip()
  }

  function finishTrip(){
    if(!trip)return
    const {i}=trip
    if(platforms[i])platforms[i].visible=false
    if(districts[i]&&rides[i]){
      districts[i].add(rides[i])
      if(i!==3&&rides[i].userData.door){
        const door=rides[i].userData.door
        districts[i].add(door); door.position.x=0
        door.userData.panels.forEach((p,j)=>p.position.x=(2*j-1)*.251)
      }
      rides[i].position.set(0,2.768,-end[i]-(i===3?1.648:0)); rides[i].rotation.z=0
    }
    trip=null
    const destD=i===3?end[3]-6:start[i+1]
    setMode('trail',destD)
    showHint(i===3?'Gerbang N4 — Materi N4 segera hadir!':'Selamat datang di '+borderDest[i]+'!')
  }

  function resize(){
    const w=Math.max(1,canvasBox.clientWidth), h=Math.max(1,canvasBox.clientHeight)
    const dpr=Math.min(scale,w<=900?1.65:2)
    cam.aspect=w/h; cam.clearViewOffset()
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
    postfx.setSize(w,h,dpr)
    if(mode==='welcome'&&w<h)cam.setViewOffset(w,h,0,h*.14,w,h)
    cam.updateProjectionMatrix(); changed=true
  }
  new ResizeObserver(resize).observe(canvasBox)

  function aim(x,y,z,r,a,b){
    cam.position.set(x+r*Math.sin(a)*Math.cos(b),y+r*Math.sin(b),z+r*Math.cos(a)*Math.cos(b))
    cam.lookAt(x,y,z)
    skyDome.position.copy(cam.position)
    sun.target.position.set(x,y,z); sun.position.set(x-7.5,y+12.5,z+6.5)
  }

  function poseAt(t,action){
    const rig=slots.get(hero)?.userData?.rig
    if(!rig?.body)return
    const {body,head,legL,legR,armL,armR,food,tail,ears,setFace}=rig
    const walk=action===1||action===5, sit=action===3, eat=action===4, jump=action===2, beat=Math.sin(t*9)
    if(food)food.visible=eat
    body.position.y=sit?-.19:walk?.105*Math.abs(beat):jump?.36*Math.abs(Math.sin(t*6.5)):0
    body.scale.y=1+.014*Math.sin(t*2.9)
    if(legL&&legR){legL.rotation.x=sit?-1.18:walk?beat*.62:0;legR.rotation.x=sit?-1.18:-legL.rotation.x}
    if(head)head.rotation.set(eat?.10+.11*Math.sin(t*6):-.05,.14*Math.sin(t*1.35),jump?.12*beat:.04*Math.cos(t*1.18))
    if(armL&&armR){
      armL.rotation.x=eat?-1.15:walk?-.45*beat:0; armR.rotation.x=eat?-1.15:-armL.rotation.x
      armR.rotation.z=eat?-.36:jump?2.18+.24*beat:.32+.05*Math.sin(2.1*t); armL.rotation.z=-armR.rotation.z
    }
    if(tail)tail.rotation.y=(jump?.42:.18)*Math.sin(t*(jump?9:3.4))
    if(ears){
      const twitch=Math.sin(t*2.4)>0.92?0.09*Math.sin(t*22):0
      ears[0].rotation.z=-0.30-twitch; ears[1].rotation.z=0.30+twitch
    }
    // Live Dynamic Face Expression (Normal + Natural Blink / Happy ^ ^ / Starry ✦ ✦ / Eating!)
    if(setFace){
      const blink=Math.min(1,0.06+Math.abs((t+1.2)%4.2-2.1)*13)
      const mood=moodOverride||(jump?'happy':eat?'eat':'normal')
      setFace(mood,blink)
    }
  }

  function isPaused(){
    if(document.hidden||running)return true
    if(!document.body.classList.contains('trail-open'))return true
    if(document.body.classList.contains('is-session-focus'))return true
    const ws=$('ngV103WorkshopOverlay')
    if(ws&&ws.classList.contains('is-open'))return true
    const ko=$('kanaSessionOverlay')
    if(ko&&!ko.classList.contains('hidden'))return true
    const am=$('authModal')
    if(am&&!am.classList.contains('hidden'))return true
    return false
  }

  function renderFrame(now){
    if(isPaused()){last=0;return}
    if((pref.matches||software)&&!changed&&!trip&&react<=now&&!moving)return
    const dt=last?Math.min(.15,(now-last)/1000):.016
    last=now; time+=dt
    if(dt>.05&&scale>.9&&++slow>32){scale=Math.max(.85,scale*.85);resize();slow=0}
    changed=false; moving=false
    if(react<=now&&moodOverride)moodOverride=null

    const t=pref.matches?([0,.15,.19,0,.22,.15][pose]):time
    const small=canvasBox.clientWidth<canvasBox.clientHeight
    const heroX=small?0:Math.min(2.3,cam.aspect*0.86)
    let action=pose

    // Animate Fresnel Water, Sky Clouds/Stars, Volumetric Sunbeams & Floating Koban Coins
    getWaterUniforms().uTime.value=t
    getSkyUniforms().uTime.value=t
    getBeamUniforms().uTime.value=t
    for(const cn of coins){cn.rotation.z=t*2.4; cn.position.y=1.42+Math.sin(t*3.2)*0.10}

    if(mode==='welcome'){
      home.position.x=small?-1.2:0; actor.position.set(heroX,.043,0); actor.scale.setScalar(1.04); actor.rotation.y=-.20
      aim(0,1.32,0,small?Math.max(8.2,3.4/cam.aspect):6.0,0,.14)
    }else if(mode==='room'){
      actor.position.set(0,.03,0); actor.scale.setScalar(1.06); actor.rotation.y=pose===5?-.98:0
      if(pose===5){
        const p=pref.matches?.66:(t*.455)%1
        actor.position.x=.64-p*1.28; actor.position.y+=Math.max(0,Math.sin(p*pi*2-pi))*.28
      }
      aim(0,hero===2?1.44:1.30,0,Math.max(5.2,3.15/cam.aspect)*zoom,yaw,pitch)
    }else if(trip){
      const {i}=trip, elapsed=(now-trip.start)/1000
      if(elapsed>=3.8){finishTrip();changed=true;return}
      const q=clamp((elapsed-1.17)/2.63,0,1), x=q*q*15, y=i===3?q*q*5:0, z=-end[i]
      if(rides[i]){
        rides[i].position.set(x,2.768+y,z-(i===3?1.648:0)); rides[i].rotation.z=i===3?q*.33:0
        if(i!==3&&rides[i].userData.door){
          const door=rides[i].userData.door
          const slide=clamp(Math.min(elapsed*3.5,(1.346-elapsed)*4.35),0,1)
          door.position.x=x
          door.userData.panels.forEach((p,j)=>p.position.x=(2*j-1)*(.251+.475*slide))
        }
      }
      actor.position.set(0,3.08+.35*Math.sin(clamp((elapsed-.76)*2.68,0,1)*pi),z+2.25-elapsed*(i===3?3.13:1.798))
      actor.rotation.y=pi; actor.scale.setScalar(.48); actor.visible=elapsed<1.13; action=5
      aim(x,3.78+y,z+.5-q,small?9:6.6,.21+q*1.04,.13+q*.21)
    }else{
      const diff=goal-d
      moving=!pref.matches&&Math.abs(diff)>.047
      d+=pref.matches?diff:diff*(1-Math.exp(-dt*6.81))
      const curZ=areaAt(d); syncZoneUI(curZ)
      for(let j=0;j<4;j++){
        const vis=d>start[j]-34&&d<end[j]+24
        if(vis)buildDistrict(j)
        if(districts[j]){
          districts[j].visible=vis
          if(vis){
            districts[j].userData.tick?.(t)
            for(const cell of districts[j].children){
              const cz=cell.userData.depth
              if(cz!==undefined)cell.visible=cz>d-(orbit?42:28)&&cz<d+40
            }
          }
        }
      }
      const x=pathX(d), y=pathY(d), z=-d
      const onPad=allNodes.some(nd=>nd.kind!=='kana_chest'&&Math.abs(d-nd.d)<1.0)
      actor.position.set(x,y+(onPad?.46:.15),z); actor.rotation.y=moving&&diff>0?pi:0
      actor.scale.setScalar(small?.78:.68)
      const actNodeIdx=allNodes.findIndex(nd=>nd.z===curZ&&nd.isCurrent)
      const actPad=actNodeIdx>=0?cast[actNodeIdx]:null
      if(actPad&&actPad.parent?.visible){
        beacon.visible=true
        beacon.position.set(actPad.position.x,actPad.position.y+.12,actPad.position.z)
        beacon.scale.setScalar(1+.12*Math.sin(t*3.8))
        beaconMat.opacity=.40+.30*(.5+.5*Math.sin(t*3.8))
      }else beacon.visible=false
      aim(x*.46,y+.68,z-1.15,Math.max(14.8,11.2/cam.aspect)*zoom,yaw+(small&&!orbit?.18:0),pitch)
      action=moving?1:0
    }
    if(react>now){action=2;changed=true}
    poseAt(t,action)
    if(home.visible)homePond(t)
    bloom.visible=!room.visible
    const k=home.visible?1:2.8
    for(let i=0;i<bloom.count;i++){
      dummy.position.set(Math.sin(i*22.74)*7*k+Math.sin(t*.83+i)*.55,((i*4.726-t*.42)%8+8)%8*k,Math.sin(i*6.77)*7*k-2.5*k+(world.visible?-d:0))
      dummy.scale.setScalar(.85+.35*Math.sin(i)); dummy.rotation.set(i+t,i*3+t*.53,i*.9)
      dummy.updateMatrix(); bloom.setMatrixAt(i,dummy.matrix)
    }
    bloom.instanceMatrix.needsUpdate=true
    if(glint!==null){
      const q=Math.min(1,(now-glint)/730)
      sparkle.visible=q<1; changed=true
      sparkle.children.forEach((o,i)=>{
        o.position.set(Math.cos(i*4.5)*q,1.26*q+Math.sin(i*4.5)*q*.83,.3)
        o.rotation.z=q*3.14; o.scale.set(.075,.145,.075).multiplyScalar(1-q)
      })
      if(q===1)glint=null
    }
    postfx.render(scene,cam)
  }

  // ---------- 8. POINTER / TOUCH / WHEEL RAYCASTING ----------
  const ray=new T.Raycaster()
  function handleTap(clientX,clientY){
    const rect=canvas.getBoundingClientRect()
    const nx=((clientX-rect.left)/rect.width)*2-1
    const ny=1-((clientY-rect.top)/rect.height)*2
    anchorScreen={x:clientX,y:clientY}
    ray.setFromCamera({x:nx,y:ny},cam)
    const targets=[actor,...(world.visible?districts.filter(b=>b?.visible):[home])]
    const hits=ray.intersectObjects(targets,true).filter(hit=>{
      let node=hit.object
      while(node){if(!node.visible)return false; node=node.parent}
      return true
    })
    for(const hit of hits){
      let m=hit.object, tag=m.userData.tags?.[hit.instanceId]
      while(m){
        if(m===actor){
          if(mode==='trail'){
            const near=allNodes.find(nd=>Math.abs(nd.d-d)<1.2)
            if(near)return openNodePopover(near)
          }
          moodOverride='happy'; react=performance.now()+1100; changed=true
          showHint('こんにちは！ · Koro senang melihatmu!'); return
        }
        if(m.userData.nodeIndex!=null)return openNodePopover(allNodes[m.userData.nodeIndex])
        const rIdx=rides.indexOf(m)
        if(rIdx>0)return openStationPopover(rIdx)
        m=m.parent
      }
      if(tag==='station')return openStationPopover(Math.max(1,areaAt(d)))
      if(tag){
        if(!pref.matches){glint=performance.now();sparkle.position.copy(hit.point);changed=true}
        const labels={lamp:'Chōchin · Lentera Jepang',house:'建物 · Bangunan Jepang',torii:'鳥居 · Gerbang Torii',bridge:'橋 · Jembatan Taiko'}
        showHint(labels[tag]||'✨ Dunia 3D NIHONGOGACOR'); return
      }
    }
    if(mode==='trail'){
      const v=new T.Vector3()
      for(let idx=0;idx<cast.length;idx++){
        const b=cast[idx]; if(!b||!b.parent?.visible)continue
        v.copy(b.position); v.project(cam)
        const sx=rect.left+(v.x+1)*rect.width/2, sy=rect.top+(1-v.y)*rect.height/2
        if(v.z<1&&Math.hypot(sx-clientX,sy-clientY)<42)return openNodePopover(allNodes[idx])
      }
    }
  }

  const fingers=new Map()
  let held=null, travel=0, gap=0
  const distF=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}

  canvas.addEventListener('pointerdown',e=>{
    if(panel?.firstChild)closePop()
    if(dockOpen)setDock(false)
    if(zoneMenuOpen)setZoneMenu(false)
    canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId,e)
    held=e; travel=0
    if(fingers.size>1){gap=distF();travel=99}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!held||!fingers.has(e.pointerId))return
    fingers.set(e.pointerId,e)
    const dx=e.clientX-held.clientX, dy=e.clientY-held.clientY
    travel+=Math.abs(dx)+Math.abs(dy)
    if(orbit||mode==='room'){
      if(fingers.size>1){
        const nxt=Math.max(1,distF()); zoom=clamp(zoom*gap/nxt,.69,1.6); gap=nxt
      }else{
        yaw-=dx*.009; pitch=clamp(pitch+dy*.007,mode==='room'?.02:.38,1.48)
      }
    }else if(mode==='trail'){
      goal=clamp(goal-dy*.048,0,end[3]-4.0)
    }
    held=e; changed=true
  })
  canvas.addEventListener('pointercancel',()=>{held=null;fingers.clear()})
  canvas.addEventListener('pointerup',e=>{
    fingers.delete(e.pointerId)
    if(held&&travel<9&&mode!=='trip')handleTap(e.clientX,e.clientY)
    held=null
  })
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    if(panel?.firstChild)closePop()
    if(orbit||mode==='room')zoom=clamp(zoom+e.deltaY*.001,.69,1.6)
    else if(mode==='trail')goal=clamp(goal+e.deltaY*.018,0,end[3]-4.0)
    changed=true
  },{passive:false})

  // ---------- 9. FLOATING HUD, EXPANDING DOCK & TOOL WIRING ----------
  $('ng3dZoneBtn').onclick=e=>{e.stopPropagation(); setDock(false); setZoneMenu(!zoneMenuOpen)}
  $('ng3dZoneMenu').onclick=e=>{
    const b=e.target.closest('[data-jump]'); if(!b)return
    setZoneMenu(false); jump(b.dataset.jump)
  }
  $('ng3dActiveBtn').onclick=()=>jump('active')
  $('ng3dThemeBtn').onclick=()=>{
    const order=['light','warm','dark']
    const cur=document.documentElement.getAttribute('data-theme')||'warm'
    const nxt=order[(order.indexOf(cur)+1)%3]
    if(typeof window.setTheme==='function')window.setTheme(nxt)
    else document.documentElement.setAttribute('data-theme',nxt)
    syncAtmosphere()
  }
  $('ng3dFxBtn').onclick=e=>{
    bloomOn=!bloomOn
    e.currentTarget.setAttribute('aria-pressed',String(bloomOn))
    syncAtmosphere()
    showHint(bloomOn?'✨ Bloom & Filmic Color Grading Aktif':'⚡ Mode Hemat Grafis Aktif')
  }

  $('ng3dDockFab').onclick=e=>{e.stopPropagation(); setZoneMenu(false); setDock(!dockOpen)}
  $('ng3dDockClose').onclick=()=>setDock(false)
  $('ng3dDockPanel').addEventListener('click',e=>{
    const nav=e.target.closest('[data-nav]')
    if(nav){
      setDock(false)
      const tab=nav.dataset.nav
      if(tab==='home'){jump('active');return}
      if(typeof window.switchTab==='function')window.switchTab(tab)
      return
    }
    const th=e.target.closest('[data-th]')
    if(th){
      if(typeof window.setTheme==='function')window.setTheme(th.dataset.th)
      else document.documentElement.setAttribute('data-theme',th.dataset.th)
      syncAtmosphere(); return
    }
    const se=e.target.closest('[data-se]')
    if(se){
      if(window.NGSeasonsV123?.setSeason)window.NGSeasonsV123.setSeason(se.dataset.se)
      else document.documentElement.setAttribute('data-season',se.dataset.se)
      syncAtmosphere(); return
    }
  })
  $('ng3dDockAuth').onclick=()=>{setDock(false); if(typeof window.openAuthModal==='function')window.openAuthModal()}

  $('ng3dOrbitBtn').onclick=e=>{
    orbit=!orbit
    e.currentTarget.setAttribute('aria-pressed',String(orbit))
    if(!orbit){yaw=0;pitch=.66;zoom=1}
    changed=true
    showHint(orbit?'Putar Kamera 3D Aktif (geser / cubit zoom)':'Mode Scroll Jalur Aktif')
  }
  $('ng3dStationBtn').onclick=()=>openStationPopover(Math.max(1,areaAt(d)))
  $('ng3dRoomBtn').onclick=()=>{closePop();setMode('room',d)}
  $('ng3dBackMap').onclick=()=>setMode('trail',goal)
  $('ng3dSkipBtn').onclick=finishTrip
  $('ng3dPetPick').onclick=e=>{
    const b=e.target.closest('[data-pet]'); if(!b)return
    $('ng3dPetPick').querySelectorAll('button').forEach(x=>x.classList.toggle('is-on',x===b))
    setFriend(+b.dataset.pet)
  }
  $('ng3dPosePick').onclick=e=>{
    const b=e.target.closest('[data-pose]'); if(!b)return
    $('ng3dPosePick').querySelectorAll('button').forEach(x=>x.classList.toggle('is-on',x===b))
    pose=+b.dataset.pose; changed=true
  }
  $('ng3dWelcomeStart').onclick=()=>{
    try{localStorage.setItem('ng_belajar_onboarding_v83_done','1');localStorage.setItem('ng_welcome_seen_v123','1')}catch{}
    setMode('trail',globalActiveD)
    showHint('Ketuk batu pos, peti Koban, atau gerbang ujian 3D!')
  }
  $('ng3dWelcomeLogin').onclick=()=>{
    if(typeof window.openAuthModal==='function')window.openAuthModal()
    else $('ng3dWelcomeStart').click()
  }

  document.addEventListener('pointerdown',ev=>{
    if(panel?.firstChild&&!panel.contains(ev.target)&&ev.target!==canvas)closePop()
    if(dockOpen&&!dockWrap.contains(ev.target))setDock(false)
    if(zoneMenuOpen&&!$('ng3dHudTop').contains(ev.target))setZoneMenu(false)
  })
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'){
      if(panel?.firstChild)closePop()
      else if(dockOpen)setDock(false)
      else if(zoneMenuOpen)setZoneMenu(false)
      else if(mode==='room')setMode('trail',goal)
      else if(mode==='trip')finishTrip()
    }
  })

  // ---------- 10. PUBLIC window.NGTrail PRODUCTION API ----------
  let booted=false
  function render(){
    if(running||!document.body.classList.contains('trail-open'))return
    closePop()
    buildProductionModel()
    coins.length=0
    for(let i=0;i<4;i++)if(districts[i])mountDistrictNodes(i)
    syncHudStats()
    if(!booted){
      booted=true
      const seen=localStorage.getItem('ng_belajar_onboarding_v83_done')==='1'||localStorage.getItem('ng_welcome_seen_v123')==='1'
      setMode(seen?'trail':'welcome',globalActiveD)
    }else{
      if(mode==='trail'){
        buildDistrict(areaAt(d))
        syncZoneUI(areaAt(d),true)
      }
      changed=true
    }
  }

  function jump(target,smooth=true){
    closePop()
    if(mode==='welcome'||mode==='room')setMode('trail',d)
    let dest=globalActiveD
    if(target==='hiragana')dest=start[0]
    else if(target==='katakana')dest=start[1]
    else if(target==='n5')dest=start[2]
    else if(target==='metropolis')dest=start[3]
    else if(target==='active')dest=activePerZone[zone]??globalActiveD
    buildDistrict(areaAt(dest))
    goal=dest
    if(!smooth||pref.matches)d=dest
    syncZoneUI(areaAt(dest),true)
    changed=true
  }

  function enterRun(){
    closePop(); setDock(false); running=true
    document.body.classList.add('is-n5-fullscreen')
    document.documentElement.classList.add('is-n5-fullscreen')
    const vh=$('view-home'); if(vh)vh.inert=true
    if(runner){runner.classList.remove('hidden','anim-in'); runner.scrollTop=0}
    if(!history.state?.n5run)history.pushState({mode:'app',tab:'home',n5run:true},'','#n5-sesi')
  }

  function leave(){
    closePop(); N()?.closePortals?.()
    if(!running)return
    running=false
    N()?.unmount?.()
    const vh=$('view-home'); if(vh)vh.inert=false
    if(runner){runner.classList.add('hidden'); runner.replaceChildren()}
    changed=true
  }

  function returnFromRun(){
    leave()
    if(history.state?.n5run)history.back()
    else if(typeof window.renderHome==='function')window.renderHome()
    else render()
  }

  function extras(){
    const info=N()?.trailInfo?.()||{dueReviews:0}
    return '<div class="dv-tools">'+(info.resume?'<button data-n5-resume="1">Lanjutkan sesi terakhir</button>':'')+
      '<button data-n5-kanji="1">Kanji</button><button data-n5-countries="1">Negara</button><button data-n5-review="1">Ulasan ('+info.dueReviews+')</button></div>'
  }

  window.NGTrail={
    render,jump,position,enterRun,leave,returnFromRun,extras,
    openRoom3D:()=>{closePop();setMode('room',d)},
    openWelcome3D:()=>{closePop();setMode('welcome',0)},
    rideTrain:rideTo,
    setDock,
    jumpToDist:(dist)=>{
      closePop()
      if(mode!=='trail')setMode('trail',dist)
      const dest=clamp(Number(dist)||0,0,end[3]-4)
      buildDistrict(areaAt(dest)); d=goal=dest; syncZoneUI(areaAt(dest),true); changed=true
    },
    openNode:(idx)=>{
      const nd=allNodes[idx]; if(!nd)return false
      const rect=canvas.getBoundingClientRect()
      anchorScreen={x:rect.left+rect.width/2,y:rect.top+rect.height*0.48}
      openNodePopover(nd); return true
    },
    findNode:(pred)=>allNodes.findIndex(pred),
    nodeAt:(idx)=>allNodes[idx]?{d:allNodes[idx].d,kind:allNodes[idx].kind,title:allNodes[idx].title}:null,
    state:()=>({
      d,goal,mode,zone,nodeCount:allNodes.length,
      chests:allNodes.filter(n=>n.kind==='kana_chest').length,
      exams:allNodes.filter(n=>n.kind==='kana_exam'||n.kind==='kana_grad'||n.kind==='n5_exam').length,
      signposts:unitSignposts.length,
      bloom:bloomOn,
      models:[...slots].map(([i,s])=>[models[i],s.userData.glb]),
      calls:renderer.info.render.calls
    })
  }

  renderer.setAnimationLoop(renderFrame)
  document.addEventListener('visibilitychange',()=>{changed=true})
  if(document.body.classList.contains('trail-open'))render()
}
