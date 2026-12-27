import assert from 'node:assert/strict'
import {rhythm,revealPoint,chaseClock,breachFrame} from '../src/tempo.mjs'
let seed=25
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const kinds=new Set()
let early=0,late=0
for(let n=0;n<1000;n++){
 const t=revealPoint(.5,random),r=rhythm(random)
 kinds.add(r.kind)
 assert(t>=.16&&t<=.93)
 early+=t<.3;late+=t>.78
 assert.equal(chaseClock(0,r),0)
 assert.equal(chaseClock(1,r),1)
 let last=0
 for(let i=1;i<=100;i++){
  const now=chaseClock(i/100,r)
  assert(now>=last-1e-12&&now<=1)
  last=now
 }
}
assert(kinds.size===4&&early>100&&late>100)
for(const calm of [true,false])for(const start of [.035,.31,.86,.97]){
 assert.equal(breachFrame(0,start,calm).gap,start)
 for(let ms=0;ms<=1000;ms+=10){
  const f=breachFrame(ms,start,calm)
  assert(f.gap>0&&f.gap<=1)
  if(calm)assert.equal(f.zoom,1)
  if(ms>=600)assert.equal(f.gap,1)
  assert.equal(f.done,ms>=950)
 }
}
console.log('1000 encounter timelines and 8 breach timelines passed')
