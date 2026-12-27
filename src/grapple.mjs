import {posture,warpBody} from './posture.mjs?v=30a'
// Each identity keeps a continuous body; no separate floating portraits or limb sprites.
// Five attack patterns still alter the timing and movement of the whole silhouette.
export const kinds=['claw','double','peek','impact','ambush']
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
export function intrusionProfile(identity){
 const i=((identity%20)+20)%20,group=Math.floor(i/5)
 return {id:i,kind:kinds[i%5],side:(i+group)%2?1:-1,arm:(i+group*2)%4,
  second:(i+group*2+1)%4,height:.44+group*.045,hold:1450+group*90+(i%5)*35,
  limit:3600+group*110,cadence:420+i*13,tilt:(group-1.5)*.045}
}
export function createStruggle(identity){
 return {profile:intrusionProfile(identity),elapsed:0,pressure:1,progress:0,held:true,result:null,nextCue:340,cue:0,impactAt:-1000,lastStand:false}
}
export function setHeld(state,held){if(!state.result)state.held=held}
export function stepStruggle(state,dt){
 if(state.result)return state
 dt=clamp(Number.isFinite(dt)?dt:0,0,100)
 state.elapsed+=dt
 // Let the panels carry momentum when a finger slips or catches again.
 state.pressure+=((state.held?1:0)-state.pressure)*(1-Math.exp(-dt/62))
 // Resistance slows a continuous hold without asking the player to tap again.
 const resistance=shove(state)*(state.lastStand?.78:.36)
 state.progress=clamp(state.progress+(state.held?dt*(1-resistance)/state.profile.hold:-dt/850))
 if(state.progress>=1)state.result='blocked'
 else if(state.elapsed>=state.profile.limit)state.result='caught'
 if(!state.result&&(state.elapsed>=state.nextCue||(!state.lastStand&&state.progress>=.79))){
  state.cue++
  state.impactAt=state.elapsed
  if(state.progress>=.79)state.lastStand=true
  const p=state.profile
  const interval=p.kind==='double'&&state.cue%2?250:p.cadence
  state.nextCue=state.elapsed+(state.lastStand?640:interval)
 }
 return state
}
function shove(s){
 const age=s.elapsed-s.impactAt
 return s.cue&&age>=0&&age<215?Math.sin(Math.PI*age/215)**2:0
}
export function doorGap(s,reduced=false){
 const entry=1-(1-clamp(s.elapsed/415))**2
 const base=.86-.30*s.progress-s.pressure*(.10+.42*s.progress)
 const recoil=reduced?0:shove(s)*(s.lastStand?.19:s.profile.kind==='impact'?.127:.079)*(1-s.progress**4)
 // The sliding panels catch on their stops before the final shove.
 // A late successful hold can still close the remaining slit.
 const u=clamp((s.elapsed-s.profile.limit+480)/430)
 const catchUp=u*u*(3-2*u)
 const gap=1-entry+entry*(base+recoil)
 return clamp(gap+(Math.min(gap,.18-.14*s.progress)-gap)*catchUp,.035,1)
}
// The center-parted mimic has dedicated close-range, connected-body artwork.
// All other identities use their original continuous full-body silhouette.
export async function loadIntrusionArt(){
 const img=new Image();img.src='./assets/characters/grapple-body.webp?v=25'
 await img.decode()
 // Fade the bottom of the close torso so its sprite border never reads as a cutout.
 const frame=document.createElement('canvas');frame.width=img.naturalWidth;frame.height=img.naturalHeight
 const ctx=frame.getContext('2d');ctx.drawImage(img,0,0)
 ctx.globalCompositeOperation='destination-in'
 const fade=ctx.createLinearGradient(0,frame.height*.73,0,frame.height)
 fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
 ctx.fillStyle=fade;ctx.fillRect(0,0,frame.width,frame.height)
 return frame
}
export function intrusionBody(cast,id,art,special){
 if(special?.frame)return {frame:special.frame,close:false}
 const look=cast[1][id]
 if(look?.authoredPose)return {frame:look.frame,head:look.head,close:false,authoredPose:true}
 return id===12&&art?{frame:art,close:true}:{frame:cast[1][id]?.frame,head:cast[1][id]?.head,close:false}
}
export function intrusionPose(body,s,w,h,gap,reduced=false){
 const p=s.profile,t=s.elapsed,entry=clamp(t/240),strain=1-s.progress
 const kick=reduced?0:shove(s)
 const wave=reduced?0:Math.sin(t*.006+p.id)
 const lunge=(p.kind==='impact'?1.16:p.kind==='double'?1.07:1)
 const peek=reduced?0:p.kind==='peek'?p.side*gap*w*.12:
  p.kind==='claw'?p.side*Math.min(w,h)*.052*kick:
  p.kind==='double'?(s.cue%2?1:-1)*Math.min(w,h)*.054*kick:0
 // The same body moves with its head and hands. It remains aligned to the gap.
 const retreat=p.kind==='ambush'&&!reduced?clamp(Math.min((t-320)/140,(680-t)/135)):0
 const focus=w/2+peek+wave*Math.min(w,h)*.014
 const scale=(.83+.17*entry+.10*strain+(s.lastStand?.21:.115)*kick)*lunge
 const aspect=body.frame.width/body.frame.height
 const portrait=h>w*1.2
 const initial=body.close?(portrait?Math.min(h*.89,w*.94):Math.max(h*.89,w*.59))*scale:Math.max(h*1.62,w*.81/aspect*.60)*scale
 const H=(body.head?Math.min(h*2.1,w*2.95)*scale:initial)*(1-.18*retreat)
 const W=H*aspect
 const cx=focus+(body.head?(.5-body.head[0]/body.frame.width)*W:0)
 const top=body.close?(portrait?h*.22:h*.045):body.head?Math.max(h*.025,h*.30-H*body.head[1]/body.frame.height):h*.055
 return {x:cx-W/2,y:top+h*(.04*(1-entry)-.018*kick),w:W,h:H,cx,entry,opacity:1-.76*retreat,tilt:reduced?0:p.tilt*.55+wave*.013}
}
export function drawIntrusion(ctx,body,s,w,h,gap,reduced=false,roomPlate=null,breach=null){
 ctx.clearRect(0,0,w,h)
 if(!body?.frame)return
 const pose=intrusionPose(body,s,w,h,gap,reduced),edgeL=w*(1-(breach?.left??gap))/2
 // Carry the last visible rush position into the moving door aperture.
 if(s.entry&&!reduced&&s.elapsed<245){
  const t=1-s.elapsed/245,blend=t*t*(3-2*t)
  const scale=1-blend*(1-clamp(s.entry.height*h/pose.h,.32,1))
  const head=body.head?body.head[1]/body.frame.height:body.close?.33:.115
  const offset=body.head?body.head[0]/body.frame.width-.5:0
  const target=clamp(s.entry.y,.12,.62)*h
  pose.y+=(target-pose.y-head*pose.h*scale)*blend
  pose.cx+=(s.entry.x*w-pose.cx-offset*pose.w*scale)*blend
  pose.w*=scale;pose.h*=scale
 }
 ctx.save()
 // Keep the existing room plate behind the attacker, rather than replacing it with black.
 ctx.beginPath();ctx.rect(edgeL,0,w*gap,h);ctx.clip()
 // In portrait, cover the door aperture with a vertical crop of the original room
 // photo instead of exposing the letterbox bars above and below it.
 if(h>w*1.2&&roomPlate){
  const {canvas,x,y,width,height}=roomPlate
  const rx=canvas.width/w,ry=canvas.height/h
  const left=Math.max(0,x),right=Math.min(w,x+width),top=Math.max(0,y),bottom=Math.min(h,y+height)
  const cropW=Math.min(right-left,(bottom-top)*w/h),cropH=cropW*h/w
  const sx=left+(right-left-cropW)*.5,sy=top+(bottom-top-cropH)*.5
  if(cropW>0&&cropH>0)ctx.drawImage(canvas,sx*rx,sy*ry,cropW*rx,cropH*ry,0,0,w,h)
 }
 const shadow=ctx.createRadialGradient(w/2,h*.40,Math.min(w,h)*.11,w/2,h*.40,Math.max(w,h)*.78)
 shadow.addColorStop(0,'rgba(3,4,4,.30)');shadow.addColorStop(1,'rgba(3,4,4,.83)')
 ctx.fillStyle=shadow;ctx.fillRect(edgeL,0,w*gap,h)
 if(breach){
  // Anchor the rush on the actual face, including tilted and long-necked bodies.
  const x=body.head?body.head[0]/body.frame.width-.5:0
  const y=body.head?body.head[1]/body.frame.height:body.close?.33:.115
  const fx=pose.cx+x*pose.w*Math.cos(pose.tilt)-y*pose.h*Math.sin(pose.tilt)
  const fy=pose.y+x*pose.w*Math.sin(pose.tilt)+y*pose.h*Math.cos(pose.tilt)
  const a=reduced?0:breach.advance
  const unit=Math.min(w,h)
  ctx.translate(fx+(w*.5-fx)*a+breach.x*unit,fy+(h*.45-fy)*a+breach.y*unit)
  ctx.rotate(breach.roll)
  ctx.scale(breach.zoom,breach.zoom)
  ctx.translate(-fx,-fy)
 }
 ctx.globalAlpha=pose.opacity*(breach?.alpha??1)
 ctx.translate(pose.cx,pose.y);ctx.rotate(pose.tilt)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 const shape=posture(s.profile.id,(s.elapsed+(breach?.ms??0))*.001,0,{grapple:true,reduced})
 // Close-up body stays connected. Limit relative displacement on the large
 // full-length sprite so the face remains in the aperture on narrow screens.
 shape.offsets=shape.offsets.map(v=>v*(body.close?.66:.28)*Math.min(1,w/pose.h))
 if(body.authoredPose)ctx.drawImage(body.frame,-pose.w/2,0,pose.w,pose.h)
 else warpBody(ctx,body.frame,0,0,pose.w,pose.h,shape)
 ctx.restore()
 if(breach?.dark){
  ctx.fillStyle='rgba(2,2,2,'+breach.dark+')'
  ctx.fillRect(0,0,w,h)
 }
}
