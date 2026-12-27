import {studentView} from './student-views.mjs'
import {escapeSequence} from './escape.mjs?v=students1'
import {wings,explore} from './wing.mjs?v=11'
import {pairedAtlases,refreshedPair01,frameFrom,stride,figure} from './cast.mjs?v=student20'
import {approach,clearStride} from "./stride.mjs?v=students1"
import {collision,lastBreath,foot,impactLead,mix,audio,doorCue,scare} from './noise.mjs?v=11'
const $=id=>document.getElementById(id),action=$('action'),scene=$('scene'),fx=$('fx'),g=$('ghost')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const rooms=['main-2f-classroom','hd/r01','hd/r00','hd/r03','hd/r02']
const assets=new Map()
function preload(path){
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
let disguises,atlas,sheet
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
 const i=Math.floor(Math.random()*3)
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
 const img=studentView(id)
 state('warning',null,'확인한 칸에서 소리가 난다.')
 doorCue('latch',(round-1)*.8)
 try{await Promise.all([img.decode(),wait(550+Math.random()*540)])}
 catch{choose();return}
 b.style.setProperty('--foe','url('+img.src+')')
 b.classList.add('burst')
 doorCue('pound',(round-1)*.8)
 g.style.backgroundImage='url('+img.src+')'
 scene.classList.add('open')
 await wait(495)
 b.classList.remove('burst')
 stalls.hidden=true;action.hidden=false
 rush(null,true)
}
function choose(allowAttack=false){
 const token=++stamp
 state('choose',null,'문을 눌러 한 칸씩 확인하세요.')
 $('action').hidden=true
 $('place').textContent='본관 '+(1+Math.floor(rescued/4))+'층 · 화장실'
 progress()
 stalls.hidden=false
 for(const [i,b] of [...$('row').children].entries()){
  b.disabled=checked.has(i)
  b.textContent=b.disabled?'확인 완료':(i+1)+'번 칸'
 }
 if(allowAttack&&!ambushed&&Math.random()<.52){returnAttack();return}
 if(Math.random()<.85)feet(token)
}
for(let i=0;i<3;i++){
 const b=document.createElement('button')
 b.onclick=()=>{
  if(phase!=='choose'||checked.has(i))return
  round=i;stalls.hidden=true;action.hidden=false
  prepare();openDoor()
 }
 $('row').append(b)
}
// Fixed 16:9 art coordinates. Keep each search target in view on tall screens.
let lesson='',seat=0,wing='',following=false
const view=document.createElement('div')
view.id='lesson';view.hidden=true;fx.before(view)
function searchRoom(token){
 view.classList.toggle('wing',!!wing)
 view.style.backgroundSize=''
 if(wing){
  view.hidden=false;view.replaceChildren();view.dataset.spot=wing
  view.style.backgroundImage=$('inside').style.backgroundImage
  action.hidden=true;state('search',null,wings[wing][2])
  explore(view,wing,async()=>{
   if(phase!=='search')return
   state('reveal',null)
   for(const b of view.querySelectorAll('button'))b.disabled=true
   await wait(460)
   if(stamp!==token)return
   view.hidden=true;action.hidden=false
   if(round===final)runStudent(token)
   else rush()
  })
  return
 }
 const desk=lesson==='desk',glass=lesson==='glass'
 const hint=desk?'책상 밑에서 숨소리가 난다. 두 곳을 살펴보세요.':glass?'창문에 낀 김을 문질러 보세요.':'칠판을 오른쪽으로 밀어 보세요.'
 state('search',null,desk?hint:hint+' 두 번 눌러도 됩니다.')
 action.hidden=true
 view.hidden=false;view.replaceChildren();view.dataset.spot=lesson
 view.style.setProperty('--focus',desk?'29%':glass?'89%':'50%')
 view.style.backgroundImage=$('inside').style.backgroundImage
 const add=(tag,name,x,y,w,h)=>{
  const el=document.createElement(tag)
  el.className=name
  Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
  view.append(el);return el
 }
 if(desk){
  for(const [i,[x,y,w,h]] of [[16,69,10,14],[39,71,12,20]].entries()){
   const button=add('button','under',x,y,w,h)
   button.textContent='살피기'
   button.ariaLabel=(i+1)+'번 책상 밑 살피기'
   button.onclick=async()=>{
    if(phase!=='search')return
    button.disabled=true;button.textContent=''
    doorCue('step',i?.25:-.55)
    if(i!==seat){$('msg').textContent='빈 의자다. 옆 책상에서 옷깃이 스친다.';return}
    state('hiding',null,'“선생님… 이제 나가도 돼요?”')
    const [sx,sy,sw,sh]=sheet.rects[0][id%5]
    const face=add('canvas','hiddenStudent',x,y,w,h)
    face.width=sw;face.height=Math.round(sh*.39)
    face.getContext('2d').drawImage(atlas,sx,sy,sw,face.height,0,0,sw,face.height)
    await wait(1050)
    if(token!==stamp)return
    view.hidden=true;action.hidden=false
    runStudent(token)
   }
  }
  return
 }
 const target=glass?[82.5,18,14,28]:[35,30,30,16]
 const shape=glass?add('div','pane',...target):add('div','gap',...target)
 shape.style.setProperty('--image','url('+foe.src+')')
 const handle=add('button','handle',...target)
 handle.textContent=glass?'김 닦기':'밀기 →'
 let amount=0,last=null
 function move(p){
  amount=Math.min(1,p)
  if(glass)handle.style.opacity=1-amount
  else handle.style.transform='translateX('+amount*65+'%)'
  if(amount>=1)reveal()
 }
 handle.onpointerdown=e=>{
  if(phase!=='search')return
  handle.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]
 }
 handle.onpointermove=e=>{
  if(!last||phase!=='search')return
  const dx=e.clientX-last[0],dy=e.clientY-last[1]
  last=[e.clientX,e.clientY]
  move(Math.max(0,amount+(glass?Math.hypot(dx,dy):dx)/Math.min(160,handle.offsetWidth*.57)))
 }
 handle.onlostpointercapture=()=>{last=null}
 handle.onclick=()=>{if(phase==='search')move(amount+.5)}
 async function reveal(){
  state('reveal',null);handle.disabled=true;handle.textContent=''
  mix(.08)
  if(glass){
   shape.classList.add('pressed');doorCue('pound',.88)
   await wait(370);doorCue('latch',.8)
   shape.classList.add('claw')
   await wait(455)
  }else{
   doorCue('slide',-.3)
   const creep=add('div','creep',36,31,14,25)
   creep.style.setProperty('--image','url('+foe.src+')')
   for(let i=0;i<4;i++){
    creep.style.backgroundPosition=(i%2)*50+'% center'
    foot(0,.22+i*.15,-.35+i*.08)
    await wait(355-i*38)
   }
  }
  if(token!==stamp)return
  view.hidden=true;action.hidden=false
  rush()
 }
}

function stage(){
 document.body.classList.toggle('blackout',rescued>=10)

 lesson="";following=false
 wing=({3:'curtain',6:'locker',9:'piano',12:'stairs'})[rescued]||''
 bath=rescued%3===1
 round=0;checked.clear();ambushed=false
 const others=shuffle(roster.filter(n=>n!==roster[rescued]))
 final=Math.floor(Math.random()*3)
 deck=others.slice(0,3);deck[final]=roster[rescued]
 disguises=new Set([final])
 for(let i=0;i<3;i++)if(i!==final){
  const r=Math.random()
  if(r<(bath?.28:.10))deck[i]=null
  else if(r<.76)disguises.add(i)
 }
 if(wing){
  final=Math.random()<.5?0:1
  deck=[others[0],roster[rescued]];deck[final]=roster[rescued]
  disguises=new Set([final])
  if(wing==='stairs')preload('backgrounds/up')
 }
 if(rescued%3===2){
  lesson=rescued%6===2?'glass':'board'
  seat=Math.floor(Math.random()*2)
  final=1;deck=[lesson==='glass'?1:0,roster[rescued]]
  disguises=new Set([1])
 }
 scene.classList.toggle('bath',bath)
 if(bath)choose()
 else prepare()
}
function saveRun(){
 try{localStorage.setItem(key,JSON.stringify({order:roster,count:rescued,pending}))}catch{}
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
  roster=[];rescued=0;result(true);return
 }
 saveRun();mix(.32);stage()
}
function rescue(){
 if(quick)return result(true)
 rescued++;progress()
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
 following=true;wing='';lesson='';bath=false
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
 const [normal,changed]=sheet.rects.map(row=>frameFrom(atlas,row[id%5]))
 const w=runner.width=innerWidth,h=runner.height=innerHeight
 const start=performance.now(),duration=following?4200:2450+Math.random()*600
 const turn=.46+Math.random()*.34,real=following?!turns:round===final
 const lane=round===0?.16:(Math.random()-.5)*.34
 const pace=3.25+Math.random()*.65
 let last=0
 runner.hidden=false
 if(following){state('following',null,'방금 구한 학생이 뒤따라온다. 변하면 문을 닫으세요.');action.hidden=true}
 else state('student','문 닫기')
 function tick(now){
  if(token!==stamp||!['student','following'].includes(phase))return
  const t=Math.max(0,(now-start)/duration),p=Math.min(t,real?1:turn)
  const beat=p*duration*(following?1.92:pace)/1000
  const H=h*(.22+.65*p**1.6),x=w*(.5+lane*(1-p))+H*.018*Math.sin(beat*Math.PI)
  const y=h*.465+H*.58
  ctx.clearRect(0,0,w,h)
  if(!real&&t>=turn){
   figure(ctx,changed,x,y,H,.81)
   runner.style.filter='contrast(1.4) brightness(.78)'
   action.hidden=false
   rush({lane:(x/w-.5),})
   return
  }
  if(Math.floor(beat)>last){
   last=Math.floor(beat);foot(1,p*.65,lane)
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
  stride(ctx,normal,x,y,H,.64+.29*p,reduced.matches?0:beat,true,true)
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
function backdrop(){if(wing)return wings[wing][1];if(lesson)return lesson==='desk'?rooms[0]:'hd/r00';return bath?'hd/r31':rooms[quick?round:(rescued+round)%rooms.length]}
function prepare(){
 id=deck[round];runner.hidden=true;runner.style.transform='';runner.style.filter=''
 sheet=id<5?refreshedPair01:pairedAtlases[Math.floor(id/5)]
 atlas=disguises.has(round)?preload(sheet.path):null
 foe=studentView(id??0)
 const bg=preload('backgrounds/'+backdrop())
 document.getElementById('inside').style.backgroundPosition=round===0?'68% center':'center'
 $('inside').style.backgroundImage='url('+bg.src+')'
 $('place').textContent='본관 2층 · 20'+(round+1)+'호'
 if(!quick)$('place').textContent='본관 '+(1+Math.floor(rescued/4))+'층 · '+(bath?'화장실 '+(round+1)+'번 칸':(1+Math.floor(rescued/4))*100+1+(rescued%4)*3+(lesson?0:round)+'호')
 if(wing)$('place').textContent='본관 '+(1+Math.floor(rescued/4))+'층 · '+wings[wing][0]
 progress()
 state('closed','문 열기',wing?'안쪽을 확인하세요.':lesson?'교실 안에서 들리는 소리를 따라가세요.':round?'':'학생이 달려오면 기다리세요. 변하는 순간 문을 닫으세요.')
}
function result(win){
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
 try{await Promise.all([atlas?.decode(),foe.decode(),preload('backgrounds/'+backdrop()).decode()])}
 catch{assets.clear();prepare();$('msg').textContent='장소를 불러오지 못했습니다. 다시 열어 주세요.';return}
 g.style.backgroundImage='url('+foe.src+')'
 scene.classList.add('open');doorCue('slide')
 if(lesson||wing){searchRoom(token);return}
 state('inspect','문 닫기')
 if(bath&&Math.random()<.68)neighbor(token)
 const roll=Math.random()
 const delay=roll<.24?760+Math.random()*430:roll<.79?1220+Math.random()*1180:2460+Math.random()*1050
 const hush=65+Math.random()*515
 await wait(delay-hush)
 if(token!==stamp)return
 // Quiet decoys also occur in empty rooms, so silence doesn't always signal danger.
 mix(Math.random()<.32?.32:.07+Math.random()*.14)
 await wait(hush)
 if(token===stamp&&(atlas||id===null))mix(.32)
 if(token!==stamp)return
 if(atlas){runStudent(token);return}
 if(id===null){state('empty',bath?'다른 칸 확인':'다음 교실','아무도 없다.');return}
 rush()
}
const paths=[-.21,.24,0,.02,.37,-.14,.32,-.22,.09,.23,-.31,.27,0,-.12,.17,-.24,.09,.29,-.28,.12]
let lastLane=-1,side=0,attackPitch=1
function rush(mimic=null,returning=false){
 const time=(returning?1560:1300)+Math.random()*320,dir=Math.random()<.5?1:-1
 let lane=Math.floor(Math.random()*5)
 if(lane===lastLane)lane=(lane+1+Math.floor(Math.random()*4))%5
 lastLane=lane
 const x=lesson==='glass'?.31:lesson==='board'?-.14:returning?(round-1)*.22:mimic?mimic.lane:(lane-2)*.144+(Math.random()-.5)*.062+paths[id]*dir*.12
 side=x*1.9
 const pitch=.93+Math.random()*.14
 attackPitch=pitch
 const render=approach(id,x,dir,innerWidth,innerHeight,reduced.matches,round)
 fx.dataset.id=id;fx.hidden=false
 mix(0);doorCue('bang',side);scare(id,0,side,pitch)
 const start=performance.now();deadline=start+time
 if(mimic)fx.hidden=true
 state('rush','문 닫기!',returning?(round+1)+'번 칸에서 다시 나왔다!':'')
 let pose=-1,step=0,breath=false
 function tick(){
  if(phase==='closing'&&!fx.hidden){
   const q=Math.min(1,(performance.now()-start)/time);render(mimic ? .68+(q-.42)*.32/.58:q)
   requestAnimationFrame(tick);return
  }
  if(phase!=='rush')return
  const p=Math.min(1,(performance.now()-start)/time)
  if(p>=1){die();return}
  if(mimic&&p<.42){
   runner.style.transformOrigin=(50+mimic.lane*100)+'% 48%'
   runner.style.transform=reduced.matches?'none':'scale('+(1+p*1.2)+') rotate('+(dir*Math.sin(p*15)*5)+'deg)'
   if(step===0&&p>.22){foot(id,.4,x);step=1}
   requestAnimationFrame(tick);return
  }
  if(mimic&&runner.hidden===false){
   runner.hidden=true;runner.style.transform='';fx.hidden=false
  }
  const progress=mimic ? .68+(p-.42)*.32/.58:p
  const {pose:n,beat,pan}=render(progress,impactLead()/time)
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
 runner.hidden=true;fx.hidden=false;clearStride();state('death',null);g.style.backgroundPosition='100% 0';g.style.opacity=1
 const face=.31
 const pose=(z,angle)=>'translateY('+((.5-face)*z*100)+'%) rotate('+angle+'deg) scale('+z+')'
 const z=1.09+(id%4)*.048,angle=(side<0?-1:1)*(4+id%6)
 const end=pose(z,0)
 if(!reduced.matches){
  const snap=g.animate([{transform:g.style.transform},{transform:pose(z+.11,angle),offset:.49},{transform:end}],{duration:166,easing:'linear'})
  const until=performance.now()+105
  while((snap.currentTime||0)<81-impactLead()&&performance.now()<until)await new Promise(requestAnimationFrame)
 }
 g.style.transform=end
 scare(id,2,0,attackPitch);await wait(860+id%4*55);result(false)
}
async function closeDoor(){
 if(phase==='rush'&&performance.now()>=deadline){die();return}
 const remaining=deadline-performance.now()
 const saved=phase==='rush',next=phase==='empty'
 ++stamp;state('closing',null);scene.classList.remove('open');doorCue('shut')
 await wait(170);doorCue('latch');fx.hidden=true;runner.hidden=true;runner.style.transform=''
 g.getAnimations().forEach(anim=>anim.cancel());clearStride()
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
 if(wing&&saved){round=final;prepare();$('msg').textContent='막았다. 다시 열어 학생을 찾으세요.';return}
 if(bath){
  if(saved||next)checked.add(round)
  choose(saved||next);return
 }
 if(saved&&lesson){
  round=1;lesson='desk';prepare()
  $('msg').textContent='귀신을 막았다. 같은 교실의 책상 밑을 확인하자.'
  return
 }
 if(saved||next){round++;prepare();if(saved)$('msg').textContent='막았다. 다음 교실을 확인하자.'}
 else state('closed','다시 열기','아직 안쪽을 확인하지 못했다.')
}
function act(){
 if(phase==='closed')openDoor()
 else if(phase==='found')rescue()
 else if(['inspect','student','rush','empty'].includes(phase))closeDoor()
}
action.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();act()}}
action.onclick=e=>{if(!e.detail&&e.pointerType!=='touch')act()}
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&$('intro').hidden&&phase!=='event'){e.preventDefault();if(!e.repeat){if(phase==='search')(view.querySelector('.sunk')||view.querySelector('button:enabled'))?.click();else act()}}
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
