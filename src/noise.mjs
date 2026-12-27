let ctx,out,noise,echo
export function audio(on){
 if(!ctx){
  ctx=new AudioContext()
  out=ctx.createGain()
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-12
  limiter.ratio.value=8
  out.connect(limiter).connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  echo=ctx.createConvolver()
  const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.94),ctx.sampleRate)
  for(let channel=0;channel<2;channel++){
   const d=impulse.getChannelData(channel)
   for(let j=900;j<d.length;j++)d[j]=(Math.random()*2-1)*(1-j/d.length)**4
  }
  echo.buffer=impulse
  const wet=ctx.createGain()
  wet.gain.value=.24
  echo.connect(wet).connect(out)
 }
 ctx.resume();enabled=on
 if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)}
 if(on&&!loading){
 loading=true
 fetch(new URL('../assets/last-roll-call.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
 const source=ctx.createBufferSource()
 // Smooth the join in the decoded signal without changing the loop length.
 const n=Math.round(buffer.sampleRate*.003)
 for(let c=0;c<buffer.numberOfChannels;c++){
  const data=buffer.getChannelData(c),last=data.length-1
  const delta=(data[0]-data[last])*.5
  for(let k=0;k<n;k++){
   const correction=delta*(1+Math.cos(Math.PI*k/n))*.5
   data[k]-=correction
   data[last-k]+=correction
  }
 }
 source.buffer=buffer;source.loop=true;source.connect(bus);source.start()
 }).catch(e=>{loading=false;console.warn(e)})
 }
 mix()
}
function hit(type,hz,end,length,volume,delay=0,pan=0,attack=.007){
 if(!ctx)return
 const t=ctx.currentTime+delay,g=ctx.createGain(),n=type==='noise'
 const s=n?ctx.createBufferSource():ctx.createOscillator(),f=n?ctx.createBiquadFilter():s
 if(n){s.buffer=noise;f.type='bandpass';s.connect(f)}else s.type=type
 f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+length)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 const p=ctx.createStereoPanner()
 p.pan.value=pan
 f.connect(g).connect(p);p.connect(out);p.connect(echo)
 if(n)s.start(t,Math.random()*.32)
 else s.start(t)
 s.stop(t+length)
}
export function knock(){hit('triangle',280,80,.21,.26);hit('noise',1400,300,.15,.22)}
// Trigger from the actual pose change, including on slow devices.
export function scare(i,frame,side,pitch){
 const play=(type,a,b,len,v,d=0,rise=.007)=>hit(type,a*pitch,b*pitch,len,v,d,side,rise)
 const air=(...p)=>play('noise',...p),tone=(...p)=>play('triangle',...p)
 if(frame===3){
  air([390,830,1600,280,550][i],3200,.15,.28,0,.045)
  return
 }
 if(frame===0){
  if(i===0)for(const t of [0,.052,.137])air(570,2600,.24,.4,t)
  if(i===1)air(3100,500,.41,.19,0,.08)
  if(i===2)air(5200,480,.87,.42,0,.13)
  if(i===3)tone(58,132,.46,.35,0,.09)
  if(i===4){tone(430,210,.39,.14);air(950,3700,.48,.26,.04,.13)}
  return
 }
 if(frame===1){
  if(i===1){tone(215,80,.3,.58);air(4600,800,.18,.72)}
  if(i===0||i===2){tone(370,92,.12,.37);air(2800,680,.17,.46)}
  if(i===3)air(520,1900,.27,.36,0,.065)
  return
 }
 tone(155,39,.71,.74)
 if(i===0){air(2800,170,.6,.94);tone(416,61,.49,.48,.027)}
 if(i===1){air(6200,650,.45,1);for(const h of [1030,1670,2370])play('sine',h,h*.97,.82,.14)}
 if(i===2){air(750,3100,.62,.74);for(let j=0;j<4;j++)tone(620-j*72,107,.37,.27,j*.068)}
 if(i===3){for(const h of [268,535,795,1080])tone(h,h*1.67,.79,.24,0,.032);air(2100,550,.95,.86)}
 if(i===4){air(3600,155,.78,1);air(670,2100,.56,.39,.095,.09)}
}
let enabled=false,loading=false,bus,weight=.8
export function mix(w=weight){
 weight=w
 if(!bus)return
 const active=enabled&&!document.hidden,t=ctx.currentTime
 out.gain.setTargetAtTime(active?.38:0,t,.006)
 bus.gain.setTargetAtTime(active?w*document.getElementById('volume').value/100:0,t,!active?.005:w===0?.019:.62)
}
document.addEventListener('visibilitychange',()=>mix())
