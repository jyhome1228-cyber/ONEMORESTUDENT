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
export function impactLead(){
 // Estimate device playback latency, bounding the lead on Bluetooth devices.
 return Math.min(48,Math.max(8,1000*((ctx?.baseLatency||0)+(ctx?.outputLatency||0))+6))
}
export function scare(i,frame,side,pitch){
 const play=(type,a,b,len,v,d=0,rise=.007)=>hit(type,a*pitch,b*pitch,len,v,d,side,rise)
 const air=(...p)=>play('noise',...p),tone=(...p)=>play('triangle',...p)
 if(frame===3){
  air([390,830,1600,280,550,2300,380,1300,720,125,2740,450,170,1040,3700,1800,310,2400,400,1320][i],3200,.15,.28,0,.045)
  return
 }
 if(i>=15){
  // Each voice is articulated by the three actual sprite changes.
  if(i===15){
   if(!frame)for(const t of [0,.036,.09])air(4600,940,.19,.28,t)
   if(frame===1)air(870,2850,.44,.25,0,.17)
   if(frame===2){tone(370,54,.55,.62);air(4400,210,.56,.9)}
  }
  if(i===16){
   if(!frame)air(650,2200,.19,.43)
   if(frame===1)play('sine',1410,1700,.39,.13,0,.11)
   if(frame===2){for(const h of [156,312,479,636])tone(h,h*.54,.84,.27);air(900,2450,.6,.58)}
  }
  if(i===17){
   if(!frame)for(const d of [0,.061,.144,.201])hit('noise',1400,350,.12,.42,d,d<.1?-.7:.7)
   if(frame===1)tone(128,77,.14,.5)
   if(frame===2)for(const d of [0,.043,.09,.18]){tone(266,49,.28,.46,d);air(3100,550,.18,.57,d)}
  }
  if(i===18){
   if(!frame)tone(85,180,.32,.28)
   if(frame===1)for(const d of [0,.038,.13])tone(730,190,.13,.19,d)
   if(frame===2){tone(190,38,.74,.75);air(300,4800,.51,.73,0,.09);tone(530,95,.49,.24,.09)}
  }
  if(i===19){
   for(const h of [1170,1864,2994])play('sine',h,h*.94,.36,.11,frame===2?0:h/20000)
   if(frame===1)air(700,2200,.22,.45)
   if(frame===2){tone(117,41,.91,.75);air(4130,410,.62,.88)}
  }
  return
 }
 if(i>=10){
  // Spatial tails follow the gesture after contact.
  if(frame===2){
   if(i===10)for(const d of [.045,.11])hit('noise',5700,1800,.15,.24,d,-.45)
   if(i===11)for(let k=0;k<5;k++)hit('sine',210+k*46,92,.19,.17,k*.048,-.5+k*.23)
   if(i===12)for(const d of [.13,.205])hit('noise',1700,260,.18,.4,d,.36)
   if(i===13)hit('sine',226,216,1.48,.16,.034,-.5)
   if(i===14)for(const p of [-.8,.8])hit('noise',2450,520,.38,.27,p<0?.11:.19,p)
  }
  if(i===10){
   if(frame===0)for(const d of [0,.067])tone(1240,530,.095,.17,d)
   if(frame===1)air(980,4400,.13,.36)
   if(frame===2){tone(215,49,.57,.67);for(const h of [3510,2160,1280])play('sine',h,h*.73,.39,.104,350/h*.17);air(5700,920,.33,.81)}
  }
  if(i===11){
   if(frame===0)air(3800,760,.57,.47,0,.1)
   if(frame===1)for(const d of [0,.087,.19])play('sine',390+d*730,1180,.14,.16,d)
   if(frame===2){air(190,3200,.83,.97,0,.04);tone(106,42,.65,.78);air(2450,340,.35,.57,.16)}
  }
  if(i===12){
   if(frame===0)for(const d of [0,.045,.19])tone(560,95,.13,.34,d)
   if(frame===1)air(430,1900,.21,.38)
   if(frame===2){for(const d of [0,.055])tone(265,45,.37,.62,d);air(1740,96,.55,.87)}
  }
  if(i===13){
   if(frame===0)play('sine',415,402,.56,.17)
   if(frame===1)tone(155,68,.2,.29)
   if(frame===2){for(const h of [219,451,744,1131])play('sine',h,h*.93,1.32,.17);air(1540,210,.29,.78)}
  }
  if(i===14){
   if(frame===0)air(3520,1050,.25,.31)
   if(frame===1)hit('noise',780,3020,.24,.39,0,-side,.08)
   if(frame===2){for(const p of [-.62,.62])hit('triangle',(540+p*77)*pitch,92,.53,.35,p<0?0:.038,p);air(4200,410,.73,.81);tone(127,40,.51,.62)}
  }
  return
 }
 if(frame===0){
  if(i===5)air(4600,2100,.63,.46,0,.12)
  if(i===6)for(const t of [0,.091,.125])play('sine',2230+t*3100,1800,.26,.105,t)
  if(i===7)for(const t of [0,.169])air(400,1600,.23,.39,t,.045)
  if(i===8)tone(175,73,.26,.38)
  if(i===9)for(const t of [0,.06,.104])play('sine',320,840,.12,.21,t)
  if(i===0)for(const t of [0,.052,.137])air(570,2600,.24,.4,t)
  if(i===1)air(3100,500,.41,.19,0,.08)
  if(i===2)air(5200,480,.87,.42,0,.13)
  if(i===3)tone(58,132,.46,.35,0,.09)
  if(i===4){tone(430,210,.39,.14);air(950,3700,.48,.26,.04,.13)}
  return
 }
 if(frame===1){
  if(i===5)tone(860,810,.22,.13)
  if(i===6){air(540,105,.42,.61);tone(92,160,.26,.31)}
  if(i===7)for(const t of [0,.047,.14])tone(329,97,.087,.28,t)
  if(i===8)for(let k=0;k<5;k++)air(900+k*510,260,.12,.46,k*.037)
  if(i===9)air(910,190,.33,.6)
  if(i===1){tone(215,80,.3,.58);air(4600,800,.18,.72)}
  if(i===0||i===2){tone(370,92,.12,.37);air(2800,680,.17,.46)}
  if(i===3)air(520,1900,.27,.36,0,.065)
  return
 }
 tone([155,155,155,155,155,204,89,174,125,107][i],39,.71,.69)
 if(i===5){air(2600,420,.83,.84);tone(940,178,.62,.27,.04)}
 if(i===6){for(const h of [490,841,1742])play('sine',h,h*.88,.76,.16);air(1800,140,.34,.94)}
 if(i===7)for(const t of [0,.093,.21]){air(3100,840,.31,.52,t);tone(388-t*660,182,.22,.22,t)}
 if(i===8){tone(770,98,.53,.47);for(let k=0;k<6;k++)air(4200,1190,.09,.59,k*.026)}
 if(i===9){air(230,2400,.7,.82,0,.048);for(let k=0;k<6;k++)tone(175+k*36,69,.24,.21,k*.038)}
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
 bus.gain.setTargetAtTime(active?w*document.getElementById('volume').value/100:0,t,!active?.005:w===0?.019:w<.32?.09:w>.4?.85:.51)
}
document.addEventListener('visibilitychange',()=>mix())

export function doorCue(kind,pan=0){
 const thud=(hz,v,t=0)=>hit('triangle',hz,41,.39,v,t,pan)
 const scrape=(hz,lo,len,v,t=0)=>hit('noise',hz,lo,len,v,t,pan)
 if(kind==='slide'){scrape(340,1450,.64,.56);thud(182,.26,.49)}
 if(kind==='bang'){thud(213,.81);scrape(2700,130,.65,.85);thud(112,.5,.068)}
 if(kind==='step'){thud(145,.46);scrape(840,230,.21,.5)}
 if(kind==='shut')scrape(380,2400,.24,.67)
 if(kind==='latch'){thud(186,.86);scrape(3900,290,.38,.92);thud(320,.29,.04)}
 if(kind==='pound'){thud(103,.65);scrape(470,170,.46,.48)}
}
export function foot(id,p,side){
 const volume=.19+.55*p*p
 const crawl=id===0||id===2
 const weight=[.9,1,.65,1.25,.83,1,1.4,.86,1.1,1,.8,1.15,.85,1.42,1,1.08,1.32,.8,1.15,1.36][id]
 hit('triangle',(crawl?240:167)/weight,53,.18,volume,0,side)
 hit('noise',crawl?2600:1100,185,crawl?.24:.13,volume*.77,.013,side)
 if(id===15)hit('noise',3300,940,.16,volume*.29,.037,side)
 if(id===16)hit('sine',670,530,.18,volume*.13,.032,side)
 if(id===17)hit('noise',1720,240,.1,volume*.63,.057,-side)
 if(id===18)hit('triangle',360,91,.12,volume*.37,.069,side)
 if(id===19)hit('noise',5100,2150,.21,volume*.32,.062,side)
 if([6,13,19].includes(id))hit('sine',1370/weight,870,.14,volume*.14,.032,side)
 if([1,9,11].includes(id))hit('noise',3400,720,.16,volume*.54,.044,side)
}

export function collision(id,pan,near){
 const mass=1+(id%5)*.065
 hit('triangle',188/mass,39,.44,.69+.13*near,0,pan)
 hit('noise',2360,175,.29,.8,.008,pan)
 hit('sine',97/mass,54,.61,.47,.022,0)
 // Metal latch rattles after the door flexes.
 for(const t of [.066,.119+id%4*.013])hit('noise',3600,790,.12,.31,t,-pan)
}
export function lastBreath(id,pan){
 hit('noise',430+id*24,2200,.19,.27,0,pan,.08)
 hit('triangle',102,56,.17,.18,.022,pan)
}
export function keyStrike(){
 hit('noise',1100,180,.13,.19)
 for(const hz of [110,111.5,221,442])hit('sine',hz,hz*.996,1.65,.075)
}
