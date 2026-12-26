import {rects} from './rects.mjs'
export function castSheets(images){
 return rects.map((group,i)=>group.map(([x,y,w,h],j)=>{
  const frame=document.createElement('canvas')
  frame.width=w;frame.height=h
  const c=frame.getContext('2d',{willReadFrequently:true})
  c.drawImage(images[i+(j>=15?8:3*Math.floor(j/5))],x,y,w,h,0,0,w,h)
  const shade=frame.cloneNode()
  const d=shade.getContext('2d',{willReadFrequently:true})
  d.drawImage(frame,0,0);d.globalCompositeOperation='source-in'
  d.fillStyle='#070a09';d.fillRect(0,0,w,h)
  return {frame,shade}
 }))
}
export function figure(ctx,{frame,shade},x,y,H,light,opacity=1){
 const W=H*frame.width/frame.height
 ctx.save()
 ctx.globalAlpha=opacity
 ctx.drawImage(shade,x-W/2,y-H,W,H)
 ctx.globalAlpha=opacity*light
 ctx.drawImage(frame,x-W/2,y-H,W,H)
 ctx.restore()
}
export function contact(ctx,x,y,H){
 ctx.save();ctx.translate(x,y);ctx.scale(H*.24,H*.034)
 const g=ctx.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'#000b');g.addColorStop(1,'#0000')
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
// Alternate planted feet. The upper body pivots about the pelvis.
export function stride(ctx,look,x,y,H,light,n,panic,rush=false){
 const phase=n*Math.PI, step=Math.sin(phase),weight=Math.cos(phase)
 const rise=step*step*(panic?.019:.009)
 const hip=y-(.36+rise)*H
 contact(ctx,x,y,H)
 for(const side of [-1,1]){
  const lift=Math.max(0,side*step)
  ctx.save()
  ctx.translate(x,hip)
  ctx.rotate(side*weight*(panic?.068:.033))
  ctx.scale(1,1+rise/.36-lift*lift*(panic?.29:.115))
  ctx.beginPath();ctx.rect(side<0?-H:0,0,H,H);ctx.clip()
  figure(ctx,look,0,.36*H,H,light)
  ctx.restore()
 }
 ctx.save()
 ctx.translate(x,hip)
 ctx.rotate(weight*(rush?.082:panic?.04:.017))
 ctx.beginPath();ctx.rect(-H,-H,2*H,H*1.024);ctx.clip()
 figure(ctx,look,0,.36*H,H,light)
 ctx.restore()
}
