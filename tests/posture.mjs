import assert from 'node:assert/strict'
import {posture,crossSection,warpBody} from '../src/posture.mjs'
import {start} from '../src/rescue.mjs'
const names=new Set()
for(let id=0;id<20;id++){
 names.add(posture(id).name)
 for(const options of [{},{crawl:true},{reduced:true},{grapple:true},{still:true}]){
  for(let q=0;q<=1;q+=.05){
   const p=posture(id,2.13,q,options)
   assert(p.height>=.49&&p.height<=1.12)
   assert(p.offsets.every(Number.isFinite))
   assert.equal(crossSection(p,1).center,0)
   for(let i=0;i<=100;i++)assert(crossSection(p,i/100).width>.5)
  }
 }
 const game=start(()=>.01,true,id)
 const [mimic]=game.search('2F/201')
 assert.equal(game.appearance('2F/201',mimic),id)
 game.call('2F/201',mimic);assert.equal(game.advance(.9).event,'reveal')
 assert.equal(game.close().event,'blocked')
 // All source rows used once, no separate limbs or lost strips.
 const rows=[]
 const ctx={globalAlpha:1,save(){},restore(){},transform(...a){assert(a.every(Number.isFinite))},drawImage(f,x,y,w,h){rows.push([y,h])}}
 warpBody(ctx,{width:250,height:800},400,20,200,700,posture(id,1,.4))
 assert.equal(rows[0][0],0)
 assert.equal(rows.at(-1)[0]+rows.at(-1)[1],800)
 for(let i=1;i<rows.length;i++)assert.equal(rows[i-1][0]+rows[i-1][1],rows[i][0])
}
assert.equal(names.size,20)
console.log('PASS 20 connected postures, continuous sprite coverage, crawl, reduced motion, grapple and identities')
