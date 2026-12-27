// Inverse perspective of a straight corridor. At a given screen radius
// the floor, ceiling and walls are at the same distance down the hall.
export async function walkHall(host,image,from,to,reverse,step,short=false){
 const frame=document.createElement('canvas')
 frame.className='walkFrame'
 const w=frame.width=Math.min(innerWidth,800)
 const h=frame.height=Math.min(innerHeight,660)
 const c=frame.getContext('2d',{alpha:false})
 const mobile=innerWidth<=innerHeight
 const W=mobile?w*2.13:w,H=mobile?h*.76:h
 const iw=image.naturalWidth,ih=image.naturalHeight
 if(!iw)return
 const source=document.createElement('canvas')
 source.width=iw;source.height=ih
 const input=source.getContext('2d')
 input.drawImage(image,0,0)
 const pixels=new Uint32Array(input.getImageData(0,0,iw,ih).data.buffer)
 const out=c.createImageData(w,h),dest=new Uint32Array(out.data.buffer)
 const beats=short?2:4,span=beats*360
 const start=performance.now()
 let last=-1
 host.append(frame)
 await new Promise(resolve=>{
  function draw(now){
   const t=Math.min(1,Math.max(0,(now-start)/span))
   const p=t*t*(3-2*t),phase=t*beats,weight=Math.sin(Math.PI*t)
   const n=Math.floor(phase+.12)
   if(n>last&&n<beats){last=n;step(n)}
   const travel=reverse?1-p:p
   const side=mobile?(from+(to-from)*p-.5)*-1.13*(1-.85*weight):0
   const x=w*(.5+side+.009*weight*Math.sin(phase*Math.PI))
   const y=h*(.5+.011*weight*Math.cos(phase*Math.PI*2))
   // Project one sample per pixel. Dissolve between bays near the
   // vanishing point instead of stretching the distant wall past the camera.
   const blend=Math.min(1,Math.max(0,(travel-.32)/.36))
   const depth=travel*1.08
   const mix=blend*blend*(3-2*blend)
   for(let j=0,k=0;j<h;j++){
    const v=(j-y)/H,ay=Math.abs(v)
    for(let i=0;i<w;i++,k++){
     const u=(i-x)/W,r=2*Math.max(Math.abs(u),ay)
     if(r>1){dest[k]=0xff060504;continue}
     const near=1/(1+depth*r),far=1/Math.max(.2,1+(depth-1.08)*r)
     const a=pixels[((.5+v*near)*ih|0)*iw+((.5+u*near)*iw|0)]
     if(!mix||r*far>=1){dest[k]=a;continue}
     const b=pixels[((.5+v*far)*ih|0)*iw+((.5+u*far)*iw|0)]
     const m=mix*Math.min(1,(1-r*far)*7)
     dest[k]=0xff000000|((a&255)*(1-m)+(b&255)*m)|((((a>>8)&255)*(1-m)+((b>>8)&255)*m)<<8)|((((a>>16)&255)*(1-m)+((b>>16)&255)*m)<<16)
    }
   }
   c.putImageData(out,0,0)
   c.fillStyle='rgba(0,3,4,'+(.19*weight)+')';c.fillRect(0,0,w,h)
   frame.style.opacity=String(Math.min(1,Math.min(p,1-p)*10))
   if(t<1)requestAnimationFrame(draw)
   else{frame.remove();frame.width=source.width=0;resolve()}
  }
  requestAnimationFrame(draw)
 })
}
