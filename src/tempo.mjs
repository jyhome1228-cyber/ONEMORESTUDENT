const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>x*x*(3-2*x)

// Vary when the disguise breaks without making the floor's tell deterministic.
export function revealPoint(base=.5,random=Math.random){
 const roll=random(),r=random()
 if(roll<.21)return .16+.17*r
 if(roll<.44)return .74+.19*r
 return Math.min(.91,Math.max(.21,base+(r-.5)*.43))
}
export function rhythm(random=Math.random){
 const kind=Math.floor(random()*4)
 return {kind,stop:.21+random()*.28,length:.11+random()*.13,delay:Math.round(130+random()*610)}
}
// Warp distance and cadence together. The player's deadline stays on real time.
export function chaseClock(q,r){
 q=clamp(q)
 if(r.kind===0)return q
 if(r.kind===1)return q+.20*Math.sin(q*Math.PI)
 if(r.kind===2)return .42*q+.58*q*q
 const t=clamp((q-r.stop)/r.length)
 return clamp((q-r.length*t)/(1-r.length))
}

export function breachFrame(ms,initial,reduced=false){
 const wind=smooth(clamp(ms/190))
 const burst=clamp((ms-190)/(reduced?360:155))
 const swing=reduced?smooth(burst):1-(1-burst)**3
 const brace=reduced?initial:Math.min(initial,.32)
 const gap=(initial+(brace-initial)*wind)*(1-swing)+swing
 const advance=smooth(clamp((ms-245)/365))
 const recoil=reduced?0:Math.sin(Math.PI*clamp((ms-310)/170))
 const dark=smooth(clamp((ms-700)/235))
 return {gap:gap-.046*recoil,zoom:reduced?1:1-.11*wind+advance*1.85,
  advance,wind,recoil,dark,done:ms>=950}
}
