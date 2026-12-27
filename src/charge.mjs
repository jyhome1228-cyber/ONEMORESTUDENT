// Keep the real input deadline independent of the creature's apparent speed.
export function charge(style,q){
 switch(style){
  case 'lunge':return 1-(1-q)**3
  case 'hesitate':return q<.26?q*1.5:q<.49?.39:.39+.61*((q-.49)/.51)**1.55
  case 'hook':return .35*q+.65*q*q
  default:return q
 }
}
export function chooseCharge(random=Math.random){
 const style=['lunge','hesitate','hook','straight'][Math.floor(random()*4)]
 return {style,duration:(style==='hesitate'?1240:1030)+random()*310}
}
