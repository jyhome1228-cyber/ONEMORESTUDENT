import assert from 'node:assert/strict'
import {intrusionProfile,createStruggle,setHeld,stepStruggle,doorGap,kinds} from '../src/grapple.mjs'
const profiles=Array.from({length:20},(_,i)=>intrusionProfile(i))
assert.equal(new Set(profiles.map(p=>p.kind)).size,kinds.length)
assert.equal(new Set(profiles.map(({id,...p})=>JSON.stringify(p))).size,20)
for(let i=0;i<20;i++){
 const s=createStruggle(i)
 for(let t=0;t<500;t+=50)stepStruggle(s,50)
 assert(s.progress>0);setHeld(s,false)
 const prev=s.progress
 for(let t=0;t<250;t+=50)stepStruggle(s,50)
 assert(s.progress<prev);assert(doorGap(s,true)>.5)
 setHeld(s,true)
 while(!s.result)stepStruggle(s,50)
 assert.equal(s.result,'blocked')
 const fail=createStruggle(i);setHeld(fail,false)
 while(!fail.result)stepStruggle(fail,100)
 assert.equal(fail.result,'caught')
}
const clamped=createStruggle(0);stepStruggle(clamped,5000);assert.equal(clamped.elapsed,100)
console.log('PASS: 20 profiles, five invasion patterns, hold, release, retry, timeout, frame cap')
