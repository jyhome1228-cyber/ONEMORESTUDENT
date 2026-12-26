import assert from 'node:assert/strict'
import {school} from '../src/school.mjs'
import {start,grade} from '../src/rescue.mjs'
const ids=school.flatMap(z=>z.rooms.map(r=>r.id))
assert.equal(new Set(ids).size,77)
assert.equal(ids.length,77)
assert.equal(ids.filter(id=>/\/A?B?\d0\d$/.test(id)).length,45)
assert.deepEqual([0,9,10,11,12,14,15,16,18,19,20].map(grade),['F','F','C+','C+','B','B+','B+','A','A+','A+','S'])
for(let i=1;i<=500;i++){
 let seed=i
 const g=start(()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
 const targets=ids.flatMap(room=>g.search(room).map(id=>[room,id]))
 assert.equal(targets.length,32)
 assert.equal(new Set(targets.map(t=>t[1])).size,32)
 assert.throws(()=>g.exit())
 let threats=0
 for(const t of targets){
  if(g.state().ending)break
  g.call(...t)
  assert.throws(()=>g.call(...t))
  assert.throws(()=>g.exit())
  let r=g.advance(1)
  if(r.event==='reveal'){
   threats++
   assert.ok(r.active.changed)
   if(i%5===0){assert.equal(g.advance(1).ending,'caught');break}
   assert.equal(g.close().event,'blocked')
  }
  assert.throws(()=>g.call(...t))
  if(g.state().rescued===10&&i%5===1){assert.equal(g.exit().grade,'C+');break}
 }
 if(i%5>1){assert.equal(g.state().rescued,20);assert.equal(g.state().grade,'S')}
 assert.ok(g.state().ending)
 assert.throws(()=>g.exit())
}
const g=start()
for(const room of ids){
 if(g.state().ending)break
 for(const id of g.search(room)){
  g.call(room,id); if(g.close().ending)break
 }
}
assert.equal(g.state().ending,'failed')
console.log('500 runs, map, grades, lockouts and failure OK')
for(const block of [false,true]){
 const g=start(()=>.01,true),room='2F/201'
 g.call(room,g.search(room)[1],true)
 assert.equal(g.advance(.6).active.tail,false)
 assert.equal(g.advance(.8).active.tail,true)
 const r=g.advance(1)
 assert.equal(r.event,'follow')
 assert.equal(r.rescued,1)
 assert.throws(()=>g.search(room))
 const after=block?g.close():g.advance(1)
 assert.equal(after.event,block?'blocked':'caught')
 assert.equal(after.rescued,1)
 assert.equal(after.missed,0)
}
