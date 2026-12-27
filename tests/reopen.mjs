import assert from 'node:assert/strict'
import {start} from '../src/rescue.mjs'
let ambush=0,student=0
for(let seed=1;seed<=300;seed++){
 let x=seed,g=start(()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296))
 for(let room of g.locations().filter(r=>!r.endsWith('/여화장실'))){
  let found=false
  for(let id of g.search(room)){
   g.call(room,id,false,.01)
   if(g.advance(.01).event==='reveal'){g.close();if(g.hasPresence(room)){found=true;break}}
   else g.advance(1)
  }
  if(!found)continue
  const remaining=g.search(room),before=g.state()
  const r=g.reopen(room)
  if(r.event==='ambush'){ambush++;g.close();assert.deepEqual(g.search(room),remaining);assert(!g.hasPresence(room))}
  else{student++;assert(remaining.includes(r.id));g.call(room,r.id);assert.equal(g.advance(1).event,'rescued')}
  assert.equal(g.state().missed,before.missed);break
 }
}
assert(ambush&&student);console.log('PASS reopen: ambush',ambush,'student',student)
