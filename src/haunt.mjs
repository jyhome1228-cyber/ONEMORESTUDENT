import {fx} from './sound.mjs?v=20261227-intro3'
const events=['shadow','brownout','knocking','afterimage']
let event,elapsed,delay,played
export function hauntRoom(room){
 elapsed=0;played=false
 event=/\/A?\d{3}$/.test(room)&&Math.random()<.48?events[Math.floor(Math.random()*events.length)]:null
 delay=450+Math.random()*1250
}
export function ambient(dt,canvas,mode,paint){
 if(!event||!['idle','walk'].includes(mode))return false
 elapsed+=dt
 if(elapsed<delay)return false
 if(!played){
  played=true;fx(event==='knocking'?'knock':event==='brownout'?'off':'breath')
 }
 const t=Math.min(1,(elapsed-delay)/920)
 if(!canvas)return true
 const {width:w,height:h}=canvas.getBoundingClientRect()
 const c=canvas.getContext('2d'),fade=Math.sin(Math.PI*t)
 c.save()
 if(event==='shadow')paint(w*(.12+t*.78),h*.59,h*.19,fade*.48)
 if(event==='afterimage')paint(w*.32,h*.60,h*.20,fade*.42)
 if(event==='brownout'){
  c.fillStyle='rgba(0,6,9,'+(.68*fade)+')';c.fillRect(0,0,w,h)
 }
 if(event==='knocking'){
  const g=c.createRadialGradient(0,h*.44,0,0,h*.44,w*.54)
  g.addColorStop(0,'rgba(74,0,0,'+fade*.74+')');g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 c.restore()
 if(t>=1)event=null
 return true
}
