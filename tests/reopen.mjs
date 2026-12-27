import assert from 'node:assert/strict'
import {start} from '../src/rescue.mjs'

for(const roll of [.49999,.5]){
 let value=.01
 const game=start(()=>value)
 let found=false
 for(const room of game.locations()){
  for(const id of game.search(room)){
   game.call(room,id,false,.4)
   if(game.advance(.4).event!=='reveal'){game.advance(1);continue}
   game.close()
   if(!game.hasPresence(room))continue
   const before=game.state().rescued
   const remaining=game.search(room)
   value=roll
   if(roll<.5){
    assert.equal(game.reopen(room).event,'ambush')
    assert.equal(game.close().event,'blocked')
    assert.deepEqual(game.search(room),remaining)
    assert(game.hasPresence(room))
    value=.5
   }
   const result=game.reopen(room)
   assert.equal(result.event,'student')
   assert(!game.hasPresence(room))
   game.call(room,result.id)
   assert.equal(game.advance(1).event,'rescued')
   assert.equal(game.state().rescued,before+1)
   found=true
   break
  }
  if(found)break
 }
 assert(found)
}
