// Keep the real input deadline independent of the creature's apparent speed.
export function charge(style,q){
 switch(style){
  case 'lunge':return .68*(1-(1-q)**2)+.32*q**4
  case 'hesitate':return q<.26?.39*(1-(1-q/.26)**2):q<.49?.39:.39+.61*((q-.49)/.51)**1.75
  case 'hook':return .35*q+.65*q*q
  default:return q
 }
}
export function chooseCharge(random=Math.random){
 const style=['lunge','hesitate','hook','straight'][Math.floor(random()*4)]
 return {style,duration:(style==='hesitate'?1240:1030)+random()*310}
}
