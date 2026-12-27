import {rules} from './floor-rules.mjs'
import {passage} from "./passage.mjs?v=20261227-phase24"
import {fx} from './sound.mjs?v=20261227-phase24'
const zones=[['B1','1F','2F','3F','4F','5F','ROOF'],['A1F','A2F','A3F']]
const $=id=>document.getElementById(id)
export const floorName=z=>z==='ROOF'?'옥상':z==='B1'?'지하 1층':z.replace('A','').replace('F','층')
export function campus(board,cast,places,count,enter){
 const haunting=passage(board,cast)
 let wing=0,index=1,locked=false
 const zone=()=>zones[wing][index]
 const left=z=>places.filter(p=>p.zone===z&&count(p.id)).length
 function plan(){
  if(locked)return
  haunting.clear()
  board.dataset.view='plan'
  $('location').textContent='학교 밖 · 배치도'
  $('rooms').replaceChildren()
  for(const i of [0,1]){
   const n=zones[i].reduce((s,z)=>s+left(z),0)
   const el=$('wing'+i)
   const total=zones[i].length*2
   el.querySelector('small').textContent='완료 '+(total-n)+'/'+total
   el.style.setProperty('--progress',100*(total-n)/total+'%')
   const row=$('route'+i)
   row.replaceChildren(...zones[i].map((z,j)=>{
    const key=document.createElement('button')
    const k=left(z)
    key.textContent=z==='ROOF'?'옥상':z
    key.classList.toggle('done',!k)
    key.ariaLabel=(i?'별관 ':'본관 ')+floorName(z)+' 남은 방 '+k
    const num=document.createElement('small')
    num.textContent=k?k+'곳':'완료'
    key.append(num)
    key.onclick=()=>{if(locked)return;wing=i;index=i?0:1;travel(j,j===index?'entry':j>index?'up':'down')}
    return key
   }))
   el.onclick=()=>{if(locked)return;wing=i;index=i?0:1;travel(index,'entry')}
  }
 }
 function hall(){
  locked=false
  board.dataset.view='hall'
  board.style.setProperty('--flicker-delay',-(index*1.7+wing*2.3)+'s')
  const z=zone()
  $('omen').textContent=z==='A1F'?'석고상 사이에서 발소리가 들린다.':rules[z][0]
  haunting.play('hall',z)
  const tile=['B1','2F','3F','4F','5F','ROOF','A1F','A2F','A3F'].indexOf(z)
  board.dataset.tile=tile
  board.style.setProperty('--sceneX',[.55,50,99.45][tile%3]+'%')
  board.style.setProperty('--sceneY',[.55,50,99.45][Math.floor(tile/3)]+'%')
  $('location').textContent=(wing?'별관 ':'본관 ')+floorName(z)+' 복도'
  $('rooms').replaceChildren(...places.filter(p=>p.zone===z).sort((a,b)=>a.name.localeCompare(b.name,'ko')).map((p,side)=>{
   const el=document.createElement('button')
   el.textContent=p.name+(/\d$/.test(p.name)?'호':'')
   el.disabled=!count(p.id)
   const sub=document.createElement('small')
   const sign=document.createElement('span')
   sign.textContent=side?'오른쪽':'왼쪽'
   el.prepend(sign)
   sub.textContent=el.disabled?'수색 완료':'미확인'
   el.ariaLabel=sign.textContent+' '+p.name+' '+sub.textContent
   el.append(sub);el.onclick=()=>{if(!locked){haunting.clear();enter(p)}}
   return el
  }))
  for(const [id,d] of [['down',-1],['up',1]]){
   const next=zones[wing][index+d],el=$(id)
   el.disabled=!next
   el.textContent=next?(d>0?'↑ ':'↓ ')+floorName(next):d>0?'↑ 최상층':'↓ 최하층'
   el.onclick=()=>{if(next&&!locked)travel(index+d,id)}
  }
  $('floors').replaceChildren(...zones[wing].map((f,i)=>{
   const b=document.createElement('button')
   b.textContent=f==='ROOF'?'옥상':f;b.disabled=i===index
   b.classList.toggle('remaining',!!left(f))
   b.onclick=()=>{if(!locked)travel(i,i>index?'up':'down')}
   return b
  }))
 }
 async function travel(to,dir){
  locked=true
  haunting.clear();let appeared=false
  board.dataset.view='travel'
  const step=Math.sign(to-index)
  do{
   if(index!==to)index+=step
   const z=zone()
   $('location').textContent=(wing?'별관 ':'본관 ')+floorName(z)+(dir==='entry'?' 진입':dir==='up'?' 올라가는 중':' 내려가는 중')
   $('arrivalFloor').textContent=(wing?'별관 ':'본관 ')+floorName(z)
   $('arrivalCue').textContent=index===to?rules[z][0]:dir==='up'?'올라가는 중':'내려가는 중'
   const bg=$('travel')
   bg.className=dir
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   const y=dir==='up'?4:dir==='down'?-4:0
   fx('step',-.3)
   const scare=dir!=='entry'&&!appeared&&haunting.play(dir)
   appeared||=scare
   const move=bg.animate(reduced?[{opacity:.6},{opacity:1}]:[
    {opacity:.25,transform:'scale(1.1) translateY('+(-y)+'%)'},
    {opacity:1,transform:'scale(1.22) translateY(1%)',offset:.47},
    {opacity:.28,transform:'scale(1.43) translateY('+y+'%)'}],
    {duration:scare?1540:reduced?160:dir==='entry'?920:760,easing:'ease-in-out'})
   await move.finished
   fx('step',.3)
  }while(index!==to)
  hall()
 }
 async function outside(){
  if(locked)return
  locked=true;haunting.clear();board.dataset.view='travel'
  $('location').textContent='학교 밖으로 이동 중'
  $('arrivalFloor').textContent='정문으로'
  $('arrivalCue').textContent='수색을 계속할 수 있습니다.'
  const bg=$('travel');bg.className='outside'
  fx('step',-.3)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  await bg.animate(reduced?[{opacity:1},{opacity:1}]:[{opacity:.2,transform:'scale(1.1)'},{opacity:1,transform:'scale(1.01)'}],{duration:reduced?100:1100,easing:'ease-in-out'}).finished
  locked=false;plan()
 }
 $('planBack').onclick=outside
 return {plan,hall,outside}
}
