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
const canvas=document.createElement('canvas')
canvas.width=300;canvas.height=540
canvas.id='stride'
const ctx=canvas.getContext('2d')
const ghost=document.getElementById('ghost')
ghost.before(canvas)
const tau=Math.PI*2
function legs(beat,crouch){
 const c=ctx
 c.clearRect(0,0,300,540)
 c.save()
 c.translate(150,242)
 c.scale(1,crouch?.58:1)
 const shadow=c.createRadialGradient(0,0,1,0,0,120)
 shadow.addColorStop(0,'#000c');shadow.addColorStop(1,'#0000')
 c.save();c.translate(0,236);c.scale(1,.18);c.fillStyle=shadow;c.fillRect(-120,-120,240,240);c.restore()
 const cloth=c.createLinearGradient(-70,0,70,0)
 ;['#090b0c','#242729','#111315','#060709','#1e2123','#090a0b'].forEach((v,i)=>cloth.addColorStop(i/5,v))
 for(const sign of [-1,1]){
  const swing=(beat+(sign===1?1:0))%2
  const lift=Math.sin(Math.PI*Math.max(0,swing-.55)/1.45)
  const knee=sign*(37+23*lift), ankle=sign*(25+16*Math.sin(swing*Math.PI))
  const y=227-90*lift, k=117-76*lift**2
  c.fillStyle=cloth;c.strokeStyle=cloth;c.lineCap='round'
  c.beginPath();c.moveTo(sign*29,10);c.lineTo(knee,k);c.lineWidth=57;c.stroke()
  c.beginPath();c.moveTo(knee,k);c.lineTo(ankle,y-15);c.lineWidth=39;c.stroke()
  c.fillStyle='#090a0b';c.beginPath();c.ellipse(ankle,y,19,14+lift*8,sign*.22,0,tau);c.fill()
  c.fillStyle='#484847';c.fillRect(ankle-13,y+8,26,2)
 }
 c.fillStyle=cloth;c.beginPath();c.roundRect(-65,-76,130,133,32);c.fill()
 c.restore()
}
export function approach(id,x,dir,w,h,reduced,room){
 const [swerve,tilt,reveal,reach,count]=styles[id]
 const crawl=id===0,ceiling=id===2,crouch=[10,12,13,14].includes(id)
 const full=Math.min(w*(id===14?1.47:1.94),h*1.78)
 canvas.hidden=crawl||ceiling||reduced
 canvas.style.width=full+'px';canvas.style.height=full*1.8+'px'
 canvas.style.left=(w-full)/2+'px';canvas.style.top=(h-full)/2+'px'
 ghost.style.width=full+'px';ghost.style.left=(w-full)/2+'px';ghost.style.top=(h-full)/2+'px'
 ghost.style.transformOrigin='50% 50%'
 return (elapsed,lead=0)=>{
  const p=progress(id,elapsed)
  const beat=(.74*p+.26*p*p)*(count+.44)
  const stride=Math.sin(Math.PI*beat),plant=Math.cos(Math.PI*beat)
  const depth=.105/(1-.895*p)
  const size=reduced?[.21,.42,.83][p<reveal?0:p<reach?1:2]:depth
  const d=full*size
  const lateral=reduced?0:(x*(1-p)+dir*swerve*Math.sin(p*Math.PI)*Math.sin(p*4.3))*.71
  const aisle=room===0?.18*(1-p*p):0
  const dx=w*(aisle+lateral*(room===0?.22:.71))+(reduced?0:d*.032*plant*(1-p))
  const ground=(crawl?.56:.455)*h
  const dy=ceiling?Math.min(.04*h,(d-h)/2):ground-h/2+d*(crawl?.045:.13)
  const wave=Math.sin(Math.PI*p)
  let shift=0,lift=0,twist=0
  if(!reduced){
   switch(id){
    case 15: lift=.12*wave*Math.cos(p*8);twist=-14*wave;break
    case 16: shift=.052*Math.sin(p*13)*wave;twist=19*Math.sin(p*13)*wave;break
    case 17: lift=.09*Math.abs(stride)*wave;shift=.06*plant*wave;break
    case 18: twist=47*wave*Math.tanh((p-.52)*14);lift=-.08*wave;break
    case 19: shift=-.13*wave*Math.sin(p*7);twist=22*wave*Math.sin(p*7);break
   }
  }
  const base='translate3d('+(dx+dir*shift*w)+'px,'+(dy+lift*d)+'px,0) scale('+size+')'
  if(!canvas.hidden&&dy+d*.24<h*.5){
   legs(beat,crouch&&p<reveal)
   canvas.style.transform=base
  }else if(dy+d*.24>=h*.5)canvas.hidden=true
  const roll=reduced?0:(tilt*plant*(1-p)+dir*tilt*Math.sin(p*Math.PI*2)*.52)
  ghost.style.transform=base+' translateY('+(reduced||ceiling?0:-3.8*Math.abs(stride))+'%) rotate('+(roll+dir*twist)+'deg)'
  ghost.style.opacity=.73+.27*p
  const q=progress(id,Math.min(1,elapsed+lead))
  return {beat:(.74*q+.26*q*q)*(count+.44),pan:Math.max(-1,Math.min(1,2*(dx/w+dir*shift))),pose:p<reveal?0:p<reach?1:2}
 }
}
export function clearStride(){canvas.hidden=true}
