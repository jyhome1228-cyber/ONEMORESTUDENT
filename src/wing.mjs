import {doorCue,foot,keyStrike} from './noise.mjs?v=11'
export const wings={
 curtain:['보건실','hd/r12','커튼을 옆으로 걷으세요. 두 번 눌러도 됩니다.'],
 locker:['사물함 복도','hd/h4','철문을 하나씩 열어 안을 확인하세요.'],
 piano:['음악실','hd/r21','저절로 내려앉은 건반을 두 번 확인하세요.'],
 stairs:['복도 끝 계단','hall','발소리를 따라 계단 위까지 올라가세요.']
}
export function explore(view,kind,done){
 const box=document.createElement('div')
 box.className='prop'
 view.append(box)
 const msg=document.getElementById('msg')
 const button=(label,fn)=>{
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;box.append(b);return b
 }
 let count=0
 if(kind==='curtain'){
  const b=button('커튼 걷기',()=>slide(.5))
  let start
  function slide(delta){
   if(b.disabled)return
   if(!count)doorCue('slide',-.55)
   count=Math.min(1,count+delta)
   b.style.transform='scaleX('+(1-count*.94)+')'
   if(count===1){b.disabled=true;doorCue('latch',-.4);done()}
  }
  b.onpointerdown=e=>{start=e.clientX;b.setPointerCapture(e.pointerId)}
  b.onpointermove=e=>{
   if(start==null)return
   slide(Math.abs(e.clientX-start)/Math.min(170,box.offsetWidth*.48));start=e.clientX
  }
  b.onlostpointercapture=()=>{start=null}
 }else if(kind==='locker'){
  const hidden=Math.floor(Math.random()*3)
  for(let i=0;i<3;i++){
   const b=button(String(i+17),()=>{
    b.disabled=true;doorCue('latch',(i-1)*.7)
    if(i===hidden){doorCue('pound',(i-1)*.7);done()}
    else msg.textContent='비어 있다. 옆에서 쇠 긁는 소리가 난다.'
   })
  }
 }else if(kind==='piano'){
  let pressed
  const sink=()=>{
   const keys=[...box.children].filter(b=>b!==pressed)
   pressed=keys[Math.floor(Math.random()*keys.length)]
   pressed.classList.add('sunk');pressed.ariaLabel='내려간 건반'
   keyStrike()
  }
  for(let i=0;i<7;i++){
   const b=button('',()=>{
    if(b!==pressed){doorCue('step',0);msg.textContent='움푹 들어간 검은 얼룩을 찾으세요.';return}
    b.classList.remove('sunk');b.ariaLabel=(i+1)+'번 건반'
    if(++count===2){doorCue('pound',0);done()}
    else sink()
   })
   b.ariaLabel=(i+1)+'번 건반'
  }
  sink()
 }else{
  const b=button('복도 끝으로',()=>{
   foot(1,.3+.26*count,count%2?.4:-.4)
   if(++count===1){
    view.style.backgroundImage='url(assets/backgrounds/up.webp)'
    b.textContent='계단 오르기';msg.textContent='위에서 발소리가 하나 더 들린다.'
   }else if(count===2){
    view.style.backgroundSize='auto 136%'
    b.textContent='난간 너머 보기';doorCue('step',-.8)
   }else{doorCue('bang',-.5);done()}
  })
 }
}
