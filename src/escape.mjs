import {studentView} from './student-views.mjs'
import {doorCue,foot,mix,scare} from './noise.mjs?v=11'
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export async function escapeSequence(count,preload){
 const finish=count===20,dark=count===10
 const layer=document.createElement('section')
 layer.id='escape'
 layer.innerHTML='<div class="path"></div><div class="pursuer"></div><div class="route"><small></small><h2></h2><p></p><div class="choices"></div><meter min="0" max="1" value="1"></meter></div>'
 document.body.append(layer)
 const get=s=>layer.querySelector(s)
 const path=get('.path'),enemy=get('.pursuer'),choices=get('.choices'),meter=get('meter')
 const label=get('h2'),hint=get('p')
 get('small').textContent='구조 '+count+' / 20'
 const room=preload('backgrounds/'+(finish?'main-1f-entrance':'hall'))
 const face=studentView(finish?2:0)
 const gate=preload('backgrounds/gate')
 await Promise.allSettled([room.decode(),face.decode()])
 path.style.backgroundImage='url('+room.src+')'
 enemy.style.backgroundImage='url('+face.src+')'
 meter.hidden=true;enemy.hidden=true
 function button(text){
  const b=document.createElement('button')
  b.textContent=text;choices.append(b);return b
 }
 mix(.06)
 if(dark){
  doorCue('latch');layer.classList.add('dark')
  label.textContent='정전';hint.textContent='전등이 꺼졌다. 손전등으로 남은 학생을 찾아야 한다.'
  await new Promise(resolve=>button('손전등 켜기').onclick=resolve)
  choices.replaceChildren();label.textContent='손전등을 켰다';hint.textContent='';doorCue('step');layer.classList.remove('dark')
  await pause(360);layer.remove();return true
 }
 label.textContent=finish?'마지막 학생이 현관에 도착했다':'복도 끝에서 무언가 쫓아온다'
 hint.textContent=finish?'빗장 두 개를 풀고 학생을 내보낸 뒤 문을 닫으세요.':'발소리가 가까워지기 전에 켜진 유도등을 세 번 따라가세요.'
 await new Promise(resolve=>button(finish?'탈출 시작':'달리기').onclick=resolve)
 choices.replaceChildren()
 label.textContent=finish?'현관 빗장':'복도 추격'
 meter.hidden=false;enemy.hidden=false
 const duration=finish?9000:count===18?6200:7600
 let step=0,active=-1,done=false,beat=0
 const start=performance.now()
 const passed=await new Promise(resolve=>{
  const end=ok=>{done=true;choices.replaceChildren();resolve(ok&&performance.now()-start<duration)}
  function draw(){
   choices.replaceChildren()
   if(finish){
    hint.textContent=['두 빗장을 모두 푸세요.','남은 빗장을 푸세요.','마지막 학생이 아직 안에 있다.','학생이 나갔다. 뒤를 막으세요!'][step]
    if(step<2){
     for(const name of ['왼쪽 빗장','오른쪽 빗장']){
      const b=button(name)
      b.onclick=()=>{
       b.disabled=true;b.textContent='열림';doorCue('latch',name.startsWith('왼')?-.7:.7)
       if(++step===2)draw()
       else hint.textContent='남은 빗장을 푸세요.'
      }
     }
    }else if(step===2){
     button('학생 내보내기').onclick=()=>{
      doorCue('slide');path.style.backgroundImage='url('+gate.src+')'
      label.textContent='교문까지 달려!';step++;draw()
     }
    }else button('현관문 닫기').onclick=()=>end(true)
   }else{
    const prev=active
    active=prev<0?Math.floor(Math.random()*3):(prev+1+Math.floor(Math.random()*2))%3
    hint.textContent='켜진 유도등을 따라가세요  ·  '+step+' / 3'
    for(const [i,name] of ['← 왼쪽','↑ 직진','오른쪽 →'].entries()){
     const b=button(name)
     if(i===active){b.className='lit';b.ariaLabel='유도등 '+name}
     b.onclick=()=>{
      if(i!==active){doorCue('pound',i-1);b.disabled=true;hint.textContent='막힌 길이다. 불이 켜진 쪽으로!';return}
      doorCue('step',i-1)
      if(!reduced.matches)path.animate([{transform:'scale(1)'},{transform:'scale(1.34) translateX('+((1-i)*8)+'%)'}],{duration:390})
      if(++step===3)end(true)
      else draw()
     }
    }
   }
  }
  function tick(now){
   if(done)return
   const p=Math.min(1,Math.max(0,(now-start)/duration))
   meter.value=1-p
   if(p>=1){end(false);return}
   const stride=Math.floor((p+p*p)*12)
   if(stride>beat){beat=stride;foot(0,p,beat%2?.25:-.25)}
   enemy.style.backgroundPosition=(p>.87?100:beat%2*50)+'% center'
   enemy.style.transform='translate(-50%,-50%) scale('+(reduced.matches?.5:.16+p*p*1.45)+')'
   requestAnimationFrame(tick)
  }
  draw();requestAnimationFrame(tick)
 })
 meter.hidden=true
 if(passed){
  enemy.hidden=true;doorCue('shut');await pause(165);doorCue('bang')
  label.textContent=finish?'스무 명 모두 교문을 통과했다':'방화문을 닫았다'
  hint.textContent=finish?'새벽이 밝아 온다.':'다시 수색을 시작한다.'
 }else{
  scare(0,2,0,1);enemy.style.backgroundPosition='100% center'
  label.textContent='붙잡혔다';hint.textContent=''
 }
 await pause(870);layer.remove();return passed
}
