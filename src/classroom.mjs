import {encounter,motion} from './floor-rules.mjs'
import {approachProgress,approachCadence,approachDepth} from './approach.mjs'
import {resetAim,shining} from './torch.mjs'
import {inspect} from './discovery.mjs?v=20261227-grapple1'
import {campus} from './campus.mjs?v=20261227-grapple1'
let navigation,appearances
import {roomDetail} from "./detail.mjs"
import {installOmens,castSheets,pairedAtlases,figure,contact,stride} from './cast.mjs?v=23'
let cast,flash,flashAt,watchExposure=0,watchFade=0,faceDeck=[]
function pick(deck,size){
 if(!deck.length)deck.push(...Array.from({length:size},(_,i)=>i))
 return deck.splice(Math.floor(Math.random()*deck.length),1)[0]
}
import {hauntRoom,ambient} from './haunt.mjs?v=20261227-grapple1'
import {start} from './rescue.mjs?v=20261227-grapple1'
const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),main=$('main'),msg=$('#msg'),close=$('#close'),door=$('#door'),result=$('#result')
import {school} from './school.mjs'
const practice=location.search==='?practice'
let room='2F/201',list=[]
import {fx,setEnabled,duckIntro,plead,hush} from './sound.mjs?v=20261227-grapple1'
import {createStartCinematic} from './intro.mjs?v=20261227-grapple1'
import {plate} from './rooms.mjs'
import {isStall,stallDoors,roomSlots,roomTrack,projectRoom,walkPose} from './placement.mjs?v=20261227-grapple1'
import {frames} from './frames.mjs'
import {createStruggle,setHeld,stepStruggle,doorGap,loadLimbs,intrusionFace,drawIntrusion} from './grapple.mjs?v=20261227-grapple1'
const openDoor=$('#open')
let idlePainted=false,scene,ghost=0,slots,opened=new Set(),bathroom=null
let game,images,targets,actor,mode,time,last,w,h,x0,y0,bw,bh,audio,beat
const set=m=>{idlePainted=false;mode=main.dataset.phase=m;time=0;beat=-1}
// Start activates the requested sound state and plays the user's cinematic.
let soundWanted=!practice
function updateSoundButtons(){
 for(const button of [$('#sound'),$('#startAudio'),$('#mapAudio')]){
  button.textContent=soundWanted?'소리 끄기':'소리 켜기'
  button.setAttribute('aria-pressed',String(soundWanted))
 }
}
function chooseSound(wanted,activate=true){
 soundWanted=wanted;updateSoundButtons()
 if(activate)setEnabled(wanted).catch(()=>{if(wanted&&!cinematic.active)$('#sound').textContent=$('#mapAudio').textContent='소리 사용 불가'})
}
const introCues=[]
const cinematic=createStartCinematic($('#startCinematic'),{
 onSound:wanted=>chooseSound(wanted),
 onFallback:()=>{
  duckIntro(false)
  if(soundWanted)fx('wind')
  for(const [ms,name] of [[1450,'scrape'],[2220,'scrape'],[3000,'pound']]){
   introCues.push(setTimeout(()=>{if(cinematic.active&&soundWanted)fx(name)},ms))
  }
 },
 onComplete:()=>{introCues.splice(0).forEach(clearTimeout);duckIntro(false);begin()}
})
$('#sound').onclick=$('#mapAudio').onclick=()=>chooseSound(!soundWanted)
$('#startAudio').onclick=()=>chooseSound(!soundWanted,soundWanted)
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
 msg.textContent=isStall(room)&&targets.length?'칸 문을 하나씩 열어 확인하세요.':!targets.length?'아무도 없다. 복도로 돌아가세요.':targets.some(t=>t.spot)?'어둠 속을 손전등으로 살펴보세요.':'학생을 한 명씩 불러 보세요.'
}
const plateCanvas=document.createElement('canvas')
canvas.before(plateCanvas)
let artRoom,omenDeck=[],ghostDeck=[]
let dirty=true,mechanical=null
function resize(){
 dirty=true
 idlePainted=false
 w=main.clientWidth;h=main.clientHeight
 const d=Math.min(1.5,devicePixelRatio)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 ;({x0,y0,bw,bh}=projectRoom(room,w,h,isStall(room)&&bathroom?.naturalWidth?bathroom.naturalWidth/bathroom.naturalHeight:1672/941))
}
window.addEventListener('resize',resize);resize()
const board=$('#board'),cover=$('#cover'),back=$('#back')
let intruder=false
const inside=$('#inside')
function cleanup(){
 clearGrapple()
 hush();inside.hidden=true;intruder=false;delete main.dataset.roomWatch
 openDoor.hidden=true
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=[];actor=null;door.className='';close.disabled=true
}
function begin(){
 cleanup();result.hidden=true;cover.hidden=true
 appearances=new Map()
 game=start(Math.random,practice)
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
 back.hidden=practice;back.disabled=!['idle','door'].includes(mode)
}
back.onclick=()=>{if(['idle','door'].includes(mode))map()}
$('#leave').onclick=()=>{if(mode==='map'&&game.state().canExit){game.exit();end()}}
const intro=$('#prologue'),nextScene=$('#nextScene')
const scenes=[
 ['23:52　본관 복도','불이 꺼진 교실에서 아이가 소리쳤다.','“선생님, 저 여기 있어요!”'],
 ['23:53　교실 앞','문고리를 잡는 순간, 뒤에서 같은 목소리가 들렸다.','“선생님… 저 방금 구해 주셨잖아요.”']
]
let sceneIndex=0
function showTitle(){
 intro.hidden=true
 cover.hidden=false
 if(!$('#enter').disabled)$('#enter').focus({preventScroll:true})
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
 if(cinematic.active||mode!=='title')return
 if(practice||matchMedia('(prefers-reduced-motion: reduce)').matches){
  chooseSound(soundWanted);begin();return
 }
 set('intro');cover.hidden=true;duckIntro(true);chooseSound(soundWanted)
 cinematic.play(soundWanted)
}
$('#home').onclick=()=>{cleanup();result.hidden=true;cover.hidden=false;set('title')}
function reset(){
 clearGrapple()
 board.hidden=true;main.querySelector('header').hidden=false;$('footer').hidden=false

 result.hidden=true;door.className='';actor=null;close.disabled=true
 flash=null;watchExposure=0;watchFade=0;flashAt=Math.random()<.35?1400+Math.random()*2200:Infinity
 scene=plate(room);opened=new Set();main.dataset.roomType=isStall(room)?'stall':room==='B1/기계실'?'mechanical':'standard';hauntRoom(room);resize()
 const ids=game.search(room),stalls=isStall(room)
 slots=roomSlots(room,ids.length)
 if(stalls){while(ids.length<3)ids.splice(Math.floor(Math.random()*(ids.length+1)),0,null)}
 // Apparitions are at a free, calibrated floor location, never on occupied furniture.
 if(ids.length||stalls)flashAt=Infinity
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=ids.map((id,i)=>{
  const el=document.createElement('button')
  el.className='target';el.ariaLabel=stalls?(i+1)+'번 화장실 칸 문 열기':'실루엣 '+id;main.append(el)
  if(stalls){el.classList.add('stall-target');el.textContent='문 열기'}
  const trick=id===null?{}:game.mimic(room,id)
  const item={id,i,el,...trick,spot:id===null?null:game.spot(room,id),look:id===null?0:trick.copy??appearances.get(id)??game.appearance(room,id)%20,stall:stalls}
  if(id!==null)appearances.set(id,item.look)
  el.onclick=()=>{
   if(mode!=='idle'||item.spot)return
   back.disabled=true;delete main.dataset.panic;delete main.dataset.attack;actor=item
   const rule=practice?{zone:'practice',pattern:['direct','freeze','blackout','crawl','vanish'][Math.floor(Math.random()*5)],tail:Math.random()>=.76,offset:1,side:1}:encounter(room.split('/')[0])
   if(id!==null)game.call(room,id,practice&&rule.tail,stalls?.01:practice?undefined:Math.min(.94,Math.max(.19,rule.turn+(Math.random()-.5)*.36)))
   Object.assign(actor,rule,{panic:false,speed:.86+Math.random()*.52,
    hesitate:Math.random()<.36?250+Math.random()*620:0,stopAt:960+Math.random()*1350})
   if(stalls){actor.pattern='direct';actor.plea=false;actor.tail=false}
   if(practice)actor.delay=actor.pattern==='blackout'?430:actor.pattern==='vanish'?720:550+Math.random()*500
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
const gf=$('#grappleFace'),gh=$('#grappleHands'),gs=$('#grappleStatus'),hint=$('#grappleHint'),bar=gs.querySelector('.track'),fill=bar.firstElementChild,closeText=$('#closeText')
const gfCtx=gf.getContext('2d'),ghCtx=gh.getContext('2d')
let struggle=null,limbs=null,face=null,holdSource=null,lastCue=0,lastPercent=-1
function clearGrapple(){
 struggle=null;holdSource=null;gf.hidden=gh.hidden=gs.hidden=true
 door.classList.remove('grapple');door.style.removeProperty('--gap')
 delete main.dataset.intrusion;delete close.dataset.held
 closeText.textContent='문 닫기';close.setAttribute('aria-label','문 닫기')
}
function pressDoor(source){
 if(close.disabled||holdSource!==null)return
 if(mode==='grapple'&&struggle){holdSource=source;setHeld(struggle,true);fx('grip',struggle.profile.side*.6);return}
 if(!['walk','freeze','blackout','vanish','rush'].includes(mode))return
 if(!actor?.revealed){fx('shut');finish(game.close());return}
 hush();holdSource=source;struggle=createStruggle(ghost);face=intrusionFace(cast,ghost)
 lastCue=0;lastPercent=-1;gf.hidden=gh.hidden=gs.hidden=false
 main.dataset.intrusion=struggle.profile.kind
 main.dataset.intrusionIdentity=String(ghost)
 main.dataset.intrusionAssets=limbs?.length===4?'ready':'face-only'
 door.className='grapple';door.style.setProperty('--gap','1')
 closeText.textContent='꾹 눌러 닫기';close.setAttribute('aria-label','길게 눌러 문 닫기')
 set('grapple');hud();fx('grip',struggle.profile.side*.7);fx('grappleBreath')
}
function releaseDoor(source){
 if(source!==holdSource)return
 holdSource=null
 if(struggle){setHeld(struggle,false);fx('claw',struggle.profile.side*.7)}
}
function drawGrapple(dt){
 const s=stepStruggle(struggle,dt),gap=doorGap(s,calm.matches)
 door.style.setProperty('--gap',gap.toFixed(4))
 const d=Math.min(1.5,devicePixelRatio)
 for(const [c,cx] of [[gf,gfCtx],[gh,ghCtx]])if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){
  c.width=Math.round(w*d);c.height=Math.round(h*d);cx.setTransform(d,0,0,d,0,0)
 }
 drawIntrusion(gfCtx,ghCtx,face,limbs,s,w,h,gap,calm.matches)
 const pct=Math.round(s.progress*100)
 if(pct!==lastPercent){fill.style.transform='scaleX('+s.progress+')';bar.setAttribute('aria-valuenow',pct);lastPercent=pct}
 close.dataset.held=String(s.held)
 const instruction=s.held?'계속 누르세요':'다시 눌러 막으세요!'
 if(hint.textContent!==instruction)hint.textContent=instruction
 if(s.cue!==lastCue){
  lastCue=s.cue
  fx(s.profile.kind==='impact'?'grappleImpact':s.profile.kind==='claw'?'claw':'strain',s.profile.side*.65)
 }
 if(s.result){
  const blocked=s.result==='blocked'
  clearGrapple()
  if(blocked){fx('shut');finish(game.close())}
  else {door.className='';fx('grappleImpact');finish(game.advance(1))}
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

function crawlPose(col,x,y,H){
 const [u,v,a,b]=frames[3][col],W=H*a/b
 contact(ctx,x,y,H)
 ctx.drawImage(images[6],u,v,a,b,x-W/2,y-H,W,H)
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function apparition(look){
 return look<15&&Math.random()<.38?15+pick(omenDeck,5):look
}
function rush(){
 actor.duration=practice?1360:930+Math.random()*510
 actor.burst=Math.random()<.5
 set('rush');main.dataset.attack=actor.pattern;fx('rush')
 msg.textContent='문 닫기 버튼을 길게 누르세요!'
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
 if(now-last<30&&now>=last){requestAnimationFrame(frame);return}
 const dt=Math.max(0,Math.min(100,now-last));last=now
 if(document.hidden)hush()
 if(document.hidden||['title','intro','map','end'].includes(mode)){requestAnimationFrame(frame);return}
 time+=dt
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
    ghost=15+pick(omenDeck,5)
    actor={i:0,zone:room.split('/')[0],pattern:'vanish',turn:.82,side:1,offset:1,revealed:true,look:ghost}
    close.disabled=false
    rush()
   }else{
    const student=targets.find(t=>t.id===outcome.id)
    student.spot=null
    set('idle')
    student.el.click()
    msg.textContent='“선생님… 저예요.” 학생이 다가옵니다.'
   }
  }
 }
 ctx.clearRect(0,0,w,h)
 plateCanvas.style.opacity=mode==='rush'?'.48':'.69'
 if(dirty){
  if(plateCanvas.width!==canvas.width)plateCanvas.width=canvas.width
  if(plateCanvas.height!==canvas.height)plateCanvas.height=canvas.height
  const bg=plateCanvas.getContext('2d',{willReadFrequently:true})
 bg.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 bg.imageSmoothingQuality='high'
 bg.clearRect(0,0,w,h);bg.filter='none'
 if(room==='B1/기계실'&&mechanical?.naturalWidth){
  bg.drawImage(mechanical,x0,y0,bw,bh)
 }else if(isStall(room)&&bathroom?.naturalWidth){
  bg.drawImage(bathroom,x0,y0,bw,bh)
 }else if(scene?.[0]===1&&scene[1]===3&&artRoom?.naturalWidth){
  bg.drawImage(artRoom,x0,y0,bw,bh)
 }else if(scene){
  const [sheet,cell,mirror,tint]=scene,img=images[1+sheet],a=img.width/2,b=img.height/2
  bg.save()
  if(tint)bg.filter="hue-rotate("+tint+"deg)"
  if(mirror){bg.translate(w,0);bg.scale(-1,1)}
  bg.drawImage(img,cell%2*a+4,Math.floor(cell/2)*b+4,a-8,b-8,x0,y0,bw,bh)
  bg.restore()
 }else bg.drawImage(images[0],x0,y0,bw,bh)

  if(scene&&!isStall(room))roomDetail(bg)
  dirty=false
 }

 ctx.globalAlpha=1
 if(isStall(room)){
  for(const i of opened)paintStall(i,1)
  if(mode==='stall'&&actor){
   const q=Math.min(1,time/620)
   paintStall(actor.i,q*q*(3-2*q))
   if(q===1){
    opened.add(actor.i)
    if(actor.id===null){
     actor=null;idle();msg.textContent='아무도 없다.'
    }else{
     const r=game.advance(.01)
     close.disabled=false
     if(r.event==='reveal'){
      ghost=apparition(actor.look);actor.revealed=true;actor.turn=approachDepth(.01);rush()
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
  figure(ctx,cast[0][t.look],x,y,H,.41)
  Object.assign(t.el.style,{left:x+'px',top:y-H*.50+'px',width:Math.max(44,H*.27)+'px',height:Math.max(44,H*.45)+'px',zIndex:2,transform:'translate(-50%,-50%)'})
 }
 if(anomaly)ambient(0,canvas,mode,()=>{})
 if(mode==='idle'&&flash!==null){
  const v=Math.min(1,(time-flashAt)/4900),track=roomTrack(room)
  const size=Math.min(bh*.22,w*.26),x=x0+bw*track.far,y=y0+bh*track.farY
  contact(ctx,x,y,size)
  figure(ctx,cast[1][flash],x,y,size,.39,Math.min(1,v*11,(1-v)*6)*.8*(watchFade?Math.max(0,1-(time-watchFade)/440):1))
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
   if(r.active?.tail&&!actor.tail)ghost=15+pick(omenDeck,5)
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
    ghost=apparition(actor.look);actor.revealed=true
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
   if(time>=actor.delay)rush()
   else if(mode==='vanish'){requestAnimationFrame(frame);return}
   else if(mode==='blackout'){
    ctx.fillStyle='#020303'
    ctx.fillRect(0,0,w,h)
    requestAnimationFrame(frame)
    return
   }
  }
  if(mode==='rush'){
   const q=Math.min(1,time/actor.duration)
   const d=actor.burst?1-(1-q)**3:actor.stall?q:motion(actor,q).depth
   p=actor.turn+(1-actor.turn)*d*Math.abs(d)
   if(q===1)finish(game.advance(1))
  }
  if(actor){
   const fast=mode==='rush',crawl=fast&&!actor.stall&&actor.pattern==='crawl'
   const q=fast?Math.min(1,time/actor.duration):0
   const {depth,dx}=motion(actor,q)
   const pace=Math.max(0,depth)
   const n=fast?4*pace+6*pace*pace:mode==='freeze'?0:approachCadence(actor.clock??0,actor.panic)
   if(mode!=='freeze'&&Math.floor(n)!==beat){beat=Math.floor(n);fx(crawl?'scrape':fast||actor.panic?'run':'step',beat%2?.22:-.22)}
   if(mode==='walk')p=approachDepth(p)
   // Continuous perspective: no jump to camera, no enormous off-floor scaling.
   const [px,py,ph]=walkPose(room,slots[actor.i],p)
   const surge=fast&&!crawl?Math.pow(q,3)*(calm.matches?.24:1.13):0
   const H=bh*ph+surge*bh
   const lateral=fast?Math.max(-.027,Math.min(.027,dx))*bw*Math.sin(Math.PI*q):0
   const x=x0+bw*px+lateral+Math.cos(n*Math.PI)*H*(fast&&!calm.matches?.012:.006)*Math.min(1,n)
   const y=y0+bh*py+surge*bh*1.19
   if(actor.tail&&!fast&&p>.68){
    const lean=Math.min(1,(p-.68)/.32)
    figure(ctx,cast[1][ghost],x+H*(.04+.07*lean),y-H*.045,H*.88,.16+lean*.43)
   }
   if(fast&&!calm.matches){
    ctx.save()
    const kick=q*q*Math.min(w,h)*.012
    ctx.translate(Math.sin(time*.072)*kick,Math.cos(time*.05)*kick)
   }
   
   if(crawl&&cast[1][ghost].paired){
    // A dedicated crawling sprite, not a sideways standing student.
    crawlPose(Math.floor(n*1.4)%4,x,y,Math.max(bh*.13,H*.46))
   }else if(crawl){
    crawlPose(Math.floor(n*1.4)%4,x,y,Math.max(bh*.13,H*.46))
   }
   else if(!fast){
    const light=Math.min(.93,.41+p*1.05)
    stride(ctx,actor.revealed?cast[1][ghost]:cast[0][actor.look],x,y,H,light,n,actor.panic)
   }else{
    stride(ctx,cast[1][ghost],x,y,H,.56+.44*Math.min(1,q*3),n,true,true)
   }
   if(fast&&!calm.matches)ctx.restore()
   
  }
 }
 if(mode==='caught'){
  const size=Math.min(h*1.25,w*1.48)*(1+(calm.matches?0:.15*Math.min(1,time/135)))
  ctx.fillStyle='#090404';ctx.fillRect(0,0,w,h)
  figure(ctx,cast[2][ghost]??cast[2][ghost%10],w*.5,h*.47+size*.5,size,1)
  if(time>570)end()
 }
 if(mode==='pause'&&time>1150){
  if(game.state().ending)end()
  else if(!targets.length){if(practice)end();else map()}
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
 cast=castSheets(images.splice(7),paired)
 const load=async path=>{
  const img=new Image();img.src='./assets/'+path+'.webp'
  try{await img.decode();return img}catch{return null}
 }
 const omens=await load('characters/omens')
 if(omens)installOmens(cast,omens)
 artRoom=await load('backgrounds/art-room')
 try{limbs=await loadLimbs()}catch{limbs=null}
 try{mechanical=new Image();mechanical.src='./assets/backgrounds/mechanical-room.webp';await mechanical.decode()}catch{mechanical=null}
 bathroom=new Image();bathroom.src='./assets/backgrounds/womens-stalls.webp';await bathroom.decode()
 set('title');$('#enter').disabled=false;if(practice)begin();last=performance.now();requestAnimationFrame(frame)
}catch{$('#note').textContent=msg.textContent='이미지를 불러오지 못했습니다. 새로고침해 주세요.'}
