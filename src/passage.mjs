import {fx} from './sound.mjs'
import {figure,contact} from './cast.mjs'

export function passage(board,cast){
 const layer=document.getElementById('presence'),ctx=layer.getContext('2d',{willReadFrequently:true})
 let raf,lastKind=''
 function clear(){
  cancelAnimationFrame(raf)
  layer.hidden=true
  delete board.dataset.scare
 }
 function play(kind){
  clear()
  const stair=kind!=='hall'
  if(lastKind===kind){lastKind='';return false}
  if(Math.random()>(stair?.32:.4))return false
  lastKind=kind
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const ghost=cast[1][Math.floor(Math.random()*cast[1].length)]
  const student=cast[0][Math.floor(Math.random()*cast[0].length)]
  const side=Math.random()<.5?-1:1
  let cue=-1,start=performance.now()
  layer.hidden=false
  board.dataset.scare=kind
  function frame(now){
   if(board.hidden||document.hidden)return clear()
   const t=(now-start)/(stair?1540:2940)
   if(t>=1)return clear()
   const w=board.clientWidth,h=board.clientHeight
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
   ctx.clearRect(0,0,w,h)
   const beats=stair?[.09,.32,.55,.72,.82]:[.15,.4,.49,.7,.8]
   const stage=beats.filter(b=>t>=b).length
   if(stage!==cue){
    cue=stage
    if(stage)fx((stair?['step','step','run','run','scrape']:['step','off','step','off','breath'])[stage-1],side*.55)
   }
   if(!stage||t>.96)return next()
   if(stair){
    const k=reduced?.36:Math.min(1,(t-.09)/.85)
    const stride=Math.sin(k*Math.PI*5)
    const H=h*(.21+.94*k*k)
    const y=h*((kind==='up'?.39:.61)+.73*k*k)-Math.abs(stride)*h*.018
    const x=w*(.5+side*(.04+.38*k**3))+stride*H*.025
    contact(ctx,x,y,H)
    figure(ctx,ghost,x,y,H,.16+k*.65,Math.min(1,k*8,(.96-t)*10))
   }else{
    const cut=stage===2||stage===4
    const depth=reduced?1:stage<3?0:stage<5?1:2
    const H=h*[.17,.4,.96][depth]
    const x=w*(.5+side*[.01,.04,.065][depth])
    const y=h*[.59,.72,1.06][depth]
    contact(ctx,x,y,H)
    figure(ctx,stage===5?ghost:student,x,y,H,stage===5?.8:.21)
    if(cut&&!reduced){ctx.fillStyle='#010403';ctx.fillRect(0,0,w,h)}
   }
   function next(){raf=requestAnimationFrame(frame)}
   next()
  }
  raf=requestAnimationFrame(frame)
  return true
 }
 return {play,clear}
}
