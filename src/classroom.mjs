import {encounter,motion} from './floor-rules.mjs'
import {approachProgress,approachCadence,approachDepth} from './approach.mjs'
import {resetAim,shining} from './torch.mjs'
import {inspect} from './discovery.mjs?v=20261227-intro3'
let propImage
import {campus} from './campus.mjs?v=20261227-intro3'
let navigation,appearances
import {castSheets,pairedAtlases,figure,contact,stride} from './cast.mjs'
let cast,flash,flashAt,watchExposure=0,watchFade=0,ghostDeck=[],faceDeck=[]
function pick(deck,size){
 if(!deck.length)deck.push(...Array.from({length:size},(_,i)=>i))
 return deck.splice(Math.floor(Math.random()*deck.length),1)[0]
}
import {hauntRoom,ambient} from './haunt.mjs?v=20261227-intro3'
import {start} from './rescue.mjs'
const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),main=$('main'),msg=$('#msg'),close=$('#close'),door=$('#door'),result=$('#result')
import {school} from './school.mjs'
const practice=location.search==='?practice'
let room='2F/201',list=[]
import {fx,setEnabled,duckIntro,plead,hush} from './sound.mjs?v=20261227-intro3'
import {createStartCinematic} from './intro.mjs?v=20261227-intro3'
import {plate} from './rooms.mjs'
import {frames} from './frames.mjs'
const openDoor=$('#open')
let idlePainted=false,scene,ghost=0,slots
const original=[[.705,.59,.275],[.611,.79,.49]]
let game,images,targets,actor,mode,time,last,w,h,x0,y0,bw,bh,audio,beat
const set=m=>{idlePainted=false;mode=main.dataset.phase=m;time=0;beat=-1}
// Clicking Start is the audio gesture. The title control can opt out before then.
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
 if(Math.random()<.33)door.classList.add('watched')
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
 msg.textContent=!targets.length?'아무도 없다. 복도로 돌아가세요.':targets.some(t=>t.spot)?'어둠 속을 손전등으로 살펴보세요.':'학생을 한 명씩 불러 보세요.'
}
const plateCanvas=document.createElement('canvas')
canvas.before(plateCanvas)
let dirty=true,mechanical=null
function resize(){
 dirty=true
 idlePainted=false
 w=main.clientWidth;h=main.clientHeight
 const d=Math.min(1.5,devicePixelRatio)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 bh=Math.min(h,w*1.55);bw=bh*1672/941
 x0=Math.min(0,(w-bw)*.5);y0=(h-bh)/2
 if(bw<w)x0=(w-bw)/2
}
window.addEventListener('resize',resize);resize()
const board=$('#board'),cover=$('#cover'),back=$('#back')
let intruder=false
const inside=$('#inside')
function cleanup(){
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
 // Set the phase before playback; do not advance game timers behind the movie.
 set('intro');cover.hidden=true;duckIntro(true);chooseSound(soundWanted)
 cinematic.play(soundWanted)
}
$('#home').onclick=()=>{cleanup();result.hidden=true;cover.hidden=false;set('title')}
function reset(){
 board.hidden=true;main.querySelector('header').hidden=false;$('footer').hidden=false

 result.hidden=true;door.className='';actor=null;close.disabled=true
 flash=null;watchExposure=0;watchFade=0;flashAt=Math.random()<.35?1400+Math.random()*2200:Infinity
 scene=plate(room);main.dataset.roomType=room==='B1/기계실'?'mechanical':'standard';hauntRoom(room);resize()
 slots=game.search(room).length===3?[[.40,.72,.35],[.50,.63,.29],[.60,.73,.36]]:[[.44,.67,.32],[.56,.79,.43]]
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=game.search(room).map((id,i)=>{
  const el=document.createElement('button')
  el.className='target';el.ariaLabel='실루엣 '+id;main.append(el)
  const trick=game.mimic(room,id)
  const item={id,i,el,...trick,spot:game.spot(room,id),look:trick.copy??appearances.get(id)??game.appearance(room,id)%20}
  appearances.set(id,item.look)
  el.onclick=()=>{
   if(mode!=='idle'||item.spot)return
   back.disabled=true;delete main.dataset.panic;delete main.dataset.attack;actor=item
   const rule=practice?{zone:'practice',pattern:['direct','freeze','blackout','crawl','vanish'][Math.floor(Math.random()*5)],tail:Math.random()>=.76,offset:1,side:1}:encounter(room.split('/')[0])
   game.call(room,id,practice&&rule.tail,rule.turn)
   Object.assign(actor,rule,{panic:false})
   if(practice)actor.delay=actor.pattern==='blackout'?430:actor.pattern==='vanish'?720:550+Math.random()*500
   main.dataset.zone=actor.zone
   set('walk');last=performance.now()
   el.remove();targets=targets.filter(t=>t!==item)
   targets.forEach(t=>t.el.hidden=true)
   close.disabled=false;msg.textContent='다가오는 학생의 모습을 확인하세요.'
  }
  return item
 })
 for(const t of targets)if(t.spot==="shade")t.side=targets.some(o=>o.spot==="locker")?.21:.79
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
  msg.textContent=(kind==='desk'?'책상 밑':'사물함')+'에서 학생을 찾았습니다. ◇ 눌러 부르세요'
 }
 idlePainted=false
}
function finish(r){
 hush()
 intruder=!practice&&r.event==='blocked'&&mode==='rush'&&Math.random()<.36
 if(intruder){
  const frame=cast[1][ghost].frame
  inside.width=frame.width;inside.height=frame.height
  inside.getContext('2d').drawImage(frame,0,0)
 }
 pounding=!intruder&&r.event==='blocked'&&Math.random()<.62
 hits=0
 if(r.event==='follow'){
  actor.pattern='follow';actor.turn=.62
  rush();hud();msg.textContent='구조 완료! 뒤에 하나 더 있어요. 문을 닫으세요!'
  return
 }
 close.disabled=true;actor=null;hud()
 if(r.event==='caught'){set('caught');fx('caught');msg.textContent='';return}
 door.className=r.event==='rescued'?'':'shut'
 msg.textContent={blocked:'문을 막았습니다',missed:'학생을 놓쳤습니다',rescued:'학생 1명 구조 완료'}[r.event]
 delete door.dataset.hits
 if(pounding)door.classList.add('watched')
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
close.onclick=()=>{if(['walk','freeze','blackout','vanish','rush'].includes(mode)){fx('shut');finish(game.close())}}
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!close.disabled){e.preventDefault();if(!e.repeat)close.click()}})
function crawlPose(col,x,y,H){
 const [u,v,a,b]=frames[3][col],W=H*a/b
 contact(ctx,x,y,H)
 ctx.drawImage(images[6],u,v,a,b,x-W/2,y-H,W,H)
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function rush(){
 set('rush');main.dataset.attack=actor.pattern;fx('rush')
 msg.textContent='문을 닫으세요!'
}
function frame(now){
 if(now-last<30&&now>=last){requestAnimationFrame(frame);return}
 const dt=Math.max(0,Math.min(100,now-last));last=now
 if(document.hidden)hush()
 if(document.hidden||['title','intro','map','end'].includes(mode)){requestAnimationFrame(frame);return}
 time+=dt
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
  const H=Math.min(bh*.18,w*.26),px=w*(flash%2?.69:.31),py=y0+bh*.58-H*.55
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
    actor={i:0,zone:room.split('/')[0],pattern:'vanish',turn:.82,side:1,offset:1,revealed:true}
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
  if(plateCanvas.width!==w)plateCanvas.width=w
  if(plateCanvas.height!==h)plateCanvas.height=h
  const bg=plateCanvas.getContext('2d',{willReadFrequently:true})
 bg.clearRect(0,0,w,h);bg.filter='none'
 if(room==='B1/기계실'&&mechanical?.naturalWidth){
  bg.drawImage(mechanical,x0,y0,bw,bh)
 }else if(scene){
  const [sheet,cell,mirror,tint]=scene,img=images[1+sheet],a=img.width/2,b=img.height/2
  bg.save()
  if(tint)bg.filter="hue-rotate("+tint+"deg)"
  if(mirror){bg.translate(w,0);bg.scale(-1,1)}
  bg.drawImage(img,cell%2*a+4,Math.floor(cell/2)*b+4,a-8,b-8,x0,y0,bw,bh)
  bg.restore()
 }else bg.drawImage(images[0],x0,y0,bw,bh)

  dirty=false
 }

 ctx.globalAlpha=1
 for(const t of targets){
  if(t.spot){
   if(mode==='idle')inspect(t,ctx,cast,propImage,w,h,dt,discover)
   continue
  }
  const [sx,sy,sh]=slots[t.i],x=x0+bw*sx,y=y0+bh*sy,H=sh*bh
  contact(ctx,x,y,H)
  figure(ctx,cast[0][t.look],x,y,H,.095)
  Object.assign(t.el.style,{left:x+'px',top:y-H/2+'px',width:Math.max(44,H*.28)+'px',height:H+'px',transform:'translate(-50%,-50%)'})
 }
 if(anomaly)ambient(0,canvas,mode,(x,y,H,alpha)=>{
  const img=cast[0][0].shade
  ctx.globalAlpha=alpha;ctx.drawImage(img,x-H*.22,y-H,H*.44,H)
 })
 if(mode==='idle'&&flash!==null){
  const v=Math.min(1,(time-flashAt)/4900)
  const size=Math.min(bh*.18,w*.26)
  figure(ctx,cast[1][flash],w*(flash%2?.69:.31),y0+bh*.58,size,.39,Math.min(1,v*11,(1-v)*6)*.8*(watchFade?Math.max(0,1-(time-watchFade)/440):1))
 }
 if(mode==='idle')idlePainted=!anomaly&&!targets.some(t=>t.spot||!t.el.style.left)
 if(actor){
  const [sx,sy,sh]=slots[actor.i]
  let p
  if(mode==='walk'){
   p=approachProgress(time,actor.panic)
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
    ghost=actor.look;actor.revealed=true
    p=r.active.progress;actor.turn=p=approachDepth(p)
    if(!practice){
     msg.textContent='모방자! 문을 닫으세요'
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
   const q=Math.min(1,time/1360)
   const d=motion(actor,q).depth
   p=actor.turn+(1-actor.turn)*d*Math.abs(d)
   if(q===1)finish(game.advance(1))
  }
  if(actor){
   const fast=mode==='rush',near=fast&&['blackout','vanish'].includes(actor.pattern),crawl=fast&&(actor.pattern==='crawl'||actor.zone==='B1')
   const q=fast?Math.min(1,time/1360):0
   const {depth,dx,echo}=motion(actor,q)
   const pace=Math.max(0,depth)
   const n=fast?4*pace+6*pace*pace:mode==='freeze'?0:approachCadence(time,actor.panic)
   if(mode!=='freeze'&&Math.floor(n)!==beat){beat=Math.floor(n);fx(crawl?'scrape':fast||actor.panic?'run':'step',beat%2?.22:-.22)}
   if(mode==='walk')p=approachDepth(p)
   const startX=x0+bw*sx,scale=fast?Math.max(0,(pace*1360-230)/1130):0
   const charge=actor.zone==='A3F'?.73*scale+.27*scale**3:.26*scale+.74*scale**4
   const zoom=near?.48+.52*charge:actor.pattern==='freeze'?scale**1.65:charge
   if(near)p=.94+.06*p
   const dip=fast&&time<230?Math.sin(time/230*Math.PI)*.065:0
   const retreat=fast&&actor.zone==='1F'&&depth<0?-depth*.88:0
   const H=bh*(sh+(.85-sh)*p+zoom*1.86-dip-retreat)
   const x=(fast?dx*w:0)+startX+(w*.5-startX)*p+Math.cos(n*Math.PI)*H*(fast&&!calm.matches?.018:.009)*Math.min(1,n)
   const y=y0+bh*(sy+(.96-sy)*p)+zoom*bh*1.66
   if(actor.tail&&!fast){
    const lean=Math.min(1,(p-.68)/.32)
    figure(ctx,cast[1][ghost],x+H*(.04+.14*lean),y-H*.08,H*.92,.16+lean*.43)
   }
   if(fast&&!calm.matches){
    ctx.save()
    const kick=q*q*Math.min(w,h)*.012
    ctx.translate(Math.sin(time*.072)*kick,Math.cos(time*.05)*kick)
   }
   if(fast&&echo){
    const mirror=actor.zone==='A1F'
    figure(ctx,cast[1][ghost],x+echo*w,y,H,mirror?.8:.42,mirror?.78:.53)
    if(!mirror)figure(ctx,cast[1][ghost],x+echo*w*1.7,y,H,.25,.3)
   }
   if(crawl&&cast[1][ghost].paired){
    const k=time/1360
    ctx.save();ctx.translate(x,y0+bh*(.72+.27*k));ctx.rotate((actor.side||1)*.19);stride(ctx,cast[1][ghost],0,0,Math.max(sh*bh,H*.64),.86,n,true,true);ctx.restore()
   }else if(crawl){
    const k=time/1360
    crawlPose(Math.floor(n*1.4)%4,x,h*(.72+.27*k+.45*k**5),bh*(.18+.54*k*k+.76*k**5),1)
   }
   else if(!fast){
    const light=Math.min(.93,.095+p*1.35)
    stride(ctx,cast[actor.revealed?1:0][actor.look],x,y,H,light,n,actor.panic)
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
 propImage=images.pop()
 const paired=await Promise.all(pairedAtlases.map(async({path})=>{
  try{const atlas=new Image();atlas.src='./assets/'+path+'.webp';await atlas.decode();return atlas}catch{return null}
 }))
 cast=castSheets(images.splice(7),paired);
 try{mechanical=new Image();mechanical.src='./assets/backgrounds/mechanical-room.webp';await mechanical.decode()}catch{mechanical=null}
 set('title');$('#enter').disabled=false;if(practice)begin();last=performance.now();requestAnimationFrame(frame)
}catch{$('#note').textContent=msg.textContent='이미지를 불러오지 못했습니다. 새로고침해 주세요.'}
