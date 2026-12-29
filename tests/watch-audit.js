window.audit=()=>{
 const results=[]
 for(let f=1;f<=4;f++){
  while(level<f)syncStorey(1)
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
 for(const s of [watchSlots[0],watchSlots[watchSlots.length-1]]){
  for(let i=0;i<24;i++){
   visitor.poseWindow(s,.1*i,.1,i%2,1-i%2)
   const box=new T.Box3().setFromObject(visitor.root,true)
   const clearance=s.x<0?s.x-box.max.x:box.min.x-s.x
   if(!(clearance>=0))throw Error("glass penetration "+clearance+" at "+s.id+" frame "+i)
  }
 }
 const pane=watchSlots[1];markPane(pane,0);markPane(pane,1);markPane(pane,2,.43);fadePane()
 if(!watchPrints.every(m=>m.visible&&m.parent===pane.group))throw Error("missing marks")
 residue.times.fill(elapsed-6);fadePane()
 if(!watchPrints[0].visible||watchPrints[1].visible)throw Error("fog timing")
 residue.times.fill(elapsed-12);fadePane()
 if(residue||watchPrints.some(m=>m.visible))throw Error("persistent marks")
 return results
}
window.shot=(f,id,d,mode)=>{
 while(level>f)syncStorey(-1)
 const s=watchSlots[id],dir=s.x<0?1:-1
 x=s.x+dir*d;z=s.z+(mode==='ghost'?-.18:.4);yaw=dir*Math.PI/2;pitch=mode==='ghost'?.125:.075
 watch.targets=[{floor:f,id,open:mode!=='closed'}];watch.total=1
 watchPose(true);visitor.root.visible=false
 residue=null;watchPrints.forEach(m=>m.visible=false)
 if(mode==='ghost'){const t=1.55;markPane(s,0,slideGlass(t));markPane(s,1);markPane(s,2,slideGlass(t));fadePane();for(let i=0;i<16;i++)visitor.poseWindow(s,t,.06,1,0)}
 cam.position.set(x,1.61,z);cam.rotation.set(pitch,yaw,0,'YXZ');cam.getWorldDirection(forward.value)
 beam.value=1;updateLighting(.05);updateClassroomVisibility();distance6();leaks6();scene.updateMatrixWorld()
 gl.setDrawingBufferSize(innerWidth,innerHeight,1);render41(.05)
 return gl.domElement.toDataURL('image/jpeg',.96)
}
