import assert from 'node:assert/strict'
import {createTitleMotion,TITLE_EXIT_MS} from '../src/title.mjs'
let cover={hidden:true,inert:false,dataset:{},focus(){this.focused=true}},complete=0,task=null,canceled=0
const motion=createTitleMotion(cover,{onComplete(){complete++},reduced:()=>false,schedule(fn,ms){assert.equal(ms,TITLE_EXIT_MS);task=fn;return 1},cancel(){canceled++;task=null}})
assert.equal(motion.play(),false)
motion.show()
assert.equal(cover.hidden,false);assert.equal(cover.focused,true)
assert.equal(motion.play(),true);assert.equal(cover.inert,true);assert.equal(cover.dataset.departing,'true')
assert.equal(motion.play(),false)
task()
assert.equal(cover.hidden,true);assert.equal(cover.inert,false);assert.equal(complete,1);assert.equal(motion.active,false)
motion.show();motion.play();motion.show();assert.equal(complete,1);assert.equal(task,null)
assert.equal(cover.hidden,false);assert.equal(cover.inert,false);assert.ok(canceled>=2)
const accessible=createTitleMotion(cover,{onComplete(){complete++},reduced:()=>true})
accessible.play();assert.equal(complete,2);assert.equal(cover.hidden,true)
console.log('PASS: SVG title, duplicate-click prevention, return-to-title, reduced motion')
