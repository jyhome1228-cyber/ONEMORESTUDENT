import assert from 'node:assert/strict'
import {createStartCinematic} from '../src/intro.mjs'
class Fake extends EventTarget{
 constructor(){super();this.hidden=true;this.attrs={};this.paused=true;this.playCalls=0}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){if(k==='src')this.src='';delete this.attrs[k]}
 focus(){}
 pause(){this.paused=true}
 load(){}
 canPlayType(){return "probably"}
 play(){this.playCalls++;if(this.fail){let error=this.fail;this.fail=null;return Promise.reject(error)}this.paused=false;return Promise.resolve()}
}
let portrait=false
globalThis.matchMedia=()=>({matches:portrait})
globalThis.document={querySelector:()=>null}
function fixture(){
 const root=new Fake(),video=new Fake(),sound=new Fake(),skip=new Fake(),status=new Fake(),fallback=new Fake()
 root.querySelector=s=>({video,'#introSound':sound,'#introSkip':skip,'#introStatus':status,'#introFallback':fallback})[s]
 let complete=0,sounds=[]
 const player=createStartCinematic(root,{onSound:x=>sounds.push(x),onComplete:()=>complete++})
 return {root,video,sound,skip,status,player,sounds,fallback,done:()=>complete}
}
for(const orientation of [false,true]){
 portrait=orientation
 const f=fixture()
 f.player.play(true);f.player.play(true)
 assert.equal(f.video.playCalls,1);assert.equal(f.video.muted,false)
 assert.ok(f.video.src.endsWith(orientation?'start-portrait.webm?v=20261227-2':'start-landscape.webm?v=20261227-2'))
 assert.equal(f.root.hidden,false)
 f.video.dispatchEvent(new Event('playing'));assert.equal(f.status.hidden,true)
 f.sound.onclick();assert.equal(f.video.muted,true);assert.deepEqual(f.sounds,[false])
 f.video.dispatchEvent(new Event('ended'));f.skip.onclick();f.video.dispatchEvent(new Event('error'))
 assert.equal(f.done(),1);assert.equal(f.root.hidden,true);assert.equal(f.video.src,'')
}
const f=fixture();f.player.play(false);f.skip.onclick();assert.equal(f.done(),1)
const bad=fixture();bad.player.play(false);bad.video.dispatchEvent(new Event('error'));assert.ok(bad.video.src.includes('.mp4'));bad.video.dispatchEvent(new Event('error'));assert.equal(bad.fallback.hidden,false);bad.skip.onclick();assert.equal(bad.done(),1)
const blocked=fixture();blocked.video.fail=Object.assign(Error('blocked'),{name:'NotAllowedError'})
blocked.player.play(true);await Promise.resolve();await Promise.resolve()
assert.equal(blocked.video.muted,true);assert.equal(blocked.video.playCalls,2);assert.deepEqual(blocked.sounds,[])
blocked.skip.onclick();assert.equal(blocked.done(),1)
console.log('PASS: desktop/mobile source, mute, natural finish, duplicate guard, skip, media error, blocked sound and decoder fallback')
