let ac,out,air,noise,introDucked=false
// Keep the existing ambient bed and game effects silent during the cinematic.
export function duckIntro(active){
 introDucked=active
 if(out)out.gain.setValueAtTime(active?0:.52,ac.currentTime)
}
export async function setEnabled(enabled){
 if(!enabled){
  musicEnabled=false;mixMusic()
  hush()
  if(ac?.state==='running')await ac.suspend()
  return false
 }
 if(!ac){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)throw Error('Web Audio unavailable')
  ac=new Context()
  out=ac.createGain();out.gain.value=introDucked?0:.52
  out.connect(ac.createDynamicsCompressor()).connect(ac.destination)
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
  const d=noise.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  const wind=ac.createBufferSource(),f=ac.createBiquadFilter()
  wind.buffer=noise;wind.loop=true;f.frequency.value=340
  air=ac.createGain();air.gain.value=.075
  wind.connect(f).connect(air).connect(out);wind.start()
 }
 musicEnabled=true
 const resumed=ac.resume()
 mixMusic()
 await resumed
 return true
}
export function toggle(){return setEnabled(ac?.state!=='running')}
function burst(freq,end,duration,volume,delay=0,pan=0,tone=false){
 if(ac?.state!=='running')return
 const t=ac.currentTime+delay,g=ac.createGain(),s=ac.createStereoPanner()
 s.pan.value=pan
 const a=tone?ac.createOscillator():ac.createBufferSource()
 let f=a
 if(!tone){a.buffer=noise;f=ac.createBiquadFilter();f.type='bandpass';a.connect(f)}
 f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 f.connect(g).connect(s).connect(out);a.start(t);a.stop(t+duration)
}
export function turnSound(change,id,pan){
 const pitch=.81+(id*7%20)*.021
 const [from,to,length]=({tilt:[1180,225,.16],veil:[430,1880,.27],fold:[760,93,.18],echo:[1350,380,.19],hollow:[310,76,.33]})[change]
 burst(from*pitch,to,length,.18,0,pan)
 burst(165*pitch,52,.21,.14,.016,pan,true)
 if(change==='echo'||change==='fold')burst(from*.75,to,.15,.105,.092,-pan)
}
export function fx(name,pan=0){
 if(name==='latch'){
  burst(142,38,.24,.36,0,0,true);burst(1360,240,.15,.24,0,pan)
  burst(2480,750,.10,.14,.09,-pan);burst(245,68,.18,.10,.12,-pan,true)
  return
 }
 if(name==='radio'){
  for(const d of [0,.11,.28])burst(3200,710,.09,.22,d,pan)
 }else if(name==='wind'){
  burst(420,1450,.58,.29,0,pan);burst(980,240,.74,.22,.15,-pan)
 }else if(name==='pound'){
  burst(165,39,.34,.48,0,pan,true);burst(920,100,.19,.42,0,pan)
  burst(2400,550,.16,.2,.035,pan)
 }else if(name==='knock'){
  for(const d of [0,.19,.55]){burst(120,46,.19,.35,d,-.8,true);burst(520,110,.14,.24,d,-.8)}
 }else if(name==='followstep'){
  burst(190,48,.24,.12,0,pan,true);burst(680,140,.23,.085,0,pan);burst(370,100,.35,.04,.06,-pan)
 }else if(name==='breath'){burst(1800,580,.83,.16,0,.75)}
 else if(name==='scrape'){burst(1250,240,.24,.31,0,pan);burst(92,46,.12,.23,0,pan,true)}
 else if(name==='open'||name==='shut'){
  const d=name==='open'?.78:.32
  burst(950,220,d,.31);burst(360,110,d,.09,.04,0,true)
  burst(150,43,.21,.42,d-.06,0,true);burst(3100,750,.13,.25,d)
 }else if(name==='grip'){
  burst(210,42,.19,.38,0,pan,true);burst(2100,510,.14,.28,0,pan)
 }else if(name==='strain'){
  burst(390,91,.36,.23,0,pan,true);burst(940,240,.39,.28,0,pan);burst(1650,310,.25,.13,.07,-pan)
 }else if(name==='claw'){
  burst(3500,960,.22,.2,0,pan);burst(2200,380,.28,.18,.12,pan)
 }else if(name==='grappleImpact'){
  burst(130,36,.24,.38,0,pan,true);burst(680,105,.24,.29,0,pan);burst(2100,350,.15,.19,.025,pan)
 }else if(name==='grappleBreath'){
  burst(1700,430,.75,.16,0,.2);burst(340,162,.44,.07,.15,-.2,true)
 }else if(name==='rush'){
  burst(102,35,.32,.31,0,pan,true);burst(280,1700,.38,.23,.045,pan);burst(2400,340,.29,.16,.08,-pan)
 }else if(name==='caught'){
  burst(350,2300,.7,.35);burst(190,39,.68,.47,0,0,true)
  burst(2100,220,.48,.23,.08)
 }else if(name==='off'){burst(3500,210,.16,.4)}
 else{
  const fast=name==='run'
  burst(840,160,.17,fast?.36:.2,0,pan)
  burst(fast?145:106,44,.17,fast?.36:.21,0,pan,true)
  burst(490,160,.29,.09,.08,-pan)
 }
}

// Use the device's Korean voice. Captions and the breath cue work without it.
let cry
export function hush(){
 if(cry){window.speechSynthesis?.cancel();cry=null}
}
export function plead(){
 if(ac?.state!=='running')return
 fx('breath')
 const synth=window.speechSynthesis
 if(!synth||!window.SpeechSynthesisUtterance)return
 hush()
 const line=new SpeechSynthesisUtterance('살려 주세요!')
 line.lang='ko-KR'
 const ko=synth.getVoices().find(v=>v.lang.startsWith('ko'))
 if(!ko&&synth.getVoices().length)return
 if(ko)line.voice=ko
 line.volume=.82;line.pitch=1.24;line.rate=1.12
 cry=line
 line.onend=line.onerror=()=>{if(cry===line)cry=null}
 synth.speak(line)
}

// Short material transients and detuned breath, routed through the game's limiter.
export function breachSound(name,id,pan=0){
 if(ac?.state!=='running')return
 const pitch=.77+(id*7%20)*.024
 const side=pan
 if(name==='brace'){
  burst(235,57,.18,.08,0,-side,true)
  burst(730,190,.16,.11,.02,side)
 }else if(name==='strike'){
  burst(146,33,.46,.37,0,0,true)
  burst(370*pitch,1920*pitch,.27,.35,.01,side)
  burst(1680*pitch,470,.44,.25,.078,-side)
  burst(306*pitch,93,.34,.095,.06,side,true)
  burst(312*pitch,86,.35,.075,.064,-side,true)
  // A short reflection from the opposite wall, then breath into blackout.
  burst(1860*pitch,330,.20,.105,.088+(id%5)*.009,-side)
  burst(2800,360,.26,.115,.172,0)
  burst(820*pitch,135,.24,.11,.235,side*.4)
 }else if(name==='snap'||name==='knock'){
  const hard=name==='snap'
  burst(hard?193:130,42,.215,.30,0,side,true)
  burst(2380*pitch,280,.16,hard?.29:.19,0,side)
  burst(740,105,.19,.18,hard?.055:.09,-side)
 }else if(name==='creak'){
  burst(402*pitch,152,.21,.063,0,side,true)
  burst(1300*pitch,430,.22,.145,.01,side)
 }else{
  const metal=name==='scrape'
  burst((metal?3050:1630)*pitch,350,.32,.20,0,side)
  burst(name==='drag'?220:360,68,.30,.15,.015,-side,true)
  burst(550,1280*pitch,.17,.12,.07,side)
 }
}

let musicEnabled=false,track,bus,loading,phase='title',level=.55
export function musicMix(scene,volume=level){
 phase=scene||'title'
 level=volume
 mixMusic()
}
function mixMusic(){
 if(!ac)return
 const audible=musicEnabled&&!document.hidden&&level>0
 if(audible&&!track&&!loading){
  loading=true
  fetch(new URL('../assets/last-roll-call.mp3',import.meta.url))
   .then(r=>{if(!r.ok)throw Error('Music unavailable');return r.arrayBuffer()})
   .then(data=>ac.decodeAudioData(data))
   .then(buffer=>{
    bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination)
    track=ac.createBufferSource();track.buffer=buffer;track.loop=true
    track.connect(bus);track.start();mixMusic()
   }).catch(e=>console.warn('Background music',e)).finally(()=>loading=false)
 }
 if(!bus)return
 const weight=({title:.88,intro:.44,map:.48,end:.62,grapple:.08,rush:0,breach:0,caught:0})[phase]??.24
 const t=ac.currentTime
 bus.gain.cancelScheduledValues(t)
 if(!audible)bus.gain.setValueAtTime(0,t)
 else bus.gain.setTargetAtTime(weight*level,t,weight<.1?.04:.42)
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',mixMusic)
