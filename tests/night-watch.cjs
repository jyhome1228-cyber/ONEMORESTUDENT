require('../rebuild/night-watch.js');
const assert=require('node:assert/strict');
const slots=Array.from({length:18},(_,id)=>({id}));
const game=new global.NightWatch(slots);
assert.deepEqual([1,2,3,4].map(f=>game.floorRemaining(f)),[1,2,2,1]);
for(const q of game.targets){
 assert(game.close(q.floor,q.id,0));assert.deepEqual(game.tick(90,1,()=>false),[]);
}
assert(game.complete && game.closed===6 && game.reopened===0);
const w=new global.NightWatch(slots,{random:()=>0,perFloor:[5,5,5,5],maxReopens:4});
assert.equal(w.total,20);assert.equal(w.remaining,20);
assert.equal(new Set(w.targets.map(t=>t.floor+':'+t.id)).size,20);
assert.equal(w.close(1,0,0),true);assert.equal(w.close(1,0,0),false);
assert.equal(w.closed,1);assert.equal(w.floorRemaining(2),5);
assert.equal(w.tick(60,1,()=>true).length,0);
assert.equal(w.tick(60,2,()=>false).length,1);assert.equal(w.remaining,20);
assert.equal(w.close(1,0,60),true);assert.equal(w.pending.length,0);
for(const t of w.targets.slice(1,5))w.close(t.floor,t.id,60);
assert.equal(w.tick(120,2,()=>false).length,3);assert.equal(w.reopened,4);
for(const t of w.targets)if(t.open)assert(w.close(t.floor,t.id,120));
assert(w.complete);assert.equal(w.tick(999,1,()=>false).length,0);assert.equal(w.closed,20);
console.log('night watch: all assertions passed');
for(let i=0;i<100;i++){
 const round=new global.NightWatch(slots)
 round.hauntWindows()
 const spooky=round.targets.filter(t=>t.haunted)
 assert.equal(spooky.length,2)
 assert(spooky[0].floor<=2&&spooky[1].floor>=3)
 for(const t of round.targets){
  assert(round.close(t.floor,t.id,0))
  assert(!round.close(t.floor,t.id,1))
 }
 assert(round.complete&&round.closed===6&&!round.tick(99,1,()=>false).length)
}
