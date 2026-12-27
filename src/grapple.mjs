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
 const entry=clamp(s.elapsed/520),base=s.held?.76-.72*s.progress:.86-.30*s.progress
 const wave=reduced?0:Math.sin(s.elapsed*.023)*(s.profile.kind==='impact'?.06:.025)
 return clamp(1-entry+entry*(base+wave),.035,1)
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
 return id===12&&art?{frame:art,close:true}:{frame:cast[1][id]?.frame,close:false}
}
export function intrusionPose(body,s,w,h,gap,reduced=false){
 const p=s.profile,t=s.elapsed,entry=clamp(t/240),strain=1-s.progress
 const kick=reduced?0:Math.sin(t*.021)*Math.exp(-((t%p.cadence)/p.cadence)*4)
 const wave=reduced?0:Math.sin(t*.009)
 const lunge=(p.kind==='impact'?1.16:p.kind==='double'?1.07:1)
 const peek=p.kind==='peek'?p.side*gap*w*.12:0
 // The same body moves with its head and hands. It remains aligned to the gap.
 const cx=w/2+peek+wave*Math.min(w,h)*.014
 const scale=(.83+.17*entry+.10*strain+.055*kick)*lunge
 const aspect=body.frame.width/body.frame.height
 const portrait=h>w*1.2
 const H=body.close?(portrait?Math.min(h*.89,w*.94):Math.max(h*.89,w*.59))*scale:Math.max(h*1.62,w*.81/aspect*.60)*scale
 const W=H*aspect
 const top=body.close?(portrait?h*.22:h*.045):h*.055
 return {x:cx-W/2,y:top+h*(.04*(1-entry)-.018*kick),w:W,h:H,cx,entry,opacity:(p.kind==='ambush'&&t>430&&t<610)?.26:1,tilt:reduced?0:p.tilt*.55+wave*.013}
}
export function drawIntrusion(ctx,body,s,w,h,gap,reduced=false,roomPlate=null){
 ctx.clearRect(0,0,w,h)
 if(!body?.frame)return
 const pose=intrusionPose(body,s,w,h,gap,reduced),edgeL=w*(1-gap)/2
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
 ctx.globalAlpha=pose.opacity
 ctx.translate(pose.cx,pose.y);ctx.rotate(pose.tilt)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 ctx.drawImage(body.frame,-pose.w/2,0,pose.w,pose.h)
 ctx.restore()
}
