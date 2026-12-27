import assert from 'node:assert/strict'
import {signature,huntPath} from '../src/hunt.mjs'
import {createStruggle,stepStruggle,doorGap} from '../src/grapple.mjs'
const pairs=new Set()
for(let id=0;id<20;id++){
 const a=signature(id)
 pairs.add(a.route+'-'+a.change)
 let previous=0
 for(let frame=0;frame<=100;frame++){
  const pose=huntPath(a.route,frame/100)
  assert(pose.pace>=previous&&pose.pace<=1)
  assert(Math.abs(pose.x)<=.14&&Math.abs(pose.tilt)<=.12)
  if(frame===0||frame===100)assert(Math.abs(pose.x)<1e-6)
  previous=pose.pace
 }
 assert.equal(previous,1)
 for(const dt of [16,33,70,100]){
  const s=createStruggle(id)
  let resisted=false
  while(!s.result){
   stepStruggle(s,dt)
   if(s.lastStand&&doorGap(s)-doorGap(s,true)>.02)resisted=true
  }
  assert(resisted,'final resistance '+id)
  assert.equal(s.result,'blocked')
  assert(s.elapsed<2450)
 }
}
assert.equal(pairs.size,20)
console.log('20 unique encounters and 80 continuous holds passed')
