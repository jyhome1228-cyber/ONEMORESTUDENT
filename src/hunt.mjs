// One signature per student. Floor rules still control the tell before the rush.
const changes=['tilt','veil','fold','echo','hollow']
const routes=['swerve','surge','stalk','cross','bound']
const signatures=[
 [0,0],[1,2],[4,1],[3,3],[2,4],
 [1,1],[4,3],[3,0],[2,2],[0,4],
 [2,0],[1,3],[0,1],[3,4],[4,2],
 [4,0],[3,1],[1,4],[0,2],[2,3]
]
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>x*x*(3-2*x)
export function signature(id){
 const [a,b]=signatures[id]
 return {change:changes[a],route:routes[b],direction:(id+a+b)%2?1:-1,ms:210+((id*37)%101)}
}
export function huntPath(route,q){
 const arc=Math.sin(Math.PI*q)**2
 switch(route){
  case 'swerve':return {pace:q*(.42+.58*q),x:.135*arc,tilt:.086*arc}
  case 'surge':return {pace:.62*(1-(1-q)**3)+.38*q**4,x:0,tilt:.04*arc}
  case 'stalk':return {pace:q<.32?.38*smooth(q/.32):.38+.62*clamp((q-.53)/.47)**1.65,x:.042*arc,tilt:.11*arc}
  case 'cross':return {pace:.6*q+.4*q*q,x:.12*Math.sin(Math.PI*2*q)*arc,tilt:.083*Math.sin(2*Math.PI*q)*arc}
  case 'bound':return {pace:.46*smooth(clamp(q/.45))+.54*clamp((q-.48)/.52)**1.3,x:-.061*arc,tilt:-.057*Math.sin(2*Math.PI*q)*arc}
 }
}
// Draw a changing silhouette with a single shared foot anchor.
export function reveal(ctx,s,t,x,y,h,student,monster){
 const u=smooth(t),wave=Math.sin(Math.PI*t),side=s.direction
 const left=x-h,top=y-h
 const mask=new Path2D()
 if(s.change==='hollow'){
  mask.arc(x,y-h*.855,h*u*1.05,0,Math.PI*2)
 }else if(s.change==='veil'){
  mask.rect(x-h*u,top-h*.2,2*h*u,h*1.4)
 }else{
  const k=s.change==='tilt'?.23:s.change==='fold'?-.12:.07
  mask.moveTo(left,top-h*.3);mask.lineTo(x+h,top-h*.3)
  for(let i=12;i>=0;i--){
   const v=(i-6)/6
   mask.lineTo(x+h*v,top+h*(u*1.18-.09+wave*(k*side*v+.035*Math.sin(i*5+u*4))))
  }
  mask.closePath()
 }
 const outside=new Path2D(mask)
 outside.rect(left,top-h*.4,2*h,h*1.8)
 ctx.save();ctx.clip(outside,'evenodd');student();ctx.restore()
 ctx.save();ctx.clip(mask)
 if(s.change==='echo'){
  ctx.save();ctx.translate(h*.085*side*wave,0);monster(.24*wave);ctx.restore()
 }
 ctx.translate(x,y)
 ctx.rotate(side*wave*(s.change==='tilt'?.175:s.change==='fold'?-.10:.024))
 ctx.translate(-x,-y+(s.change==='fold'?h*.105*wave:0))
 monster(.65+.27*u)
 ctx.restore()
}
