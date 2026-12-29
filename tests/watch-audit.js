window.audit=()=>{
 const results=[]
 if(watch.total!==6||watch.maxReopens!==0||helpers.length)throw Error('night mission setup')
 for(let f=1;f<=4;f++){
  while(level<f)syncStorey(1)
  if(current().hidden.length||studentTarget()||paneMat.uniforms.echo7.value.w)throw Error('unexpected student or reflection')
  for(const o of doors)if(!o.stall&&o.x>16){o.open=o.goal=1;pose(o)}
  const Q=[[16,0]], seen=new Set()
  for(let i=0;i<Q.length;i++){
   const [a,b]=Q[i]
   for(const [u,v] of [[a+.125,b],[a-.125,b],[a,b+.125],[a,b-.125]]){
    const id=u*8000+v*8
    if(u<15||u>25.54||v< -24||v>3||seen.has(id)||!free(u,v))continue
    seen.add(id);Q.push([u,v])
   }
  }
  for(const s of watchSlots){
   const loc=s.x<0?[0,s.z]:Q.find(([u,v])=>circuit(u,v)===s.zone&&Math.hypot(u-s.x,v-s.z)<1.94)
   if(!loc||!free(...loc)){results.push([f,s.id,'unreachable']);continue}
   ;[x,z]=loc;yaw=Math.atan2(x-s.x,z-s.z)
   watch.targets=[{floor:f,id:s.id,open:true}];watch.total=1;watchPose(true)
   const ok=watchTarget()?.watchSlot===s&&s.tape.visible&&s.lever.rotation.x< -1
   watchUse({watchSlot:s});watchPose(false,.5)
   results.push([f,s.id,ok&&!s.tape.visible&&s.lever.rotation.x===0&&s.group.position.z===s.base&&watch.complete?'ok':'bad'])
  }
 }
 return results
}
