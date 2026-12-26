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
   const fade=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.14)/.69)))
   if(t<.14||t>.83){next();return}
   if(cue<0){cue=1;fx('step',side*.35)}
   const H=h*(stair?.18:.20)
   const x=w*(.5+side*(stair?.075:.10)+Math.sin(t*2)*.012)
   const y=h*(kind==='up'?.46:.61)
   contact(ctx,x,y,H)
   figure(ctx,ghost,x,y,H,.31,fade*.68)
   function next(){raf=requestAnimationFrame(frame)}
   next()
  }
  raf=requestAnimationFrame(frame)
  return true
 }
 return {play,clear}
}
