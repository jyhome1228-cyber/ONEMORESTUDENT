import assert from 'node:assert/strict'
import {start} from '../src/rescue.mjs'
import {school} from '../src/school.mjs'
for(let i=1;i<=500;i++){
 let seed=i
 const g=start(()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
 const people=new Set(),events={desk:0,locker:0,shade:0}
 for(const {rooms} of school)for(const {id} of rooms){
  if(g.state().ending)break
  for(const who of g.search(id)){
   if(g.state().ending)break
   const spot=g.spot(id,who)
   if(spot){
    events[spot]++
    const before=g.state()
    assert.equal(g.illuminate(id,who),spot)
    assert.deepEqual(g.state(),before)
    assert.throws(()=>g.illuminate(id,who))
    if(spot==='shade'){assert(!g.search(id).includes(who));continue}
   }
   const look=g.appearance(id,who)
   g.call(id,who)
   if(g.advance(1).event==='reveal')g.close()
   else people.add(look)
  }
 }
 assert.equal(people.size,20)
 assert.equal(events.desk,2);assert.equal(events.locker,2)
 assert.equal(g.state().grade,'S')
}
console.log('500 complete searches OK')
