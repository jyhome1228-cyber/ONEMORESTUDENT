import assert from 'node:assert/strict'
import {school} from '../src/school.mjs'
import {roomSlots,projectRoom,walkPose,stallDoors,isStall} from '../src/placement.mjs'
let cases=0
for(const {rooms} of school)for(const {id} of rooms)for(const [w,h] of [[1920,1080],[1280,720],[390,844],[360,640],[844,390]]){
 const {x0,y0,bw,bh}=projectRoom(id,w,h)
 for(const n of [1,2,3])for(const slot of roomSlots(id,n)){
  const [x,y,H]=slot
  assert.ok(x0+bw*x>=22&&x0+bw*x<=w-22,id+' target x')
  assert.ok(y>=.76&&y0+bh*y<=h,id+' feet')
  assert.ok(y0+bh*(y-H/2)>0,id+' target y')
  let last=slot
  for(let i=0;i<=20;i++){const pose=walkPose(id,slot,i/20);assert.ok(pose[1]>=last[1]&&pose[2]>=last[2],id+' depth');last=pose}
  cases++
 }
 if(isStall(id))assert.equal(stallDoors.length,3)
}
console.log('PASS:',cases,'room/viewport/occupant anchors and continuous approach paths')
