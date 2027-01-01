import * as T from './vendor/three.module.min.js'

// Build Zelda BotW / Ghibli-style Normal-Transferred Alpha-Cutout Foliage Crown!
// Uses overlapping gently cupped leaf-sprig cards whose normals point radially outward from the canopy center:
// silky-smooth sunlit cloud shading + real crisp individual leaves & notched sakura petals along every edge!
function buildFoliageCrown(cardCount=22,rad=0.92,yScale=0.72,cardSize=1.42,seed=17){
  let s=seed>>>0
  const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  const positions=[], normals=[], uvs=[], indices=[]
  const tmp=new T.Vector3(), nrm=new T.Vector3(), quat=new T.Quaternion()
  const up=new T.Vector3(0,1,0), fwd=new T.Vector3(0,0,1), euler=new T.Euler()
  const golden=Math.PI*(3-Math.sqrt(5))
  let vi=0

  for(let i=0;i<cardCount;i++){
    const t=(i+0.5)/cardCount
    const y=(1-2*t)*rad*yScale
    const ringR=Math.sqrt(Math.max(0.04,1-(1-2*t)*(1-2*t)))*rad*(0.62+0.42*r())
    const theta=i*golden+r()*0.5
    const cx=Math.cos(theta)*ringR
    const cz=Math.sin(theta)*ringR
    const cy=y+(y<0?0.12*rad:0)

    // Orient card facing outward + slight artistic tilt for volumetric 3D fullness from every angle
    const dir=new T.Vector3(cx,cy+0.15,cz).normalize()
    quat.setFromUnitVectors(fwd,dir)
    euler.set((r()-.5)*0.55,(r()-.5)*0.55,r()*Math.PI*2)
    quat.multiply(new T.Quaternion().setFromEuler(euler))

    const hs=cardSize*(0.42+0.16*r())
    const cup=hs*0.24
    // 5-vertex gently cupped leaf card (4 outer corners + raised center -> 4 crisp triangles)
    const localPts=[
      [-hs,-hs,-cup, 0,0],
      [ hs,-hs,-cup, 1,0],
      [ hs, hs,-cup, 1,1],
      [-hs, hs,-cup, 0,1],
      [  0,  0, cup, 0.5,0.5]
    ]
    for(const [lx,ly,lz,u,v] of localPts){
      tmp.set(lx,ly,lz).applyQuaternion(quat).add(new T.Vector3(cx,cy,cz))
      positions.push(tmp.x,tmp.y,tmp.z)
      // Radial Ghibli canopy normal transfer: eliminates flat-card lighting seams!
      nrm.set(tmp.x,tmp.y+0.38*rad,tmp.z).normalize()
      normals.push(nrm.x,nrm.y,nrm.z)
      uvs.push(u,v)
    }
    indices.push(
      vi,vi+1,vi+4,
      vi+1,vi+2,vi+4,
      vi+2,vi+3,vi+4,
      vi+3,vi,vi+4
    )
    vi+=5
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setIndex(indices)
  return g
}

// Build graceful fine curved grass blades tuft
function buildGrassTuft(){
  const positions=[],normals=[],uvs=[],indices=[]
  const blades=6
  let vi=0
  for(let b=0;b<blades;b++){
    const ang=(b/blades)*Math.PI*2+(b%2?0.24:0)
    const lean=0.28+(b%3)*0.12
    const h=0.68+(b%3)*0.22
    const w=0.095
    const ca=Math.cos(ang),sa=Math.sin(ang)
    const px=-sa*w,pz=ca*w
    const ox=ca*0.08,oz=sa*0.08
    const pts=[
      [ox-px,0,oz-pz],[ox+px,0,oz+pz],
      [ox+ca*lean*0.44-px*0.60,h*0.52,oz+sa*lean*0.44-pz*0.60],
      [ox+ca*lean*0.44+px*0.60,h*0.52,oz+sa*lean*0.44+pz*0.60],
      [ox+ca*lean,h,oz+sa*lean]
    ]
    pts.forEach((p,k)=>{
      positions.push(p[0],p[1],p[2])
      normals.push(ca*0.25,0.95,sa*0.25)
      uvs.push(k%2,k<2?0:k<4?0.5:1)
    })
    indices.push(vi,vi+1,vi+2, vi+2,vi+1,vi+3, vi+2,vi+3,vi+4)
    indices.push(vi+2,vi+1,vi, vi+3,vi+1,vi+2, vi+4,vi+3,vi+2)
    vi+=5
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Crisp 5-petal wildflower / sakura blossom
function buildBlossom(){
  const positions=[],indices=[]
  let vi=0
  for(let p=0;p<5;p++){
    const a=(p/5)*Math.PI*2
    const ca=Math.cos(a),sa=Math.sin(a)
    const px=-sa*0.45,pz=ca*0.45
    positions.push(0,0.06,0, ca*0.55-px,0.14,sa*0.55-pz, ca*1.05,0.04,sa*1.05, ca*0.55+px,0.14,sa*0.55+pz)
    indices.push(vi,vi+1,vi+2, vi,vi+2,vi+3, vi+2,vi+1,vi, vi+3,vi+2,vi)
    vi+=4
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Smooth rounded river boulder (not sharp jagged rock)
function buildRock(){
  const g=new T.SphereGeometry(1,14,10)
  const pos=g.attributes.position,v=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i)
    const n=0.92+0.10*Math.sin(v.x*3.1+v.z*2.7)
    pos.setXYZ(i,v.x*n,v.y<0?v.y*0.52:v.y*n*0.80,v.z*n)
  }
  g.computeVertexNormals()
  return g
}

const geom = {
  box:new T.BoxGeometry(),
  ball:new T.SphereGeometry(1,28,20),
  pod:new T.SphereGeometry(1,12,10),
  rock:buildRock(),
  round:new T.SphereGeometry(1,18,14),
  hill:new T.SphereGeometry(1,20,14),
  leaf:buildFoliageCrown(22,0.92,0.72,1.44,17),
  bush:buildFoliageCrown(14,0.74,0.64,1.22,41),
  grass:buildGrassTuft(),
  blossom:buildBlossom(),
  tube:new T.CylinderGeometry(1,1,1,16),
  cone:new T.LatheGeometry([[0,-.5],[.86,-.5],[1,-.42],[.88,-.33],[.62,-.10],[.34,.22],[.11,.46],[0,.5]].map(a=>new T.Vector2(...a)),16)
}

const mats=new Map()
export function paint(c){
  if(c.isMaterial)return c
  if(!mats.has(c)){
    const glossy=c===0x241b23
    const metallic=c===0xf9ac26||c===0xffdd75
    mats.set(c,new T.MeshStandardMaterial({
      color:c,
      roughness:glossy?.14:metallic?.28:.82,
      metalness:metallic?.58:.03
    }))
  }
  return mats.get(c)
}
export function put(p,o,x=0,y=0,z=0,name=''){
  p.add(o); o.position.set(x,y,z);o.name=name;return o
}
export const group=(p,...a)=>put(p,new T.Group(),...a)
export function shape(p,g,c,x,y,z,w=1,h=w,d=w,rz=0,rx=0,ry=0){
  const m=put(p,new T.Mesh(geom[g]||g,paint(c)),x,y,z)
  m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true
  if(g==='leaf'||g==='bush')m.userData.foliageCard=true
  else if(g==='blossom'||g==='grass')m.userData.foliageSolid=true
  return m
}
export const box=(p,...a)=>shape(p,'box',...a)
export const ball=(p,...a)=>shape(p,'ball',...a)
export const rod=(p,...a)=>shape(p,'tube',...a)
export function line(p,c,r,pts){
  const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
  return shape(p,new T.TubeGeometry(curve,pts.length*4,r,10,false),c,0,0,0)
}
function ear(p,c,s,x,y,z,w,h,d){
  const profile=[[.05,0],[.85,.03],[1,.24],[.88,.45],[.59,.75],[.31,.96],[.16,1],[0,1.01]]
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
  shape(p,g,c,s*x,y,z,w,h,d,-s*.31)
}
export function companion(type){
  const dog=type==='koro', cat=type==='momo', bunny=type==='yuki'
  const cream=0xfff2da,fur=dog?0xdb8b49:bunny?0xfff8f3:cream,black=0x241b23,ink=0x393240
  const suit=dog?0x354875:cat?0x46785d:0xad2b40,gold=0xf9ac26,red=0xd52f26
  const root=new T.Group(), body=group(root,0,0,0,'body'), head=group(body,0,1.86,0,'head')
  const tail=group(body,0,.61,-.34,'tail')
  ball(body,fur,0,.8,0,.54,.67,.445)
  ball(body,cream,0,.83,.205,.458,.565,.306)
  if(dog){
    shape(body,new T.CylinderGeometry(.49,.61,.69,40,1,true,.48,Math.PI*2-.96),suit,0,.96,0,1,1,.94)
    for(const s of [-1,1]){
      for(let i=0;i<2;i++)line(body,i?0xe5ba69:suit,i?.009:.044,[[s*.21,1.33,.44+i*.04],[s*.244,1,.465+i*.04],[s*.286,.62,.51+i*.04]])
      for(const y of [.65,.688]){
        const r=.614-(y-.62)*.17
        line(body,0xe6b771,.008,Array.from({length:16},(_,i)=>[s*Math.sin(.54+i*.165)*r,y,Math.cos(.54+i*.165)*r*.94]))
      }
    }
    const arc=new T.CatmullRomCurve3([
      [0,.04,.11],[.08,.02,-.112],[.264,.079,-.31],[.442,.255,-.418],
      [.408,.486,-.48],[.21,.59,-.532],[.014,.503,-.54],[-.032,.337,-.524],[.076,.254,-.496]
    ].map(v=>new T.Vector3(...v)))
    const tube=new T.TubeGeometry(arc,56,1,20,false)
    const vertices=tube.attributes.position
    for(let j=0;j<=56;j++){
      const u=j/56,center=arc.getPointAt(u)
      const radius=(.138+.075*Math.sin(Math.PI*u))*Math.sqrt(Math.min(1,(1-u)*5))
      for(let k=0;k<=20;k++){
        const id=j*21+k
        const v=new T.Vector3().fromBufferAttribute(vertices,id).multiplyScalar(radius).addScaledVector(center,1-radius)
        vertices.setXYZ(id,v.x,v.y,v.z)
      }
    }
    tube.computeVertexNormals()
    for(const [start,stop,color] of [[0,34,fur],[34,56,cream]]){
      const section=tube.clone()
      section.setIndex(new T.BufferAttribute(tube.index.array.slice(start*120,stop*120),1))
      shape(tail,section,color,0,0,0)
    }
  }else if(cat){
    for(let i=0;i<3;i++)line(tail,[cream,0xd68143,ink][i],.105,Array.from({length:5},(_,k)=>{let t=(4*i+k)/12;return [.73*Math.sin(t*1.4),t*t*1.25-.19,-t*.35]}))
    ball(tail,ink,.72,1.06,-.35,.105);ball(body,ink,.33,.89,-.25,.22,.29,.16)
    ball(body,0xe6a067,-.42,.63,-.07,.13,.24,.21)
  }else ball(tail,fur,0,0,-.21,.23)
  for(let s of [-1,1]){
    const leg=group(body,s*.25,.51,0,'leg'+(s<0?'L':'R'))
    ball(leg,fur,0,-.179,0,.181,.321,.184)
    ball(leg,cream,0,-.38,.066,.18,.134,.221)
    for(let i=-1;i<=1;i++)ball(leg,cream,i*.084,-.414,.199,.072,.079,.084)
    const arm=group(body,s*.432,1.21,0,'arm'+(s<0?'L':'R'))
    ball(arm,cat&&s===1?ink:fur,0,-.318,0,.139,.359,.156)
    ball(arm,cream,0,-.572,.032,.14,.164,.149)
    ball(arm,cream,-s*.086,-.53,.132,.063,.098,.069)
    if(dog){
      ball(arm,suit,0,-.112,0,.184,.185,.195)
      shape(arm,new T.CylinderGeometry(.18,.23,.365,24),suit,0,-.254,0,1,1,1.08)
      for(const y of [-.383,-.415])rod(arm,0xefba61,0,y,0,.23,.012,.248)
    }
  }
  for(let i=0;i<(bunny?3:1);i++)shape(body,new T.TorusGeometry(.423,dog?.064:.089,12,40),dog?red:suit,0,1.327-i*.091,0,1,.98,1,0,1.55)
  if(!dog){
    for(let s of [-1,1])ball(body,suit,s*.125,1.135,.456,.099,bunny?.28:.191,.065,s*(bunny?.19:.73))
  }
  ball(body,gold,0,1.173,.518,.11);rod(body,0xffdd75,0,1.185,.518,.114,.023,.114)
  ball(body,ink,0,1.159,.625,.021);box(body,ink,0,1.13,.622,.014,.045,.014)
  const skull=new T.SphereGeometry(1,48,34),pos=skull.attributes.position
  for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)*(1-.16*pos.getY(i)))
  skull.computeVertexNormals()
  shape(head,skull,fur,0,0,0,.77,.693,.671)
  if(cat){
    for(let s of [-1,1])ball(head,s===1?ink:0xe99254,s*.386,.315,.116,.353,.346,.41,s*.32)
  }
  ball(head,cream,0,-.26,.23,.723,.411,.474)
  for(let s of [-1,1]){
    if(bunny){
      ball(head,fur,s*.331,.827,-.052,.197,.559,.158,-s*.225)
      ball(head,0xffacaa,s*.343,.89,.021,.127,.429,.108,-s*.225)
    }else{
      ear(head,cat&&s===1?ink:dog?fur:0xe2924c,s,.394,.326,-.062,.273,.61,.225)
      ear(head,0xa45038,s,.423,.442,.036,.183,.429,.148)
      ear(head,0xffb098,s,.43,.461,.068,.151,.371,.138)
      ball(head,cream,s*.49,.564,.192,.056,.078,.042,s*.39)
    }
    const eye=group(head,s*.286,.051,.611,'eye'+(s<0?'L':'R'))
    eye.rotation.y=s*.31
    ball(eye,black,0,0,0,.091,.101,.068)
    ball(eye,0x743e25,0,-.042,.044,.055,.036,.018)
    ball(eye,0xffffff,-.027,.044,.066,.027)
    ball(eye,0xffead7,.036,-.041,.069,.013)
    if(dog)ball(head,cream,s*.24,.276,.58,.091,.053,.036,s*.39)
    ball(head,0xf2b99c,s*.47,-.124,.552,.076,.034,.022,0,0,s*.6)
    ball(head,cream,s*.117,-.193,.581,.257,.16,.161)
    line(head,ink,.008,[[0,-.187,.754],[s*.087,-.245,.751],[s*.184,-.226,.744],[s*.231,-.17,.724]])
    if(cat)for(let j=0;j<2;j++)line(head,cream,.011,[[s*.49,-.19,.55],[s*.7,-.18+j*.055,.531],[s*.91,-.21+j*.12,.59]])
  }
  ball(head,dog?black:0xd87874,0,-.097,.737,dog?.102:.078,.071,.069)
  box(head,black,0,-.16,.752,.022,.093,.02)
  const food=group(body,0,.934,.752,'food')
  ball(food,cream,0,0,0,.187,.184,.125);box(food,ink,0,-.079,.107,.144,.16,.043)
  head.scale.setScalar(.94)
  head.position.y-=.037
  return root
}
export function vehicle(kind){
  const p=new T.Group(), white=0xfff9e7,dark=0x253949,green=0x286452,blue=0x3065b7
  if(kind==='plane'){
    ball(p,white,0,.97,0,3.51,.56,.566)
    for(let s of [-1,1]){
      box(p,white,-.332,.865,1.39*s,.88,.1,2.85,0,0,-s*.35)
      ball(p,blue,.155,.56,1.4*s,.648,.292,.27)
      ball(p,dark,.696,.56,1.4*s,.121,.209,.209)
      for(let i=-6;i<=6;i++)ball(p,dark,i*.328,1.06,s*(.562-i*i*.003),.077,.091,.026)
      box(p,white,-2.71,1.14,.723*s,.62,.079,1.51,0,0,-s*.36)
    }
    ball(p,dark,2.777,1.17,0,.381,.151,.342);box(p,blue,-2.78,1.53,0,.747,1.53,.125,.47)
  }else{
    const fast=kind!=='train_local', stripe=fast?blue:green
    for(let j=0;j<2;j++){
      const b=group(p,-j*5.55,0,0)
      box(b,dark,0,.264,0,5.31,.294,1.16)
      box(b,white,0,.996,0,5.425,1.268,1.339)
      box(b,stripe,0,.624,0,5.44,fast?.122:.441,1.36)
      box(b,fast?white:0x727778,0,1.68,0,5.45,.159,1.38)
      for(let i=-2;i<=2;i++){
        box(b,dark,i*.998,1.16,0,.797,.562,1.359)
        box(b,white,i*.998,1.16,0,.045,.57,1.368)
        if(!fast)box(b,0x949ca1,i*.917,1.807,0,.53,.151,.706)
      }
      box(b,dark,2.72,1.173,0,.043,.576,1.16)
      for(let s of [-1,1]){
        rod(b,dark,1.74*s,.233,0,.233,1.22,.233,0,Math.PI/2)
        ball(b,0xffcd72,2.745,.707,.411*s,.06,.11,.11)
      }
      if(!j&&fast){
        ball(b,white,2.644,.85,0,2.111,.719,.695)
        ball(b,dark,2.99,1.383,0,.817,.263,.641)
      }
    }
  }
  return p
}
