// Full-screen opening. Native media keeps the original motion and sound synchronized.
// WebM / MP4 cover different browser decoders; a CSS intro covers media failures.
export function createStartCinematic(root,{onSound,onFallback=()=>{},onComplete}){
 const video=root.querySelector('video'),sound=root.querySelector('#introSound')
 const skip=root.querySelector('#introSkip'),status=root.querySelector('#introStatus')
 const fallbackView=root.querySelector('#introFallback')
 let active=false,fallback=false,loadTimer,watchdog,generation=0,sourceGeneration=0,formats=[],formatIndex=0,orientation,desiredSound
 const updateSound=()=>{
  sound.textContent=video.muted?'소리 켜기':'소리 끄기'
  sound.setAttribute('aria-pressed',String(!video.muted))
 }
 function finish(){
  if(!active)return
  active=false;generation++;sourceGeneration++;clearTimeout(loadTimer);clearTimeout(watchdog)
  video.pause();video.removeAttribute('src');video.load()
  fallbackView.hidden=true;root.hidden=true
  onComplete()
  document.querySelector('#wing0')?.focus({preventScroll:true})
 }
 function showFallback(){
  if(!active||fallback)return
  fallback=true;sourceGeneration++;clearTimeout(loadTimer);clearTimeout(watchdog)
  video.pause();video.removeAttribute('src');video.load()
  video.muted=!desiredSound;updateSound()
  status.hidden=true;fallbackView.hidden=false;onFallback()
  watchdog=setTimeout(finish,8000)
 }
 function nextSource(){
  if(!active||fallback)return
  formatIndex++
  if(formatIndex>=formats.length){showFallback();return}
  playSource()
 }
 function requestPlay(){
  const attempt=generation,source=sourceGeneration
  video.play().catch(error=>{
   if(!active||fallback||attempt!==generation||source!==sourceGeneration)return
   if(!video.muted&&error.name==='NotAllowedError'){
    // The browser may require a second gesture. Keep the game preference
    // intact; only this video's track is temporarily muted.
    video.muted=true;updateSound()
    video.play().catch(()=>{if(active&&!fallback&&attempt===generation&&source===sourceGeneration)nextSource()})
   }else nextSource()
  })
 }
 function playSource(){
  clearTimeout(loadTimer);sourceGeneration++
  const filename='start-'+orientation+'.'+formats[formatIndex]
  // Version the media URL to prevent an old Pages CDN 404 from being reused.
  video.muted=!desiredSound;updateSound()
  video.src=new URL('../assets/intro/'+filename+'?v=20261227-2',import.meta.url).href
  status.hidden=false
  loadTimer=setTimeout(nextSource,5000)
  requestPlay()
 }
 video.addEventListener('playing',()=>{
  if(!active||fallback)return
  clearTimeout(loadTimer);status.hidden=true
 })
 video.addEventListener('ended',()=>{if(!fallback)finish()})
 video.addEventListener('error',nextSource)
 skip.onclick=finish
 sound.onclick=()=>{
  if(!active)return
  video.muted=!video.muted;desiredSound=!video.muted;updateSound();onSound(desiredSound)
  if(!fallback&&video.paused)requestPlay()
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
   active=true;fallback=false;generation++;root.hidden=false;fallbackView.hidden=true;status.hidden=false
   desiredSound=enabled;video.muted=!enabled;updateSound();orientation=matchMedia('(orientation: portrait)').matches?'portrait':'landscape'
   formats=video.canPlayType('video/webm; codecs="vp9, opus"')?['webm','mp4']:['mp4','webm'];formatIndex=0
   watchdog=setTimeout(showFallback,15000)
   // Called directly during the Start click or touch for mobile audio approval.
   playSource();skip.focus({preventScroll:true})
  }
 }
}
