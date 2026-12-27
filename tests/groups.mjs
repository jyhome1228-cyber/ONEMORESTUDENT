import assert from 'node:assert/strict'
import {start} from '../src/rescue.mjs'
import {approachProgress,approachDepth,approachCadence} from '../src/approach.mjs'
for(let seed=1;seed<=500;seed++){
 let x=seed
 let g=start(()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296))
 const rooms=g.locations(), groups=rooms.filter(r=>g.search(r).length),empty=rooms.filter(r=>!g.search(r).length)
 assert.equal(rooms.length,20);assert.equal(groups.length,16);assert.equal(empty.length,4)
 for(const r of empty){assert(g.available(r));g.visit(r);if(r.endsWith('/여화장실'))for(let i=0;i<3;i++)g.inspectStall(r,i);assert(!g.available(r))}
 let allHuman=0,people=0,mimics=0
 const humanLooks=new Set(),ghostLooks=new Set()
 for(const r of groups){
  let ghosts=0
  const ids=g.search(r)
  assert(ids.length===2||ids.length===3)
  let x=seed;let check=start(()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296))
  for(const id of ids){
   const look=check.appearance(r,id)
   check.call(r,id)
   let a=check.advance(1)
   if(a.event==='reveal'){ghosts++;mimics++;ghostLooks.add(look);check.close()}
   else {assert.equal(a.event,'rescued');people++;humanLooks.add(look)}
  }
  assert(ghosts<=2)
  if(!ghosts){allHuman++;assert.equal(ids.length,3)}
 }
 assert.equal(allHuman,2)
 assert.equal(people,20);assert.equal(mimics,20)
 assert.equal(humanLooks.size,20);assert.equal(ghostLooks.size,20)
}
for(const panic of [false,true]){
 let last=-1,lastCadence=-1
 for(let t=0;t<=6500;t+=10){
  const p=approachDepth(approachProgress(t,panic)),step=approachCadence(t,panic)
  assert(p>=last&&p<=1);assert(step>=lastCadence)
  last=p;lastCadence=step
 }
 assert.equal(last,1)
}
assert.equal(approachProgress(1736,true),approachProgress(1736,false))
assert.equal(approachCadence(1736,true),approachCadence(1736,false))
console.log('500 randomized schools: fixed 20 students and 20 mimics, two all-human triples; continuous approach')
