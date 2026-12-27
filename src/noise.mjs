let ctx,out,noise
export function audio(on){
 if(!ctx){
 ctx=new AudioContext();out=ctx.createGain();out.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 ctx.resume();enabled=on
 if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)}
 if(on&&!loading){
 loading=true
 fetch(new URL('../assets/last-roll-call.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
 const source=ctx.createBufferSource()
 source.buffer=buffer;source.loop=true;source.connect(bus);source.start()
 }).catch(e=>{loading=false;console.warn(e)})
 }
 mix()
}
function hit(type,hz,end,length,volume,delay=0){
 if(!ctx)return
 const t=ctx.currentTime+delay,g=ctx.createGain(),n=type==='noise'
 const s=n?ctx.createBufferSource():ctx.createOscillator(),f=n?ctx.createBiquadFilter():s
 if(n){s.buffer=noise;f.type='bandpass';s.connect(f)}else s.type=type
 f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+length)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 f.connect(g);g.connect(out);s.start(t);s.stop(t+length)
}
export function knock(){hit('triangle',280,80,.21,.35);hit('noise',1400,300,.15,.32)}

let enabled=false,loading=false,bus,weight=.8
export function mix(w=weight){
 weight=w
 if(!bus)return
 const active=enabled&&!document.hidden,t=ctx.currentTime
 out.gain.setTargetAtTime(active?.38:0,t,.006)
 bus.gain.setTargetAtTime(active?w*document.getElementById('volume').value/100:0,t,!active?.005:w===0?.019:.62)
}
document.addEventListener('visibilitychange',()=>mix())
export function scare(i,j){
 const hiss=(...p)=>hit('noise',...p),tone=(...p)=>hit('triangle',...p)
 if(j===0){
 if(i===0)for(let k=0;k<3;k++)hiss(620,3200,.28,.55,k*.08)
 if(i===2)hiss(4500,390,1.1,.56)
 if(i===3)tone(68,135,.42,.38)
 if(i===4){tone(421,250,.43,.22);hiss(950,4200,.58,.55,.12)}
 return
 }
 if(j===1){if(i===1)hiss(5700,800,.19,.72);return}
 hit('sine',132,43,.46,.32)
 if(i===0){tone(410,61,.7,.8);hiss(2800,420,.27,.68)}
 if(i===1){hiss(5700,800,.32,.9);tone(175,50,.38,.85);for(const h of [1080,1690,2410])hit('sine',h,h*.97,.65,.14)}
 if(i===2)for(let k=0;k<4;k++)tone(690-k*65,110,.41,.32,k*.07)
 if(i===3){for(const h of [360,531,789])hit('sawtooth',h,h*2.1,.7,.14);hiss(2200,500,.9,.75)}
 if(i===4){hiss(3700,120,.83,1);tone(150,32,.75,.88)}
 hiss(930,320,.74,.17,.34)
}
