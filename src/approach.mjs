// Integrate acceleration instead of switching instantly from walking to running.
export function acceleratedTime(time,start,ramp,ratio){
 const t=Math.max(0,time-start)
 const u=Math.min(t,ramp)
 return time+(ratio-1)*(u*u/(2*ramp)+Math.max(0,t-ramp))
}
export function approachProgress(time,panic=false){
 return Math.min(1,(panic?acceleratedTime(time,1736,520,2.75):time)/6200)
}
export function approachCadence(time,panic=false){
 return (panic?acceleratedTime(time,1736,520,2.35):time)/660
}
export function approachDepth(p){
 const d=Math.max(0,Math.min(1,p))/(1.32-.32*Math.max(0,Math.min(1,p)))
 return d*d*(3-2*d)
}
