// Build 24.0 · Organic Plush Nintendo/Ghibli 3D Companion Rig (Koro, Momo, Yuki)
// Sculpted chubby-cheek silhouette, MeshPhysicalMaterial velvet fur sheen, layered traditional outfits,
// curled fluffy tail, pink toe-bean paws, and live animated expressive eyes/eyebrows/mouth!
import * as T from './vendor/three.module.min.js'
import {getTextures} from './textures.js'

const pi=Math.PI

function makeFurMat(hex,sheenHex=0xffe9c8){
  const {furBump}=getTextures()
  return new T.MeshPhysicalMaterial({
    color:hex,
    roughness:0.86,
    metalness:0.0,
    sheen:0.78,
    sheenRoughness:0.62,
    sheenColor:new T.Color(sheenHex),
    bumpMap:furBump,
    bumpScale:0.011
  })
}

function makeClothMat(hex,sheenHex=0xd6e4ff){
  const {clayBump}=getTextures()
  return new T.MeshPhysicalMaterial({
    color:hex,
    roughness:0.76,
    metalness:0.02,
    sheen:0.45,
    sheenRoughness:0.75,
    sheenColor:new T.Color(sheenHex),
    bumpMap:clayBump,
    bumpScale:0.008
  })
}

function makeGlossMat(hex){
  return new T.MeshPhysicalMaterial({
    color:hex,
    roughness:0.08,
    metalness:0.04,
    clearcoat:1.0,
    clearcoatRoughness:0.06
  })
}

function makeGoldMat(hex=0xf8b62c){
  return new T.MeshStandardMaterial({
    color:hex,
    roughness:0.20,
    metalness:0.82
  })
}

// Sculpted plush chubby-cheek head geometry (Animal Crossing / Nintendo figurine proportions)
function buildPlushHeadGeo(){
  const g=new T.SphereGeometry(1,48,36)
  const pos=g.attributes.position
  const v=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i)
    // Refined cute Shiba chubby cheeks (plush collectible proportions)
    const cheek=Math.exp(-Math.pow((v.y+0.24)/0.42,2))*0.105
    const crown=v.y>0.2?-v.y*0.08:0
    const sx=1+cheek+crown
    const frontBump=v.z>0.25?Math.exp(-Math.pow((v.y+0.24)/0.38,2))*Math.exp(-Math.pow(v.x/0.52,2))*0.13:0
    const chinFlat=v.y<-0.65?(-0.65-v.y)*0.22:0
    pos.setXYZ(i,v.x*sx,v.y+chinFlat,v.z+frontBump)
  }
  g.computeVertexNormals()
  return g
}

// Sculpted plump pear-shaped cozy torso
function buildPlushTorsoGeo(){
  const g=new T.SphereGeometry(1,36,28)
  const pos=g.attributes.position
  const v=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i)
    const belly=Math.exp(-Math.pow((v.y+0.18)/0.56,2))*0.14
    const taper=v.y>0?-v.y*0.16:0
    pos.setXYZ(i,v.x*(1+belly+taper),v.y,v.z*(1+belly*1.10+taper))
  }
  g.computeVertexNormals()
  return g
}

// Tapered organic curved ear (outer shell & recessed inner ear)
function buildOrganicEarGeo(){
  const profile=[[0.02,0],[0.78,0.02],[0.96,0.22],[0.86,0.52],[0.56,0.82],[0.26,0.97],[0.08,1.02],[0,1.03]]
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i)
    // Flatten slightly front-to-back and curve tip gently forward
    pos.setXYZ(i,x,y,z*0.64+Math.pow(y,2)*0.11)
  }
  g.computeVertexNormals()
  return g
}

// Smooth tapered tube along curve
function buildTube(pts,r0,r1,segs=24,radSegs=14){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
  const g=new T.TubeGeometry(curve,segs,1,radSegs,false)
  const pos=g.attributes.position
  for(let j=0;j<=segs;j++){
    const u=j/segs, c=curve.getPointAt(u)
    const r=(r0*(1-u)+r1*u)*Math.sqrt(Math.min(1,(1-u)*6+0.08))
    for(let k=0;k<=radSegs;k++){
      const idx=j*(radSegs+1)+k
      const v=new T.Vector3().fromBufferAttribute(pos,idx).multiplyScalar(r).addScaledVector(c,1-r)
      pos.setXYZ(idx,v.x,v.y,v.z)
    }
  }
  g.computeVertexNormals()
  return g
}

function mesh(parent,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.set(rx,ry,rz)
  m.castShadow=m.receiveShadow=true
  parent.add(m)
  return m
}

const sharedGeo={
  head:buildPlushHeadGeo(),
  torso:buildPlushTorsoGeo(),
  ear:buildOrganicEarGeo(),
  sphere:new T.SphereGeometry(1,28,20),
  cyl:new T.CylinderGeometry(1,1,1,24),
  capsule:new T.CapsuleGeometry(0.5,0.6,12,20),
  star:(()=>{
    const s=new T.Shape()
    for(let i=0;i<8;i++){
      const a=i*pi/4, r=i%2?0.36:1.0
      if(i===0)s.moveTo(Math.cos(a)*r,Math.sin(a)*r)
      else s.lineTo(Math.cos(a)*r,Math.sin(a)*r)
    }
    s.closePath()
    return new T.ExtrudeGeometry(s,{depth:0.18,bevelEnabled:false})
  })()
}

export function buildCompanion3D(type='koro'){
  const isDog=type==='koro', isCat=type==='momo', isBunny=type==='yuki'

  const furCol=isDog?0xdf7b32:isBunny?0xfffaf4:0xfff3de
  const creamCol=isBunny?0xfffef9:0xfff4df
  const darkCol=0x261d24
  const inkCol=0x382d38
  const blushCol=0xff9692
  const innerEarCol=isDog?0xffb6a3:0xffa7ad
  const suitCol=isDog?0x2d4885:isCat?0x2f7056:0xc22e46
  const trimCol=0xf6c252
  const cordCol=isDog?0xdc362c:isCat?0xeb9e34:0xf6c252

  const furMat=makeFurMat(furCol,isDog?0xffd09a:0xffffff)
  const creamMat=makeFurMat(creamCol,0xffffff)
  const inkFurMat=makeFurMat(0x3a3240,0x928aa0)
  const gingerMat=makeFurMat(0xe6843c,0xffd09a)
  const innerEarMat=makeFurMat(innerEarCol,0xffd8d6)
  const suitMat=makeClothMat(suitCol,isDog?0x9cb8ff:isCat?0x96dfb9:0xffa6b8)
  const cordMat=makeClothMat(cordCol,0xffd8b5)
  const goldMat=makeGoldMat(0xf8b62c)
  const trimMat=makeGoldMat(trimCol)
  const eyeBlackMat=makeGlossMat(0x1f161e)
  const irisWarmMat=makeGlossMat(0x7c4324)
  const whiteGlossMat=new T.MeshBasicMaterial({color:0xffffff})
  const blushMat=new T.MeshBasicMaterial({color:blushCol,transparent:true,opacity:0.55})
  const pinkMouthMat=new T.MeshStandardMaterial({color:0xe86c74,roughness:0.55})
  const toeMat=new T.MeshStandardMaterial({color:0xf7a8a4,roughness:0.65})
  const starGoldMat=new T.MeshBasicMaterial({color:0xffe266})

  const root=new T.Group()
  const body=new T.Group(); body.name='body'; root.add(body)
  const head=new T.Group(); head.name='head'; head.position.set(0,1.76,0.02); body.add(head)
  const tail=new T.Group(); tail.name='tail'; tail.position.set(0,0.58,-0.36); body.add(tail)

  // ---------- 1. PLUMP COZY BODY + LAYERED JAPANESE OUTFIT ----------
  mesh(body,sharedGeo.torso,furMat,0,0.80,0,0.53,0.62,0.47)
  // Full seamless cream chest + lower tummy patch (Shiba Urajiro belly!)
  mesh(body,sharedGeo.sphere,creamMat,0,0.77,0.23,0.44,0.57,0.34)
  // Cute fluffy chest fur tuft
  mesh(body,sharedGeo.sphere,creamMat,0,1.12,0.41,0.16,0.11,0.11)

  if(isDog){
    // Layered Festival Haori Jacket (draped open front with gold trim & subtle flare)
    const coatGeo=new T.CylinderGeometry(0.47,0.60,0.68,40,1,true,0.52,pi*2-1.04)
    const coat=mesh(body,coatGeo,suitMat,0,0.94,0,1.0,1.0,0.95)
    coat.material.side=T.DoubleSide
    // Front lapels + golden embroidered stripes
    for(const s of [-1,1]){
      const lapelPts=[[s*0.21,1.30,0.42],[s*0.25,0.96,0.46],[s*0.29,0.61,0.50]]
      mesh(body,buildTube(lapelPts,0.048,0.052,14,10),suitMat)
      const trimPts=[[s*0.23,1.28,0.45],[s*0.27,0.95,0.49],[s*0.31,0.61,0.53]]
      mesh(body,buildTube(trimPts,0.011,0.011,14,8),trimMat)
      // Hem gold border
      const hemPts=Array.from({length:16},(_,k)=>{
        const a=0.56+k*0.162
        return [s*Math.sin(a)*0.602,0.62,Math.cos(a)*0.57]
      })
      mesh(body,buildTube(hemPts,0.012,0.012,16,8),trimMat)
    }
    // Fluffy curled Shiba tail with cream inner tip
    const tCurve=[[0,0.02,0.08],[0.07,0.05,-0.14],[0.25,0.14,-0.32],[0.38,0.34,-0.39],[0.26,0.53,-0.43],[0.05,0.52,-0.42],[-0.04,0.36,-0.39]]
    mesh(tail,buildTube(tCurve,0.14,0.17,32,14),furMat)
    mesh(tail,sharedGeo.sphere,creamMat,0.04,0.44,-0.40,0.16,0.15,0.15)
  }else if(isCat){
    // Calico patches on back/side
    mesh(body,sharedGeo.sphere,inkFurMat,0.30,0.88,-0.25,0.23,0.28,0.18)
    mesh(body,sharedGeo.sphere,gingerMat,-0.34,0.66,-0.12,0.18,0.24,0.20)
    // Graceful S-curved calico cat tail
    const cTail=[[0,0,0],[0.18,0.12,-0.18],[0.42,0.44,-0.28],[0.54,0.82,-0.22],[0.46,1.06,-0.14]]
    mesh(tail,buildTube(cTail,0.095,0.085,26,12),creamMat)
    mesh(tail,sharedGeo.sphere,inkFurMat,0.47,1.02,-0.15,0.095,0.11,0.095)
    mesh(tail,sharedGeo.sphere,gingerMat,0.36,0.48,-0.27,0.10,0.13,0.10)
  }else{
    // Yuki's cozy red winter capelet + fluffy cotton tail
    const capeGeo=new T.CylinderGeometry(0.45,0.63,0.56,36,1,false)
    mesh(body,capeGeo,suitMat,0,1.02,0,1.0,1.0,0.94)
    mesh(body,new T.TorusGeometry(0.61,0.048,12,36),creamMat,0,0.75,0,1,0.94,1,pi/2,0,0)
    mesh(tail,sharedGeo.sphere,creamMat,0,0.04,-0.16,0.22,0.21,0.21)
  }

  // Collar / Scarf + Metallic Suzu Bell
  mesh(body,new T.TorusGeometry(0.41,isDog?0.062:0.085,14,36),cordMat,0,1.29,0,1,0.96,1,pi/2,0,0)
  if(!isDog){
    for(const s of [-1,1])mesh(body,sharedGeo.sphere,cordMat,s*0.12,1.12,0.44,0.10,isBunny?0.24:0.18,0.06,0,0,s*0.42)
  }
  // Shining Golden Suzu Bell
  mesh(body,sharedGeo.sphere,goldMat,0,1.16,0.49,0.108)
  mesh(body,new T.TorusGeometry(0.108,0.015,10,24),trimMat,0,1.16,0.49,1,1,1,pi/2,0,0)
  mesh(body,sharedGeo.sphere,eyeBlackMat,0,1.14,0.59,0.022)
  mesh(body,new T.BoxGeometry(0.014,0.055,0.014),eyeBlackMat,0,1.11,0.59)

  // ---------- 2. CUTE ROUNDED LIMBS + PINK TOE-BEAN PAWS ----------
  for(const s of [-1,1]){
    const leg=new T.Group(); leg.name='leg'+(s<0?'L':'R'); leg.position.set(s*0.23,0.46,0.02); body.add(leg)
    mesh(leg,sharedGeo.capsule,furMat,0,-0.15,0,0.31,0.36,0.31)
    // Plump paw foot
    mesh(leg,sharedGeo.sphere,creamMat,0,-0.34,0.07,0.175,0.125,0.22)
    // Subtle cute toe nubs & underside pink pad
    for(let t=-1;t<=1;t++)mesh(leg,sharedGeo.sphere,creamMat,t*0.072,-0.37,0.20,0.062,0.066,0.072)
    mesh(leg,sharedGeo.sphere,toeMat,0,-0.44,0.08,0.095,0.025,0.11)

    const arm=new T.Group(); arm.name='arm'+(s<0?'L':'R'); arm.position.set(s*0.43,1.18,0.02); body.add(arm)
    const armMat=isCat&&s===1?inkFurMat:furMat
    mesh(arm,sharedGeo.capsule,armMat,0,-0.22,0,0.25,0.34,0.25)
    mesh(arm,sharedGeo.sphere,creamMat,0,-0.45,0.03,0.135,0.145,0.14)
    if(isDog){
      // Flared Haori sleeve with gold cuff bands
      mesh(arm,sharedGeo.sphere,suitMat,0,-0.08,0,0.185,0.18,0.19)
      mesh(arm,new T.CylinderGeometry(0.17,0.225,0.33,24),suitMat,0,-0.21,0,1,1,1.06)
      mesh(arm,new T.TorusGeometry(0.222,0.011,8,24),trimMat,0,-0.35,0,1,1.06,1,pi/2,0,0)
      mesh(arm,new T.TorusGeometry(0.216,0.010,8,24),trimMat,0,-0.315,0,1,1.06,1,pi/2,0,0)
    }
  }

  // ---------- 3. SCULPTED CHUBBY HEAD + ORGANIC EARS ----------
  mesh(head,sharedGeo.head,furMat,0,0,0,0.75,0.68,0.67)
  if(isCat){
    mesh(head,sharedGeo.sphere,inkFurMat,0.35,0.30,0.12,0.34,0.32,0.38,0,0,0.28)
    mesh(head,sharedGeo.sphere,gingerMat,-0.35,0.30,0.12,0.34,0.32,0.38,0,0,-0.28)
  }
  // Soft cream cheeks + muzzle mask (Urajiro markings)
  mesh(head,sharedGeo.sphere,creamMat,0,-0.21,0.24,0.69,0.40,0.49)
  mesh(head,sharedGeo.sphere,creamMat,0,-0.17,0.56,0.27,0.18,0.19)

  // Ears (with earL / earR pivots for lively twitching!)
  const ears=[]
  for(const s of [-1,1]){
    const earGrp=new T.Group()
    earGrp.name='ear'+(s<0?'L':'R')
    earGrp.position.set(s*(isBunny?0.26:0.39),isBunny?0.58:0.42,-0.04)
    earGrp.rotation.z=-s*(isBunny?0.18:0.30)
    head.add(earGrp)
    ears.push(earGrp)
    if(isBunny){
      mesh(earGrp,sharedGeo.capsule,furMat,0,0.34,0,0.34,0.58,0.24,0.08,0,0)
      mesh(earGrp,sharedGeo.capsule,innerEarMat,0,0.34,0.07,0.20,0.44,0.14,0.08,0,0)
    }else{
      const outerMat=isCat&&s===1?inkFurMat:isCat?gingerMat:furMat
      mesh(earGrp,sharedGeo.ear,outerMat,0,0,0,0.27,0.54,0.24)
      mesh(earGrp,sharedGeo.ear,innerEarMat,0,0.08,0.07,0.16,0.35,0.13)
      // Cute cream ear fluff at base
      mesh(earGrp,sharedGeo.sphere,creamMat,-s*0.04,0.08,0.10,0.08,0.06,0.05)
    }
  }

  // ---------- 4. LIVE EXPRESSIVE FACE SYSTEM (Normal / Happy ^ ^ / Starry ✦ ✦ / Open Smile) ----------
  const eyeNorm=[], eyeHappy=[], eyeStar=[], brows=[], blushes=[]
  for(const s of [-1,1]){
    const eyeRoot=new T.Group()
    eyeRoot.name='eye'+(s<0?'L':'R')
    eyeRoot.position.set(s*0.275,0.055,0.615)
    eyeRoot.rotation.y=s*0.26
    head.add(eyeRoot)

    // A) Glossy dual-highlight anime eye (default + blinking)
    const norm=new T.Group(); eyeRoot.add(norm); eyeNorm.push(norm)
    mesh(norm,sharedGeo.sphere,eyeBlackMat,0,0,0,0.096,0.112,0.065)
    mesh(norm,sharedGeo.sphere,irisWarmMat,0,-0.045,0.042,0.062,0.040,0.022)
    // Primary top-left sparkle catchlight + secondary bottom-right twinkle
    mesh(norm,sharedGeo.sphere,whiteGlossMat,-0.032,0.044,0.060,0.033)
    mesh(norm,sharedGeo.sphere,whiteGlossMat,0.034,-0.036,0.062,0.015)

    // B) Joyful curved ^ ^ happy eye arc (when petted / celebrating!)
    const hap=new T.Group(); hap.visible=false; eyeRoot.add(hap); eyeHappy.push(hap)
    mesh(hap,buildTube([[-0.095,-0.02,0.03],[-0.045,0.045,0.04],[0.045,0.045,0.04],[0.095,-0.02,0.03]],0.022,0.022,12,8),eyeBlackMat)

    // C) Starry ✦ ✦ excited eye (when near Koban treasure / super happy!)
    const st=new T.Group(); st.visible=false; eyeRoot.add(st); eyeStar.push(st)
    mesh(st,sharedGeo.sphere,eyeBlackMat,0,0,0,0.10,0.115,0.062)
    mesh(st,sharedGeo.star,starGoldMat,0,0,0.056,0.072,0.072,0.072)

    // Expressive eyebrows (Shiba cream dots for Koro, soft tufts for others)
    if(isDog){
      const br=mesh(head,sharedGeo.sphere,creamMat,s*0.23,0.28,0.58,0.092,0.052,0.038,0,0,s*0.32)
      brows.push(br)
    }

    // Soft rosy blush ovals
    const bl=mesh(head,sharedGeo.sphere,blushMat,s*0.44,-0.10,0.55,0.095,0.052,0.028,0,s*0.45,0)
    blushes.push(bl)

    // Cute curved W-smile mouth half
    mesh(head,buildTube([[0,-0.17,0.74],[s*0.072,-0.225,0.74],[s*0.155,-0.205,0.72],[s*0.20,-0.155,0.69]],0.012,0.010,12,8),eyeBlackMat)

    // Cat whiskers for Momo
    if(isCat){
      for(let w=0;w<2;w++){
        mesh(head,buildTube([[s*0.46,-0.16+w*0.05,0.52],[s*0.68,-0.15+w*0.09,0.50],[s*0.86,-0.17+w*0.15,0.54]],0.010,0.006,8,6),creamMat)
      }
    }
  }

  // Glossy little button nose + philtrum
  mesh(head,sharedGeo.sphere,isDog?eyeBlackMat:makeGlossMat(0xd96e72),0,-0.088,0.728,isDog?0.094:0.072,0.066,0.064)
  mesh(head,new T.BoxGeometry(0.018,0.078,0.018),eyeBlackMat,0,-0.145,0.738)

  // Open joyful pink mouth (appears when celebrating, petted, or eating!)
  const openMouth=mesh(head,sharedGeo.sphere,pinkMouthMat,0,-0.225,0.715,0.078,0.068,0.042)
  openMouth.visible=false

  // Onigiri rice ball prop (for Makan pose)
  const food=new T.Group(); food.name='food'; food.position.set(0,0.92,0.70); food.visible=false; body.add(food)
  mesh(food,sharedGeo.sphere,creamMat,0,0,0,0.19,0.18,0.12)
  mesh(food,new T.BoxGeometry(0.14,0.15,0.045),new T.MeshStandardMaterial({color:0x1f2d24,roughness:0.85}),0,-0.075,0.105)

  // Attach expressive face controller to userData so trail3d-bridge animates live emotions cleanly!
  root.userData.rig={
    body,head,tail,
    armL:body.getObjectByName('armL'),
    armR:body.getObjectByName('armR'),
    legL:body.getObjectByName('legL'),
    legR:body.getObjectByName('legR'),
    eyeL:head.getObjectByName('eyeL'),
    eyeR:head.getObjectByName('eyeR'),
    food,ears,brows,blushes,openMouth,
    setFace(mood='normal',blink=1){
      const happy=mood==='happy', star=mood==='star'
      for(let i=0;i<2;i++){
        eyeNorm[i].visible=!happy&&!star
        eyeNorm[i].scale.y=blink
        eyeHappy[i].visible=happy
        eyeStar[i].visible=star
      }
      openMouth.visible=happy||mood==='eat'||star
      blushes.forEach(b=>{b.material.opacity=happy||star?0.85:0.48})
      brows.forEach((b,i)=>{b.position.y=happy||star?0.31:0.28})
    }
  }
  return root
}
