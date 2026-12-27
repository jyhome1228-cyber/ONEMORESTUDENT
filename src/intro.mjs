// Full-screen opening. The native video clock keeps sound and motion synchronized.
export function createStartCinematic(root,{onSound,onComplete}){
 const video=root.querySelector('video'),sound=root.querySelector('#introSound')
 const skip=root.querySelector('#introSkip'),status=root.querySelector('#introStatus')
 let active=false,loadTimer,watchdog,generation=0
 const updateSound=()=>{
  sound.textContent=video.muted?'소리 켜기':'소리 끄기'
  sound.setAttribute('aria-pressed',String(!video.muted))
 }
 function finish(){
  if(!active)return
  active=false;generation++;clearTimeout(loadTimer);clearTimeout(watchdog)
  video.pause();video.removeAttribute('src');video.load()
  root.hidden=true
  onComplete()
  document.querySelector('#wing0')?.focus({preventScroll:true})
 }
 function requestPlay(){
  const attempt=generation
  video.play().catch(error=>{
   if(!active||attempt!==generation)return
   // Some mobile browser settings refuse unmuted media even from a click.
   if(!video.muted&&error.name==='NotAllowedError'){
    video.muted=true;updateSound();onSound(false)
    video.play().catch(()=>{if(active&&attempt===generation)finish()})
   }else finish()
  })
 }
 video.addEventListener('playing',()=>{
  if(!active)return
  clearTimeout(loadTimer);status.hidden=true
 })
 video.addEventListener('ended',finish)
 video.addEventListener('error',finish)
 skip.onclick=finish
 sound.onclick=()=>{
  if(!active)return
  video.muted=!video.muted;updateSound();onSound(!video.muted)
  if(video.paused)requestPlay()
 }
 root.addEventListener('keydown',event=>{
  if(!active)return
  if(event.key==='Escape'){event.preventDefault();finish()}
  if(event.key==='Tab'){event.preventDefault();(document.activeElement===skip?sound:skip).focus()}
 })
 return {
  get active(){return active},
  play(enabled){
   if(active)return
   active=true;generation++;root.hidden=false;status.hidden=false
   video.muted=!enabled;updateSound()
   const portrait=matchMedia('(orientation: portrait)').matches
   const filename=portrait?'start-portrait.mp4':'start-landscape.mp4'
   video.src=new URL('../assets/intro/'+filename,import.meta.url).href
   loadTimer=setTimeout(finish,6000);watchdog=setTimeout(finish,15000)
   // Called during the click/touch, not after a timer, for iOS audio approval.
   requestPlay();skip.focus({preventScroll:true})
  }
 }
}
