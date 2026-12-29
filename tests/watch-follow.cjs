// Isolated geometry checks for the night patrol handoff, separate from live runs.
const assert = require('node:assert/strict')
const source = require('node:fs').readFileSync(require.resolve('../rebuild/index.html'), 'utf8')
const fn = source.slice(source.indexOf('function followWindow10()'),source.indexOf('function watchTick(dt)'))
assert(fn.includes('function followWindow10()'))
function scenario(changes={}) {
 const attempts=[]
 const state={
  trail10:{slot:{x:-2,z:0},floor:1,side:1,next:1,until:3},level:1,won:false,refuge:false,
  breach:null,tap17:null,flightChase18:{},protected41:()=>false,elapsed:1,x:-1,z:0,
  yaw:Math.PI/2,glance:0,offset:0,free:()=>true,openLine22:()=>true,cue17(){},
  nextScare38:0,scareTravel38:1, current:()=>({root:{visible:false},ambush38(q){attempts.push(q);return true}}),...changes
 }
 const run=require('node:vm').runInNewContext(fn+';followWindow10',state)
 return {attempts,state,run}
}
const first=scenario({openLine22:()=>false})
first.run()
assert.equal(first.attempts.length,0)
first.state.openLine22=()=>true
first.state.elapsed=1.1
first.run()
assert.equal(first.attempts.length,0)
first.state.elapsed=1.3
first.run()
first.run()
assert.equal(first.attempts.length,1)
const q=first.attempts[0]
assert(q.x>=-1&&Math.hypot(q.x+1,q.z)>=4)
for(const condition of [{level:2},{refuge:true},{elapsed:4},{won:true},{flightChase18:{actor:{}}},{current:()=>({root:{visible:true}})}]){
 const s=scenario(condition);s.run()
 assert.equal(s.attempts.length,0);assert.equal(s.state.trail10,null)
}
console.log('Window handoff checks passed')
const report=source.slice(source.indexOf('function reportClear10()'),source.indexOf('function followWindow10()'))
let signals=0
const state={reportPatrol10:true,visitor9:{},trail10:null,won:false,refuge:false,breach:null,elapsed:5,urgentUntil56:0,
 threat18:()=>({root:{visible:false}}),signal47:()=>signals++,$:()=>({classList:{contains:()=>true}})}
const check=require('node:vm').runInNewContext(report+';reportClear10',state)
check()
state.visitor9=null; state.trail10={};check()
state.trail10=null;state.threat18=()=>({root:{visible:true,userData:{phase:'rush'}}});check()
state.threat18=()=>({root:{visible:false}});state.urgentUntil56=6;check()
assert.equal(signals,0)
state.elapsed=7;check();check()
assert.equal(signals,1)
