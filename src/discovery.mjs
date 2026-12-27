import {shining} from './torch.mjs'
import {figure,contact} from './cast.mjs'
import {fx} from './sound.mjs?v=20261227-grapple1'
// A dark location is inspected in-place on the calibrated floor. No floating furniture overlays.
export function inspect(t,ctx,cast,w,h,dt,resolve,{x,y,H}){
 const shade=t.spot==='shade'
 const focus=y-H*(shade?.52:.24)
 const on=shining(x,focus,w,h)
 t.light=on?Math.min(1,(t.light||0)+dt/540):0
 if(t.light===1){fx(shade?'off':'open');resolve(t);return}
 if(shade){
  contact(ctx,x,y,H)
  figure(ctx,cast[1][t.look],x,y,H,.22+t.light*.48,.78*(1-t.light*.83))
 }
 ctx.save()
 ctx.lineWidth=1.5;ctx.strokeStyle='#ead5a4';ctx.globalAlpha=on?1:.55
 ctx.beginPath()
 ctx.arc(x,focus,on?15:6,-Math.PI/2,-Math.PI/2+Math.PI*2*(on?t.light:1))
 ctx.stroke();ctx.restore()
}
