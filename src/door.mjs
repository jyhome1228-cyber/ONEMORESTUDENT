import {approach,clearStride} from "./stride.mjs?v=5"
import {foot,impactLead,mix,audio,doorCue,scare} from './noise.mjs?v=door5'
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
function state(next,label,msg=''){
 phase=document.body.dataset.phase=next
 action.disabled=!label
 action.textContent=label||'잠시만요'
 $('msg').textContent=msg
}
function prepare(){
 id=deck[round]
 foe=preload('scares/'+(id??0))
 const bg=preload('backgrounds/'+rooms[round])
 document.getElementById('inside').style.backgroundPosition=round===0?'68% center':'center'
 $('inside').style.backgroundImage='url('+bg.src+')'
 $('place').textContent='본관 2층 · 20'+(round+1)+'호'
 $('goal').textContent='한서윤 수색 중'
 state('closed','문 열기',round?'':'돌진하면 클릭 또는 스페이스바로 문을 닫으세요.')
}
function result(win){
 state('end',null);fx.hidden=true;mix(.72)
 scene.classList.remove('open')
 $('title').textContent=win?'전원 귀가':'문이 늦게 닫혔다'
 $('story').textContent=win?'마지막 학생 한서윤과 함께 학교를 빠져나왔다.':(round+1)+'번째 교실에서 붙잡혔다. 쾅 소리가 나면 바로 문을 닫으세요.'
 $('start').textContent='다시 수색';$('intro').hidden=false
}
async function openDoor(){
 const token=++stamp
 state('loading',null)
 try{await Promise.all([foe.decode(),preload('backgrounds/'+rooms[round]).decode()])}
 catch{assets.clear();prepare();$('msg').textContent='교실을 불러오지 못했습니다. 다시 열어 주세요.';return}
 g.style.backgroundImage='url('+foe.src+')'
 scene.classList.add('open');doorCue('slide')
 state('inspect','문 닫기')
 const delay=950+Math.random()*1650
 await wait(delay-220)
 if(token!==stamp)return
 // Quiet decoys also occur in empty rooms, so silence doesn't always signal danger.
 mix(Math.random()<.35?.09:.19)
 await wait(220)
 if(token===stamp&&(round===final||id===null))mix(.32)
 if(token!==stamp)return
 if(round===final){state('found','서윤과 나가기','“선생님… 저 여기 있어요.”');return}
 if(id===null){state('empty','다음 교실','아무도 없다.');return}
 rush()
}
const paths=[-.21,.24,0,.02,.37,-.14,.32,-.22,.09,.23,-.31,.27,0,-.12,.17,-.24,.09,.29,-.28,.12]
function rush(){
 const time=1300,dir=Math.random()<.5?1:-1,x=paths[id]*dir
 const pitch=.93+Math.random()*.14
 const render=approach(id,x,dir,innerWidth,innerHeight,reduced.matches,round)
 fx.dataset.id=id;fx.hidden=false
 mix(0);doorCue('bang',x);scare(id,0,x,pitch)
 const start=performance.now();deadline=start+time
 state('rush','문 닫기!')
 let pose=-1,step=0
 function tick(){
  if(phase==='closing'&&!fx.hidden){
   render(Math.min(1,(performance.now()-start)/time))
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
 clearStride();state('death',null);g.style.backgroundPosition='100% 0';g.style.opacity=1
 g.style.transform='translateY(16vh) scale(1.1)'
 scare(id,2,0,1);await wait(860+id%4*55);result(false)
}
async function closeDoor(){
 if(phase==='rush'&&performance.now()>=deadline){die();return}
 const remaining=deadline-performance.now()
 const saved=phase==='rush',next=phase==='empty'
 ++stamp;state('closing',null);scene.classList.remove('open');doorCue('shut')
 await wait(170);doorCue('latch');fx.hidden=true
 g.getAnimations().forEach(anim=>anim.cancel());clearStride()
 if(saved&&remaining<320&&!reduced.matches)scene.animate([{transform:'none'},{transform:'translateX(-4px)'},{transform:'translateX(2px)'},{transform:'none'}],{duration:155})
 if(saved){await wait(Math.max(35,Math.min(245,remaining-170)));doorCue('pound');await wait(210+id%5*42);doorCue('pound',paths[id]);await wait(390)}
 mix(.32)
 if(saved||next){round++;prepare();if(saved)$('msg').textContent='막았다. 다음 교실을 확인하자.'}
 else state('closed','다시 열기','아직 안쪽을 확인하지 못했다.')
}
function act(){
 if(phase==='closed')openDoor()
 else if(phase==='found')result(true)
 else if(['inspect','rush','empty'].includes(phase))closeDoor()
}
action.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();act()}}
action.onclick=e=>{if(!e.detail&&e.pointerType!=='touch')act()}
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&$('intro').hidden){e.preventDefault();if(!e.repeat)act()}
})
function enable(){try{audio(on)}catch{on=false}$('sound').textContent=on?'소리 켜짐':'소리 꺼짐'}
$('sound').onclick=()=>{on=!on;enable()}
$('start').onclick=()=>{
 enable();mix(.32);$('intro').hidden=true;round=0;final=2+Math.floor(Math.random()*3)
 deck=Array.from({length:20},(_,i)=>i)
 for(let k=19;k>0;k--){const j=Math.floor(Math.random()*(k+1));[deck[k],deck[j]]=[deck[j],deck[k]]}
 for(let k=1;k<final;k++)if(Math.random()<.32)deck[k]=null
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
