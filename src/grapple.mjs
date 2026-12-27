// Individual identities share four photographic limb poses, with unique timings,
// side, height, reach and attack patterns. The original ghost cast supplies faces.
export const kinds=['claw','double','peek','impact','ambush']
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
export function intrusionProfile(identity){
 const i=((identity%20)+20)%20,group=Math.floor(i/5)
 return {id:i,kind:kinds[i%5],side:(i+group)%2?1:-1,arm:(i+group*2)%4,
  second:(i+group*2+1)%4,height:.44+group*.045,hold:1450+group*90+(i%5)*35,
  limit:3600+group*110,cadence:420+i*13,tilt:(group-1.5)*.045}
}
export function createStruggle(identity){
 return {profile:intrusionProfile(identity),elapsed:0,progress:0,held:true,result:null,nextCue:340,cue:0}
}
export function setHeld(state,held){if(!state.result)state.held=held}
export function stepStruggle(state,dt){
 if(state.result)return state
 dt=clamp(Number.isFinite(dt)?dt:0,0,100)
 state.elapsed+=dt
 state.progress=clamp(state.progress+(state.held?dt/state.profile.hold:-dt/850))
 if(state.progress>=1)state.result='blocked'
 else if(state.elapsed>=state.profile.limit)state.result='caught'
 if(state.elapsed>=state.nextCue){state.cue++;state.nextCue+=state.profile.cadence}
 return state
}
export function doorGap(s,reduced=false){
 const entry=clamp(s.elapsed/230),base=s.held?.34-.30*s.progress:.68-.24*s.progress
 const wave=reduced?0:Math.sin(s.elapsed*.023)*(s.profile.kind==='impact'?.06:.025)
 return clamp(1-entry+entry*(base+wave),.035,1)
}
const cells=[[0,0,768,512],[768,0,768,512],[0,512,768,512],[768,512,768,512]]
export async function loadLimbs(){
 const img=new Image();img.src='./assets/characters/grapple-arms.webp?v=1'
 await img.decode()
 return cells.map(([x,y,w,h])=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,x,y,w,h,0,0,w,h)
  // Remove transparent padding without changing the original atlas.
  const data=ctx.getImageData(0,0,w,h).data
  let l=w,r=0,t=h,b=0
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if(data[(yy*w+xx)*4+3]>100){l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,yy);b=Math.max(b,yy)}
  if(r<=l||b<=t)return c
  const crop=document.createElement('canvas');crop.width=r-l+1;crop.height=b-t+1
  crop.getContext('2d').drawImage(c,l,t,crop.width,crop.height,0,0,crop.width,crop.height)
  return crop
 })
}
export function intrusionFace(cast,id){
 const portrait=cast[2][id]?.frame
 if(portrait)return portrait
 const full=cast[1][id].frame
 const face=document.createElement('canvas')
 face.width=full.width;face.height=Math.round(full.height*.32)
 face.getContext('2d').drawImage(full,0,0,face.width,face.height,0,0,face.width,face.height)
 return face
}
export function drawIntrusion(faceCtx,handsCtx,face,limbs,s,w,h,gap,reduced=false){
 const p=s.profile,t=s.elapsed,edgeL=w*(1-gap)/2,edgeR=w-edgeL,unit=Math.min(w,h)
 const motion=reduced?0:Math.sin(t*.009),entry=clamp(t/210),hidden=p.kind==='ambush'&&t>430&&t<760
 const reach=clamp((t-(p.kind==='peek'?270:0))/180),size=Math.min(w*.46,h*.32)
 for(const c of [faceCtx,handsCtx])c.clearRect(0,0,w,h)
 if(hidden)return
 // A shadow and a face actually behind the two door leaves, never over the panel.
 faceCtx.save()
 faceCtx.fillStyle='#020202';faceCtx.fillRect(edgeL,0,edgeR-edgeL,h)
 const cx=w/2+(p.kind==='peek'?p.side*gap*w*.27:motion*unit*.018)
 const cy=h*(p.kind==='impact'?.34:.29)+motion*unit*.01
 faceCtx.globalAlpha=(p.kind==='peek'?.97:.78)*entry
 faceCtx.translate(cx,cy);faceCtx.rotate(p.tilt)
 if(face){const scale=size/Math.max(face.width,face.height),W=face.width*scale,H=face.height*scale
  faceCtx.drawImage(face,-W/2,-H*.34,W,H)}
 faceCtx.restore()
 if(!limbs?.length)return
 function arm(side,index,y,delay=0){
  const a=limbs[index],amount=clamp((t-delay)/180)*reach
  if(!amount||!a)return
  const edge=side<0?edgeL:edgeR
  const width=Math.min(w*.42,h*.53)*(p.kind==='impact'?1.13:1)
  const height=width*a.height/a.width
  handsCtx.save()
  handsCtx.globalAlpha=amount
  handsCtx.beginPath();handsCtx.rect(side<0?0:edgeL,0,side<0?edgeR:w-edgeL,h);handsCtx.clip()
  handsCtx.translate(edge+side*width*.11*amount,y+motion*unit*.008)
  // Sleeve starts in the central gap; fingers extend over the closing edge.
  handsCtx.scale(side,1);handsCtx.rotate(p.tilt+(reduced?0:motion*.045))
  handsCtx.drawImage(a,-width*.72,-height*.5,width,height)
  handsCtx.restore()
 }
 arm(p.side,p.arm,h*p.height,p.kind==='peek'?260:0)
 if(p.kind==='double'||p.kind==='impact'||p.kind==='ambush')arm(-p.side,p.second,h*(p.height+.12),p.kind==='ambush'?790:190)
}
