import {school} from './school.mjs'
export const TOTAL=20, MIN=10
export function grade(n){
 if(!Number.isInteger(n)||n<0||n>TOTAL)throw RangeError('Invalid count')
 return n===20?'S':n>=18?'A+':n>=16?'A':n>=14?'B+':n>=12?'B':n>=MIN?'C+':'F'
}
export function start(random=Math.random, classroom=false,practiceId=null){
 function shuffle(list){
  const a=list.slice()
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 const rooms=new Map(),students=shuffle(Array.from({length:TOTAL},(_,i)=>'ST'+String(i+1).padStart(2,'0')))
 const zones=shuffle(school)
 let serial=0, rescued=0, missed=0, active=null, ending=null
 const assigned=new Set(),emptyVisited=new Set(),occupied=[],stallLayouts=new Map(),checkedStalls=new Map()
 for(const [i,zone] of zones.entries()){
  const pool=shuffle(zone.rooms)
  for(const room of pool)rooms.set(room.id,[])
  const restroom=pool.find(r=>r.name==='여화장실')
  // At least one searchable women's restroom per run, with other floors randomized.
  const group=zone.zone==='B1'?pool.find(r=>r.name==='기계실'):restroom&&!occupied.some(id=>id.endsWith('/여화장실'))?restroom:pool[0]
  const second=pool.find(r=>r.id!==group.id)
  assigned.add(group.id);assigned.add(second.id)
  occupied.push(group.id)
  if(i<6)occupied.push(second.id)
 }
 // Exactly 20 students and 20 mimics, in 16 groups of 2 or 3.
 // Two all-human triples, one triple with a mimic, five triples with two.
 // Seven mixed pairs and one pair containing two mimics.
 const recipes=shuffle([[3,0],[3,0],[2,1],...Array.from({length:5},()=>[1,2]),...Array.from({length:7},()=>[1,1]),[0,2]])
 const ghostLooks=shuffle(Array.from({length:TOTAL},(_,i)=>i))
 for(const [i,id] of occupied.entries()){
  const [people,mimics]=recipes[i]
  const occupants=shuffle([...students.splice(0,people).map(student=>({student,look:Number(student.slice(2))-1})),...ghostLooks.splice(0,mimics).map(look=>({student:null,look}))])
  for(const person of occupants)rooms.get(id).push({id:++serial,...person,turn:person.student?null:shuffle([.35,.5,.7])[0]})
 }
 if(classroom){
  rooms.clear()
  rooms.set("2F/201",shuffle([practiceId===null?"ST01":"ST"+String(practiceId+1).padStart(2,"0"),null]).map((student,i)=>({id:i+1,student,look:student?undefined:practiceId??undefined,turn:student?null:shuffle([.35,.5,.7])[0]})))
 }
 if(!classroom){
  const spots=[],shades=[]
  for(const [room,list] of rooms){
   const person=list.find(o=>o.student)
   if(person&&!/화장실|ROOF|기계실/.test(room))spots.push(person)
   for(const o of list)if(!o.student&&!room.endsWith("/여화장실"))shades.push(o)
  }
  shuffle(spots).slice(0,2).forEach((o,i)=>o.spot=i%2?'locker':'desk')
  shuffle(shades).slice(0,1).forEach(o=>o.spot='shade')
 }
 // Stable door-to-occupant assignment: returning to the room cannot reshuffle its contents.
 for(const id of assigned)if(rooms.has(id)&&id.endsWith('/여화장실')){
  const ids=rooms.get(id).map(o=>o.id);while(ids.length<3)ids.push(null)
  stallLayouts.set(id,shuffle(ids));checkedStalls.set(id,new Set())
 }
 const pending=new Map()
 const rescuedLooks=[]
 function remember(){
  rescuedLooks.push(Number(active.student.slice(2))-1)
  rescued++
 }
 function state(){
  const remaining=TOTAL-rescued-missed
  return {rescued,missed,remaining,ending,success:rescued>=MIN,grade:grade(rescued),
   canExit:!ending&&!active&&rescued>=MIN,
   active:active?{id:active.id,progress:active.progress,tail:active.tail&&active.progress>.68,panic:active.panic&&active.progress>=.28,changed:active.progress>=active.turn&&active.turn!==null}:null}
 }
 function check(ok){if(!ok||ending)throw Error('Invalid rescue action')}
 function resolve(event){
  if(event==='rescued')remember()
  if(event==='missed')missed++
  active=null
  if(event==='caught')ending='caught'
  else if(rescued+missed===TOTAL)ending='complete'
  else if(TOTAL-missed<MIN)ending='failed'
  return {...state(),event}
 }
 return {
  state,
  locations(){return [...assigned]},
  available(room){return assigned.has(room)&&(stallLayouts.has(room)?checkedStalls.get(room).size<3:(!emptyVisited.has(room)||rooms.get(room).length>0))},
  visit(room){if(!stallLayouts.has(room)&&!rooms.get(room)?.length)emptyVisited.add(room)},
  stalls(room){return stallLayouts.get(room)?.map((id,i)=>({id,i,checked:checkedStalls.get(room).has(i)}))??[]},
  inspectStall(room,i){const checked=checkedStalls.get(room);check(checked&&Number.isInteger(i)&&i>=0&&i<3&&!checked.has(i));checked.add(i)},
  spot(room,id){return rooms.get(room)?.find(o=>o.id===id)?.spot},
  illuminate(room,id){
   const list=rooms.get(room),i=list?.findIndex(o=>o.id===id)
   check(!active&&i>=0&&list[i].spot)
   const event=list[i].spot
   if(event==='shade'){list.splice(i,1);if(!list.length)emptyVisited.add(room)}
   else delete list[i].spot
   return event
  },
  mimic(room,id){
   const o=rooms.get(room)?.find(p=>p.id===id)
   check(o&&!active)
   if(o.student||o.spot||classroom)return {}
   if(!o.trick){
    const copy=rescuedLooks.length>0&&random()<.42
    o.trick={copy:copy?rescuedLooks.at(-1):null,plea:random()<.45}
   }
   return o.trick
  },
  appearance(room,id){
   const o=rooms.get(room)?.find(item=>item.id===id)
   check(o)
   if(o.student)return Number(o.student.slice(2))-1
   return o.look??(id*7+serial)%20
  },
  search(room){
   check(!active&&rooms.has(room))
   return rooms.get(room).map(o=>o.id)
  },
  call(room,id,tail=false,turn){
   const list=rooms.get(room),index=list?.findIndex(o=>o.id===id)
   check(!active&&index>=0)
   if(pending.get(room)===id)pending.delete(room)
   const person=list.splice(index,1)[0]
   if(!list.length)emptyVisited.add(room)
   active={...person,room,turn:person.student?null:turn??person.turn,tail:!!person.student&&tail,progress:0,panic:!!person.student&&random()<.24}
   return state()
  },
  advance(progress){
   check(active&&Number.isFinite(progress)&&progress>=active.progress&&progress<=1)
   if(active.turn!==null&&active.progress<active.turn&&progress>=active.turn){
    active.progress=active.turn
    return {...state(),event:'reveal'}
   }
   active.progress=progress
   if(progress===1&&active.tail){
    remember()
    active={student:null,turn:0,progress:0}
    return {...state(),event:'follow'}
   }
   return progress===1?resolve(active.student?'rescued':'caught'):state()
  },
  close(){
   check(active)
   if(!classroom&&!active.ambush&&!active.student&&active.room&&!stallLayouts.has(active.room)&&active.progress>=active.turn){
    const student=rooms.get(active.room).find(o=>o.student)
    if(student)pending.set(active.room,student.id)
   }
   return resolve(active.student?'missed':'blocked')
  },
  hasPresence(room){return pending.has(room)},
  reopen(room){
   check(!active&&pending.has(room))
   const id=pending.get(room);pending.delete(room)
   if(random()<.5){active={room,student:null,turn:0,progress:0,ambush:true};return {event:'ambush'}}
   return {event:'student',id}
  },
  exit(){check(state().canExit);ending='exit';return state()}
 }
}
