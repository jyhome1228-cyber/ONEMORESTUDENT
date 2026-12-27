import {shining} from './torch.mjs'
import {figure,contact} from './cast.mjs'
import {fx} from './sound.mjs?v=20261227-intro3'
const props={desk:[27,447,679,771],locker:[839,49,328,1162]}
export function inspect(t,ctx,cast,image,w,h,dt,resolve){
 const shade=t.spot==='shade',desk=t.spot==='desk'
 const H=Math.min(h*(desk?.32:.54),w*(desk?.39:1.04))
 const x=w*(shade?t.side:desk?.215:.83),y=h*(desk?.71:.74)
 const focus=y-H*(desk?.34:.55)
 const on=shining(x,focus,w,h)
 t.light=on?Math.min(1,(t.light||0)+dt/540):0
 if(t.light===1){fx(shade?'off':'open');resolve(t);return}
 contact(ctx,x,y,H)
 if(shade)figure(ctx,cast[1][t.id%20],x,y,H,.42+t.light*.56,1-t.light*.83)
 else{
  const [a,b,c,d]=props[t.spot],W=H*c/d
  ctx.save()
  ctx.globalAlpha=on?1:.72
  ctx.drawImage(image,a,b,c,d,x-W/2,y-H,W,H)
  ctx.restore()
 }
 ctx.save()
 ctx.lineWidth=2;ctx.strokeStyle='#ead5a4'
 ctx.beginPath()
 ctx.arc(x,focus,on?16:6,-Math.PI/2,-Math.PI/2+Math.PI*2*(on?t.light:1))
 ctx.stroke();ctx.restore()
}
