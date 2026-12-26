import {hauntRoom,ambient} from './haunt.mjs'
import {start} from './rescue.mjs'
const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),main=$('main'),msg=$('#msg'),close=$('#close'),door=$('#door'),result=$('#result')
import {school} from './school.mjs'
const practice=location.search==='?practice'
let room='2F/201',list=[]
import {fx,toggle} from './sound.mjs'
import {plate} from './rooms.mjs'
import {frames} from './frames.mjs'
const openDoor=$('#open')
let idlePainted=false,scene,ghost=0,slots
const original=[[.705,.59,.275],[.611,.79,.49]]
let game,images,targets,actor,mode,time,last,w,h,x0,y0,bw,bh,audio,beat
const set=m=>{idlePainted=false;mode=main.dataset.phase=m;time=0;beat=-1}
$('#sound').onclick=async()=>{
 try{$('#sound').textContent=await toggle()?'소리 끄기':'소리 켜기'}
 catch{$('#sound').textContent='소리 사용 불가'}
}
const impacts=[470,750,1030,1720,1960]
let pounding=false,hits=0
function ready(){
 set('door');hud();door.className='shut ready';openDoor.hidden=false
 if(Math.random()<.33)door.classList.add('watched')
 msg.textContent='문을 열고 안을 살펴보세요'
 targets.forEach(t=>t.el.hidden=true)
}
openDoor.onclick=()=>{
 if(mode!=='door')return
 set('opening');hud();fx('open');door.className='';openDoor.hidden=true;msg.textContent=''
}
function idle(){
 set('idle');hud();targets.forEach(t=>t.el.hidden=false)
 msg.textContent='◇ 실루엣을 눌러 부르세요'
}
const plateCanvas=document.createElement('canvas')
canvas.before(plateCanvas)
let dirty=true
function resize(){
 dirty=true
 idlePainted=false
 w=main.clientWidth;h=main.clientHeight
 const d=Math.min(1.5,devicePixelRatio)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 bh=Math.min(h,w*1.55);bw=bh*1672/941
 x0=Math.min(0,(w-bw)*(scene ? .5:.69));y0=(h-bh)/2
 if(bw<w)x0=(w-bw)/2
}
window.addEventListener('resize',resize);resize()
const board=$('#board'),cover=$('#cover'),back=$('#back')
function cleanup(){
 openDoor.hidden=true
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=[];actor=null;door.className='';close.disabled=true
}
function begin(){
 cleanup();result.hidden=true;cover.hidden=true
 game=start(Math.random,practice)
 if(practice){reset();return}
 list=school.flatMap(z=>z.rooms.map(r=>({...r,zone:z.zone}))).filter(r=>game.search(r.id).length)
 map()
}
function label(r){
 const z=r.zone
 return (z==='ROOF'?'옥상':z.startsWith('A')?'별관 '+z[1]+'층':z==='B1'?'지하 1층':'본관 '+z[0]+'층')+' · '+r.name+(/\d$/.test(r.name)?'호':'')
}
function map(){
 cleanup();set('map');board.hidden=false;main.querySelector('header').hidden=true;$('footer').hidden=true
 const r=game.state()
 $('#score').textContent='구조 '+r.rescued+' / 20명　·　놓침 '+r.missed+'명'
 $('#guide').textContent=r.success?r.grade+' 확보. 귀환하거나 더 수색하세요.':'실루엣이 확인된 장소입니다. 학생은 기다리고, 변하면 문을 닫으세요. 귀환까지 '+(10-r.rescued)+'명.'
 $('#leave').disabled=!r.canExit
 $('#rooms').replaceChildren(...list.map(place=>{
  const el=document.createElement('button'),n=game.search(place.id).length
  el.textContent=label(place);el.disabled=!n
  const sub=document.createElement('small');sub.textContent=n?'실루엣 '+n:'수색 완료';el.append(sub)
  el.onclick=()=>{room=place.id;$('#where').textContent=label(place);reset()}
  return el
 }))
 board.scrollTop=0
}
function hud(){
 const r=game.state()
 $('#count').textContent=practice?'연습':'구조 '+r.rescued+'/20'+(r.success?' · '+r.grade:'')
 back.hidden=practice;back.disabled=!['idle','door'].includes(mode)
}
back.onclick=()=>{if(['idle','door'].includes(mode))map()}
$('#leave').onclick=()=>{if(mode==='map'&&game.state().canExit){game.exit();end()}}
$('#enter').onclick=begin
$('#home').onclick=()=>{cleanup();result.hidden=true;cover.hidden=false;set('title')}
function reset(){
 board.hidden=true;main.querySelector('header').hidden=false;$('footer').hidden=false

 result.hidden=true;door.className='';actor=null;close.disabled=true
 scene=plate(room);hauntRoom(room);resize()
 slots=scene?[[.55,.615,.275],[.455,.8,.5]]:original
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=game.search(room).map((id,i)=>{
  const el=document.createElement('button')
  el.className='target';el.ariaLabel='실루엣 '+id;main.append(el)
  const item={id,i,el}
  el.onclick=()=>{
   if(mode!=='idle')return
   back.disabled=true;delete main.dataset.panic;delete main.dataset.attack;game.call(room,id,Math.random()>=.76);ghost=Math.floor(Math.random()*3);actor=item;actor.pattern=["direct","freeze","blackout","crawl","vanish"][Math.floor(Math.random()*5)];actor.panic=false;actor.delay=550+Math.random()*500;set('walk');last=performance.now()
   el.remove();targets=targets.filter(t=>t!==item)
   targets.forEach(t=>t.el.hidden=true)
   close.disabled=false;msg.textContent='학생은 기다리고, 변하면 문을 닫으세요'
  }
  return item
 })
 if(practice)idle();else ready()
}
function finish(r){
 pounding=r.event==='blocked'&&Math.random()<.62
 hits=0
 if(r.event==='follow'){
  actor.pattern='follow';actor.turn=.62;ghost=2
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
 $('#result h1').textContent=r.ending==='caught'?'모방자가 들어왔습니다':r.rescued?'구조 성공':'구조 실패'
 $('#result p').textContent='교실 체험판 · 학생 '+r.rescued+'명 구조 / '+r.missed+'명 놓침'
 if(!practice){
  $('#result h1').textContent=(r.success?'구조 성공':'GAME OVER')+' · '+r.grade
  $('#result p').textContent=({caught:'모방자가 들어왔습니다.',exit:'학교에서 귀환했습니다.',complete:'수색을 마쳤습니다.',failed:'구조 목표를 달성할 수 없습니다.'}[r.ending])+' 구조 '+r.rescued+'명 · 놓침 '+r.missed+'명 · 미확인 '+r.remaining+'명'
 }
 $('#again').focus()
}
$('#again').onclick=begin
close.onclick=()=>{if(['walk','freeze','blackout','vanish','rush'].includes(mode)){fx('shut');finish(game.close())}}
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!close.disabled){e.preventDefault();if(!e.repeat)close.click()}})
function draw(index,x,y,height,light,side=0){
 const img=images[index],sw=img.width/(index===1?2:1),width=height*sw/img.height
 ctx.save();
 ctx.drawImage(img,side*sw,0,sw,img.height,x-width/2,y-height,width,height)
 ctx.restore()
}
const sprites=[]
function prepareSprites(){
 for(const [sheet,rects] of frames.entries()){
  for(const [u,v,a,b] of rects){
   const frame=document.createElement('canvas')
   frame.width=a;frame.height=b
   const c=frame.getContext('2d',{willReadFrequently:true})
   c.drawImage(images[[4,5,12,13][sheet]],u,v,a,b,0,0,a,b)
   const dark=document.createElement('canvas')
   dark.width=a;dark.height=b
   const dc=dark.getContext('2d',{willReadFrequently:true})
   dc.drawImage(frame,0,0);dc.globalCompositeOperation='source-in'
   dc.fillStyle='#030405';dc.fillRect(0,0,a,b)
   sprites.push({frame,dark})
  }
  images[[4,5,12,13][sheet]]=null
 }
}
function sprite(sheet,row,col,x,y,H,light){
 const {frame,dark}=sprites[sheet*8+row*4+col],W=H*frame.width/frame.height
 ctx.save()
 ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(x,y,H*.12,H*.018,0,0,7);ctx.fill()
 ctx.drawImage(dark,x-W/2,y-H,W,H)
 if(light>.05){
  ctx.globalAlpha=Math.min(1,light)
  ctx.drawImage(frame,x-W/2,y-H,W,H)
 }
 ctx.restore()
}
function rush(){
 set('rush');main.dataset.attack=actor.pattern;fx('rush')
 msg.textContent='문을 닫으세요!'
}
function frame(now){
 if(now-last<30&&now>=last){requestAnimationFrame(frame);return}
 const dt=Math.max(0,Math.min(100,now-last));last=now
 if(document.hidden||['title','map','end'].includes(mode)){requestAnimationFrame(frame);return}
 time+=dt
 if(mode==='pause'&&pounding){
  if(time>=impacts[hits]){
   fx('pound',hits%2?.45:-.25);hits++
   door.dataset.hits=hits
   door.classList.add('hit')
   msg.textContent='…아직 문밖에 있어요.'
  }else if(time-impacts[hits-1]>185)door.classList.remove('hit')
  if(time<2460){requestAnimationFrame(frame);return}
 }
 const anomaly=ambient(dt,null,mode)
 if((mode==='idle'&&idlePainted&&!anomaly)||mode==='door'||(mode==='pause'&&door.classList.contains('shut')&&time<1100)){
  requestAnimationFrame(frame);return
 }
 if(mode==='opening'&&time>=1080)idle()
 ctx.clearRect(0,0,w,h)
 plateCanvas.style.opacity=mode==='rush'?'.48':'.69'
 if(dirty){
  if(plateCanvas.width!==w)plateCanvas.width=w
  if(plateCanvas.height!==h)plateCanvas.height=h
  const bg=plateCanvas.getContext('2d',{willReadFrequently:true})
 bg.clearRect(0,0,w,h);bg.filter='none'
 if(scene){
  const [sheet,cell,mirror,tint]=scene,img=images[6+sheet],a=img.width/2,b=img.height/2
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
  const [sx,sy,sh]=slots[t.i],x=x0+bw*sx,y=y0+bh*sy,H=sh*bh
  sprite(0,t.i,0,x,y,H,.045)
  Object.assign(t.el.style,{left:x+'px',top:y-H/2+'px',width:Math.max(44,H*.28)+'px',height:H+'px',transform:'translate(-50%,-50%)'})
 }
 if(anomaly)ambient(0,canvas,mode,(x,y,H,alpha)=>{
  const img=sprites[0].dark
  ctx.globalAlpha=alpha;ctx.drawImage(img,x-H*.22,y-H,H*.44,H)
 })
 if(mode==='idle')idlePainted=!anomaly
 if(actor){
  const [sx,sy,sh]=slots[actor.i]
  let p
  if(mode==='walk'){
   p=Math.min(1,actor.panic?.28+(time-1736)/2230:time/6200)
   const r=game.advance(p)
   actor.tail=r.active?.tail
   if(r.active?.panic&&!actor.panic){
    actor.panic=true;main.dataset.panic='true'
    msg.textContent='“살려 주세요!”'
   }
   if(r.event==='reveal'){
    p=r.active.progress;actor.turn=p=p/(1.32-.32*p)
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
   if(time>=(mode==='freeze'?actor.delay:mode==='vanish'?720:430))rush()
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
   p=actor.turn+(1-actor.turn)*q*q
   if(q===1)finish(game.advance(1))
  }
  if(actor){
   const fast=mode==='rush',near=fast&&['blackout','vanish'].includes(actor.pattern),crawl=fast&&actor.pattern==='crawl'
   const n=fast?time/143:mode==='freeze'?0:actor.panic?3+(time-1736)/227:time/590
   if(mode!=='freeze'&&Math.floor(n)!==beat){beat=Math.floor(n);fx(crawl?'scrape':fast||actor.panic?'run':'step',beat%2?.22:-.22)}
   if(mode==='walk')p=p/(1.32-.32*p)
   const startX=x0+bw*sx,scale=fast?Math.max(0,(time-230)/1130):0
   const zoom=near?.48+.52*scale**3:actor.pattern==='freeze'?scale**1.65:scale**3
   if(near)p=.94+.06*p
   const H=bh*(sh+(.85-sh)*p+zoom*1.86)
   const x=startX+(w*.5-startX)*p+Math.sin(n*Math.PI)*H*.013
   const y=y0+bh*(sy+(.96-sy)*p)+zoom*bh*1.66-Math.abs(Math.sin(n*Math.PI))*H*.012
   if(actor.tail&&!fast){
    const lean=Math.min(1,(p-.68)/.32)
    sprite(1,1,0,x+H*(.04+.14*lean),y-H*.08,H*.92,.16+lean*.43)
   }
   if(crawl){
    const k=time/1360
    sprite(3,0,Math.floor(time/106)%4,x,h*(.72+.27*k+.45*k**5),bh*(.18+.54*k*k+.76*k**5),1)
   }
   else if(!fast)sprite(actor.panic?2:0,actor.i,Math.floor(n*2)%4,x,y,H,Math.min(.95,.06+p*1.8))
   else if(ghost)sprite(1,ghost-1,time>1040?3:Math.floor(n*1.5)%3,x,y,H,1.14)
   else draw(!near&&time<230?2:3,x,y,H,1.15)
  }
 }
 if(mode==='caught'){
  if(main.dataset.attack==='crawl')sprite(3,0,3,w*.5,h*1.77,h*1.98,1)
  else if(ghost)sprite(1,ghost-1,3,w*.5,h*2.84,h*3,1.3)
  else draw(3,w*.56,h*2.85,h*3,1.35)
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
 images=[];for(const path of ['backgrounds/main-2f-classroom','characters/students-01-sheet','characters/mimic-01-uncanny','characters/mimic-01-reveal','characters/walk','characters/run',...Array.from({length:5},(_,i)=>'backgrounds/zone'+i),'backgrounds/door','characters/panic','characters/crawl']){
  const img=new Image();img.src='./assets/'+path+'.webp';await img.decode();images.push(img)
 }
 prepareSprites();set('title');$('#enter').disabled=false;if(practice)begin();last=performance.now();requestAnimationFrame(frame)
}catch{$('#note').textContent=msg.textContent='이미지를 불러오지 못했습니다. 새로고침해 주세요.'}
