import assert from 'node:assert/strict'
import {start} from '../src/rescue.mjs'
for(let seed=1;seed<=200;seed++){
 let x=seed
 let g=start(()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296))
 const rooms=g.locations(), groups=rooms.filter(r=>g.search(r).length),empty=rooms.filter(r=>!g.search(r).length)
 assert.equal(rooms.length,20);assert.equal(groups.length,10);assert.equal(empty.length,10)
 for(const r of empty){assert(g.available(r));g.visit(r);assert(!g.available(r))}
 let allHuman=0
 for(const r of groups){
  let ghosts=0
  const ids=g.search(r)
  assert(ids.length===2||ids.length===3)
  // Rebuild for each group to test even groups whose ghosts follow the final rescue.
  let x=seed;let check=start(()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296))
  for(const id of ids){
   check.call(r,id)
   let a=check.advance(1)
   if(a.event==='reveal'){ghosts++;check.close()}
   else assert.equal(a.event,'rescued')
  }
  assert(ghosts<=1)
  if(!ghosts){allHuman++;assert.equal(ids.length,3)}
 }
 assert.equal(allHuman,3)
}
console.log('200 random schools: three-person human groups, at most one mimic, empty rooms')
