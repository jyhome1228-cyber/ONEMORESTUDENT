import assert from 'node:assert/strict'
import {breachSequence,sampleBreach} from '../src/breach.mjs'
const names=new Set(),doors=new Set(),jumps=new Set()
for(let id=0;id<20;id++){
 const seq=breachSequence(id,.86)
 names.add(seq.name)
 assert.equal(seq.cues.filter(c=>c.sound==='strike').length,1)
 for(const c of seq.cues)assert(c.at>=0&&c.at<seq.end)
 const d=[],j=[]
 for(let t=0;t<=seq.end+370;t+=10){
  const a=sampleBreach(seq,t),b=sampleBreach(seq,t,true)
  for(const pose of [a,b]){
   assert(Object.values(pose).every(v=>typeof v==='boolean'||Number.isFinite(v)))
   assert(pose.left>=0&&pose.left<=1&&pose.right>=0&&pose.right<=1)
   assert(pose.dark>=0&&pose.dark<=1)
   if(pose.done)assert.equal(pose.dark,1)
  }
  assert.equal(b.left,b.right);assert.equal(b.zoom,1);assert.equal(b.roll,0)
  if(t<=500){d.push([a.left,a.right]);j.push([a.x,a.y,a.roll,a.zoom])}
 }
 doors.add(JSON.stringify(d));jumps.add(JSON.stringify(j))
 const last=sampleBreach(seq,seq.end)
 assert.equal(last.gap,1)
 assert(last.zoom>2&&last.alpha===1)
}
for(const set of [names,doors,jumps])assert.equal(set.size,20)
console.log('20 door tracks, 20 head paths, synchronized cues and reduced motion OK')

// Test the hand-off from the real released handle to the first breach frame.
import {createStruggle,stepStruggle,setHeld,doorGap} from '../src/grapple.mjs'
for(let id=0;id<20;id++){
 for(const dt of [16,33,100]){
  const s=createStruggle(id)
  while(!s.result){
   if(s.elapsed>=420)setHeld(s,false)
   stepStruggle(s,dt)
  }
  assert.equal(s.result,'caught')
  const gap=doorGap(s),seq=breachSequence(id,gap)
  assert(gap<=.18+1e-6)
  assert.equal(sampleBreach(seq,0).gap,gap)
  const pose=sampleBreach(seq,seq.contact)
  assert(pose.alpha>.88&&pose.gap>.83&&pose.zoom>1.5,seq.name)
  assert(seq.cues.every((cue,i)=>!i||cue.at-seq.cues[i-1].at>100))
  assert(seq.keys.find(k=>k[8]==='strike')[0]-seq.contact<=55)
 }
}
