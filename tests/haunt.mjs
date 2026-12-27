import assert from 'node:assert/strict'
import {hauntRoom,ambient} from '../src/haunt.mjs'
const original=Math.random
try{
 for(const [room,chance,index,expected] of [
  ['2F/201',0,0,'brownout'],['2F/201',0,1,'knocking'],
  ['1F/101',0,2,'breath'],['A1F/A101',0,0,'brownout'],
  ['2F/201',.49,0,null],['1F/의무실',0,0,null],['3F/남자화장실',0,0,null]
 ]){
  const seq=[chance,index/3,0]
  Math.random=()=>seq.shift()??0
  hauntRoom(room)
  let seen=null
  const context={save(){},restore(){},createRadialGradient(){return {addColorStop(){}}},fillRect(){seen=typeof this.fillStyle==='string'?'brownout':'knocking'}}
  const canvas={getContext:()=>context,getBoundingClientRect:()=>({width:800,height:600})}

  assert.equal(ambient(900,canvas,'rush'),false)
  const active=ambient(800,canvas,'idle')
  if(active&&!seen)seen='breath'
  assert.equal(seen,expected)
  ambient(600,canvas,'walk')
  assert.equal(ambient(1,canvas,'idle'),false)
 }
} finally {Math.random=original}
console.log('7 classroom event checks passed')
