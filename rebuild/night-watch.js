/* Chapter 02 state: no dependencies on the rescue mission or renderer. */
(function(root){
 'use strict';
 class NightWatch {
  constructor(slots,{random=Math.random,perFloor=[1,2,2,1],maxReopens=0}={}){
   this.random=random;this.maxReopens=maxReopens;this.reopened=0;this.pending=[];
   this.targets=[];
   perFloor.forEach((count,i)=>{
    const pool=slots.slice();
    for(let j=0;j<count&&pool.length;j++){
     const k=Math.min(pool.length-1,Math.floor(random()*pool.length));
     const slot=pool.splice(k,1)[0];
     this.targets.push({floor:i+1,id:slot.id,open:true,closedAt:null,reopened:false});
    }
   });
   this.total=this.targets.length;
  }
  // One surprise per half of the route, independent of the closing order.
  hauntWindows(){
   for(const t of this.targets)t.haunted=false
   for(const upper of [false,true]){
    const pool=this.targets.filter(t=>(t.floor>2)===upper)
    if(pool.length)pool[Math.floor(this.random()*pool.length)].haunted=true
   }
  }
  get remaining(){return this.targets.filter(t=>t.open).length}
  get closed(){return this.total-this.remaining}
  get complete(){return this.remaining===0}
  at(floor,id){return this.targets.find(t=>t.floor===floor&&t.id===id)}
  floorRemaining(floor){return this.targets.filter(t=>t.floor===floor&&t.open).length}
  close(floor,id,time){
   const t=this.at(floor,id);
   if(!t?.open)return false;
   t.open=false;t.closedAt=time;
   // A given window can reopen once. Reserve a bounded number of events.
   if(!t.reopened&&this.reopened+this.pending.length<this.maxReopens&&this.closed<this.total&&this.random()<.55){
    this.pending.push({t,due:time+15+this.random()*20});
   }
   // Once the round is finished, no surprise reopening can strand the player.
   if(this.complete)this.pending.length=0;
   return true;
  }
  tick(time,floor,nearby){
   if(this.complete)return [];
   const events=[];
   for(let i=this.pending.length-1;i>=0;i--){
    const e=this.pending[i];
    if(time<e.due||e.t.floor===floor&&nearby(e.t.id))continue;
    this.pending.splice(i,1);
    if(e.t.open||e.t.reopened||this.reopened>=this.maxReopens)continue;
    e.t.open=true;e.t.reopened=true;this.reopened++;events.push(e.t);
   }
   return events;
  }
 }
 root.NightWatch=NightWatch;
})(typeof window==='undefined'?globalThis:window);
