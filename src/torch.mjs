const main=document.querySelector('main')
const board=document.querySelector('#board')
const button=document.createElement('button')
button.id='torch'
button.setAttribute('aria-keyshortcuts','F')
main.append(button)
let lit=true,drag,blocked=0,frame=0,x=.5,y=.5
function available(){
 return main.dataset.phase==='idle'||(main.dataset.phase==='map'&&board.dataset.view==='hall')
}
function paint(){
 frame=0
 main.style.setProperty('--tx',100*x+'%')
 main.style.setProperty('--ty',100*y+'%')
}
function update(){
 main.classList.toggle('lit',lit)
 button.setAttribute('aria-pressed',String(lit))
 button.textContent=lit?'손전등 끄기':'손전등 켜기'
}
function aim(e){
 const r=main.getBoundingClientRect()
 x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))
 y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))
 if(!frame)frame=requestAnimationFrame(paint)
}
button.onclick=()=>{lit=!lit;update()}
window.addEventListener('keydown',e=>{
 if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&available())button.click()
})
main.addEventListener('pointerdown',e=>{
 blocked=0
 if(!available()||!lit||!e.isPrimary||e.target.closest('#torch,#hallNav,header,footer'))return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 aim(e)
})
main.addEventListener('pointermove',e=>{
 if(!available()||!lit||!e.isPrimary)return
 if(drag?.id===e.pointerId){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9)drag.moved=true
 }else if(e.pointerType!=='mouse'||e.target.closest('button:not(.target)'))return
 aim(e)
})
function release(e){
 if(drag?.id!==e.pointerId)return
 if(drag.moved)blocked=performance.now()+500
 drag=null
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
main.addEventListener('click',e=>{
 if(e.detail&&performance.now()<blocked){e.preventDefault();e.stopPropagation()}
},true)
update()
let aimed=false
main.addEventListener('pointermove',e=>{if(available()&&e.isPrimary&&lit&&!e.target.closest('header,footer,#torch,#hallNav,#rooms button,#status'))aimed=true})
main.addEventListener('pointerdown',e=>{if(available()&&e.isPrimary&&lit&&!e.target.closest('header,footer,#torch,#hallNav,#rooms button,#status'))aimed=true})
export function resetAim(){aimed=false}
export function shining(px,py,w,h){
 return aimed&&lit&&Math.hypot(x*w-px,y*h-py)<Math.max(52,Math.min(w,h)*.135)
}
