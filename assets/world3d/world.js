// Build 25.0 · True Ghibli Alpha-Cutout Foliage Canopies, Silky Painterly Meadow,
// Organic Country Trail & Architecturally Curated Japanese Vignettes (Zero Random Clutter!)
import * as T from './vendor/three.module.min.js'
import {put,group,shape,box,rod,line} from './forms.js'
import {getTextures,createWaterMaterial,createSunbeamMaterial,makeSignpostTexture} from './textures.js'

// Natural Ghibli / Animal Crossing Palette (Warm, Lush, Balanced — ZERO Neon Acid Green!)
const wood=0x7c4a2d, beam=0x4d2c1e, paper=0xf9edd4, roof=0x304154, red=0xc9342a, stone=0x9c968b
const leaf=0x4d8a45, grass=0x78ad52, grassHi=0x95c462, ink=0x232e3f
const pink=0xf49bb7, rose=0xd96e90, blush=0xffcfe0, light=0xffbe58, gold=0xffb832

// Seasonal palette indices: [pink, blush, rose, leaf, grass, grassHi]
const seasons=[
  [pink,blush,rose,leaf,grass,grassHi],                       // Spring: Soft Totoro meadow + lush sakura pink
  [0x59a652,0x84c964,0x3b804a,0x347346,0x649e4e,0x82bd56],    // Summer: Rich summer emerald
  [0xd9552a,0xf2a83e,0xa63120,0x94702d,0xc29848,0xd98934],    // Autumn: Warm Kyoto momiji crimson & gold
  [0xd4e6f7,0xeff6fd,0xa2bdd8,0x497680,0xc6dcf0,0xa9c7e4]     // Winter: Soft alpine snow-blue
]

let seed=745
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const pebble=(p,...a)=>shape(p,'rock',...a)
const pod=(p,...a)=>shape(p,'pod',...a)
const pi=Math.PI
const signs=new Map()

function tagKind(mesh,kind){ mesh.userData.matKind=kind; return mesh }
const wBox=(p,...a)=>tagKind(box(p,...a),'wood')
const rBox=(p,...a)=>tagKind(box(p,...a),'roof')
const rRod=(p,...a)=>tagKind(rod(p,...a),'roof')
const gBox=(p,...a)=>tagKind(box(p,...a),'glow')
const gRod=(p,...a)=>tagKind(rod(p,...a),'glow')

function sign(p,label,x,y,z,w,h,bg='#faf0d7',fg='#2c2124'){
  const key=label+'|'+bg+'|'+fg
  if(!signs.has(key)){
    const c=document.createElement('canvas'); c.width=384; c.height=Math.round(384*h/w)
    const ctx=c.getContext('2d'); ctx.fillStyle=bg; ctx.fillRect(0,0,c.width,c.height)
    ctx.strokeStyle='rgba(58,36,24,0.32)'; ctx.lineWidth=11; ctx.strokeRect(5,5,c.width-10,c.height-10)
    ctx.fillStyle=fg; ctx.textAlign='center'; ctx.textBaseline='middle'
    ctx.font='800 '+Math.round(c.height*.62)+'px "Plus Jakarta Sans","Noto Sans JP",sans-serif'
    ctx.fillText(label,192,c.height*.54,344)
    const tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=8
    signs.set(key,new T.MeshStandardMaterial({map:tex,roughness:0.62}))
  }
  return shape(p,'box',signs.get(key),x,y,z,w,h,.064)
}

function segment(p,c,r,a,b){
  const v=new T.Vector3(...a), u=new T.Vector3(...b), mid=v.clone().lerp(u,.5)
  const o=tagKind(rod(p,c,...mid.toArray(),r,v.distanceTo(u),r),'wood')
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize())
}

// Soft Alpha-Cutout Leafy Garden Shrub (ZERO faceted polygons!)
function shrub(p,x,y,z,r,col=leaf){
  const m=shape(p,'bush',col,x,y+r*0.52,z,r*1.18,r*0.92,r*1.18,0,0,rand()*pi*2)
  tagKind(m,'leafCard')
}

// Delicate 3D roadside grass & wildflower tuft (neatly tucked along edges)
function grassPatch(p,x,y,z,n=3,spread=0.95){
  for(let i=0;i<n;i++){
    const X=x+(rand()-.5)*spread, Z=z+(rand()-.5)*spread*.75, s=.22+.20*rand()
    shape(p,'grass',i%2?grassHi:leaf,X,y,Z,s,s*(.85+rand()*.42),s,0,0,rand()*pi*2)
    if(i===0&&rand()<.55){
      const c=[0xfff2be,0xff8fb0,0xffbe48][Math.floor(rand()*3)]
      shape(p,'blossom',c,X,y+s*.68,Z,.10,.10,.10,0,0,rand()*pi)
    }
  }
}

// =========================================================================
// TRUE GHIBLI ALPHA-CUTOUT TREE (Sakura Cherry Blossom or Lush Green/Maple!)
// Graceful curved trunk + spreading limbs + overlapping alpha-cutout leaf crowns!
// =========================================================================
function tree(p,x,y,z,k=1,green=false){
  const b=group(p,x,y,z); b.scale.setScalar(k)
  const kind=green?'leafCard':'sakuraCard'
  const lean=(rand()-.5)*0.24
  // Smooth tapering curved trunk
  segment(b,beam,.21,[0,0,0],[lean*.45,.95,0])
  segment(b,beam,.15,[lean*.45,.90,0],[lean,1.88,0])
  // 4 graceful main boughs supporting airy leafy blossom clouds
  const boughs=[
    [0.95,2.55,0.62, 1.38,1.02,1.34, green?leaf:pink],
    [-0.98,2.62,0.52, 1.34,0.98,1.30, green?grassHi:blush],
    [0.52,2.78,-0.92, 1.36,1.04,1.32, green?leaf:rose],
    [-0.64,2.48,-0.78, 1.24,0.96,1.22, green?leaf:pink],
    [0.05,3.25,0.02, 1.54,1.12,1.48, green?grassHi:blush]
  ]
  boughs.forEach(([bx,by,bz,sx,sy,sz,col],idx)=>{
    if(idx<4)segment(b,wood,.082,[lean,1.52+idx*.08,0],[bx*.72,by-.48,bz*.72])
    const crown=shape(b,'leaf',col,bx,by,bz,sx,sy,sz,(rand()-.5)*.2,rand()*pi*2,(rand()-.5)*.2)
    tagKind(crown,kind)
  })
  // Subtle mossy shrub cushion at roots
  shrub(b,.28,0,.22,.42,leaf)
}

// Soft layered Japanese Cedar (Sugi) for background mountain ridges
function fir(p,x,y,z,s){
  tagKind(rod(p,wood,x,y+s*.65,z,.13*s,s*1.30,.13*s),'wood')
  for(let i=0;i<3;i++){
    const m=shape(p,'bush',i===2?leaf:0x326b4a,x,y+(1.45+i*.78)*s,z,(1.08-i*.20)*s,(0.88-i*.08)*s,(1.08-i*.20)*s,0,i*1.1,0)
    tagKind(m,'leafCard')
  }
}

function lamp(p,x,y,z,r=.22){
  const o=group(p,x,y,z,'lamp'); o.scale.setScalar(r/.22)
  pod(o,red,0,0,0,.225,.31,.225)
  gRod(o,light,0,0,0,.236,.135,.236)
  for(const i of [-2,-1,1,2])rod(o,0xe84b2a,0,.068*i,0,.232-.024*Math.abs(i),.017,.232-.024*Math.abs(i))
  for(const s of [-1,1])rod(o,ink,0,s*.292,0,.135,.061,.135)
  gRod(o,gold,0,-.387,0,.028,.153,.028)
}

function stoneLantern(p,x,y,z){
  const b=group(p,x,y,z,'lamp')
  box(b,stone,0,.10,0,.50,.20,.50)
  rod(b,stone,0,.54,0,.13,.70,.13)
  box(b,stone,0,.94,0,.42,.12,.42)
  gBox(b,light,0,1.14,0,.25,.26,.25)
  for(const s of [-1,1])for(const t of [-1,1])box(b,stone,s*.13,1.14,t*.13,.045,.26,.045)
  rBox(b,stone,0,1.35,0,.58,.14,.58)
  pod(b,stone,0,1.48,0,.11,.10,.11)
}

function torii(p,x,y,z,k=1,label='桜'){
  const b=group(p,x,y,z,'torii'); b.scale.setScalar(k)
  for(const s of [-1,1]){
    rod(b,red,s*1.58,1.92,0,.172,3.84,.172,s*.036)
    rod(b,ink,s*1.63,.30,0,.215,.60,.215)
    rod(b,stone,s*1.65,.09,0,.34,.18,.34)
    box(b,red,s*1.55,3.68,0,.56,.14,.60)
    lamp(b,2.16*s,2.44,0)
    rod(b,beam,2.16*s,2.84,0,.022,.42,.022)
  }
  box(b,red,0,3.10,0,4.88,.17,.19)
  box(b,red,0,3.85,0,5.08,.25,.42)
  rBox(b,ink,0,4.06,0,5.28,.20,.56)
  for(const s of [-1,1])rBox(b,ink,s*2.74,4.12,0,.64,.20,.56,s*.173)
  gBox(b,gold,0,3.50,.114,.48,.68,.15)
  box(b,ink,0,3.50,.206,.40,.60,.064)
  sign(b,label,0,3.50,.245,.36,.42,'#1e1d2b','#ffd882')
  line(b,0xd49a52,.038,[[-1.60,2.84,0],[0,2.48,0],[1.60,2.84,0]])
  for(let i=-2;i<=2;i++)box(b,paper,i*.42,2.32+i*i*.038,0,.095,.28,.034,.22)
}

function fence(p,x,y,z,n,angle=0){
  const b=group(p,x,y,z); b.rotation.y=angle
  for(let i=0;i<=n;i++){
    wBox(b,wood,i*.72,.35,0,.10,.70,.10)
    wBox(b,beam,i*.72,.68,0,.13,.046,.12)
  }
  for(const h of [.23,.52])wBox(b,wood,n*.36,h,0,n*.72,.082,.084)
}

function bridge(p,x,y,z,angle){
  const b=group(p,x,y,z,'bridge'); b.rotation.y=angle
  for(let i=-13;i<=13;i++){
    const h=.66*(1-(i/13)**2), t=i*.24
    wBox(b,i%2?0xbd783e:0xc8894e,t,h,0,.25,.20,2.85,-i*.035)
    for(const s of [-1,1]){
      for(const r of [-.16,.37,.71])box(b,red,t,h+r,s*1.32,.28,r<0?.32:.094,.12,-i*.035)
      if(!(i%3)){
        box(b,red,t,h+.38,s*1.32,.136,.96,.14)
        rod(b,ink,t,h+.90,s*1.32,.108,.096,.108)
        tagKind(pod(b,gold,t,h+.98,s*1.32,.072,.088,.072),'glow')
      }
    }
  }
}

function gable(p,y,w,d,c){
  for(const s of [-1,1]){
    rBox(p,c,0,y+.38,d*.25*s,w,.16,d*.58,0,s*.449)
    wBox(p,beam,0,y-.13,d*.49*s,w,.17,.14)
    for(let i=0;i<w/.175;i++){
      rRod(p,c,i*.175-w/2,y+.46,d*.25*s,.055,d*.58,.055,0,s*.449+pi/2)
    }
  }
  rBox(p,c,0,y+.92,0,w+.22,.20,.23)
}

function house(p,x,y,z,label='茶屋',a=0,tiles=roof){
  const b=group(p,x,y,z,'house'); b.rotation.y=a
  box(b,stone,0,.15,0,4.24,.30,3.16)
  box(b,paper,0,1.34,0,3.96,2.28,2.88)
  wBox(b,wood,0,.34,1.66,4.52,.22,1.06)
  for(const s of [-1,1]){
    wBox(b,wood,s*1.98,1.44,0,.14,2.48,2.94)
    gBox(b,light,s*1.99,1.38,0,.16,1.22,2.48)
    for(let i=-5;i<=5;i++)wBox(b,beam,s*2.05,1.46,i*.25,.085,1.68,.060)
    gBox(b,light,s*1.22,1.32,1.46,1.12,1.50,.14)
    for(let j=0;j<7;j++)wBox(b,beam,s*(.68+j*.176),1.31,1.56,.046,1.72,.054)
    for(const h of [.52,1.18,1.86,2.38])wBox(b,wood,0,h,1.58,3.98,.094,.090)
    for(const dx of [.58,1.88])wBox(b,beam,s*dx,1.50,1.62,.112,2.34,.15)
    lamp(b,s*1.86,1.66,1.98)
  }
  wBox(b,beam,0,1.22,1.48,1.16,1.84,.14)
  for(let j=-2;j<=2;j++)box(b,label==='パン'||label==='ラーメン'?red:0x274558,j*.248,1.70,1.70,.23,.52,.034)
  for(let j=0;j<3;j++)box(b,stone,0,.06+j*.116,2.60-j*.19,1.48,.13,.46)
  gable(b,2.50,4.76,4.06,tiles)
  rBox(b,tiles,0,2.32,1.86,4.56,.13,1.10,0,.278)
  sign(b,label,0,2.30,2.42,1.60,.50)
}

// Curated Japanese Courtyard Vignette: House + Stone Terrace + Aligned Fence + Lantern + Framing Tree!
function courtyardVignette(p,side,dPos,label,roofCol=roof,sakura=true){
  const y=altitude(dPos), z=-dPos
  const cx=pathX(dPos)+side*8.1
  const faceAng=-side*0.42
  house(p,cx,y,z,label,faceAng,roofCol)
  // Neat stepping stones connecting the front steps cleanly toward the village road
  for(let k=1;k<=3;k++){
    pebble(p,0xd5c4a8,cx-side*(2.1+k*1.05),y+.02,z+0.8+k*0.42,.48,.09,.36,k*.3)
  }
  // Single stone lantern flanking the entrance terrace cleanly (far from main trail!)
  stoneLantern(p,cx-side*2.6,y,z+2.2)
  // Neatly aligned wooden cedar fence behind/beside the courtyard (never floating!)
  fence(p,cx-side*1.2,y,z-3.2,5,side>0?0.12:-pi-0.12)
  // Framing sakura or maple tree tucked neatly at the rear corner of the yard
  tree(p,cx+side*2.8,y,z-2.6,1.18,!sakura)
  shrub(p,cx-side*2.5,y,z-2.4,.52,leaf)
}

function station(p,z,kind){
  const b=group(p,0,0,z,'station')
  const air=kind===2
  box(b,stone,0,.24,1.58,28,.48,1.95)
  gBox(b,gold,0,.49,.82,28,.02,.14)
  for(let i=-8;i<=8;i+=4){
    if(i!==0)for(const a of [-1,1])wBox(b,kind?ink:wood,i+a*.46,1.62,2.24,.13,2.38,.15)
    gBox(b,light,i,2.76,1.72,1.38,.07,.22)
  }
  if(!kind)gable(b,2.96,19,3.62,roof)
  else if(air){
    for(const side of [-1,1]){
      rBox(b,0x7490a0,side*7.5,3.02,1.42,7.6,.30,2.64)
      box(b,0x497084,side*7.5,1.66,1.98,7.3,2.42,.10)
    }
    box(b,ink,0,2.92,2.28,7.4,.08,.12)
  }else rBox(b,0x6b8291,0,3.02,1.42,22,.30,2.64)
  sign(b,['桜駅','春風駅','国際空港'][kind],0,2.52,2.60,2.66,.68,'#1b3b3d','#fff8df')
  for(let i=0;i<4;i++)box(b,stone,0,.07+i*.11,3.34-i*.22,3.2,.15,.38)
  if(air){
    box(b,0x8aa2aa,0,.01,-1.1,38,.08,4.0)
    for(let i=-9;i<=9;i++)box(b,paper,i*2,.06,-2.35,1,.04,.14)
    rod(b,stone,7.2,2.26,-3.2,.38,4.52,.38)
    rod(b,0x3f697f,7.2,4.60,-3.2,.94,.96,.94)
    gBox(b,light,7.2,4.60,-2.3,1.1,.36,.12)
    rod(b,paper,7.2,5.16,-3.2,1.06,.20,1.06)
  }else{
    for(const s of [-1,1])box(b,ink,0,.14,s*.44,44,.13,.094)
    for(let j=-50;j<=50;j++)wBox(b,wood,j*.42,.07,0,.136,.13,1.36)
    if(kind){
      box(b,stone,0,-.29,0,46,.62,1.82)
      for(let j=-5;j<=5;j++){
        box(b,stone,j*4.2,-1.65,0,.58,3.08,1.28)
        box(b,ink,j*4.2,1.62,-.92,.076,3.30,.08)
      }
      box(b,ink,0,3.28,-.92,46,.05,.08)
    }
  }
}

function street(p,x,z,side,metro,baseY=2.6){
  const b=group(p,x,baseY,z,'lamp')
  rod(b,ink,0,1.24,0,.058,2.48,.058)
  rod(b,roof,0,.24,0,.124,.48,.124)
  box(b,ink,side*.26,2.44,0,.62,.066,.096)
  rBox(b,roof,side*.49,2.30,0,.38,.23,.30)
  gBox(b,light,side*.49,2.16,0,.34,.11,.26)
  if(metro){
    box(b,ink,0,1.68,0,.34,.82,.26)
    for(let i=0;i<3;i++)tagKind(pod(b,[0x32d684,light,red][i],0,1.45+i*.23,.132,.094,.094,.046),'glow')
  }else{
    sign(b,'駅',0,1.72,0,.44,.48,'#1d5e4e','#fffbe4')
  }
  for(let j=0;j<2;j++){
    box(b,stone,0,.14,.76+j*.88,.50,.28,.82)
    shrub(b,0,.28,.76+j*.88,.24,leaf)
  }
}

function tower(p,x,y,z,h){
  const b=group(p,x,y,z,'house')
  const col=[0x586d84,0x8c8d90,0x40546a][Math.floor(rand()*3)]
  box(b,col,0,h/2,0,4.1,h,3.6)
  for(let j=0;j<h-1;j++){
    for(let i=-2;i<=2;i++){
      const litF=rand()<.52, litS=rand()<.48
      if(litF)gBox(b,light,i*.72,.64+j,1.82,.52,.60,.064)
      else rBox(b,0x25374a,i*.72,.64+j,1.82,.52,.60,.064)
      if(litS)gBox(b,light,0,.64+j,i*.66,4.14,.60,.44)
      else rBox(b,0x25374a,0,.64+j,i*.66,4.14,.60,.44)
    }
    box(b,ink,0,j+.06,0,4.16,.11,3.66)
  }
  rBox(b,0x768592,.56,h+.36,0,1.64,.72,1.86)
}

function school(p,x,z){
  const b=group(p,x,0,z,'house')
  for(const s of [-1,1]){
    box(b,0xb05c3e,2.2*s,1.94,0,4.4,3.88,3.2)
    for(let j=0;j<2;j++)for(let i=1;i<=4;i++){
      box(b,paper,s*(i*.82+.46),1.08+j*1.72,1.62,.68,1.16,.12)
      rBox(b,0x3a566d,s*(i*.82+.46),1.08+j*1.72,1.69,.56,1.04,.04)
    }
  }
  gable(b,3.98,9.2,3.96,0x913524)
  box(b,paper,0,2.90,.68,2.04,5.80,2.48)
  gable(b,5.82,2.70,3.34,0x913524)
  rod(b,ink,0,4.62,1.96,.76,.12,.76,0,pi/2)
  gRod(b,paper,0,4.62,2.03,.66,.044,.66,0,pi/2)
  box(b,ink,.16,4.70,2.07,.38,.07,.03,.43)
  box(b,ink,0,4.38,2.07,.07,.48,.03)
  sign(b,'春風学園',0,2.86,2.02,1.76,.50)
  wBox(b,wood,0,1.14,2.02,1.50,2.28,.22)
}

function paddy(p,x,z,y0=0){
  const waterMat=createWaterMaterial()
  for(let j=0;j<3;j++){
    const y=y0+.18+j*.30, Z=z-j*2.25
    box(p,leaf,x,y0+(y-y0)/2,Z,6.4,y-y0,2.25)
    const wm=shape(p,'box',waterMat,x,y,Z,6.0,.05,1.92)
    wm.castShadow=false; wm.userData.continuous=true
    for(let k=0;k<10;k++)for(let m=-1;m<=1;m++)shape(p,'grass',grassHi,x-2.4+k*.52,y+.02,Z+m*.54,.22,.28,.22)
  }
}

// Smooth Ghibli Layered Distant Mountains (NO faceted rocks!)
function mountains(p,zCenter=-24){
  for(let j=0;j<3;j++)for(let i=-7;i<=7;i++){
    const h=5.5+rand()*5.0+j*3.6
    shape(p,'hill',[0x4b8770,0x5a8596,0x7d9db5][j],i*8.2,-2.6,zCenter-j*10.5,9.2,h,9.2,0,0,i+j)
  }
}

function water(p,x,y,z,w,d){
  const mat=createWaterMaterial()
  const m=shape(p,'box',mat,x,y-.12,z,w,.24,d)
  m.castShadow=false; m.userData.continuous=true
  return m
}

function addSunbeams(p,from,to){
  const mat=createSunbeamMaterial()
  const geo=new T.PlaneGeometry(5.5,18)
  for(let d=from+12;d<to-8;d+=34){
    const m=new T.Mesh(geo,mat)
    m.position.set(pathX(d)+(d%68<34?-6.5:6.5),altitude(d)+7.5,-d)
    m.rotation.set(0.08,0.22,-0.34)
    m.userData.continuous=true; m.userData.depth=d
    m.castShadow=false; m.receiveShadow=false
    p.add(m)
  }
}

export function fish(p,x,y,z){
  const actors=[]
  for(let i=0;i<5;i++){
    const b=group(p,x,y,z)
    pod(b,i%2?paper:0xf55c1e,0,0,0,.22,.068,.086)
    pod(b,i%2?red:paper,.084,.044,0,.072,.038,.068)
    pod(b,red,-.21,0,0,.08,.024,.094)
    actors.push(t=>{
      const a=t*.44+i*1.34
      b.position.set(x+Math.sin(a)*1.55,y,z+.72*Math.cos(a))
      b.rotation.y=a+.14*Math.sin(t*7+i)
    })
  }
  return t=>actors.forEach(f=>f(t))
}

// =========================================================================
// 3D CHECKPOINT MONUMENTS: KOBAN CHEST, MAJOR EXAM TORII GATE, UNIT SIGNPOST
// =========================================================================
export function buildKobanChest3D(state='locked'){
  const root=new T.Group()
  const {woodMap,woodBump,clayBump}=getTextures()
  const stoneMat=new T.MeshStandardMaterial({color:0x958e82,roughness:0.86,bumpMap:clayBump,bumpScale:0.02})
  const woodMat=new T.MeshStandardMaterial({color:state==='done'?0x5c4230:0x73361e,map:woodMap,bumpMap:woodBump,bumpScale:0.025,roughness:0.65})
  const goldMat=new T.MeshStandardMaterial({color:state==='locked'?0x98a4b2:0xffbe32,roughness:0.20,metalness:0.84})
  const glowMat=new T.MeshBasicMaterial({color:new T.Color(0xffd24c).multiplyScalar(1.8),toneMapped:false})

  const base=new T.Mesh(new T.CylinderGeometry(0.92,1.06,0.26,12),stoneMat)
  base.position.y=0.13; base.castShadow=base.receiveShadow=true; root.add(base)

  const chest=new T.Group(); chest.position.y=0.26; root.add(chest)
  const body=new T.Mesh(new T.BoxGeometry(1.16,0.60,0.80),woodMat)
  body.position.y=0.30; body.castShadow=body.receiveShadow=true; chest.add(body)
  for(const sx of [-0.45,0.45]){
    const strap=new T.Mesh(new T.BoxGeometry(0.11,0.63,0.84),goldMat)
    strap.position.set(sx,0.30,0); strap.castShadow=true; chest.add(strap)
  }
  const lock=new T.Mesh(new T.BoxGeometry(0.22,0.24,0.08),goldMat)
  lock.position.set(0,0.40,0.42); chest.add(lock)

  const lidPivot=new T.Group(); lidPivot.position.set(0,0.60,-0.39); chest.add(lidPivot)
  const lid=new T.Mesh(new T.BoxGeometry(1.20,0.21,0.84),woodMat)
  lid.position.set(0,0.105,0.39); lid.castShadow=true; lidPivot.add(lid)
  for(const sx of [-0.45,0.45]){
    const lStrap=new T.Mesh(new T.BoxGeometry(0.12,0.24,0.86),goldMat)
    lStrap.position.set(sx,0.105,0.39); lidPivot.add(lStrap)
  }
  if(state==='active'||state==='ready'){
    lidPivot.rotation.x=-0.34
    const innerGlow=new T.Mesh(new T.BoxGeometry(0.94,0.12,0.60),glowMat)
    innerGlow.position.set(0,0.58,0); chest.add(innerGlow)
    const coin=new T.Mesh(new T.CylinderGeometry(0.26,0.26,0.06,20),glowMat)
    coin.scale.set(0.75,1,1.15); coin.rotation.x=pi/2; coin.position.set(0,1.40,0)
    chest.add(coin); root.userData.coin=coin
  }else if(state==='done'){
    lidPivot.rotation.x=-0.95
  }
  return root
}

export function buildExamGate3D(label='試',state='locked'){
  const root=new T.Group()
  const isGold=state==='done'||state==='active'||state==='ready'
  const pillarCol=state==='done'?0x1a8754:isGold?0xd43022:0x586b82
  const roofCol=0x212c3c
  const {woodBump,roofBump}=getTextures()
  const pMat=new T.MeshStandardMaterial({color:pillarCol,roughness:0.60,bumpMap:woodBump,bumpScale:0.018})
  const rMat=new T.MeshStandardMaterial({color:roofCol,roughness:0.35,metalness:0.15,bumpMap:roofBump,bumpScale:0.028})
  const goldMat=new T.MeshStandardMaterial({color:isGold?0xffbe32:0x9aa9bb,roughness:0.22,metalness:0.80})
  const glowMat=new T.MeshBasicMaterial({color:new T.Color(isGold?0xffc65c:0x98b2d0).multiplyScalar(isGold?1.85:1.0),toneMapped:false})

  for(const s of [-1,1]){
    const col=new T.Mesh(new T.CylinderGeometry(0.14,0.16,2.95,16),pMat)
    col.position.set(s*1.36,1.47,0); col.castShadow=col.receiveShadow=true; root.add(col)
    const sock=new T.Mesh(new T.CylinderGeometry(0.20,0.22,0.44,16),rMat)
    sock.position.set(s*1.36,0.22,0); root.add(sock)
    const lnt=new T.Mesh(new T.SphereGeometry(0.19,14,12),glowMat)
    lnt.scale.set(1,1.3,1); lnt.position.set(s*1.76,2.14,0); root.add(lnt)
  }
  const nuki=new T.Mesh(new T.BoxGeometry(3.60,0.16,0.18),pMat)
  nuki.position.set(0,2.44,0); nuki.castShadow=true; root.add(nuki)
  const kasagi=new T.Mesh(new T.BoxGeometry(4.12,0.22,0.44),rMat)
  kasagi.position.set(0,3.02,0); kasagi.castShadow=true; root.add(kasagi)
  const frame=new T.Mesh(new T.BoxGeometry(0.70,0.76,0.14),goldMat)
  frame.position.set(0,2.68,0.08); root.add(frame)
  const tex=makeSignpostTexture(label,'UJIAN')
  const plaque=new T.Mesh(new T.BoxGeometry(0.60,0.64,0.04),new T.MeshStandardMaterial({map:tex,roughness:0.5}))
  plaque.position.set(0,2.68,0.16); root.add(plaque)
  return root
}

export function buildUnitSignpost3D(line1,line2=''){
  const root=new T.Group()
  const {woodMap,woodBump,roofBump}=getTextures()
  const wMat=new T.MeshStandardMaterial({color:0x6d3f26,map:woodMap,bumpMap:woodBump,bumpScale:0.025,roughness:0.76})
  const rMat=new T.MeshStandardMaterial({color:0x2b3c4e,roughness:0.38,bumpMap:roofBump,bumpScale:0.02})
  const post=new T.Mesh(new T.BoxGeometry(0.15,2.05,0.15),wMat)
  post.position.set(0,1.02,-0.12); post.castShadow=true; root.add(post)
  const board=new T.Mesh(new T.BoxGeometry(1.74,0.76,0.11),wMat)
  board.position.set(0,1.58,0); board.castShadow=true; root.add(board)
  const face=new T.Mesh(new T.PlaneGeometry(1.62,0.66),new T.MeshStandardMaterial({map:makeSignpostTexture(line1,line2),roughness:0.65}))
  face.position.set(0,1.58,0.064); root.add(face)
  const cap=new T.Mesh(new T.BoxGeometry(1.98,0.12,0.50),rMat)
  cap.position.set(0,2.02,-0.02); cap.castShadow=true; root.add(cap)
  return root
}

// =========================================================================
// WELCOME GARDEN SCENE (3D Koro Garden with True Alpha-Cutout Sakura Trees!)
// =========================================================================
export function gardenView(p){
  const {grassMap}=getTextures()
  mountains(p,-24)
  const gMat=new T.MeshStandardMaterial({color:grass,map:grassMap,roughness:.92})
  const g1=shape(p,'box',gMat,0,-1.25,0,76,1,64); g1.userData.continuous=true; g1.userData.ground=true
  water(p,0,-.46,-3,40,7.4)
  const g2=shape(p,'box',gMat,0,-.62,3.8,34,1.14,8.6); g2.userData.continuous=true; g2.userData.ground=true
  const g3=shape(p,'box',gMat,0,-.74,-12.0,48,1.29,12.4); g3.userData.continuous=true; g3.userData.ground=true
  bridge(p,-.72,-.05,-3,.36)
  for(let i=-16;i<17;i++){
    const x=i*.65
    pebble(p,stone,x,-.31,-.43+rand()*.28,.48,.28,.44)
    pebble(p,stone,x,-.32,-5.95+rand()*.28,.58,.38,.42)
    if(i%5===0)shrub(p,x,.01,-6.0,.52)
  }
  torii(p,6.4,-.08,-6.7,.88,'桜')
  house(p,.75,-.07,-9.2,'茶屋',.16)
  house(p,-5.2,-.06,-8.2,'和菓子',-.26,0x8a3828)
  stoneLantern(p,3.35,-.04,-1.0)
  for(let i=0;i<18;i++)fir(p,rand()*34-16,-.13,-13-rand()*6,.78+rand()*.68)
  tree(p,3.8,-.06,-9.8,1.18,false); tree(p,-2.4,-.08,-7.2,1.28,false)
  tree(p,8.4,0,-8.1,1.46,false); tree(p,6.2,0,-1.4,1.48,false); tree(p,-5.2,0,-1.5,1.45,false)
  fence(p,3.1,-.01,-.38,5,-.41)
  for(let j=-1;j<=8;j++)pebble(p,j%2?0xd0bc9c:0xdfd0b4,1.46+Math.sin(j*1.6)*.22,-.07,j*.68+1,1.18,.11,.62,j*.02)
  grassPatch(p,0.1,.01,0.8,5,1.5); grassPatch(p,3.2,.01,0.9,5,1.4); grassPatch(p,2.2,.01,2.2,5,1.8)
  const bm=new T.Mesh(new T.PlaneGeometry(7,16),createSunbeamMaterial())
  bm.position.set(1.2,6.5,-5.5); bm.rotation.set(0.08,0.12,-0.32); bm.userData.continuous=true
  p.add(bm)
}

// =========================================================================
// SPACIOUS BUILD 25.0 DIMENSIONS (~4.8m–6.2m Clean Spacing!)
// =========================================================================
export const start=[0,290,582,704], end=[285,575,698,796]
export const altitude=d=>Math.max(0,Math.min(2.6,(d-274)*.13))
export const pathX=d=>2.05*Math.sin(d*.13)+.48*Math.sin(d*.29)
export const pathY=d=>{
  const b1=Math.abs(d-52)<3.4?.66*(1-((d-52)/3.4)**2)+.10:0
  const b2=Math.abs(d-162)<3.4?.62*(1-((d-162)/3.4)**2)+.10:0
  return altitude(d)+Math.max(b1,b2)
}

function buildContinuousStrip(p,from,to,halfW,yOff,mat,isRoad=false,skipRiver=false){
  const verts=[], uvs=[], faces=[]
  const widthAt=d=>isRoad?(1.75+.06*Math.sin(d*.9)):halfW
  const stepZ=0.6
  let row=0
  for(let d=from;d<=to+0.001;d+=stepZ){
    const river=skipRiver&&(Math.abs(d-52)<2.8||Math.abs(d-162)<2.7)
    if(river){row=0;continue}
    const cx=isRoad?pathX(d):0
    const w=widthAt(d)
    const y=altitude(d)+yOff
    const k=verts.length/3
    verts.push(cx-w,y,-d, cx+w,y,-d)
    uvs.push(0,d/(isRoad?5.0:9.0), isRoad?1:6,d/(isRoad?5.0:9.0))
    if(row>0)faces.push(k-2,k-1,k, k,k-1,k+1)
    row++
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  const m=shape(p,g,mat,0,0,0)
  m.castShadow=false; m.receiveShadow=true
  m.userData.continuous=true
  return m
}

export function district(p,i){
  const {grassMap,trailMap,trailBump,cityMap}=getTextures()
  const a=start[i], endD=end[i], city=i>=2, base=altitude(a)
  const from=i===0?-16:i===1?a-4:a-6, to=i===0?endD+4:endD+8

  // Silky Painterly Meadow Ground (NO noisy bump speckle!)
  const groundMat=new T.MeshStandardMaterial({
    color:city?0xc0c5bd:grass,
    map:city?cityMap:grassMap,
    roughness:.92
  })
  const gMesh=buildContinuousStrip(p,from,to,36,0,groundMat,false,i===0)
  if(!city)gMesh.userData.ground=true
  for(let j=from;j<to;j+=3){
    const h=altitude(j+1.5)
    box(p,city?0x6c7270:0x594734,0,h-2.15,-j-1.5,72,3.4,3.06)
  }

  // Organic Japanese Country Dirt & Stepping-Stone Trail / City Promenade
  const roadMat=new T.MeshStandardMaterial({
    color:city?0xeae4d6:0xf7ebd6,
    map:city?cityMap:trailMap,
    bumpMap:city?null:trailBump,
    bumpScale:.018,
    roughness:.88
  })
  buildContinuousStrip(p,from,i===0?endD+4:endD-1.8,1.75,.065,roadMat,true,i===0)

  // Clean, light roadside margin details (never cluttered!)
  for(let j=from;j<to;j+=2.2){
    const h=altitude(j), river=!i&&(Math.abs(j-52)<3.4||Math.abs(j-162)<3.4)
    if(city)for(const s of [-1,1])box(p,0x4c5664,s*5.0,h+.01,-j,3.2,.04,2.24)
    if(!river&&!city&&(i===0||j<endD-3)){
      const x=pathX(j)
      for(const s of [-1,1]){
        if(rand()<.42)pebble(p,0xc8baa0,x+1.96*s,h+.03,-j,.16,.07,.22,j*.12)
        if(rand()<.52)grassPatch(p,x+2.45*s,h,-j,3,.9)
      }
    }
  }

  // Clean Architectural Framing Border: Smooth Rolling Valley Hills + Alpha-Cutout Forest Line!
  for(const s of [-1,1]){
    for(let j=from;j<to;j+=7.5){
      const h=altitude(j)
      if(!city){
        // Smooth rolling emerald valley hills in outer distance (ZERO faceted blocks!)
        shape(p,'hill',leaf,s*(19.5+rand()*2.5),h-1.6,-j,7.5,3.8+rand()*3.0,7.5,0,0,j)
        fir(p,s*(14.2+rand()*2.2),h,-j,.95+rand()*.75)
        if((!i&&(Math.abs(j-52)<5.5||Math.abs(j-162)<5.5))||(i&&j>endD-6))continue
        // Curated spacing of alpha-cutout sakura & lush green trees along outer meadow (x = ±10..12m, plenty of breathing room!)
        if(rand()<.68)tree(p,s*(10.6+rand()*1.8),h,-j,1.05+rand()*.42,rand()<.42)
      }else if(j<endD-8&&j>a-2){
        if(Math.round((j-from)/7.5)%2===0)tower(p,13.6*s,h,-j,i===2?3.8+rand()*3.2:7.5+rand()*7.0)
        if(rand()<.55)tree(p,7.8*s,h,-j,.85,true)
        if(Math.round((j-from)/7.5)%2===0){
          for(let k=0;k<7;k++)box(p,paper,s*(3.55+k*.42),h+.03,-j,.21,.02,1.34)
          box(p,paper,5.0*s,h+.032,-j-2.5,.07,.02,1.95)
        }
      }
    }
  }

  addSunbeams(p,from,to)

  // =====================================================================
  // ZONE 0: DESA SAKURA (Hiragana · d = 0 .. 285) — Curated Clean Vignettes!
  // =====================================================================
  if(i===0){
    // Scenic River Crossing #1 & #2 with wide open banks & arched red Taiko bridges
    water(p,0,-.28,-52,46,6.0); bridge(p,pathX(52),0,-52,pi/2)
    water(p,0,-.28,-162,46,5.8); bridge(p,pathX(162),0,-162,pi/2)
    for(const rz of [-52,-162]){
      for(const s of [-1,1])for(let j=-16;j<=16;j++){
        if(Math.abs(j*.80-pathX(-rz))<2.0)continue
        pebble(p,stone,j*.80,-.15,rz+s*2.92,.56,.26,.46,0,0,j*.7)
      }
    }
    // Curated Village Courtyards (set back cleanly with open meadow lawns in between!)
    courtyardVignette(p,1,12,'茶屋',roof,true)
    tree(p,pathX(4)-7.6,0,-4,1.32,false)
    paddy(p,-9.6,-26.0); paddy(p,9.8,-72.0); paddy(p,-9.8,-182.0); paddy(p,9.8,-238.0)
    courtyardVignette(p,-1,84,'旅館',roof,true)
    // Iconic Mid-Valley Sakura Shrine Torii
    torii(p,pathX(112),.08,-112,.96,'桜')
    courtyardVignette(p,1,132,'茶道',roof,false)
    // Calm Zen Bamboo Grove (d = 98..122, left hillside)
    for(let j=0;j<38;j++){
      const x=-6.4-rand()*5.2, z=-98-rand()*24, h=2.9+rand()*2.6
      rod(p,leaf,x,h/2,z,.074,h,.074)
      for(let k=1;k<5;k++)shape(p,'grass',grassHi,x+(k%2?.14:-.14),h*k/5,z,.24,.28,.24)
    }
    courtyardVignette(p,1,196,'和菓子',0x8c3525,true)
    courtyardVignette(p,-1,226,'神社',roof,true)
    courtyardVignette(p,1,256,'茶屋',roof,true)
    torii(p,pathX(278),altitude(278)+.08,-278,.94,'坂')
  }
  // =====================================================================
  // ZONE 1: BUKIT KAFE & PASAR DESA (Katakana · d = 290 .. 575)
  // =====================================================================
  else if(i===1){
    courtyardVignette(p,-1,304,'カフェ',wood,true)
    // Cleanly spaced wooden village cafe lanterns along hillside promenade
    for(let j=0;j<14;j++){
      const side=j%2?-1:1, z=-300-j*19.0, x=pathX(-z)+side*3.25, h=altitude(-z)
      wBox(p,wood,x,h+.92,z,.11,1.84,.12)
      wBox(p,wood,x-side*.20,h+1.84,z,.60,.09,.13)
      lamp(p,x-side*.38,h+1.52,z,.21)
      if(j%2===0){
        wBox(p,wood,x,h+.44,z+.62,.84,.88,.12)
        sign(p,['カフェ','パン','花屋','珈琲','雑貨','市場'][Math.floor(j/2)%6],x,h+.54,z+.72,.78,.42,'#2c4e3f','#fff6cf')
      }
    }
    courtyardVignette(p,1,338,'パン',0xa83e28,true)
    courtyardVignette(p,-1,376,'ポスト',roof,false)
    // Iconic Red Japanese Postbox 〒 beside the Post Office courtyard
    rod(p,red,pathX(370)-3.6,3.30,-370,.34,1.42,.34)
    rod(p,red,pathX(370)-3.6,4.02,-370,.40,.18,.40)
    sign(p,'〒',pathX(370)-3.6,3.66,-369.65,.42,.36,'#c52b22','#ffffff')
    courtyardVignette(p,1,422,'花屋',0x3d6647,true)
    courtyardVignette(p,-1,464,'珈琲',wood,false)
    courtyardVignette(p,1,502,'雑貨',0x3e5b6e,true)
    courtyardVignette(p,-1,540,'パン',0xa83e28,true)
  }
  // =====================================================================
  // ZONE 2 & 3: KOTA HARUKAZE (d = 582..698) & METROPOLIS + AIRPORT (d = 704..796)
  // =====================================================================
  else{
    const cityGroup=group(p,0,base,0)
    for(let j=0;j<10;j++){
      const side=j%2?1:-1
      street(p,side*3.55,-a-j*10.8-3.5,side,i===3,base)
    }
    if(i===2){
      school(cityGroup,-9.2,-600)
      const pondWater=water(cityGroup,9.8,.06,-592,5.0,4.2)
      pondWater.scale.set(5.0,.12,4.2)
      for(let j=0;j<24;j++)pebble(cityGroup,stone,9.8+2.6*Math.cos(j*.27),0,-592+2.2*Math.sin(j*.27),.42,.20,.42)
      for(let j=0;j<6;j++)house(cityGroup,(j%2?1:-1)*8.8,0,-614-j*12.5,['コンビニ','ラーメン','パン','本屋','カフェ','花屋'][j],j%2?-.52:.50,j%2?0x8c3024:roof)
    }else{
      for(let j=0;j<7;j++)for(const s of [-1,1])tower(cityGroup,s*9.0,0,-a-j*12.2,4+rand()*6.8)
      for(const s of [-1,1])box(cityGroup,0x49505e,s*4.8,.05,-736,16,.095,2.5,0,0,s*.76)
      for(const s of [-1,1])for(let j=-5;j<=5;j++)box(cityGroup,paper,s*(4.8+.30*j),.11,-736+.30*j,.21,.03,1.8,0,0,s*.76)
      for(let j=0;j<9;j++)rod(cityGroup,stone,-6.4,1.95,-714-j*6.2,.24,3.9,.24)
      box(cityGroup,0x859098,-6.4,3.95,-738,1.46,.34,54)
      for(let j=0;j<4;j++){
        box(cityGroup,0x829ea8,8.4,1.46,-768-j*3.2,5.4,2.92,2.85)
        rBox(cityGroup,paper,8.4,2.98,-768-j*3.2,6.0,.34,2.95)
      }
      sign(cityGroup,'国際空港',8.4,2.68,-766.5,3.2,.82,'#264566','#ffffff')
    }
  }
  if(i>0)station(group(p,0,base,0),-endD,i-1)
}

// =========================================================================
// SEPARATED ALPHA-CUTOUT BOTANICAL & PBR INSTANCING BATCHER
// =========================================================================
export function batch(p,spatial=false){
  const {sakuraCardMap,leafCardMap,woodMap,woodBump,roofBump,clayBump}=getTextures()
  p.updateMatrixWorld(true)
  const buckets=new Map()
  const mats={
    arch:new T.MeshStandardMaterial({roughness:.84,metalness:.03,bumpMap:clayBump,bumpScale:.018}),
    wood:new T.MeshStandardMaterial({roughness:.76,metalness:.02,map:woodMap,bumpMap:woodBump,bumpScale:.024}),
    roof:new T.MeshStandardMaterial({roughness:.36,metalness:.14,bumpMap:roofBump,bumpScale:.032}),
    sakuraCard:new T.MeshStandardMaterial({map:sakuraCardMap,alphaTest:0.42,side:T.DoubleSide,roughness:0.78,metalness:0.0}),
    leafCard:new T.MeshStandardMaterial({map:leafCardMap,alphaTest:0.42,side:T.DoubleSide,roughness:0.80,metalness:0.0}),
    foliageSolid:new T.MeshStandardMaterial({roughness:0.82,metalness:0.0,side:T.DoubleSide}),
    glow:new T.MeshBasicMaterial({toneMapped:false})
  }
  const grounds=[]

  p.traverse(o=>{
    if(o.isMesh&&o.userData.ground)grounds.push(o)
    if(!o.isMesh||o.material.map||o.userData.continuous)return
    const kind=o.userData.matKind||(o.userData.foliageCard?'leafCard':o.userData.foliageSolid?'foliageSolid':'arch')
    const k=kind+':'+o.geometry.id+':'+(spatial?Math.floor(o.matrixWorld.elements[14]/16):0)
    if(!buckets.has(k))buckets.set(k,{kind,list:[]})
    buckets.get(k).list.push(o)
  })

  const sets=[]
  for(const {kind,list} of buckets.values()){
    const g=list[0].geometry
    const inst=new T.InstancedMesh(g,mats[kind],list.length), tags=[]
    const colors=list.map((o,j)=>{
      inst.setMatrixAt(j,o.matrixWorld)
      let h=o.parent
      while(h&&!h.name)h=h.parent
      tags[j]=h?.name
      o.removeFromParent()
      return o.material.color.getHex()
    })
    inst.userData.tags=tags
    if(spatial)inst.userData.depth=-list[0].matrixWorld.elements[14]
    inst.castShadow=kind!=='glow'&&kind!=='foliageSolid'
    inst.receiveShadow=kind!=='glow'
    p.add(inst); sets.push({inst,colors,kind})
  }
  function prune(o){for(const c of [...o.children]){prune(c);if(!c.isMesh&&!c.children.length)c.removeFromParent()}}
  prune(p)
  return (season,night)=>{
    const col=new T.Color()
    grounds.forEach(gm=>gm.material.color.setHex(seasons[season][4]))
    for(const {inst,colors,kind} of sets){
      colors.forEach((c,j)=>{
        const n=seasons[0].indexOf(c)
        col.setHex(n<0?c:seasons[season][n])
        if(kind==='glow')col.multiplyScalar(night?2.45:1.38)
        inst.setColorAt(j,col)
      })
      inst.instanceColor.needsUpdate=true
    }
  }
}

export function departure(groupRoot,i){
  const p=group(groupRoot,0,2.6,-end[i])
  station(p,0,i-1)
  box(p,i===1?grass:stone,4,i===2?-3.68:-.59,0,82,1.12,56)
  if(i===2)box(p,stone,0,-.75,1.58,28,1.51,1.86)
  for(let j=-4;j<9;j++){
    if(i===1){
      fir(p,j*4.2,0,-6.2,1.05+rand()*.45)
      tree(p,j*4.4+2.1,0,-9.0,1.25,false)
      shape(p,'hill',leaf,j*4.8,-2,-15,7.2,6.2+rand()*3.5,7.2)
    }else if(i===2)tower(p,j*5.0,-3,-6.5-rand()*5,4.5+rand()*6.5)
    else{
      box(p,0x7690a0,j*5.0,1.62,-8.4,4.9,3.24,3.85)
      gBox(p,light,j*5.0,1.68,-6.42,4.8,.96,.09)
      rBox(p,paper,j*5.0,3.30,-8.4,5.0,.18,4.1)
    }
  }
  box(p,i===3?0x7e8d98:stone,14,.023,0,26,.05,2.1)
  if(i!==3)for(const s of [-1,1])box(p,ink,19,.14,s*.44,16,.13,.094)
}
