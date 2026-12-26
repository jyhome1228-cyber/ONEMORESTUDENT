import {start} from '../src/rescue.mjs'
import {school} from '../src/school.mjs'
import {rules,encounter,motion} from '../src/floor-rules.mjs'
import assert from 'node:assert/strict'
const cases=[]
for(const {zone,rooms} of school){
 const patterns=new Set(),turns=new Set()
 for(let i=0;i<100;i++){
  const a=encounter(zone,()=>i/100)
  patterns.add(a.pattern);turns.add(a.turn)
  for(let k=0;k<=50;k++){
   const m=motion(a,k/50)
   assert(Object.values(m).every(Number.isFinite))
   assert(Math.abs(m.dx)<.36)
   if(k===50)assert(Math.abs(1-m.depth)<1e-6)
  }
 }
 assert(patterns.size>=2&&turns.size===3)
 outer:for(let seed=1;seed<=100;seed++)for(const {id,name} of rooms){
  let x=seed
  const g=start(()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296))
  for(const who of g.search(id)){
   let x=seed
   const run=start(()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296))
   if(run.spot(id,who))continue
   run.call(id,who)
   if(run.advance(1).event==='reveal'){
    cases.push([zone,seed,name,rules[zone][0],encounter(zone,()=>.1).pattern,who])
    break outer
   }
  }
 }

}
assert.equal(cases.length,10)
console.log(JSON.stringify(cases))

