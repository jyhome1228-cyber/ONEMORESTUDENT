let ctx,out,noise
export function audio(on){
 if(!ctx){
 ctx=new AudioContext();out=ctx.createGain();out.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 ctx.resume();out.gain.value=on?.38:0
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
export function scare(i,d){
 const hiss=(...p)=>hit('noise',...p),tone=(...p)=>hit('triangle',...p)
 if(i===0){for(let j=0;j<4;j++)hiss(620,3200,.32,.6,j*.08);tone(410,61,.7,.8,d)}
 if(i===1){for(const t of [.18,d]){hiss(5700,800,.32,.9,t);tone(175,50,.38,.85,t);for(const h of [1080,1690,2410])hit('sine',h,h*.97,.65,.14,t)}}
 if(i===2){hiss(4500,390,1.4,.56);for(let j=0;j<4;j++)tone(690-j*65,110,.41,.32,d+j*.07)}
 if(i===3){tone(68,135,.65,.38);for(const h of [360,531,789])hit('sawtooth',h,h*2.1,.7,.17,d);hiss(2200,500,.9,.75,d)}
 if(i===4){tone(421,250,.43,.22);hiss(950,4200,.58,.55,.12);hiss(3700,120,.83,1,d);tone(150,32,.75,.88,d)}
}
