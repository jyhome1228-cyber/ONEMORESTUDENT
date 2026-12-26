import assert from 'node:assert/strict'
import {start} from '../src/rescue.mjs'
import {school} from '../src/school.mjs'
import {rects} from '../src/rects.mjs'
assert.deepEqual(rects.map(r=>r.length),[15,15,10])
for(let i=0;i<100;i++){
 const g=start(),looks=[]
 for(const zone of school)for(const {id} of zone.rooms){
  if(g.state().ending)break
  for(const who of g.search(id)){
   const index=g.appearance(id,who)
   assert(index>=0&&index<20)
   g.call(id,who)
   if(g.advance(1).event==='reveal')g.close()
   else looks.push(index)
   if(g.state().ending)break
  }
 }
 assert.equal(new Set(looks).size,20)
}
console.log('100 distinct student rosters OK')
