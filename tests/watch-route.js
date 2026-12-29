window.patrol=()=>{
 let room306=0,eastFloors=new Set(),eastCount=0,rush=0,mirror=0,turns=0,meters=0
 const seen=new Set(),path=[];mark(torch,true)
 function step(n=1){while(n--){
  const a=x,b=z
  const tag=afterPane?.show?'turn':afterPane&&paneMat.uniforms.echo7.value.w>.1?'reflection':threat18().root.userData.phase==='rush'?'rush'+level:visit?'visitor':returnScare?'return':level
  if(!seen.has(tag)){window.sampleShot=tag==='visitor'||tag==='return'||tag==='rush3';seen.add(tag)}
  frame(last+75)
  meters+=Math.hypot(x-a,z-b)
  if(threat18().root.userData.phase==='rush')rush++
  if(afterPane?.show)turns++
  if(afterPane&&paneMat.uniforms.echo7.value.w>.1)mirror++
  if(won||threat18().root.userData.phase==='caught')throw Error('caught')
 }}
 function defend(){
  const g=threat18().root,dx=g.position.x-x,dz=g.position.z-z,d=Math.hypot(dx,dz)
  if(!g.visible||!['rush','change','drop','turn','ceiling30'].includes(g.userData.phase)||d>6.85||z< -27||g.position.z< -27)return false
  if(d>3&&circuit(x,z)!==circuit(g.position.x,g.position.z)&&!openLine22(x,z,x+dx*.9,z+dz*.9))return false
  az=0;keys.KeyW=false;yaw=Math.atan2(-dx,-dz)
  const retreat=d<3.2&&d>.05&&openLine22(x,z,x-.4*dx/d,z-.4*dz/d)
  if(retreat){if(touch)az=1;else keys.KeyS=true}
  step();az=0;keys.KeyS=false
  return true
 }
 function walk(a,b){
  for(let k=0;k<360;k++){
   if(Math.hypot(a-x,b-z)<(x>16.1&&z<3?.112:.22)){ax=az=0;keys.KeyW=false;return}
   if(k%90<67&&defend())continue
   yaw=Math.atan2(x-a,z-b)
   const sprintQA=Math.hypot(a-x,b-z)>.45;if(touch){az=-1;mark(run,sprintQA)}else {keys.KeyW=true;keys.ShiftLeft=sprintQA}
   step()
  }
  throw Error('blocked '+a+','+b)
 }
 function stair(d){
  const f=level
  walk(d*.9,-26);walk(d*.9,-32.4);walk(-d*.9,-32.4);walk(-d*.9,-26)
  if(level!==f+d)throw Error('stairs')
 }
 function press(){
  if(touch)action.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch'}))
  else window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}))
 }
 function across(a,b){
  // Grid search through actual furniture and open panels, then smooth visible legs.
  const scale=8,queue=[[x,z,null]],visited=new Set()
  for(let i=0;i<queue.length;i++){
   const node=queue[i],[u,v]=node
   if(Math.hypot(a-u,b-v)<.23||(a>23&&Math.hypot(25.81-u,b-v)<1.84&&Math.abs(b-v)<.94)){
    const path=[]
    for(let p=node;p;p=p[2])path.unshift(p)
    for(let j=1;j<path.length;){
     let k=path.length-1
     while(k>j&&!openLine22(x,z,path[k][0],path[k][1]))k--
     walk(path[k][0],path[k][1]);j=k+1
    }
    return
   }
   for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const c=u+du/scale,d=v+dv/scale,key=Math.round(c*scale)*1000+Math.round(d*scale)
    if(c<14.6||c>25.54||d< -23.9||d>3.4||visited.has(key)||!free(c,d))continue
    visited.add(key);queue.push([c,d,node])
   }
  }
  throw Error('path '+a+','+b)
 }
 function sweep(){
  if(!eastFloors.has(level)&&!watch.targets.some(q=>q.floor===level&&q.open&&watchSlots[q.id].x>0)||level===3&&!room306){
   if(x<12){walk(-1.25,-26);walk(16,-26)}
   walk(16,-18);walk(16.85,-18);yaw=-Math.PI/2;step()
   const door=doors.find(o=>o.x>17&&Math.abs(o.z+18)<.01)
   if(!door.goal){press();step(8)}
   across(22,-18);eastFloors.add(level)
   across(16,-18);if(level===3)room306++
  }
  for(const q of watch.targets.filter(q=>q.floor===level&&q.open).sort((a,b)=>a.id-b.id)){
   const s=watchSlots[q.id],east=s.x>0,doorZ=-9*Math.floor((3-s.z)/9)
   if(east){
    if(x<12){walk(-1.25,-26);walk(16,-26)}
    walk(16,doorZ);walk(16.85,doorZ);yaw=-Math.PI/2;step()
    const door=doors.find(o=>o.x>17&&Math.abs(o.z-doorZ)<.01)
    if(!door.goal){press();step(7)}
    if(!door.open)throw Error('door '+doorZ)
    let point
    for(const dz of [0,.45,-.45,.8,-.8])for(const u of [24.3,24.7,25.1,25.4])if(free(u,s.z+dz)&&!point)point=[u,s.z+dz]
    across(...point)
   }else{
    if(x>12){walk(16,-26);walk(-1.25,-26)}
    walk(-1.2,s.z)
   }
   yaw=Math.atan2(x-s.x,z-s.z);step();press()
   for(let k=0;k<65&&q.open;k++){if(defend())continue;yaw=Math.atan2(x-s.x,z-s.z);step();press()}
   if(q.open)throw Error('close '+q.id+' '+action.textContent)
   if(afterPane&&!threat18().root.visible){for(let j=0;j<6&&!threat18().root.visible;j++)step();yaw+=Math.PI;step(2)}
   if(east){eastFloors.add(level);eastCount++;across(16,doorZ)}
  }
  if(x>12)walk(16,-26)
 }
 let result='ok'
 try{
  walk(21,5);walk(-1.25,5)
  for(let f=1;f<=4;f++){
   if(f>1)stair(1)
   path.push(level);sweep();walk(-1.25,-26)
  }
  for(let k=0;k<12;k++){
   sweep();walk(-1.25,-26)
   if(watch.floorRemaining(level))continue
   if(level>1){stair(-1);path.push(level);continue}
   walk(-1.25,5);if(watch.remaining)continue
   walk(21,5);walk(21,11.4);step();press();break
  }
 }catch(e){result=e.message}
 return {result,room306,eastFloors:[...eastFloors],eastCount,seen:[...seen],path,rush,turns,mirror,meters:Math.round(meters),won:won&&$('finish').open,closed:watch.closed,reopened:watch.reopened,x,z}
}
