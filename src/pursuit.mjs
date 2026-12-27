import {runBody} from './run-body.mjs?v=2'
// Lateral feint, shoulder roll, reveal and reach phases, stride count.
const styles=[
 [-.13,8,.32,.74,7],[.12,5,.24,.76,6],[0,12,.41,.81,5],
 [-.03,4,.22,.72,7],[-.21,11,.4,.84,6],[.04,3,.39,.78,6],
 [.18,10,.34,.8,5],[-.07,6,.47,.75,7],[.11,15,.23,.73,6],
 [-.15,9,.31,.82,7],[.19,13,.38,.69,6],[-.14,6,.32,.77,5],
 [.05,11,.46,.71,7],[.09,16,.36,.84,5],[-.24,8,.34,.79,6],
 [-.05,3,.44,.76,7],[.1,7,.24,.83,6],[-.16,8,.41,.72,7],
 [.19,18,.31,.8,6],[-.12,5,.28,.74,5]
]
// Phase and strength of the hesitation before each charge. Keep progress monotone.
const pulses=[.11,-.08,.16,-.14,.07,-.12,.15,-.06,.09,-.1,.12,-.16,.05,-.09,.14,-.15,.08,-.13,.17,-.11]
function progress(id,p){
 const cycles=1+id%3
 return p+pulses[id]*Math.sin(tau*cycles*p)*Math.sin(Math.PI*p)/cycles*.64
}

import {stride,figure} from './cast.mjs?v=student20'
const tau=2*Math.PI
// Head pivot x/y, recoil angle, change duration, movement, impact path, impact ms, closing angle.
const takes=[
 [.42,.104,-28,224,0,2,113,12],[.52,.114,18,315,2,0,164,-9],
 [.56,.096,32,176,1,3,132,-18],[.51,.102,-19,281,3,1,185,6],
 [.52,.135,14,358,4,4,106,-15],[.49,.094,-16,206,1,0,142,10],
 [.54,.102,27,267,0,4,174,16],[.45,.091,-22,336,4,1,130,-11],
 [.5,.093,19,168,3,2,152,-8],[.52,.096,-31,292,2,3,119,19],
 [.43,.104,-25,260,2,4,182,8],[.5,.09,15,362,0,1,111,-13],
 [.5,.108,24,203,4,3,157,-7],[.43,.099,-30,226,1,2,124,17],
 [.55,.095,21,300,3,0,167,-12],[.52,.105,31,247,4,2,143,-20],
 [.49,.113,-12,341,3,4,136,5],[.47,.11,-23,185,2,1,103,14],
 [.5,.093,13,283,1,3,181,-6],[.48,.108,34,193,0,0,125,19]
]
const clamp=t=>Math.max(0,Math.min(1,t))
function ease(t){t=clamp(t);return t*t*(3-2*t)}
export function pursuit(ctx,id,pair,origin,lane,dir,ms,still){
 const plants=[]
 const [normal,changed]=pair
 const [cx,cy,bend,turn,move,hit,snap,angle]=takes[id]
 const [swerve,tilt,reveal,reach,count]=styles[id]
 const {width:w,height:h}=ctx.canvas
 const start=origin?.H??h*.205
 const finish=Math.max(start,Math.min(h*2.5,w*2.62))
 const zoom=still?finish:Math.min(h*5.8,w*6.15)
 const offset=(cx-.5)*changed.frame.width/changed.frame.height
 const shade=ctx.createRadialGradient(w*.5,h*.42,0,w*.5,h*.42,Math.hypot(w,h)*.56)
 shade.addColorStop(0,'rgba(6,10,12,0)');shade.addColorStop(.55,'rgba(4,7,8,.22)');shade.addColorStop(1,'rgba(0,0,0,.93)')
 function draw(t,lead=0,elapsed=-1){
  const p=progress(id,t),u=clamp(t*ms/turn),wave=Math.sin(Math.PI*u)
  const cut=origin&&!origin.monster ? ease((u-.38)/.23):1
  const beat=(.74*p+.26*p*p)*(count+.44)
  const beatPhase=beat+(origin?.beat??0)
  const gait=still?0:Math.sin(beatPhase*Math.PI)
  const r=elapsed<0?0:clamp(elapsed/snap),strike=ease(r)
  const decay=elapsed<snap?0:1-Math.exp(-(elapsed-snap)/145)
  const kick=still?0:Math.sin(Math.PI*r)
  const arc=Math.sin(Math.PI*p)
  const gesture=still||!origin?0:[wave,Math.sin(u*tau)*wave,wave**3,-wave,Math.sin(u*3*Math.PI)*wave][move]
  const lean=still?0:(bend*gesture+dir*tilt*arc*Math.sin(beat*Math.PI*.62)+angle*strike*(1-.72*decay))
  const path=still?0:[kick,-kick,0,kick*Math.cos(r*Math.PI),-.6*kick][hit]
  const recoil=still?0:Math.sin(decay*Math.PI*2)*(1-decay)*.08
  const vertical=still?0:[0,.04,-.15,.1,.17][hit]*kick
  const door=origin?.door
  const run=door?p+.09*Math.sin(p*Math.PI):p
  const H=(start/(1-(1-start/finish)*run))*(1-.085*gesture)+(zoom-finish)*strike*(1-.075*decay-recoil)
  const lock=ease((p-.54)/.46)
  const X=w*(.5+lane*(1-ease(door?(p-.21)/.79:p))+(still?0:dir*swerve*arc*(origin?.monster ? .16 : .55)+path*.11))-offset*H*lock
  const Y=(origin?.y!=null?(origin.y-h*.465-start*.58)*(1-lock):0)+h*.465+H*(.58+lock*(.42-cy))+h*(vertical+.052*gesture)-.012*H*gait*gait*(1-lock)
  ctx.clearRect(0,0,w,h)
  ctx.save()
  if(door&&p<.33){
   const pad=w*Math.max(0,p-.21)*2
   ctx.beginPath();ctx.rect(origin.left-pad,0,origin.right-origin.left+2*pad,h);ctx.clip()
  }
  const light=(door?.46+.25*ease(p/.32):.71)+.19*p-.32*wave+.08*kick
  const drive=still?0:(.66+.34*ease(t*6))*(1-ease((lock-.62)/.32))
  const current=cut<.5?normal:changed
  if(!still&&lock<.94){
   const cant=(lean*.68+tilt*.43*Math.cos(beatPhase*Math.PI)*drive)*Math.PI/180
   runBody(ctx,current,id,X,Y,H,beatPhase,cant,drive,light,.011*gait*drive,.16*gesture,plants)
  }else{
   ctx.save()
   const pivot=Y-H*(1-cy)
   ctx.translate(X,pivot)
   ctx.rotate((lean+(!still?Math.sin(decay*11)*angle*.26*(1-decay):0))*Math.PI/180)
   figure(ctx,current,0,Y-pivot,H,light)
   ctx.restore()
  }
  ctx.restore()
  // The beam catches the face first. Keep the unlit side and uniform in room shadow.
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  const lightX=X+offset*H-H*.035,lightY=Y-H*(1-cy)
  const beam=ctx.createRadialGradient(lightX,lightY,H*.045,lightX,lightY,H*.72)
  beam.addColorStop(0,'rgba(5,9,10,.035)')
  beam.addColorStop(.23,'rgba(6,11,12,.30)')
  beam.addColorStop(1,'rgba(3,7,8,.71)')
  ctx.fillStyle=beam;ctx.fillRect(0,0,w,h)
  ctx.restore()
  ctx.fillStyle=shade;ctx.globalAlpha=.26+.46*p+.28*strike;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1
  const q=progress(id,clamp(t+lead))
  return {beat:(.74*q+.26*q*q)*(count+.44)+(origin?.beat??0),pan:clamp(X/w)*2-1,pose:p<reveal?0:p<reach?1:2}
 }
 return {draw,snap}
}
