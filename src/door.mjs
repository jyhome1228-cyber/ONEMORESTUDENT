import {walkHall} from './walk.mjs?v=walk2'
import {runBody} from './run-body.mjs?v=2'

import {escapeSequence} from './escape.mjs?v=students2'

import {pairedAtlases,refreshedPair01,frameFrom,stride,figure} from './cast.mjs?v=student20'
import {pursuit} from './pursuit.mjs?v=walk2'
import {collision,lastBreath,foot,impactLead,mix,audio,doorCue,scare} from './noise.mjs?v=11'
const $=id=>document.getElementById(id),action=$('action'),scene=$('scene'),fx=$('fx'),g=$('ghost')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const rooms=['main-2f-classroom','hd/r01','hd/r00','hd/r03','hd/r02']
const assets=new Map()
function preload(path){
 if(!assets.has(path)&&assets.size>=7)assets.delete(assets.keys().next().value)
 if(!assets.has(path)){const img=new Image();img.src='./assets/'+path+'.webp';assets.set(path,img)}
 return assets.get(path)
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let phase,on=true,round,final,deck,id,stamp=0,deadline,foe
const runner=document.createElement('canvas')
runner.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
runner.hidden=true
fx.before(runner)
runner.style.zIndex=1
const ctx=runner.getContext('2d')
let disguises
// Only the current character needs articulated frames. The escape scene
// separately builds its close-up strip when needed.
function studentView(n){
 const sheet=n<5?refreshedPair01:pairedAtlases[Math.floor(n/5)]
 return {async decode(){
  const image=preload(sheet.path)
  await image.decode()
  this.pair=sheet.rects.map(row=>frameFrom(image,row[n%5]))
 }}
}
function sizeRunner(){
 if(runner.width!==innerWidth)runner.width=innerWidth
 if(runner.height!==innerHeight)runner.height=innerHeight
}
const quick=new URLSearchParams(location.search).has('quick')
const stalls=$('stalls'),key='oms.roll20.v1'
let pending=false
let roster=[],rescued=0,bath=false,checked=new Set()
if(quick){

 $('story').textContent='마지막 학생 한 명을 찾으세요. 귀신이 덮쳐 오면 문을 닫으세요.'
}else{
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data?.order?.length===20&&new Set(data.order).size===20&&data.order.every(n=>Number.isInteger(n)&&n>=0&&n<20)&&Number.isInteger(data.count)&&data.count>0&&data.count<=20){
   rescued=data.count;roster=data.order;pending=rescued===20||([10,15,18].includes(rescued)&&data.pending===true);$('start').textContent=(rescued===20?'탈출 이어하기':'이어서 수색')+' · '+rescued+'/20'
  }
 }catch{}
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function progress(){
 $('goal').textContent=quick?'마지막 학생 수색 중':'구조 '+rescued+' / 20'
}
let ambushed=false
async function feet(token){
 const i=shuffle([0,1,2].filter(k=>!checked.has(k)))[0]
 const person=deck[i]??roster[rescued]??0
 const pair=person<5?refreshedPair01:pairedAtlases[Math.floor(person/5)]
 const img=preload(pair.path)
 try{await img.decode()}catch{return}
 if(token!==stamp||phase!=='choose')return
 const [x,y,w,h]=pair.rects[0][person%5]
 const shoes=document.createElement('canvas')
 shoes.width=w;shoes.height=48
 shoes.getContext('2d').drawImage(img,x,y+h-48,w,48,0,0,w,48)
 $('row').children[i].append(shoes)
}
async function neighbor(token){
 const dir=round===0?1:round===2?-1:Math.random()<.5?-1:1
 await wait(240+Math.random()*245)
 for(const delay of [145,270,0]){
  if(token!==stamp||phase!=='inspect')return
  doorCue('pound',dir*.86)
  $('msg').textContent=(dir<0?'왼쪽':'오른쪽')+' 칸에서 두드리는 소리가 난다.'
  if(!reduced.matches)scene.animate([{transform:'none'},{transform:'translateX('+(-dir*4)+'px)'},{transform:'none'}],{duration:122})
  if(Math.random()<.32)break
  await wait(delay)
 }
}
async function returnAttack(){
 ambushed=true
 round=[...checked][Math.floor(Math.random()*checked.size)]
 const b=$('row').children[round]
 id=deck[round]??Math.floor(Math.random()*20)
 const img=foe=studentView(id)
 state('warning',null,'확인한 칸에서 소리가 난다.')
 doorCue('latch',(round-1)*.8)
 try{await Promise.all([img.decode(),wait(550+Math.random()*540)])}
 catch{choose();return}
 b.classList.add('ajar')
 doorCue('pound',(round-1)*.8)
 await wait(370)
 action.hidden=false
 rush(null,true)
}
function choose(allowAttack=false){
 const token=++stamp
 state('choose',null,'문을 눌러 한 칸씩 확인하세요.')
 $('action').hidden=true
 $('place').textContent=roomName()
 progress()
 stalls.hidden=false
 for(const [i,b] of [...$('row').children].entries()){
  b.classList.remove('ajar');b.disabled=checked.has(i)
  b.textContent=b.disabled?'확인 완료':(i+1)+'번 칸'
 }
 if(allowAttack&&!ambushed&&Math.random()<.52){returnAttack();return}
 if(Math.random()<.85)feet(token)
}
for(let i=0;i<3;i++){
 const b=document.createElement('button')
 b.onclick=()=>{
  if(phase!=='choose'||checked.has(i))return
  round=i;action.hidden=false
  prepare();openDoor()
 }
 $('row').append(b)
}
let restored=Array.from({length:rescued},(_,i)=>i)
try{
 const saved=JSON.parse(localStorage.getItem(key))?.rooms
 if(!quick&&Array.isArray(saved)&&new Set(saved).size===rescued&&saved.every(i=>Number.isInteger(i)&&i>=0&&i<20))restored=saved
}catch{}
let following=false,selected=0,building=0,visited=new Set(restored)
const places=[
 ['101호','main-2f-classroom'],['보건실','hd/r12'],['교무실','hd/r20'],['화장실','womens-stalls'],
 ['201호','hd/r00'],['과학실','hd/r02'],['음악실','hd/r21'],['화장실','womens-stalls'],
 ['301호','hd/r01'],['도서실','hd/h2'],['자습실','hd/r03'],['화장실','womens-stalls'],
 ['101호','hd/r03'],['미술실','art-room'],['강당','hd/h8'],['화장실','womens-stalls'],
 ['201호','hd/r01'],['컴퓨터실','hd/h7'],['계단','up'],['화장실','womens-stalls']
]
const map=document.createElement('section')
map.id='campus';map.hidden=true;document.body.append(map)
const back=document.createElement('button')
back.id='backMap';back.textContent='복도로';document.body.append(back)
back.onclick=()=>{if(['choose','closed'].includes(phase))stage()}
function roomName(){
 return (selected<12?'본관 ':'별관 ')+(1+Math.floor(selected%12/4))+'층 · '+places[selected][0]
}
function resetStalls(){
 map.hidden=true;entry=null
 stalls.hidden=true
 fx.before(runner)
 scene.classList.remove('bath')
 for(const b of $('row').children)b.classList.remove('ajar')
}
let floor=0,section=0,look=0,entry=null
const cleared=new Set()
function atDoor(){return !quick&&!bath&&!following&&entry&&!map.hidden}
function origin(){
 if(bath)return stallOrigin()
 const r=entry.getBoundingClientRect()
 return {lane:(r.left+r.width/2)/innerWidth-.5,H:Math.min(r.height*.36,r.width*1.28),y:r.top+r.height*.66}
}
function findNext(){
 const start=building*12+floor*4+section*2
 const i=places.findIndex((_,i)=>i>=start&&!visited.has(i))
 const idx=i<0?places.findIndex((_,i)=>!visited.has(i)):i
 building=Number(idx>=12);floor=Math.floor(idx%12/4);section=Math.floor(idx%4/2);look=idx%2
}
function stage(){
 ++stamp;resetStalls();runner.hidden=true;action.hidden=true
 document.body.classList.toggle('blackout',rescued>=10)
 following=false;bath=false
 state('map',null);progress()
 const previous=[building,floor,section,look]
 findNext()
 const moved=previous[0]!==building||previous[1]!==floor||previous[2]!==section
 showMap(moved,previous[3])
}
const hallway=preload('backgrounds/hall')
function showMap(walk=false,from=look,reverse=false){
 map.hidden=false;map.replaceChildren()
 const base=building*12+floor*4+section*2
 const hall=document.createElement('div')
 hall.className='passage'
 hall.dataset.tone=building?'annex':floor
 const setLook=n=>{look=n;hall.dataset.look=look}
 setLook(look)
 const nav=document.createElement('nav')
 const location=document.createElement('div')
 location.className='location'
 location.textContent=(building?'별관 ':'본관 ')+(floor+1)+'층 · '+(section?'안쪽':'입구')+'　 구조 '+rescued+'/20'
 map.append(hall,location,nav)
 const control=(label,fn,cls)=>{
  const b=document.createElement('button')
  b.textContent=label;b.className=cls
  b.onclick=()=>{if(phase==='map')fn()}
  nav.append(b)
 }
 control(building?'본관으로':'별관으로',()=>{const prev=look;building=1-building;floor=section=look=0;showMap(true,prev)},'cross')
 for(let i=0;i<(building?2:3);i++){
  control((i+1)+'층',()=>{const prev=look;floor=i;section=look=0;showMap(true,prev)},'level')
  nav.lastChild.setAttribute('aria-current',floor===i)
  if([0,1,2,3].every(k=>visited.has(building*12+i*4+k)))nav.lastChild.textContent+=' ✓'
 }
 function advance(){
  if(phase!=='map')return
  const prev=look;section=1-section;look=0;showMap(true,prev,!section)
 }
 control(section?'← 입구':'안쪽 →',advance,'walk')
 hall.onclick=e=>{if(e.target===hall&&!swiped)advance()}
 const turn=document.createElement('button')
 turn.className='turn'
 function facing(){
  turn.textContent=look?'← 왼쪽 보기':'오른쪽 보기 →'
 }
 facing()
 turn.onclick=()=>{if(phase==='map'){setLook(1-look);facing()}}
 map.append(turn)
 let down,downY,swiped=false
 hall.onpointerdown=e=>{down=e.clientX;downY=e.clientY;swiped=false}
 hall.onpointerup=e=>{
  if(phase!=='map'||down==null)return
  if(Math.abs(e.clientY-downY)>48&&Math.abs(e.clientY-downY)>Math.abs(e.clientX-down)){swiped=true;advance();return}
  if(Math.abs(e.clientX-down)>38){swiped=true;setLook(+(e.clientX<down));facing()}
 }
 const hint=document.createElement('p')
 hint.textContent='문을 열거나 복도 가운데를 눌러 이동하세요.'
 map.append(hint)
 for(let j=0;j<2;j++){
  const idx=base+j,b=document.createElement('button')
  b.dataset.room=idx;b.className='portal '+(j?'rightDoor':'leftDoor')
  b.disabled=visited.has(idx)
  b.ariaLabel=places[idx][0]+(b.disabled?' 구조 완료':' 문 열기')
  b.innerHTML='<span class="interior"></span><span class="leaf"></span><strong></strong>'
  b.querySelector('strong').textContent=places[idx][0]+(b.disabled?' ✓':'')
  b.querySelector('.interior').style.backgroundImage='url('+preload('backgrounds/'+places[idx][1]).src+')'
  if(places[idx][1]==='main-2f-classroom')b.querySelector('.interior').style.backgroundPosition='68% center'
  b.onclick=async e=>{
   if(phase!=='map'||(e.detail&&swiped))return
   selected=idx;entry=b;look=j;action.hidden=false
   bath=idx%4===3;round=0;checked.clear();ambushed=false
   const pool=shuffle(roster.filter(n=>n!==roster[rescued]))
   final=bath?Math.floor(Math.random()*3):Number(!cleared.has(idx)&&Math.random()<.55)
   deck=pool.slice(0,3);deck[final]=roster[rescued]
   disguises=new Set([final])
   if(!bath&&Math.random()<.55)disguises.add(0)
   if(bath){
    state('loading',null);action.hidden=true;doorCue('slide');b.classList.add('opened')
    await wait(520);map.hidden=true;scene.classList.add('bath');stalls.append(runner);choose()
   }else{
    map.append(runner);prepare();openDoor()
   }
  }
  hall.append(b)
 }
 if(walk&&!reduced.matches){
  state('walking',null)
  walkHall(map,hallway,from,look,reverse,i=>foot(1,.35,i%2?.24:-.24))
   .finally(()=>state('map',null))
 }

}
function stallOrigin(){
 const r=$('row').children[round].getBoundingClientRect()
 return {lane:(r.left+r.width/2)/innerWidth-.5,H:r.height*.91,y:r.bottom-2}
}
function saveRun(){
 try{localStorage.setItem(key,JSON.stringify({order:roster,count:rescued,pending,rooms:[...visited]}))}catch{}
}
async function milestone(){
 ++stamp;state('event',null);runner.hidden=true;fx.hidden=true;action.hidden=true
 scene.classList.remove('open');stalls.hidden=true;scene.classList.remove('bath')
 const ok=await escapeSequence(rescued,preload)
 action.hidden=false
 if(!ok){
  result(false)
  $('title').textContent=rescued===20?'현관에서 붙잡혔다':'복도에서 붙잡혔다'
  $('story').textContent=rescued+'명 구조 기록은 그대로 남아 있다.'
  $('start').textContent=rescued===20?'탈출 다시 시도':'추격 다시 시도'
  return
 }
 pending=false
 if(rescued===20){
  try{localStorage.removeItem(key)}catch{}
  visited.clear();cleared.clear();building=floor=section=look=0;roster=[];rescued=0;result(true);return
 }
 saveRun();mix(.32);stage()
}
function rescue(){
 if(quick)return result(true)
 visited.add(selected);resetStalls();rescued++;progress()
 pending=[10,15,18,20].includes(rescued)
 saveRun()
 if(pending){milestone();return}
 scene.classList.remove('open');runner.hidden=true;doorCue('slide')
 state('moving',null,rescued+'명 구조 완료')
 const chance=Math.random()
 if([4,7,10,13,16,19].includes(rescued)&&(rescued===7||chance<.72)){
  follow(++stamp,rescued===7||chance<.44)
 }else setTimeout(stage,650)
}
async function follow(token,turns){
 following=true;bath=false
 scene.classList.remove('bath')
 const hall=preload('backgrounds/hall')
 try{await Promise.all([hall.decode(),wait(780)])}catch{stage();return}
 $('inside').style.backgroundImage='url('+hall.src+')'
 $('inside').style.backgroundPosition='center'
 $('place').textContent='복도 · 뒤에서 들리는 발소리'
 scene.classList.add('open');doorCue('step',-.7)
 runStudent(token,turns)
}
function runStudent(token,turns=false){
 const [normal]=foe.pair
 sizeRunner()
 const w=runner.width,h=runner.height
 const start=performance.now(),duration=following?4200:2450+Math.random()*600
 const turn=.46+Math.random()*.34,real=following?!turns:round===final
 const startAt=bath||atDoor()?origin():null
 const lane=startAt?startAt.lane:round===0?.16:(Math.random()-.5)*.34
 const pace=3.25+Math.random()*.65
 const plants=[]
 let last=0
 runner.hidden=false
 if(following){state('following',null,'방금 구한 학생이 뒤따라온다. 변하면 문을 닫으세요.');action.hidden=true}
 else state('student','문 닫기')
 function tick(now){
  if(token!==stamp||!['student','following'].includes(phase))return
  const t=Math.max(0,(now-start)/duration),p=Math.min(t,real?1:turn)
  const beat=p*duration*(following?1.92:pace)/1000
  const door=startAt?.door
  const distance=door?p*p*(3-2*p):bath?p**1.6:p**2.35
  const stepOut=door?Math.max(0,(p-.28)/.72):p
  const crossing=door?stepOut*stepOut*(3-2*stepOut):bath?p:distance
  const H=startAt?startAt.H+(h*.87-startAt.H)*distance:h*(.22+.65*distance)
  const x=w*(.5+lane*(1-crossing))+H*.018*Math.sin(beat*Math.PI)
  const y=startAt?startAt.y+(h*.97-startAt.y)*distance:h*.465+H*.58
  ctx.clearRect(0,0,w,h)
  if(!real&&t>=turn){
   action.hidden=false
   rush({lane:x/w-.5,H,beat,y})
   return
  }
  if(Math.floor(beat)>last){
   last=Math.floor(beat);foot(1,p*.65,(x/w-.5)*1.8)
  }
  if(t>=1&&following){
   runner.hidden=true;scene.classList.remove('open');doorCue('slide')
   state('moving',null,'학생이 무사히 지나갔다.')
   setTimeout(()=>{action.hidden=false;stage()},650)
   return
  }
  if(t>=1){
   figure(ctx,normal,w/2,h*.97,H,.94)
   state('found',quick?'함께 나가기':'학생 구조하기','“선생님… 저 여기 있어요.”')
   return
  }
  ctx.save()
  if(door&&p<.36){
   const pad=w*Math.max(0,p-.28)*2
   ctx.beginPath();ctx.rect(startAt.left-pad,0,startAt.right-startAt.left+2*pad,h);ctx.clip()
  }
  if(reduced.matches)figure(ctx,normal,x,y,H,.78)
  else runBody(ctx,normal,id,x,y,H,beat,.038*Math.cos(beat*Math.PI)-lane*Math.sin(crossing*Math.PI)*.26,.62+.29*Math.sin(p*Math.PI),door?.42+.51*Math.min(1,p*2):.69+.18*p,0,0,plants)
  ctx.restore()
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function state(next,label,msg=''){
 phase=document.body.dataset.phase=next
 action.disabled=!label
 action.textContent=label||'잠시만요'
 $('msg').textContent=msg
}
function backdrop(){return quick?rooms[round]:places[selected][1]}
function prepare(){
 id=deck[round];runner.hidden=true;runner.style.transform='';runner.style.filter=''
 foe=studentView(id??0)
 if(quick){
  const bg=preload('backgrounds/'+backdrop())
  document.getElementById('inside').style.backgroundPosition=round===0?'68% center':'center'
  $('inside').style.backgroundImage='url('+bg.src+')'
 }
 $('place').textContent='본관 2층 · 20'+(round+1)+'호'
 if(!quick)$('place').textContent=roomName()
 progress()
 state('closed','문 열기',round?'':'학생은 기다리고 귀신이 보이면 문을 닫으세요.')
}
function result(win){
 resetStalls();map.hidden=true;action.hidden=false
 document.body.classList.remove('blackout')

 runner.hidden=true;state('end',null);fx.hidden=true;mix(.72)
 scene.classList.remove('open')
 $('title').textContent=win?'전원 귀가':'문이 늦게 닫혔다'
 $('story').textContent=win?(quick?'마지막 학생과 함께 학교를 빠져나왔다.':'학생 20명 모두 학교를 빠져나왔다.'):(quick?(round+1)+'번째 교실':rescued+'명 구조 · '+$('place').textContent)+'에서 붙잡혔다. 쾅 소리가 나면 바로 문을 닫으세요.'
 $('start').textContent=!quick&&!win&&rescued?'이어서 수색':'다시 수색';$('intro').hidden=false
}
async function openDoor(){
 const token=++stamp
 state('loading',null)
 try{await Promise.all([foe.decode(),preload('backgrounds/'+backdrop()).decode()])}
 catch{assets.clear();if(bath){choose();return}if(atDoor()){stage();return}prepare();$('msg').textContent='장소를 불러오지 못했습니다. 다시 열어 주세요.';return}
 if(bath){
  const b=$('row').children[round]
  b.replaceChildren();b.classList.add('ajar')
 }else if(atDoor())entry.classList.add('opened')
 else scene.classList.add('open')
 doorCue('slide')
 state('inspect','문 닫기')
 if(bath&&Math.random()<.68)neighbor(token)
 const roll=Math.random()
 const delay=atDoor()?590+Math.random()*1560:bath?520+Math.random()*520:roll<.24?760+Math.random()*430:roll<.79?1220+Math.random()*1180:2460+Math.random()*1050
 const hush=65+Math.random()*515
 await wait(delay-hush)
 if(token!==stamp)return
 // Quiet decoys also occur in empty rooms, so silence doesn't always signal danger.
 mix(Math.random()<.32?.32:.07+Math.random()*.14)
 await wait(hush)
 if(token===stamp&&(disguises.has(round)||id===null))mix(.32)
 if(token!==stamp)return
 if(disguises.has(round)){runStudent(token);return}
 if(id===null){state('empty',bath?'다른 칸 확인':'다음 교실','아무도 없다.');return}
 rush()
}
const paths=[-.21,.24,0,.02,.37,-.14,.32,-.22,.09,.23,-.31,.27,0,-.12,.17,-.24,.09,.29,-.28,.12]
let lastLane=-1,side=0,attackPitch=1
let activeTake
function rush(mimic=null,returning=false){
 const time=(returning?1560:atDoor()?1470:1300)+Math.random()*320,dir=Math.random()<.5?1:-1
 let lane=Math.floor(Math.random()*5)
 if(lane===lastLane)lane=(lane+1+Math.floor(Math.random()*4))%5
 lastLane=lane
 const x=mimic?mimic.lane:bath||atDoor()?origin().lane:(lane-2)*.144+(Math.random()-.5)*.062+paths[id]*dir*.12
 side=x*1.9
 const pitch=.93+Math.random()*.14
 attackPitch=pitch
 if(!mimic)sizeRunner()
 runner.hidden=false;runner.style.filter='';runner.style.transform=''
 g.hidden=true;fx.dataset.id=id;fx.hidden=true
 activeTake=pursuit(ctx,id,foe.pair,mimic||(bath||atDoor()?{...origin(),beat:0,monster:true}:null),x,dir,time,reduced.matches)
 const render=activeTake.draw
 mix(0);doorCue('bang',side);scare(id,0,side,pitch)
 const start=performance.now();deadline=start+time
 if(mimic)fx.hidden=true
 state('rush','문 닫기!',returning?(round+1)+'번 칸에서 다시 나왔다!':'')
 let pose=-1,step=Math.floor(mimic?.beat??0),breath=false
 function tick(){
  if(phase==='closing'&&!runner.hidden){
   const q=Math.min(1,(performance.now()-start)/time);render(q)
   requestAnimationFrame(tick);return
  }
  if(phase!=='rush')return
  const p=Math.min(1,(performance.now()-start)/time)
  if(p>=1){die();return}
  const {pose:n,beat,pan}=render(p,impactLead()/time)
  if(n!==pose){
   pose=n;g.style.backgroundPosition=n*50+'% 0'
   if(n)scare(id,n===1?1:3,pan,pitch)
  }
  if(!breath&&deadline-performance.now()<=170+impactLead()){
   breath=true;lastBreath(id,pan)
  }
  const contact=Math.floor(beat)
  if(contact>step){
   step=contact
   foot(id,p,Math.max(-1,Math.min(1,pan+(step%2?.12:-.12))))
   if(p>.68&&!reduced.matches)scene.animate([{transform:'translateY(2px)'},{transform:'none'}],{duration:86})
  }
  requestAnimationFrame(tick)
 }
 tick()
}
async function die(){
 state('death',null)
 const {draw,snap}=activeTake
 runner.style.zIndex='6'
 const begin=performance.now()
 let sounded=false
 await new Promise(resolve=>{
  function impact(){
   const elapsed=performance.now()-begin
   draw(1,0,elapsed)
   if(!sounded&&elapsed>=snap-impactLead()){scare(id,2,0,attackPitch);sounded=true}
   if(elapsed<snap+365)requestAnimationFrame(impact)
   else resolve()
  }
  impact()
 })
 await wait(345+id%4*55)
 runner.style.zIndex='1'
 result(false)
}
async function closeDoor(){
 if(phase==='rush'&&performance.now()>=deadline){die();return}
 const remaining=deadline-performance.now()
 const saved=phase==='rush',next=phase==='empty'
 if(atDoor())entry.classList.remove('opened')
 if(bath)$('row').children[round].classList.remove('ajar')
 ++stamp;state('closing',null);scene.classList.remove('open');doorCue('shut')
 await wait(170);doorCue('latch');fx.hidden=true;runner.hidden=true;runner.style.transform=''
 g.getAnimations().forEach(anim=>anim.cancel());activeTake=null
 if(saved){
  // Continue the approach behind the door instead of hitting immediately.
  const near=Math.max(0,1-remaining/650)
  const arrival=Math.max(45,deadline-performance.now()-impactLead())
  const count=Math.floor(arrival/205)
  const start=performance.now()
  for(let k=1;k<=count;k++){
   await wait(Math.max(0,start+arrival*k/(count+1)-performance.now()))
   foot(id,.35+.4*k/(count+1),side*(1-k/(count+1)))
  }
  await wait(Math.max(0,start+arrival-performance.now()))
  collision(id,side*.36,near)
  if(!reduced.matches){
   const kick=2+near*4
   scene.animate([{transform:'none'},{transform:'translateY('+kick+'px)'},{transform:'translateY(-2px)'},{transform:'none'}],{duration:151})
  }
  if(Math.random()<.65){await wait(230+Math.random()*340);doorCue('pound',-side*.6)}
  await wait(360)
 }
 mix(.32)
 if(following){stage();return}
 if(bath){
  if(saved||next)checked.add(round)
  choose(saved||next);return
 }
 if(atDoor()){
  if(saved)cleared.add(selected)
  runner.hidden=true;action.hidden=true;state('map',null)
  map.querySelector('p').textContent=saved?'막았다. 같은 문을 다시 열어 학생을 확인하세요.':'안쪽을 확인하려면 다시 여세요.'
  return
 }
 if(saved||next){round++;prepare();if(saved)$('msg').textContent=quick?'막았다. 다음 교실을 확인하자.':'막았다. 다시 열어 안쪽을 확인하자.'}
 else state('closed','다시 열기','아직 안쪽을 확인하지 못했다.')
}
function act(){
 if(phase==='closed')openDoor()
 else if(phase==='found')rescue()
 else if(['inspect','student','rush','empty'].includes(phase))closeDoor()
}
action.onpointerdown=e=>{if(phase!=='found'&&e.isPrimary&&e.button===0){e.preventDefault();act()}}
action.onclick=e=>{if(phase==='found'||(!e.detail&&e.pointerType!=='touch'))act()}
document.addEventListener('keydown',e=>{
 if(phase==='map'&&!e.repeat&&['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code)){
  e.preventDefault();map.querySelector('.walk').click();return
 }
 if(e.code==='Space'&&$('intro').hidden&&!['event','choose','map'].includes(phase)){e.preventDefault();if(!e.repeat){act()}}
})
function enable(){try{audio(on)}catch{on=false}$('sound').textContent=on?'소리 켜짐':'소리 꺼짐'}
$('sound').onclick=()=>{on=!on;enable()}
$('start').onclick=()=>{
 enable();mix(.32);$('intro').hidden=true;round=0
 if(!quick){
  preload('backgrounds/womens-stalls');preload(refreshedPair01.path)
  if(!roster.length)roster=shuffle(Array.from({length:20},(_,i)=>i))
  progress();if(pending)milestone();else stage();return
 }
 final=2+Math.floor(Math.random()*3)
 deck=Array.from({length:20},(_,i)=>i)
 for(let k=19;k>0;k--){const j=Math.floor(Math.random()*(k+1));[deck[k],deck[j]]=[deck[j],deck[k]]}
 disguises=new Set([final,1+Math.floor(Math.random()*(final-1))])
 if(Math.random()<.28)disguises.add(0)
 for(let k=1;k<final;k++)if(!disguises.has(k)){
  const roll=Math.random()
  if(roll<.25)deck[k]=null
  else if(roll<.52)disguises.add(k)
 }
 prepare()
}
const slider=$('volume')
try{slider.value=localStorage.getItem('oms.music')??55}catch{}
$('pct').value=slider.value+'%'
slider.oninput=()=>{
 $('pct').value=slider.value+'%'
 try{localStorage.setItem('oms.music',slider.value)}catch{}
 enable()
}
$('intro').addEventListener('click',e=>{if(e.target!==$('start'))enable()})

document.addEventListener('pointermove',e=>{
 if(!document.body.classList.contains('blackout'))return
 document.body.style.setProperty('--beamX',e.clientX+'px')
 document.body.style.setProperty('--beamY',e.clientY+'px')
})
