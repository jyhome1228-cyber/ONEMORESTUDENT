import {apparition} from './posture.mjs?v=27b'
import {fx} from './sound.mjs?v=20261227-phase24'
import {figure,contact} from './cast.mjs?v=20261227-phase24'
import {resetAim,shining} from './torch.mjs'

export function passage(board,cast){
 const layer=document.getElementById('presence'),ctx=layer.getContext('2d')
 let raf,lastKind='',timers=[]
 function clear(){
  cancelAnimationFrame(raf)
  for(const timer of timers)clearTimeout(timer)
  timers=[]
  layer.hidden=true
  delete board.dataset.scare
  delete board.dataset.watch
  delete board.dataset.followSteps
 }
 function follow(){
  if(Math.random()>.62)return
  const side=Math.random()<.5?-1:1
  const delays=[1250,1960,2920,3480].map(v=>v+Math.random()*250)
  delays.forEach((delay,i)=>timers.push(setTimeout(()=>{
   if(board.hidden||board.dataset.view!=='hall'||document.hidden)return
   fx('followstep',side*(i%2?.15:.68))
   board.dataset.followSteps=String(i+1)
  },delay)))
 }
 function play(kind,zone){
  const annex=zone==='A1F'
  const omen=document.getElementById('omen')
  clear()
  const stair=kind!=='hall'
  if(!stair){resetAim();follow()}
  if(stair&&lastKind===kind){lastKind='';return false}
  if(!annex&&Math.random()>(stair?.32:.55))return false
  lastKind=kind
  // A stairwell uses footsteps, not a free-floating miniature cutout.
  if(stair){timers.push(setTimeout(()=>{if(!board.hidden&&!document.hidden)fx('step',.42)},780));return true}
  const special=annex&&cast.omens?.length
  const identity=Math.floor(Math.random()*(special?cast.omens.length:20))
  const ghost=special?cast.omens[identity]:cast[1][identity]
  const side=Math.random()<.5?-1:1
  let cue=-1,start=performance.now(),last=start,exposure=0,dispelled=0
  const duration=stair?1540:7900+Math.random()*2300
  layer.hidden=false
  board.dataset.scare=kind
  function frame(now){
   if(board.hidden)return clear()
   if(document.hidden){start+=now-last;last=now;raf=requestAnimationFrame(frame);return}
   const t=(now-start)/duration,delta=Math.max(0,Math.min(100,now-last));last=now
   if(t>=1||(dispelled&&now-dispelled>=440)){
    if(annex)omen.textContent='그림자가 사라졌다.'
    layer.hidden=true;delete board.dataset.scare;delete board.dataset.watch
    return
   }
   const w=board.clientWidth,h=board.clientHeight
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
   ctx.clearRect(0,0,w,h)
   if(t<.10){raf=requestAnimationFrame(frame);return}
   const H=annex?Math.min(h*.28,w*.38):Math.min(h*.24,w*.35)
   const x=w*.5+side*(annex?H*.15:w*.035)
   const y=h*.67
   const fade=Math.min(1,(t-.1)*10,(1-t)*7)
   if(!stair&&!dispelled){
    board.dataset.watch='visible'
    if((!annex||t>.26)&&shining(x,y-H*.55,w,h))exposure+=delta
    else exposure=Math.max(0,exposure-delta*2)
    if(exposure>=150){dispelled=now;board.dataset.watch='dispelled';fx('breath',side*.55)}
   }
   if(cue<0){cue=1;if(stair)fx('step',side*.35)}
   contact(ctx,x,y,H)
   const visibility=fade*(dispelled?Math.max(0,1-(now-dispelled)/440):1)
   if(annex){
    const offset=H*(.27+.11*Math.sin(t*6))
    ctx.save()
    ctx.shadowColor='#b7cadd';ctx.shadowBlur=H*.035
    figure(ctx,cast[0][0],x-side*offset,y,H*.94,.08,.95*visibility)
    ctx.restore()
    const line=visibility>.25?'그림자가 하나 더 보인다.':'복도 끝에서 무언가 움직인다.'
    if(omen.textContent!==line)omen.textContent=line
   }
   apparition(ctx,ghost,x,y,H,annex?.8:.48,identity,(now-start)*.00055,0,{still:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,opacity:visibility})
   raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
  return true
 }
 return {play,clear}
}
