import assert from 'node:assert/strict'
import {charge,chooseCharge} from '../src/charge.mjs'
for(const r of [0,.25,.5,.75]){
 const {style,duration}=chooseCharge(()=>r)
 assert(duration>=1030&&duration<=1550)
 assert.equal(charge(style,0),0)
 assert.equal(charge(style,1),1)
 for(let i=1;i<=100;i++)assert(charge(style,i/100)>=charge(style,(i-1)/100))
}
assert.equal(charge('hesitate',.28),charge('hesitate',.48))
