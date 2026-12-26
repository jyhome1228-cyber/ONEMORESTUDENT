import {start} from './rescue.mjs'
const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d'),main=$('main'),msg=$('#msg'),close=$('#close'),door=$('#door'),result=$('#result')
import {school} from './school.mjs'
const practice=location.search==='?practice'
let room='2F/201',list=[]
const slots=[[.705,.59,.275],[.611,.79,.49]]
let game,images,targets,actor,mode,time,last,w,h,x0,y0,bw,bh,audio,beat
const set=m=>{mode=main.dataset.phase=m;time=0;beat=-1}
$('#sound').onclick=async()=>{
 audio??=new AudioContext()
 if($('#sound').textContent==='소리 켜기'){await audio.resume();$('#sound').textContent='소리 끄기'}
 else{await audio.suspend();$('#sound').textContent='소리 켜기'}
}
function step(hard){
 if(audio?.state!=='running')return
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain()
 o.type=hard?'triangle':'sine'
 o.frequency.setValueAtTime(hard?215:126,t);o.frequency.exponentialRampToValueAtTime(44,t+.1)
 g.gain.setValueAtTime(hard?.32:.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.16)
 o.connect(g).connect(audio.destination);o.start();o.stop(t+.18)
}
function resize(){
 w=main.clientWidth;h=main.clientHeight
 const d=Math.min(2,devicePixelRatio)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 bh=Math.min(h,w*1.55);bw=bh*1672/941
 x0=Math.min(0,(w-bw)*.69);y0=(h-bh)/2
 if(bw<w)x0=(w-bw)/2
}
window.addEventListener('resize',resize);resize()
const board=$('#board'),cover=$('#cover'),back=$('#back')
function cleanup(){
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
 back.hidden=practice;back.disabled=mode!=='idle'
}
back.onclick=()=>{if(mode==='idle')map()}
$('#leave').onclick=()=>{if(mode==='map'&&game.state().canExit){game.exit();end()}}
$('#enter').onclick=begin
$('#home').onclick=()=>{cleanup();result.hidden=true;cover.hidden=false;set('title')}
function reset(){
 board.hidden=true;main.querySelector('header').hidden=false;$('footer').hidden=false

 result.hidden=true;door.className='';actor=null;close.disabled=true
 set('idle');hud()
 msg.textContent='◇ 실루엣을 눌러 부르세요 · 갑작스러운 공포 연출 주의'
 document.querySelectorAll('.target').forEach(el=>el.remove())
 targets=game.search(room).map((id,i)=>{
  const el=document.createElement('button')
  el.className='target';el.ariaLabel='실루엣 '+id;main.append(el)
  const item={id,i,el}
  el.onclick=()=>{
   if(mode!=='idle')return
   back.disabled=true;game.call(room,id);actor=item;actor.pattern=["direct","freeze","blackout"][Math.floor(Math.random()*3)];actor.delay=550+Math.random()*500;set('walk');last=performance.now()
   el.remove();targets=targets.filter(t=>t!==item)
   targets.forEach(t=>t.el.hidden=true)
   close.disabled=false;msg.textContent='학생은 기다리고, 변하면 문을 닫으세요'
  }
  return item
 })
}
function finish(r){
 close.disabled=true;actor=null;hud()
 if(r.event==='caught'){set('caught');step(true);msg.textContent='';return}
 door.className=r.event==='rescued'?'':'shut'
 msg.textContent={blocked:'문을 막았습니다',missed:'학생을 놓쳤습니다',rescued:'학생 1명 구조 완료'}[r.event]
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
close.onclick=()=>{if(['walk','freeze','blackout','rush'].includes(mode)){step(true);finish(game.close())}}
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!close.disabled){e.preventDefault();if(!e.repeat)close.click()}})
function draw(index,x,y,height,light,side=0){
 const img=images[index],sw=img.width/(index===1?2:1),width=height*sw/img.height
 ctx.save();ctx.filter='brightness('+light+')'
 ctx.drawImage(img,side*sw,0,sw,img.height,x-width/2,y-height,width,height)
 ctx.restore()
}
function rush(){
 set('rush')
 msg.textContent='문을 닫으세요!'
}
function frame(now){
 const dt=Math.max(0,Math.min(65,now-last));last=now
 if(document.hidden||['title','map','end'].includes(mode)){requestAnimationFrame(frame);return}
 time+=dt
 ctx.clearRect(0,0,w,h)
 ctx.globalAlpha=mode==='rush'?.48:.69
 ctx.drawImage(images[0],x0,y0,bw,bh);ctx.globalAlpha=1
 for(const t of targets){
  const [sx,sy,sh]=slots[t.i],x=x0+bw*sx,y=y0+bh*sy,H=sh*bh
  draw(1,x,y,H,.04,t.i)
  Object.assign(t.el.style,{left:x+'px',top:y-H/2+'px',width:Math.max(44,H*.28)+'px',height:H+'px',transform:'translate(-50%,-50%)'})
 }
 if(actor){
  const [sx,sy,sh]=slots[actor.i]
  let p
  if(mode==='walk'){
   p=Math.min(1,time/6200)
   const r=game.advance(p)
   if(r.event==='reveal'){
    actor.turn=p=r.active.progress
    if(actor.pattern==='direct')rush()
    else {
     set(actor.pattern)
     if(mode==='blackout')step(true)
    }
   }
   else if(r.event)finish(r)
  }
  if(mode==='freeze'||mode==='blackout'){
   p=actor.turn
   if(time>=(mode==='freeze'?actor.delay:430))rush()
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
   const fast=mode==='rush',near=fast&&actor.pattern==='blackout'
   const n=fast?time/143:mode==='freeze'?0:time/590
   if(mode!=='freeze'&&Math.floor(n)!==beat){beat=Math.floor(n);step(fast)}
   const startX=x0+bw*sx,scale=fast?Math.max(0,(time-230)/1130):0
   const zoom=near?.48+.52*scale**3:actor.pattern==='freeze'?scale**1.65:scale**3
   if(near)p=.94+.06*p
   const H=bh*(sh+(.85-sh)*p+zoom*1.86)
   const x=startX+(w*.5-startX)*p+Math.sin(n*Math.PI)*H*.013
   const y=y0+bh*(sy+(.96-sy)*p)+zoom*bh*1.66-Math.abs(Math.sin(n*Math.PI))*H*.012
   draw(fast?(!near&&time<230?2:3):1,x,y,H,fast?1.15:Math.min(.95,.06+p*1.45),fast?0:actor.i)
  }
 }
 if(mode==='caught'){
  draw(3,w*.56,h*2.85,h*3,1.35)
  if(time>570)end()
 }
 if(mode==='pause'&&time>1150){
  if(game.state().ending)end()
  else if(!targets.length){if(practice)end();else map()}
  else{door.className='';set('idle');hud();targets.forEach(t=>t.el.hidden=false);msg.textContent='남은 실루엣을 부르세요'}
 }
 requestAnimationFrame(frame)
}
try{
 images=await Promise.all(['backgrounds/main-2f-classroom','characters/students-01-sheet','characters/mimic-01-uncanny','characters/mimic-01-reveal'].map(async path=>{
  const img=new Image();img.src='./assets/'+path+'.webp';await img.decode();return img
 }))
 set('title');$('#enter').disabled=false;if(practice)begin();last=performance.now();requestAnimationFrame(frame)
}catch{$('#note').textContent=msg.textContent='이미지를 불러오지 못했습니다. 새로고침해 주세요.'}
