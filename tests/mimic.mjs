import {start} from '../src/rescue.mjs'
import {school} from '../src/school.mjs'
import assert from 'node:assert/strict'
let copies=0, cries=0
for(let seed=1;seed<=500;seed++){
 let n=seed
 const game=start(()=> (n=n*16807%2147483647)/2147483647)
 const saved=new Set()
 for(const {rooms} of school)for(const {id} of rooms){
  if(game.state().ending)break
  for(const who of game.search(id)){
   if(game.state().ending)break
   const trick=game.mimic(id,who)
   assert.deepEqual(game.mimic(id,who),trick)
   if(trick.copy!=null){assert(saved.has(trick.copy));copies++}
   if(trick.plea)cries++
   const look=game.appearance(id,who)
   game.call(id,who,seed%2===0)
   const r=game.advance(1)
   if(r.event==='reveal')game.close()
   else{
    assert.deepEqual(trick,{})
    saved.add(look)
    if(r.event==='follow')game.close()
   }
   assert.equal(game.state().rescued,saved.size)
  }
 }
 assert.equal(saved.size,20)
}
assert(copies&&cries)
console.log({copies,cries})
