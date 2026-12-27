import {mix,audio,knock,scare} from './noise.mjs?v=2'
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
const haunt={'책상 아래':0,'창문':1,'안쪽 칸':2,'신발장':3,'교실 문':4,'첫째 칸':2,'왼쪽 침대':0,'창가':1,'세면대':2,'계단':3}
const empty={'출입구':'서윤을 데리고 나가야 한다.','세면대':'수도꼭지에서 검은 물이 떨어진다.','교실 문':'문 안쪽에서 손톱 긁는 소리가 난다.','계단':'발소리가 한 층 위에서 멈췄다.','창문':'유리 안쪽에 손자국이 남았다.','창가':'창문은 안에서 잠겨 있다.'}
let stage,target,busy=false,on=true,seen,roomIndex,spots
const sprites=Array.from({length:5},(_,i)=>{let a=new Image();a.src='./assets/scares/'+i+'.webp';return a})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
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
 let b=document.createElement('button');b.className='spot';b.style.left=x+'%';b.style.top=y+'%';b.innerHTML='<span>'+label+'</span>';b.onclick=()=>inspect(label);el.append(b)}
 $('view').scrollLeft=(el.offsetWidth-innerWidth)/2
 Array.from($('nav').children).forEach((b,j)=>b.setAttribute('aria-current',i===j))
 say(innerWidth<el.offsetWidth?'좌우로 밀어 작은 원을 조사하세요.':'작은 원을 눌러 조사하세요.')
}
rooms.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>visit(i);$('nav').append(b)})
async function show(i){
 await sprites[i].decode()
 const g=$('ghost'),fx=$('fx'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const [a,b]=[[290,230],[180,170],[440,275],[215,105],[310,395]][i]
 g.style.backgroundImage='url('+sprites[i].src+')'
 fx.hidden=false;fx.dataset.id=i
 for(let j=0;j<3;j++){
 const size=Math.min(innerWidth*1.42,innerHeight*1.55)*(reduced?.75:[.48,.68,1][j])
 g.style.width=size+'px';g.style.backgroundPosition=j*50+'% 0'
 g.style.left=(innerWidth-size)/2+(i===4?[.32,.18,0][j]*innerWidth:0)+'px'
 g.style.top=(i===2?Math.min(0,innerHeight*.44-size*.4):innerHeight-size+Math.max(0,size-innerHeight)*.65)+'px'
 await new Promise(requestAnimationFrame)
 fx.dataset.frame=j;scare(i,j);await wait([a,b,360][j])
 }
 fx.hidden=true
}
async function inspect(label){
 if(busy||!$('intro').hidden)return
 busy=true
 try{
 knock()
 if(stage===5&&label==='출입구'){
 $('title').textContent='전원 귀가';$('story').textContent='한서윤과 함께 학교를 빠져나왔다. 남은 학생은 없다.';$('start').textContent='다시 수색';mix(.8);$('intro').hidden=false;return}
 if(stage===4&&label===target){stage++;say('“저 여기 있어요.” 서윤의 손을 잡았다. 현관으로 가자.');update();return}
 const id=({'복도 끝':4,'오른쪽 침대':0}[label]??haunt[label]),key=roomIndex+label
 if(stage<5&&id!==undefined&&!seen.has(id)&&!spots.has(key)&&(label==='신발장'||label==='복도 끝'||Math.random()<.65)){
 seen.add(id);mix(0);say('…');await wait(80+Math.random()*450)
 try{await show(id)}catch{$('fx').hidden=true;seen.delete(id)}finally{mix(.32)}
 }
 spots.add(key)
 if(stage<4&&label===clues[stage]){
 say(notes[stage]||'열쇠에 묶인 쪽지에 서윤의 위치가 적혀 있다. '+target+'!')
 stage++;update()
 }else say(empty[label]||'아무도 없다.')
 }finally{busy=false}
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
