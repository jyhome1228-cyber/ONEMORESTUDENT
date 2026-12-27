import {studentView} from './student-views.mjs'
import {impactLead,mix,audio,knock,scare} from './noise.mjs?v=8'
const $=id=>document.getElementById(id)
const rooms=[
 ['교실','main-2f-classroom',['출석부',17,66],['책상 아래',49,69],['창가',89,46]],
 ['복도','hall',['교실 문',24,53],['창문',81,44],['복도 끝',50,51]],
 ['화장실','hd/r31',['첫째 칸',15,49],['세면대',81,55],['안쪽 칸',34,49]],
 ['보건실','hd/r12',['왼쪽 침대',18,58],['오른쪽 침대',83,58],['창가',50,41]],
 ['현관','main-1f-entrance',['신발장',91,51],['계단',48,46],['출입구',12,52]]]
const clues=['출석부','복도 끝','오른쪽 침대','신발장']
const notes=['2학년 한서윤. 복도 끝에서 마지막으로 목격됐다.','서윤의 실내화와 보건실 침대 번호표가 떨어져 있다.','베개 밑 쪽지에 적혀 있다. “현관 신발장에 열쇠를 뒀어요.”']
const locations=['책상 아래','첫째 칸','안쪽 칸','왼쪽 침대']
const empty={'출입구':'서윤을 데리고 나가야 한다.','세면대':'수도꼭지에서 검은 물이 떨어진다.','교실 문':'문 안쪽에서 손톱 긁는 소리가 난다.','계단':'발소리가 한 층 위에서 멈췄다.','창문':'유리 안쪽에 손자국이 남았다.','창가':'창문은 안에서 잠겨 있다.'}
let stage,target,busy=false,on=true,seen,roomIndex,spots
const profiles=[
 // primary sites, alternative sites, first and second pose duration, final face center
 [['책상 아래','왼쪽 침대','오른쪽 침대'],['첫째 칸','복도 끝'],290,220,.34],
 [['창문','창가'],['세면대','왼쪽 침대'],185,185,.33],
 [['안쪽 칸','첫째 칸','세면대'],['계단','오른쪽 침대','출입구'],420,260,.39],
 [['신발장','계단'],['책상 아래','창문','교실 문','안쪽 칸'],210,115,.34],
 [['교실 문','복도 끝'],['신발장','창가','출입구','첫째 칸'],325,370,.29],
 [['오른쪽 침대','왼쪽 침대','책상 아래'],['세면대'],475,145,.33],
 [['신발장','계단'],['복도 끝','첫째 칸'],335,215,.28],
 [['교실 문','복도 끝'],['책상 아래','창가'],390,310,.31],
 [['안쪽 칸','첫째 칸'],['교실 문','계단','출입구'],180,355,.56],
 [['창문','창가','세면대'],['안쪽 칸','왼쪽 침대'],280,195,.33],
 [['교실 문','왼쪽 침대'],['책상 아래','계단'],380,108,.35],
 [['창문','세면대'],['신발장','첫째 칸'],240,420,.35],
 [['책상 아래','안쪽 칸'],['창가','오른쪽 침대'],510,160,.24],
 [['계단','복도 끝'],['교실 문','출입구'],370,285,.35],
 [['창가','오른쪽 침대','출입구'],['세면대','복도 끝'],195,306,.26],
 [['책상 아래'],['오른쪽 침대','복도 끝'],540,336,.33],
 [['창문'],['출입구','복도 끝'],225,485,.29],
 [['교실 문'],['왼쪽 침대','세면대'],392,127,.34],
 [['계단'],['안쪽 칸','창가'],295,398,.34],
 [['첫째 칸'],['신발장','출입구'],465,182,.35]
]
const sprites=profiles.map((_,i)=>studentView(i))
const wait=ms=>new Promise(r=>setTimeout(r,ms))
function encounter(label){
 const options=[],other=[]
 profiles.forEach(([primary,secondary],i)=>{
  if(seen.has(i))return
  if(primary.includes(label))options.push(i)
  else if(secondary.includes(label))other.push(i)
 })
 const choices=options.length&&(!other.length||Math.random()<.61)?options:other
 return choices[Math.floor(Math.random()*choices.length)]
}
function say(s){$('msg').textContent=s}
function hint(){return stage<4?['교실 · 출석부','복도 · 복도 끝','보건실 · 오른쪽 침대','현관 · 신발장'][stage]:stage===4?rooms.find(r=>r.slice(2).some(p=>p[0]===target))[0]+' · '+target:'현관 · 출입구'}
function update(){$('goal').textContent=(stage===5?'서윤과 탈출하기':'학생 찾기')+'  /  '+hint()}
function visit(i){
 if(busy)return
 roomIndex=i
 let [name,file,...items]=rooms[i],el=$('room')
 $('place').textContent=name;el.style.backgroundImage='url(./assets/backgrounds/'+file+'.webp)'
 el.replaceChildren()
 for(let [label,x,y] of items){
 let b=document.createElement('button');b.className='spot';b.style.left=x+'%';b.style.top=y+'%';b.innerHTML='<span>'+label+'</span>';b.onclick=()=>inspect(label,b.getBoundingClientRect().left+b.offsetWidth/2);el.append(b)}
 $('view').scrollLeft=(el.offsetWidth-innerWidth)/2
 Array.from($('nav').children).forEach((b,j)=>b.setAttribute('aria-current',i===j))
 say(innerWidth<el.offsetWidth?'좌우로 밀어 작은 원을 조사하세요.':'작은 원을 눌러 조사하세요.')
}
rooms.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>visit(i);$('nav').append(b)})
async function show(i,x){
 await sprites[i].decode()
 const g=$('ghost'),fx=$('fx'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const [,,a,b]=profiles[i],face=.31
 const duration=[a*(.52+Math.random()*.94),b*(.58+Math.random()*1.1),335+Math.random()*125]
 const side=Math.random()<.33?(Math.random()<.5?-1:1):Math.max(-1,Math.min(1,2*x-1+(Math.random()-.5)*.95))
 const pitch=.9+Math.random()*.19,w=innerWidth,h=innerHeight
 const start=side*w*(.21+Math.random()*.14)
 const size=Math.min(w*(i===14?1.52:1.92),h*(i===14?1.6:1.85))
 const offset=i<15?[.35,.61,1]:[
  [.48,.5,1],[.27,.74,1],[.38,.68,1],[.4,.57,1],[.5,.42,1]
 ][i-15]
 const base=i===2?0:h-size
 g.style.backgroundImage='url('+sprites[i].src+')'
 g.style.width=size+'px'
 g.style.left=(w-size)/2+'px'
 g.style.top=base+'px'
 g.style.transformOrigin=i===2?'50% 0%':'50% 100%'
 fx.dataset.id=i
 fx.hidden=false
 try{
  for(let j=0;j<3;j++){
   const scale=reduced?.74:offset[j]
   const dx=reduced?0:start*[1,.66,.08][j]
   const dy=j===2&&!reduced?(i===2?Math.min(0,h*.48-face*size):Math.max(0,h*.46-(h-size+face*size))):0
   const pose=(u,v,z)=>'translate3d('+u+'px,'+v+'px,0) scale('+z+')'
   const end=pose(dx,dy,scale)
   g.style.backgroundPosition=j*50+'% 0'
   g.style.transform=end
   fx.dataset.frame=j
   if(!reduced){
    const entry=i===2?-size*.24:i===0?size*.16:i===4?0:size*.09
    const from=pose(j===0?dx*(i===4?1.36:1.05):start*(j===1?1:.66),j===0?entry:0,j===0?.29:offset[j-1])
    const rush=[152,118,194,105,178,112,215,130,165,188,142,226,168,247,132,122,184,101,238,158][i]
    const peak=[.68,.57,.74,.6,.69,.75,.62,.52,.81,.64,.73,.79,.66,.72,.61,.58,.68,.65,.76,.7][i]
    const bend=[.02,-.05,0,.03,.14,-.04,.17,-.09,.01,-.15,.08,-.12,.015,.105,-.16,-.025,.06,-.13,.19,-.07][i]*w*Math.sign(side)
    if(j===2){
     const frames=[
      {transform:from,offset:0,easing:'cubic-bezier(.52,.04,.79,.42)'},
      {transform:pose(dx+bend,dy*.42,.76),offset:peak*.55,easing:'ease-in'},
      {transform:pose(dx,dy,1.035),offset:peak,easing:'ease-out'},
      {transform:end,offset:1}]
     if(i>=10){
      // Mask recoil, raincoat skid, low spring, pendulum and twin feint.
      const [lift,roll,zoom,skew]=[
       [-.06,23,.56,-.02],[.09,-11,.84,.05],[.18,4,.69,0],
       [-.14,-22,.78,-.03],[.015,16,.87,.11],
       [.08,-4,.52,.02],[-.04,7,.97,.015],[.05,-17,.81,-.08],
       [.12,34,.67,-.14],[-.09,-8,.61,.07]
      ][i-10]
      const sign=Math.sign(side||1)
      frames[1].transform=pose(dx+bend,dy*.42+lift*h,zoom)+' rotate('+roll*sign+'deg)'
      frames.splice(2,0,{offset:peak*.8,transform:pose(dx+skew*w*sign,dy*.78+lift*h*.42,.91)+' rotate('+(-roll*sign*.28)+'deg)'})
     }
     const anim=g.animate(frames,{duration:rush})
     scare(i,3,side*.52,pitch)
     const startTime=performance.now()
     // Follow animation progress even when the device drops frames.
     while((anim.currentTime||0)<rush*peak-impactLead() && performance.now()-startTime<rush+60)
      await new Promise(requestAnimationFrame)
    }else{
    const middle=[
      [0,.04],[.02,0],[0,-.04],[0,.025],[.06,0],
      [0,.075],[-.115,.015],[.034,.02],[0,-.085],[.105,.035],[-.045,.02],[.085,.09],[0,.14],[-.08,-.09],[.115,-.02],[0,.03],[-.06,0],[.04,-.08],[.12,.06],[-.03,.11]
    ][i]
    const tilt=i<10?0:[[-5,12],[3,-8],[0,4],[-13,14],[9,-9],[0,-3],[-9,3],[6,-10],[15,-24],[-4,11]][i-10][j]
    const turn=tilt*Math.sign(side||1)
    const frames=[from,pose(dx+middle[0]*w*Math.sign(side||1),dy+middle[1]*size,scale*.94)+' rotate('+turn+'deg)',end]
    g.animate({transform:frames},{duration:duration[j]*.82,easing:'ease-out'})
    }
   }
   scare(i,j,side*(j===2?.1:.65),pitch)
   await wait(duration[j])
  }
 }finally{fx.hidden=true}
}
async function inspect(label,px){
 if(busy||!$('intro').hidden)return
 busy=true;$('nav').inert=true;document.body.setAttribute("aria-busy","true")
 try{
 knock()
 if(stage===5&&label==='출입구'){
 $('title').textContent='전원 귀가';$('story').textContent='한서윤과 함께 학교를 빠져나왔다. 남은 학생은 없다.';$('start').textContent='다시 수색';mix(.8);$('intro').hidden=false;return}
 if(stage===4&&label===target){stage++;say('“저 여기 있어요.” 서윤의 손을 잡았다. 현관으로 가자.');update();return}
 const key=roomIndex+label,id=encounter(label)
 const chance=seen.size===0&&stage>=2?1:seen.size>=6?.12:seen.size>=3?.42:.63
 if(stage<5&&id!==undefined&&!spots.has(key)&&Math.random()<chance){
  seen.add(id)
  mix(0)
  const delay=Math.random()
  await wait(delay<.27?15:delay<.76?100+Math.random()*260:470+Math.random()*430)
  try{await show(id,px/innerWidth)}catch(err){console.error(err);seen.delete(id)}finally{mix(.32)}
 }
 spots.add(key)
 if(stage<4&&label===clues[stage]){
 say(notes[stage]||'열쇠에 묶인 쪽지에 서윤의 위치가 적혀 있다. '+target+'!')
 stage++;update()
 }else say(empty[label]||'아무도 없다.')
 }finally{busy=false;$('nav').inert=false;document.body.removeAttribute("aria-busy")}
}
function enable(){try{audio(on)}catch{on=false}$('sound').textContent=on?'소리 켜짐':'소리 꺼짐'}
$('sound').onclick=()=>{on=!on;enable()}
$('start').onclick=()=>{
 enable();mix(.32);stage=0;target=locations[Math.floor(Math.random()*locations.length)]
 seen=new Set();spots=new Set();$('intro').hidden=true;visit(0);update()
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
