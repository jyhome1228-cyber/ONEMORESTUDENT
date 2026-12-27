import {breachSequence,sampleBreach} from './breach.mjs?v=29a'
import {revealPoint,rhythm,chaseClock} from './tempo.mjs?v=27a'
import {apparition,apparitionPosture,posture} from './posture.mjs?v=30a'
import {signature,huntPath,reveal} from './hunt.mjs?v=26a'
import {charge,chooseCharge} from './charge.mjs?v=25b'
import {encounter,motion} from './floor-rules.mjs'
import {approachProgress,approachCadence,approachDepth} from './approach.mjs'
import {resetAim,shining} from './torch.mjs'
import {inspect} from './discovery.mjs?v=30c'
import {campus} from './campus.mjs?v=30c'
let navigation,appearances
import {roomDetail} from './detail.mjs'
import {installNightmares,installOmens,installRefreshedPairs,refreshedPair01,installEyelessPairs,eyelessPair01,castSheets,pairedAtlases,figure,contact,stride} from './cast.mjs?v=30b'
let cast,flash,flashAt,watchExposure=0,watchFade=0,ghostDeck=[],faceDeck=[]
function pick(deck,size){
 if(!deck.length)deck.push(...Array.from({length:size},(_,i)=>i))
 return deck.splice(Math.floor(Math.random()*deck.length),1)[0]
}
import {hauntRoom,ambient} from './haunt.mjs?v=30c'
import {start} from './rescue.mjs?v=30a'
const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d'),main=$('main'),msg=$('#msg'),close=$('#close'),door=$('#door'),result=$('#result')
import {school} from './school.mjs'
const params=new URLSearchParams(location.search),practice=params.has('practice')
// Optional practice scenarios exercise the same production renderer and input path.
const practiceId=practice&&params.has('identity')?Math.max(0,Math.min(19,Math.trunc(Number(params.get('identity')))||0)):null
const practicePattern=practice&&['direct','freeze','blackout','crawl','vanish'].includes(params.get('pattern'))?params.get('pattern'):null
let room='2F/201',list=[]
import {musicMix,turnSound,breachSound,fx,setEnabled,plead,hush} from './sound.mjs?v=30c'
import {createTitleMotion} from './title.mjs?v=20261227-phase23'
import {plate} from './rooms.mjs'
import {isStall,stallDoors,roomSlots,roomTrack,projectRoom,walkPose} from './placement.mjs?v=25b'
import {createStruggle,setHeld,stepStruggle,doorGap,loadIntrusionArt,intrusionBody,drawIntrusion} from './grapple.mjs?v=30c'
const openDoor=$('#open')
let idlePainted=false,scene,ghost=0,slots,opened=new Set(),bathroom=null
let game,images,targets,actor,mode,time,last,w,h,x0,y0,bw,bh,audio,beat
const set=m=>{idlePainted=false;mode=main.dataset.phase=m;musicMix(m);time=0;beat=-1}
// Sound is activated by a real click; the menu needs no video playback.
let soundWanted=!practice
const slider=$('#musicVolume')
try{
 const saved=localStorage.getItem('oms.music')
 if(saved!==null)slider.value=saved
}catch{}
function applyMusic(){
 $('#musicValue').textContent=slider.value+'%'
 musicMix(mode,Number(slider.value)/100)
}
applyMusic()
slider.oninput=()=>{
 applyMusic()
 try{localStorage.setItem('oms.music',slider.value)}catch{}
 if(soundWanted)chooseSound(true)
}
function unlockMusic(event){
 if(event.target.closest?.('#startAudio,#sound,#mapAudio')||!soundWanted)return
 chooseSound(true)
 document.removeEventListener('click',unlockMusic)
 document.removeEventListener('keydown',unlockMusic)
}
document.addEventListener('click',unlockMusic)
document.addEventListener('keydown',unlockMusic)
function updateSoundButtons(){
 for(const button of [$('#sound'),$('#startAudio'),$('#mapAudio')]){
  button.textContent=soundWanted?'소리 끄기':'소리 켜기'
  button.setAttribute('aria-pressed',String(soundWanted))
 }
}
function chooseSound(wanted,activate=true){
 soundWanted=wanted;updateSoundButtons()
 if(activate)return setEnabled(wanted).catch(()=>{if(wanted)$('#sound').textContent=$('#mapAudio').textContent='소리 사용 불가';return false})
 return Promise.resolve(false)
}
$('#sound').onclick=$('#mapAudio').onclick=()=>chooseSound(!soundWanted)
$('#startAudio').onclick=()=>chooseSound(!soundWanted,true)
updateSoundButtons()
const impacts=[470,750,1030,1720,1960]
let pounding=false,hits=0
function ready(){
 set('door');hud();door.className='shut ready';openDoor.hidden=false
 // Keep the entry door clean: no oversized random face on its glass.
 const presence=game.hasPresence(room)
 openDoor.textContent=presence?'다시 열기':'문 열기'
 msg.textContent=presence?'아직 안에서 인기척이 느껴진다. 다시 문을 열까?':'문을 열고 안을 살펴보세요'
 targets.forEach(t=>t.el.hidden=true)
}
openDoor.onclick=()=>{
 if(mode!=='door')return
 set('opening');hud();fx('open');door.className='';openDoor.hidden=true;msg.textContent=''
}
function idle(){
 resetAim()
 set('idle');game.visit(room);hud();targets.forEach(t=>{t.light=0;t.el.hidden=!!t.spot})
 msg.textContent=isStall(room)&&targets.length?'칸 문을 하나씩 열어 확인하세요.':!targets.length?(isStall(room)?'세 칸 모두 확인했습니다. 복도로 돌아가세요.':'아무도 없다. 복도로 돌아가세요.'):targets.some(t=>t.spot)?'어둠 속을 손전등으로 살펴보세요.':'학생을 한 명씩 불러 보세요.'
}
const plateCanvas=document.createElement('canvas')
canvas.before(plateCanvas)
let dirty=true,mechanical=null,artRoom=null,omenDeck=[]
// One full frame per location. Retain the original sheet while it decodes.
let roomPhoto=null
function requestPhoto(){
 roomPhoto=null
 if(!scene||isStall(room)||room==='B1/기계실'||(scene[0]===1&&scene[1]===3))return
 const target=room,img=new Image()
 img.src='./assets/backgrounds/hd/r'+scene[0]+scene[1]+'.webp'
 img.decode().then(()=>{
  if(room!==target)return
  roomPhoto=img;dirty=true;idlePainted=false
 }).catch(()=>{}) // Keep the bundled fallback if the network drops.
}
function resize(){
 dirty=true
 idlePainted=false
 w=main.clientWidth;h=main.clientHeight
 const d=Math.min(2,devicePixelRatio,Math.max(1,Math.sqrt(3400000/(w*h))))
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 ;({x0,y0,bw,bh}=projectRoom(room,w,h,isStall(room)&&bathroom?.naturalWidth?bathroom.naturalWidth/bathroom.naturalHeight:1672/941))
}
window.addEventListener('resize',resize);resize()
const board=$('#board'),cover=$('#cover'),back=$('#back'),mapBack=$('#mapBack')
const titleMotion=createTitleMotion(cover,{onComplete:()=>{
 begin()
 if(!practice){board.dataset.titleArrival='true';$('#wing0').focus({preventScroll:true})}
}})
board.addEventListener('animationend',event=>{
 if(event.animationName==='title-map-in')delete board.dataset.titleArrival
})
let intruder=false
const inside=$('#inside')
function cleanup(){
 clearGrapple()
 hush();inside.hidden=true;intruder=false;delete main.dataset.roomWatch;delete main.dataset.posture;delete main.dataset.ghostAppearance;delete main.dataset.ghostIdentity
 openDoor.hidden=true
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=[];actor=null;door.className='';close.disabled=true
}
function begin(){
 cleanup();result.hidden=true;cover.hidden=true;delete board.dataset.titleArrival
 appearances=new Map()
 game=start(Math.random,practice,practiceId)
 if(practice){reset();return}
 list=school.flatMap(z=>z.rooms.map(r=>({...r,zone:z.zone}))).filter(r=>game.locations().includes(r.id))
 navigation=campus(board,cast,list,id=>game.available(id),place=>{
  room=place.id;$('#where').textContent=label(place);reset()
 })
 map(true)
}
function label(r){
 const z=r.zone
 return (z==='ROOF'?'옥상':z.startsWith('A')?'별관 '+z[1]+'층':z==='B1'?'지하 1층':'본관 '+z[0]+'층')+' · '+r.name+(/\d$/.test(r.name)?'호':'')
}
function map(plan=false){
 cleanup();set('map');board.hidden=false;main.querySelector('header').hidden=true;$('footer').hidden=true
 const r=game.state()
 const rescueLabel=document.createElement('span'),missedLabel=document.createElement('span')
 rescueLabel.textContent='구조 '+r.rescued+' / 20명'
 missedLabel.textContent='놓침 '+r.missed+'명'
 $('#score').replaceChildren(rescueLabel,missedLabel)
 $('#guide').textContent=r.success?r.grade+' 확보 · 귀환 가능':'귀환까지 '+(10-r.rescued)+'명'
 $('#leave').disabled=!r.canExit
 if(plan)navigation.plan();else navigation.hall()
 board.scrollTop=0
}
function hud(){
 const r=game.state()
 $('#count').textContent=practice?'연습':'구조 '+r.rescued+'/20'+(r.success?' · '+r.grade:'')
 back.hidden=mapBack.hidden=practice;back.disabled=mapBack.disabled=!['idle','door'].includes(mode)
}
back.onclick=()=>{if(['idle','door'].includes(mode))map()}
mapBack.onclick=()=>{if(!practice&&['idle','door'].includes(mode)){map();navigation.outside()}}
$('#leave').onclick=()=>{if(mode==='map'&&game.state().canExit){game.exit();end()}}
const intro=$('#prologue'),nextScene=$('#nextScene')
const scenes=[
 ['23:52　본관 복도','불이 꺼진 교실에서 아이가 소리쳤다.','“선생님, 저 여기 있어요!”'],
 ['23:53　교실 앞','문고리를 잡는 순간, 뒤에서 같은 목소리가 들렸다.','“선생님… 저 방금 구해 주셨잖아요.”']
]
let sceneIndex=0
function showTitle(){
 intro.hidden=true
 titleMotion.show()
}
const splash=$('#splash')
function dismissSplash(){splash.hidden=true}
$('#splashContinue').onclick=dismissSplash
if(practice||matchMedia('(prefers-reduced-motion: reduce)').matches)dismissSplash()
else setTimeout(dismissSplash,1560)
if(practice)intro.hidden=true
$('#skip').onclick=showTitle
nextScene.onclick=()=>{
 if(sceneIndex===scenes.length)return showTitle()
 const [place,line,voice]=scenes[sceneIndex++]
 intro.dataset.scene=sceneIndex
 intro.querySelector('time').textContent=place
 const text=intro.querySelector('p')
 text.replaceChildren(line,document.createElement('br'),voice)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)text.animate([{opacity:0},{opacity:1}],{duration:550})
 if(sceneIndex===scenes.length){nextScene.textContent='오늘 밤';$('#skip').hidden=true}
}
$('#enter').onclick=()=>{
 if(titleMotion.active||mode!=='title')return
 set('intro')
 const sound=chooseSound(soundWanted)
 titleMotion.play()
 sound.then(enabled=>{if(enabled&&titleMotion.active)fx('wind')})
}
$('#home').onclick=()=>{cleanup();result.hidden=true;board.hidden=true;set('title');showTitle()}
function reset(){
 clearGrapple()
 board.hidden=true;main.querySelector('header').hidden=false;$('footer').hidden=false

 result.hidden=true;door.className='';actor=null;close.disabled=true
 flash=null;watchExposure=0;watchFade=0;flashAt=Math.random()<.35?1400+Math.random()*2200:Infinity
 scene=plate(room);requestPhoto();opened=new Set();main.dataset.roomType=isStall(room)?'stall':room==='B1/기계실'?'mechanical':'standard';hauntRoom(room);resize()
 const ids=game.search(room),stalls=isStall(room)
 slots=roomSlots(room,ids.length)
 const choices=stalls?game.stalls(room):ids.map((id,i)=>({id,i,checked:false}))
 if(stalls)opened=new Set(choices.filter(t=>t.checked).map(t=>t.i))
 // Apparitions are at a free, calibrated floor location, never on occupied furniture.
 if(ids.length||stalls)flashAt=Infinity
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=choices.filter(t=>!t.checked).map(({id,i})=>{
  const el=document.createElement('button')
  el.className='target';el.ariaLabel=stalls?(i+1)+'번 화장실 칸 문 열기':'실루엣 '+id;main.append(el)
  if(stalls){el.classList.add('stall-target');el.textContent='문 열기'}
  const trick=id===null?{}:game.mimic(room,id)
  const identity=id===null?0:game.appearance(room,id)%20
  const item={id,i,el,...trick,identity,spot:id===null?null:game.spot(room,id),look:id===null?0:trick.copy??appearances.get(id)??identity,stall:stalls}
  if(id!==null)appearances.set(id,item.look)
  el.onclick=()=>{
   if(mode!=='idle'||item.spot)return
   back.disabled=mapBack.disabled=true;delete main.dataset.panic;delete main.dataset.attack;delete main.dataset.posture;delete main.dataset.ghostAppearance;delete main.dataset.ghostIdentity;actor=item
   const rule=practice?{zone:'practice',pattern:practicePattern??['direct','freeze','blackout','crawl','vanish'][Math.floor(Math.random()*5)],tail:Math.random()>=.76,offset:1,side:1}:encounter(room.split('/')[0])
   if(id!==null)game.call(room,id,practice&&rule.tail,stalls?.01:revealPoint(rule.turn))
   Object.assign(actor,rule,{panic:false,speed:.9+Math.random()*.35,hesitate:Math.random()<.3?250+Math.random()*550:0,stopAt:960+Math.random()*1350})
   if(stalls){actor.pattern='direct';actor.plea=false;actor.tail=false}
   actor.rhythm=rhythm()
   if(!stalls){
    if(!practicePattern&&actor.pattern==='direct'&&Math.random()<.28)actor.pattern='freeze'
    actor.delay=actor.rhythm.delay+(actor.pattern==='vanish'?145:0)
   }
   main.dataset.zone=actor.zone
   set(stalls?'stall':'walk');last=performance.now()
   el.remove();targets=targets.filter(t=>t!==item)
   targets.forEach(t=>t.el.hidden=true)
   close.disabled=stalls;msg.textContent=stalls?'…': '다가오는 학생의 모습을 확인하세요.'
   if(stalls)fx('open')
  }
  return item
 })
 if(practice)idle();else ready()
}
function discover(t){
 const kind=game.illuminate(room,t.id)
 if(kind==='shade'){
  t.el.remove();targets=targets.filter(other=>other!==t)
  msg.textContent='빛을 받은 귀신이 사라졌습니다'
  if(!targets.length){pounding=false;set('pause');hud()}
 }else{
  t.spot=null;t.el.hidden=false
  msg.textContent='어둠 속에서 학생을 찾았습니다. ◇ 눌러 부르세요'
 }
 idlePainted=false
}
function finish(r){
 hush()
 intruder=false // No ungrounded foreground ghost after a successful door close.
 if(intruder){
  const frame=cast[1][ghost].frame
  inside.width=frame.width;inside.height=frame.height
  inside.getContext('2d').drawImage(frame,0,0)
 }
 pounding=!intruder&&r.event==='blocked'&&Math.random()<.62
 hits=0
 if(r.event==='follow'){
  actor.pattern='follow';actor.turn=.62;actor.revealed=true
  rush();hud();msg.textContent='구조 완료! 뒤에 하나 더 있어요. 문 닫기를 길게 누르세요!'
  return
 }
 close.disabled=true;actor=null;hud()
 if(r.event==='caught'){set('caught');fx('caught');msg.textContent='';return}
 door.className=r.event==='rescued'?'':'shut'
 msg.textContent={blocked:'문을 막았습니다',missed:'학생을 놓쳤습니다',rescued:'학생 1명 구조 완료'}[r.event]
 delete door.dataset.hits
 // Audio and the physical door shake convey the presence.
 set('pause')
}
function end(){
 cleanup();set('end');board.hidden=true;result.hidden=false;main.querySelector('header').hidden=true;$('footer').hidden=true
 const r=game.state()
 const caught=r.ending==='caught',win=practice?!caught&&r.rescued>0:r.success
 result.dataset.outcome=caught?'caught':win?'safe':'lost'
 $('#stamp').textContent=practice?'교실 체험판':('야간 수색 기록　·　등급 '+r.grade)
 $('#result h1').textContent=caught?'게임 오버':win?'구조 성공':'구조 실패'
 $('#result h1').classList.add('result-art')
 $('#result p').textContent=practice?(caught?'모방자가 들어왔습니다. ':'')+'학생 '+r.rescued+'명 구조 / '+r.missed+'명 놓침':
  caught?(win?'모방자에게 붙잡혔지만 구조 등급은 유지됩니다.':'모방자가 문 안으로 들어왔습니다.'):
  r.ending==='exit'?'학생들과 함께 학교를 빠져나왔습니다.':win?'학교 수색을 마쳤습니다.':'남은 학생을 모두 찾아도 10명을 구조할 수 없습니다.'
 const record=$('#record')
 record.hidden=practice
 record.replaceChildren(...[['구조',r.rescued],['놓침',r.missed],['미확인',r.remaining]].map(([name,n])=>{
  const box=document.createElement('div')
  const key=document.createElement('dt'),value=document.createElement('dd')
  key.textContent=name;value.textContent=n+'명';box.append(key,value);return box
 }))
 $('#again').focus()
}
$('#again').onclick=begin
// Pointer capture keeps a held mobile press active even when the finger drifts.
const gf=$('#grappleFace'),gs=$('#grappleStatus'),hint=$('#grappleHint'),bar=gs.querySelector('.track'),fill=bar.firstElementChild,closeText=$('#closeText')
const gfCtx=gf.getContext('2d')
let struggle=null,intrusionArt=null,body=null,holdSource=null,lastCue=0,lastPercent=-1
let breach=null
function clearGrapple(){
 breach=null
 delete main.dataset.breach
 door.style.removeProperty('--left')
 door.style.removeProperty('--right')
 struggle=null;holdSource=null;gf.hidden=gs.hidden=true
 door.classList.remove('grapple');door.style.removeProperty('--gap')
 delete main.dataset.intrusion;delete main.dataset.intrusionArt;delete main.dataset.intrusionIdentity;delete main.dataset.intrusionAssets;delete main.dataset.intrusionAppearance;delete close.dataset.held
 closeText.textContent='문 닫기';close.setAttribute('aria-label','문 닫기')
}
function visualGhost(){return actor?.pattern==='follow'?ghost:actor?.look??ghost}
function pressDoor(source){
 if(close.disabled||holdSource!==null)return
 if(mode==='grapple'&&struggle){holdSource=source;setHeld(struggle,true);fx('grip',struggle.profile.side*.6);return}
 if(!['walk','freeze','blackout','vanish','rush'].includes(mode))return
 if(!actor?.revealed){fx('shut');finish(game.close());return}
 hush();holdSource=source;struggle=createStruggle(ghost);struggle.entry=actor.entry;body=intrusionBody(cast,visualGhost(),intrusionArt,actor.special)
 lastCue=0;lastPercent=-1;gf.hidden=gs.hidden=false
 main.dataset.intrusion=struggle.profile.kind
 main.dataset.intrusionIdentity=String(ghost);main.dataset.intrusionAppearance=String(visualGhost())
 main.dataset.intrusionAssets=body?.frame?'ready':'missing'
 main.dataset.intrusionArt=body?.close?'close-body':'identity-body'
 // Clear the last walking-frame actor to prevent duplicate silhouettes.
 ctx.clearRect(0,0,w,h);plateCanvas.style.opacity='.68'
 door.className='grapple';door.style.setProperty('--gap','1')
 closeText.textContent='꾹 눌러 닫기';close.setAttribute('aria-label','길게 눌러 문 닫기')
 set('grapple');hud();fx('grip',struggle.profile.side*.7);fx('grappleBreath')
}
function releaseDoor(source){
 if(source!==holdSource)return
 holdSource=null
 if(struggle){setHeld(struggle,false);fx('claw',struggle.profile.side*.7)}
}
function sizeIntrusion(){
 const d=Math.min(2,devicePixelRatio,Math.max(1,Math.sqrt(3400000/(w*h))))
 if(gf.width!==Math.round(w*d)||gf.height!==Math.round(h*d)){
  gf.width=Math.round(w*d);gf.height=Math.round(h*d);gfCtx.setTransform(d,0,0,d,0,0)
 }
}
function drawGrapple(dt){
 const s=stepStruggle(struggle,dt),gap=doorGap(s,calm.matches)
 door.style.setProperty('--gap',gap.toFixed(4))
 sizeIntrusion()
 drawIntrusion(gfCtx,body,s,w,h,gap,calm.matches,{canvas:plateCanvas,x:x0,y:y0,width:bw,height:bh})
 const pct=Math.round(s.progress*100)
 if(pct!==lastPercent){fill.style.transform='scaleX('+s.progress+')';bar.setAttribute('aria-valuenow',pct);lastPercent=pct}
 close.dataset.held=String(s.held)
 const instruction=!s.held?'다시 눌러 막으세요!':s.lastStand?'끝까지 누르세요!':'계속 누르세요'
 if(hint.textContent!==instruction)hint.textContent=instruction
 if(!s.result&&s.cue!==lastCue&&s.profile.limit-s.elapsed>310&&s.elapsed-s.impactAt>=64){
  lastCue=s.cue
  fx(s.lastStand||s.profile.kind==='impact'?'grappleImpact':s.profile.kind==='claw'?'claw':'strain',s.profile.side*.65)
 }
 if(s.result==='blocked'){
  clearGrapple();finish(game.close());fx('latch',s.profile.side*.42)
 }else if(s.result==='caught'){
  breach=breachSequence(s.profile.id,gap)
  main.dataset.breach=breach.name
  close.disabled=true;gs.hidden=true;holdSource=null
  set('breach');breachSound('brace',s.profile.id,s.profile.side*.6)
 }
}
function drawBreach(){
 const pose=sampleBreach(breach,time,calm.matches)
 door.style.setProperty('--left',pose.left.toFixed(4))
 door.style.setProperty('--right',pose.right.toFixed(4))
 sizeIntrusion()
 drawIntrusion(gfCtx,body,struggle,w,h,pose.gap,calm.matches,{canvas:plateCanvas,x:x0,y:y0,width:bw,height:bh},pose)
 // Play on the rendered frame. On a slow frame only the latest cue belongs
 // to the visible pose, so never stack old door hits on the face impact.
 let cue
 while(breach.next<breach.cues.length&&time>=breach.cues[breach.next].at)
  cue=breach.cues[breach.next++]
 if(cue)breachSound(cue.sound,struggle.profile.id,cue.pan)
 if(pose.done){
  game.advance(1)
  clearGrapple();door.className='';end()
 }
}
close.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return
 e.preventDefault();pressDoor(e.pointerId)
 try{close.setPointerCapture(e.pointerId)}catch{}
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])close.addEventListener(event,e=>releaseDoor(e.pointerId))
window.addEventListener('pointerup',e=>releaseDoor(e.pointerId))
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!close.disabled){e.preventDefault();if(!e.repeat)pressDoor('space')}
})
window.addEventListener('keyup',e=>{if(e.code==='Space'&&holdSource==='space'){e.preventDefault();releaseDoor('space')}})
close.addEventListener('click',e=>{
 // Keyboard assistive activation and programmatic clicks can toggle the hold.
 if(e.detail!==0)return
 if(holdSource==='accessible')releaseDoor('accessible');else pressDoor('accessible')
})
window.addEventListener('blur',()=>{if(holdSource!==null)releaseDoor(holdSource)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&holdSource!==null)releaseDoor(holdSource)})


function ghostPose(look,x,y,H,light,id,phase,q=0,options={}){
 contact(ctx,x,y,H)
 apparition(ctx,look,x,y,H,light,id,phase,q,{...options,reduced:calm.matches})
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function rush(){
 Object.assign(actor,chooseCharge())
 actor.rhythm??=rhythm()
 if(practice)actor.duration=Math.max(1210,actor.duration)
 actor.hunt=signature(ghost)
 main.dataset.ghostIdentity=String(ghost);main.dataset.ghostAppearance=String(visualGhost());main.dataset.posture=posture(ghost).name
 main.dataset.hunt=actor.hunt.route
 if(actor.style==='straight'&&!practice)actor.duration+=80
 actor.finalStep=false
 set('rush');main.dataset.attack=actor.pattern;actor.launch=false;actor.lastFoot=-Infinity
 msg.textContent='문 닫기를 길게 누르세요!'
}
// The moving door leaf is sampled from the same photograph, preserving the paint and latch.
function paintStall(i,progress){
 if(!bathroom?.naturalWidth)return
 const [sx,sy,sw,sh]=stallDoors[i],x=x0+sx*bw,y=y0+sy*bh,W=sw*bw,H=sh*bh
 const p=Math.max(0,Math.min(1,progress)),leaf=Math.max(.045,Math.cos(p*Math.PI/2))
 ctx.save()
 ctx.fillStyle='#050807';ctx.fillRect(x,y,W,H)
 const interior=ctx.createLinearGradient(x,y,x+W,y+H)
 interior.addColorStop(0,'#101613');interior.addColorStop(.64,'#030504');interior.addColorStop(1,'#151815')
 ctx.fillStyle=interior;ctx.fillRect(x,y,W,H)
 ctx.globalAlpha=.69
 ctx.drawImage(bathroom,sx*bathroom.naturalWidth,sy*bathroom.naturalHeight,sw*bathroom.naturalWidth,sh*bathroom.naturalHeight,x,y,W*leaf,H)
 ctx.globalAlpha=1
 ctx.fillStyle='#32372d';ctx.fillRect(x+W*leaf-1,y,Math.max(1,W*.012),H)
 ctx.restore()
}
function anchor(slot){return {x:x0+bw*slot[0],y:y0+bh*slot[1],H:bh*slot[2]}}
function frame(now){
 if(now-last<(['rush','grapple','freeze','breach'].includes(mode)?15:30)&&now>=last){requestAnimationFrame(frame);return}
 const dt=Math.max(0,Math.min(100,now-last));last=now
 if(document.hidden)hush()
 if(document.hidden||['title','intro','map','end'].includes(mode)){requestAnimationFrame(frame);return}
 time+=dt
 if(mode==='breach'){drawBreach();requestAnimationFrame(frame);return}
 if(mode==='grapple'&&struggle){drawGrapple(dt);requestAnimationFrame(frame);return}
 if(mode==='pause'&&intruder){
  if(time>890&&inside.hidden){
   inside.hidden=false;fx('breath')
   msg.textContent='…문 안쪽에서 숨소리가 난다.'
  }
  if(time<2570){requestAnimationFrame(frame);return}
  intruder=false;inside.hidden=true
 }
 if(mode==='pause'&&pounding){
  if(time>=impacts[hits]){
   fx('pound',hits%2?.45:-.25);hits++
   door.dataset.hits=hits
   door.classList.add('hit')
   msg.textContent='…아직 문밖에 있어요.'
  }else if(time-impacts[hits-1]>185)door.classList.remove('hit')
  if(time<2460){requestAnimationFrame(frame);return}
 }
 if(mode==='idle'&&time>=flashAt){
  if(flash===null){flash=pick(ghostDeck,20);watchExposure=0;watchFade=0;main.dataset.roomWatch='visible'}
  const track=roomTrack(room),H=Math.min(bh*.22,w*.26),px=x0+bw*track.far,py=y0+bh*track.farY-H*.55
  if(!watchFade){watchExposure=shining(px,py,w,h)?watchExposure+dt:Math.max(0,watchExposure-dt);if(watchExposure>=150){watchFade=time;main.dataset.roomWatch='dispelled';fx('breath',.4)}}
  if(time>flashAt+4900||(watchFade&&time-watchFade>440)){flashAt=Infinity;flash=null;idlePainted=false;delete main.dataset.roomWatch}
 }
 if(mode!=='idle'&&flash!==null){flash=null;flashAt=Infinity;delete main.dataset.roomWatch}
 const anomaly=ambient(dt,null,mode)
 if((mode==='idle'&&idlePainted&&!anomaly&&flash===null)||mode==='door'||(mode==='pause'&&door.classList.contains('shut')&&time<1100)){
  requestAnimationFrame(frame);return
 }
 if(mode==='opening'&&time>=(game.hasPresence(room)?580:1080)){
  if(!game.hasPresence(room))idle()
  else{
   const outcome=game.reopen(room)
   if(outcome.event==='ambush'){
    ghost=pick(ghostDeck,20)
    actor={i:targets[0]?.i??0,zone:room.split('/')[0],pattern:'direct',turn:.52,side:1,offset:1,revealed:true,look:ghost,special:cast.omens?.[pick(omenDeck,5)]}
    close.disabled=false;rush()
   }else{
    const student=targets.find(t=>t.id===outcome.id)
    if(student){student.spot=null;set('idle');student.el.click();msg.textContent='“선생님… 저예요.” 학생이 다가옵니다.'}
    else idle()
   }
  }
 }
 ctx.clearRect(0,0,w,h)
 plateCanvas.style.opacity=mode==='rush'?'.48':'.69'
 if(dirty){
  if(plateCanvas.width!==canvas.width)plateCanvas.width=canvas.width
  if(plateCanvas.height!==canvas.height)plateCanvas.height=canvas.height
  const bg=plateCanvas.getContext('2d',{willReadFrequently:true})
  bg.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);bg.imageSmoothingQuality='high'
 bg.clearRect(0,0,w,h);bg.filter='none'
 if(room==='B1/기계실'&&mechanical?.naturalWidth){
  bg.drawImage(mechanical,x0,y0,bw,bh)
 }else if(isStall(room)&&bathroom?.naturalWidth){
  bg.drawImage(bathroom,x0,y0,bw,bh)
 }else if(scene?.[0]===1&&scene[1]===3&&artRoom?.naturalWidth){
  bg.drawImage(artRoom,x0,y0,bw,bh)
 }else if(roomPhoto){
  bg.drawImage(roomPhoto,x0,y0,bw,bh)
 }else if(scene){
  const [sheet,cell,mirror,tint]=scene,img=images[1+sheet],a=img.width/2,b=img.height/2
  bg.save()
  if(tint)bg.filter="hue-rotate("+tint+"deg)"
  if(mirror){bg.translate(w,0);bg.scale(-1,1)}
  bg.drawImage(img,cell%2*a+4,Math.floor(cell/2)*b+4,a-8,b-8,x0,y0,bw,bh)
  bg.restore()
 }else bg.drawImage(images[0],x0,y0,bw,bh)

  if(scene&&!roomPhoto&&!isStall(room))roomDetail(bg)
  dirty=false
 }

 ctx.globalAlpha=1
 if(isStall(room)){
  for(const i of opened)paintStall(i,1)
  if(mode==='stall'&&actor){
   const q=Math.min(1,time/620)
   paintStall(actor.i,q*q*(3-2*q))
   if(q===1){
    opened.add(actor.i);game.inspectStall(room,actor.i)
    if(actor.id===null){
     actor=null;idle();msg.textContent=targets.length?'이 칸은 비어 있다. 다른 칸도 확인해 보자.':'세 칸 모두 확인했습니다. 복도로 돌아가세요.'
    }else{
     const r=game.advance(.01)
     close.disabled=false
     if(r.event==='reveal'){
      ghost=actor.identity;actor.revealed=true;actor.turn=approachDepth(.01);actor.changeAt=now;rush()
     }else{set('walk');msg.textContent='다가오는 학생의 모습을 확인하세요.'}
    }
   }
  }
 }
 for(const t of [...targets].sort((a,b)=>slots[a.i][1]-slots[b.i][1])){
  const {x,y,H}=anchor(slots[t.i])
  if(t.stall){
   const [sx,sy,sw,sh]=stallDoors[t.i],px=x0+bw*(sx+sw*.5),py=y0+bh*(sy+sh*.52)
   Object.assign(t.el.style,{left:px+'px',top:py+'px',width:Math.max(44,Math.min(108,bw*sw*.88))+'px',height:'48px',transform:'translate(-50%,-50%)'})
   continue
  }
  if(t.spot){
   if(mode==='idle')inspect(t,ctx,cast,w,h,dt,discover,{x,y,H})
   continue
  }
  contact(ctx,x,y,H)
  figure(ctx,cast[0][t.look],x,y,H,.36)
  Object.assign(t.el.style,{left:x+'px',top:y-H*.50+'px',width:Math.max(44,H*.27)+'px',height:Math.max(44,H*.45)+'px',zIndex:2,transform:'translate(-50%,-50%)'})
 }
 if(anomaly)ambient(0,canvas,mode,()=>{})
 if(mode==='idle'&&flash!==null){
  const v=Math.min(1,(time-flashAt)/4900),track=roomTrack(room)
  const size=Math.min(bh*.22,w*.26),x=x0+bw*track.far,y=y0+bh*track.farY
  contact(ctx,x,y,size)
  apparition(ctx,cast[1][flash],x,y,size,.39,flash,time*.001,0,{still:true,reduced:calm.matches,opacity:Math.min(1,v*11,(1-v)*6)*.8*(watchFade?Math.max(0,1-(time-watchFade)/440):1)})
 }
 if(mode==='idle')idlePainted=!anomaly&&!targets.some(t=>t.spot||!t.el.style.left)
 if(actor&&mode!=='stall'){
  const [sx,sy,sh]=slots[actor.i]
  let p
  if(mode==='walk'){
   actor.clock=(time-Math.min(actor.hesitate,Math.max(0,time-actor.stopAt)))*actor.speed
   p=approachProgress(actor.clock,actor.panic)
   if(actor.stall)p=.01+.99*p
   const r=game.advance(p)
   if(r.active?.tail&&!actor.tail)ghost=pick(ghostDeck,20)
   actor.tail=r.active?.tail
   if(actor.copy!=null&&time>=390&&!actor.recognized){
    actor.recognized=true
    msg.textContent='…아까 내가 구한 학생인데?'
   }
   if(actor.plea&&time>=840&&!actor.cried){
    actor.cried=true;plead();msg.textContent='“살려 주세요!”'
   }
   if(r.active?.panic&&!actor.panic){
    plead()
    actor.panic=true;main.dataset.panic='true'
    msg.textContent='“살려 주세요!”'
   }
   if(r.event==='reveal'){
    hush()
    ghost=actor.identity;actor.revealed=true
    actor.hunt=signature(ghost);actor.changeAt=now
    main.dataset.ghostIdentity=String(ghost);main.dataset.ghostAppearance=String(visualGhost());main.dataset.posture=posture(ghost).name
    actor.lastStride=approachCadence(actor.clock,actor.panic)
    p=r.active.progress;actor.turn=p=approachDepth(p)
    if(!practice){
     msg.textContent='모방자! 문 닫기를 길게 누르세요'
     fx(({B1:'scrape','1F':'pound','2F':'off','3F':'breath','4F':'radio','5F':'breath',ROOF:'wind',A1F:'knock',A2F:'radio',A3F:'pound'})[actor.zone],actor.side*.6)
    }
    if(['direct','crawl'].includes(actor.pattern))rush()
    else {
     set(actor.pattern)
     if(mode==='blackout')fx('off');else if(mode==='vanish')fx('breath')
    }
   }
   else if(r.event)finish(r)
  }
  if(['freeze','blackout','vanish'].includes(mode)){
   p=actor.turn
   if(time>=actor.delay){
    if(mode==='vanish'||mode==='blackout')actor.changeAt=now
    rush()
   }
   else if(mode==='vanish'){requestAnimationFrame(frame);return}
   else if(mode==='blackout'){
    ctx.fillStyle='#020303'
    ctx.fillRect(0,0,w,h)
    requestAnimationFrame(frame)
    return
   }
  }
  if(mode==='rush'){
   const q=chaseClock(time/actor.duration,actor.rhythm)
   const path=huntPath(actor.hunt.route,q)
   // Leave the first beat to the transformation. A stalker pauses before lunging.
   const onset=({stalk:.54,bound:.18,cross:.24,swerve:.21,surge:.13})[actor.hunt.route]
   if(!actor.launch&&q>=onset){
    actor.launch=true
    fx('rush',actor.hunt.direction*(path.x*3+.18))
   }
   actor.path=path
   const d=actor.pace=.78*path.pace+.22*charge(actor.style,q)
   if(!actor.finalStep&&q>=(actor.hunt.route==='stalk'?.79:actor.hunt.route==='bound'?.48:.69)){
    actor.finalStep=true
    fx(actor.style==='hook'?'scrape':'grappleBreath',actor.side*.55)
   }
   p=actor.turn+(1-actor.turn)*d*Math.abs(d)
   if(q===1)finish(game.advance(1))
  }
  if(actor){
   const fast=mode==='rush',crawl=fast&&!actor.stall&&actor.pattern==='crawl'
   const q=fast?chaseClock(time/actor.duration,actor.rhythm):0
   const {depth,dx}=motion(actor,q)
   const pace=fast?actor.pace:Math.max(0,depth)
   const n=fast?(actor.lastStride??0)+3.6*pace+2.6*pace*pace:mode==='freeze'?actor.lastStride??0:approachCadence(actor.clock??0,actor.panic)
   if(mode!=='freeze'&&Math.floor(n)!==beat){
    const moving=beat!==-1&&Math.floor(n)>beat
    beat=Math.floor(n)
    if(!fast||(moving&&time-actor.lastFoot>105)){
     actor.lastFoot=time
     fx(crawl?'scrape':fast||actor.panic?'run':'step',(beat%2?.16:-.16)+(fast?actor.hunt.direction*actor.path.x*3:0))
    }
   }
   if(mode==='walk')p=approachDepth(p)
   // As the feet leave the viewport the head stays inside it.
   const [px,py,ph]=walkPose(room,slots[actor.i],p)
   const reach=fast&&!calm.matches?Math.min(h,w*1.6)*Math.max(0,(pace-.42)/.58)**2:0
   const H=bh*ph+reach*(crawl?.7:1.54)
   const arc=fast?actor.hunt.direction*actor.path.x:0
   const lateral=fast&&!calm.matches?Math.min(w,bw)*(arc+Math.max(-.035,Math.min(.035,dx))*Math.sin(Math.PI*q)):0
   const shift=fast?Math.min(1,pace*pace*1.25):0
   const center=x0+bw*px
   const pathX=center+(w/2-center)*shift+lateral+Math.cos(n*Math.PI)*H*(fast&&!calm.matches?.012:.006)*Math.min(1,n)
   // Leave room for a tilted head on narrow screens during a side attack.
   const inset=Math.min(w*.37,H*.22)
   const x=fast?Math.max(inset,Math.min(w-inset,pathX)):pathX
   const y=y0+bh*py+reach*(crawl?.1:1.79)
   if(actor.tail&&!fast&&p>.68){
    const lean=Math.min(1,(p-.68)/.32)
    apparition(ctx,cast[1][ghost],x+H*(.04+.07*lean),y-H*.045,H*.88,.16+lean*.43,ghost,time*.001,0,{reduced:calm.matches})
   }
   if(fast&&!calm.matches){
    ctx.save()
    const kick=q*q*Math.min(w,h)*.006
    ctx.translate(Math.sin(time*.038)*kick,Math.cos(time*.031)*kick)
   }
   
   const change=actor.changeAt&&!calm.matches?Math.min(1,Math.max(0,now-actor.changeAt)/actor.hunt.ms):1
   const light=Math.min(.93,.36+p*1.12)
   if(actor.revealed&&!actor.sounded&&change>=.36){
    actor.sounded=true
    turnSound(actor.hunt.change,ghost,Math.max(-.8,Math.min(.8,x/w*2-1)))
   }
   if(fast)actor.entry={x:x/w,y:(y-H*.86)/h,height:H/h}
   const monster=actor.special??cast[1][visualGhost()]
   if(change<1){
    reveal(ctx,actor.hunt,change,x,y,H,
     ()=>stride(ctx,cast[0][actor.look],x,y,H,light*(1-change*.75),n,actor.panic),
     level=>{ctx.save();ctx.globalAlpha=level;ghostPose(monster,x,y,H,.82,ghost,time*.001,q,{still:mode==='freeze',crawl});ctx.restore()})
   }else if(actor.revealed){
    const lean=fast&&!calm.matches?actor.hunt.direction*actor.path.tilt*Math.min(1,w/H):0
    // Anchor the body at the feet during the approach; keep its head in view
    // at the final close range even when the creature is heavily crouched.
    const pose=apparitionPosture(monster,ghost,time*.001,q,{crawl,still:mode==='freeze',reduced:calm.matches})
    const settle=Math.max(0,(q-.55)/.45)
    const anchorY=y-H*(1-pose.height)*settle
    const frontY=anchorY+Math.max(0,H*pose.height+h*.035-anchorY)*settle
    ctx.save();ctx.translate(x,frontY);ctx.rotate(lean)
    ghostPose(monster,0,0,H,fast?.64+.36*Math.min(1,q*3):light,ghost,time*.001,q,{crawl,still:mode==='freeze'})
    ctx.restore()
   }else{
    stride(ctx,cast[0][actor.look],x,y,H,light,n,actor.panic)
   }
   if(fast&&!calm.matches)ctx.restore()
   
  }
 }
 if(mode==='caught'){
  // Failure fades into darkness; avoid a disconnected full-screen face cut.
  ctx.fillStyle='rgba(3,4,3,'+Math.min(1,.35+time/780)+')';ctx.fillRect(0,0,w,h)
  if(time>780)end()
 }
 if(mode==='pause'&&time>1150){
  if(game.state().ending)end()
  else if(!targets.length){if(practice)end();else if(isStall(room)){door.className='';idle()}else map()}
  else if(door.classList.contains('shut')){ready();if(practice)openDoor.click()}else idle()
 }
 requestAnimationFrame(frame)
}
try{
 images=[];for(const path of ['backgrounds/main-2f-classroom',...Array.from({length:5},(_,i)=>'backgrounds/zone'+i),'characters/crawl','characters/students5','characters/ghosts5','characters/faces5','characters/students-b','characters/ghosts-b','characters/faces-b','characters/students-c','characters/ghosts-c','characters/students-d','characters/ghosts-d','characters/hiding']){
  const img=new Image();img.src='./assets/'+path+'.webp';await img.decode();images.push(img)
 }
 images.pop()
 const paired=await Promise.all(pairedAtlases.map(async({path})=>{
  try{const atlas=new Image();atlas.src='./assets/'+path+'.webp';await atlas.decode();return atlas}catch{return null}
 }))
 cast=castSheets(images.splice(7),paired);
 const load=async path=>{const img=new Image();img.src='./assets/'+path+'.webp';try{await img.decode();return img}catch{return null}}
 const sets=await Promise.all([0,1,2,3].map(i=>load('characters/night-'+i)))
 installNightmares(cast,sets)
 const refreshed=await load(refreshedPair01.path)
 main.dataset.pairRefresh=installRefreshedPairs(cast,refreshed)?'01-ready':'fallback'
 if(main.dataset.pairRefresh==='01-ready'){
  const eyeless=await load(eyelessPair01.path)
  main.dataset.ghostRefresh=installEyelessPairs(cast,eyeless)?'01-eyeless':'fallback'
 }
 const omens=await load('characters/omens');if(omens)installOmens(cast,omens)
 artRoom=await load('backgrounds/art-room')
 try{intrusionArt=await loadIntrusionArt()}catch{intrusionArt=null}
 try{mechanical=new Image();mechanical.src='./assets/backgrounds/mechanical-room.webp';await mechanical.decode()}catch{mechanical=null}
 bathroom=new Image();bathroom.src='./assets/backgrounds/womens-stalls.webp';await bathroom.decode()
 set('title');$('#enter').disabled=false;if(practice)begin();last=performance.now();requestAnimationFrame(frame)
}catch{$('#note').textContent=msg.textContent='이미지를 불러오지 못했습니다. 새로고침해 주세요.'}
