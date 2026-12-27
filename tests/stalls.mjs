import assert from 'node:assert/strict'
import {start} from '../src/rescue.mjs'
import {pairedAtlases} from '../src/cast.mjs'
assert.deepEqual(pairedAtlases.map(x=>x.offset),[0,5,10,15])
let empty=0,students=0,ghosts=0
for(let n=0;n<300;n++){
 const game=start()
 const rooms=game.locations().filter(r=>r.endsWith('/여화장실'))
 assert(rooms.length)
 for(const room of rooms){
  const doors=game.stalls(room)
  assert.equal(doors.length,3)
  assert.equal(game.available(room),true)
  game.visit(room)
  assert.deepEqual(game.stalls(room),doors)
  for(const {id,i} of doors){
   if(id===null){empty++;game.inspectStall(room,i)}
   else{
    game.call(room,id,false,.01)
    game.inspectStall(room,i)
    if(game.advance(.01).event==='reveal'){ghosts++;game.close()}
    else{students++;game.advance(1)}
   }
   assert.equal(game.stalls(room)[i].checked,true)
  }
  assert.equal(game.available(room),false)
 }
}
assert(empty>0&&students>0&&ghosts>0)
console.log('PASS: 300 runs; restroom doors empty '+empty+', students '+students+', mimics '+ghosts+'; persistent inspection, all 20 pairs')
