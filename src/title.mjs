// Animate the existing SVG title and transfer into the school. No media player.
export const TITLE_EXIT_MS=920
export function createTitleMotion(cover,{onComplete,reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,schedule=setTimeout,cancel=clearTimeout}){
 let active=false,timer=null
 const reset=()=>{
  if(timer!==null)cancel(timer)
  timer=null;active=false;delete cover.dataset.departing;cover.inert=false
 }
 function finish(){
  if(!active)return
  reset();cover.hidden=true;onComplete()
 }
 return {
  get active(){return active},
  show(){reset();cover.hidden=false;cover.focus?.({preventScroll:true})},
  play(){
   if(active||cover.hidden)return false
   active=true
   if(reduced()){finish();return true}
   cover.dataset.departing='true';cover.inert=true
   timer=schedule(finish,TITLE_EXIT_MS)
   return true
  },
  finish
 }
}
