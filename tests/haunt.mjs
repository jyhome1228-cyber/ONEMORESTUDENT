import assert from 'node:assert/strict'
import {hauntRoom,ambient} from '../src/haunt.mjs'
const original=Math.random
try{
 for(const [room,chance,index,expected] of [
  ['2F/201',0,0,'shadow'],['2F/201',0,1,'brownout'],
  ['1F/101',0,2,'knocking'],['A1F/A101',0,3,'afterimage'],
  ['2F/201',.49,0,null],['1F/의무실',0,0,null],['3F/남자화장실',0,0,null]
 ]){
  const seq=[chance,index/4,0]
  Math.random=()=>seq.shift()??0
  hauntRoom(room)
  let seen=null
  const context={save(){},restore(){},createRadialGradient(){return {addColorStop(){}}},fillRect(){seen=typeof this.fillStyle==='string'?'brownout':'knocking'}}
  const canvas={getContext:()=>context,getBoundingClientRect:()=>({width:800,height:600})}
  const paint=(x,y,h)=>seen=h>300?'afterimage':'shadow'
  assert.equal(ambient(900,canvas,'rush',paint),false)
  ambient(800,canvas,'idle',paint)
  assert.equal(seen,expected)
  ambient(600,canvas,'walk',paint)
  assert.equal(ambient(1,canvas,'idle',paint),false)
 }
} finally {Math.random=original}
console.log('7 classroom event checks passed')
