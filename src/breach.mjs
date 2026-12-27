// Time, left/right panel travel, head displacement in short-edge units,
// magnification, head roll (degrees), visibility and synchronized sound cue.
const tracks=[
 ['hinge', [170,.12,.52,.11,.04,.95,21,1,'drag'],[300,.15,1,.23,-.02,1.15,34,1,'snap'],[470,1,1,-.08,.02,2.25,-15,1,'strike'],[660,1,1,0,0,2.75,-6]],
 ['drag', [240,.7,.14,-.17,.19,.85,-8,1,'scrape'],[430,.95,.2,-.2,.3,1.12,-12], [550,1,1,-.1,.08,1.5,6,1,'snap'],[720,1,1,0,.01,2.62,4,1,'strike']],
 ['arch', [150,.28,.28,0,-.15,.86,-22], [330,.55,.55,0,-.3,1.13,-14,1,'creak'],[465,1,1,0,-.12,1.6,8,1,'snap'],[610,1,1,0,.06,2.8,11,1,'strike']],
 ['shoulder', [130,.18,.23,.04,0,.86,5],[235,.2,.97,.22,.08,1.4,17,1,'snap'],[360,.3,.66,.14,.03,1.2,12],[520,1,1,-.05,0,2.48,-6,1,'strike']],
 ['fold', [190,.2,.26,0,.32,.88,8,1,'drag'],[370,.32,.42,0,.55,.72,24,0],[520,1,1,0,.54,.85,20,0,'snap'],[735,1,1,.01,-.02,2.7,-9,1,'strike']],
 ['swing', [155,.8,.25,-.17,0,1,-25,1,'creak'],[335,.25,.89,.2,.05,1.24,27,1,'snap'],[540,.95,.44,-.12,0,1.54,-21,1,'knock'],[720,1,1,.03,0,2.55,9,1,'strike']],
 ['spine', [225,.1,.1,0,.12,.79,0,1,'creak'],[390,.15,.15,0,-.19,1.45,0],[505,1,1,0,-.13,1.54,0,1,'snap'],[635,1,1,0,0,2.91,0,1,'strike']],
 ['sidle', [210,.95,.09,-.25,.01,.9,-12,1,'scrape'],[375,1,.13,-.31,.04,1,-8,0],[535,1,.85,.29,.02,1.32,22,1,'snap'],[695,1,1,.02,.01,2.55,9,1,'strike']],
 ['stilt', [120,.34,.32,0,-.1,1.1,7,1,'knock'],[260,.21,.23,0,.09,.92,-5],[385,.75,.72,.02,-.1,1.5,9,1,'snap'],[510,.58,.54,.03,.1,1.43,-5],[630,1,1,0,0,2.64,0,1,'strike']],
 ['headlong', [110,.18,.16,0,0,1.47,-13,1,'knock'],[250,.13,.17,0,.04,1.72,-17],[335,1,1,0,.03,2.24,-8,1,'snap'],[510,1,1,.045,0,2.85,5,1,'strike']],
 ['floor', [180,.22,.6,.12,.28,.9,28],[340,.33,1,.18,.39,1.05,39,1,'scrape'],[500,1,1,-.15,.27,1.58,-27,1,'snap'],[665,1,1,-.01,.035,2.63,-16,1,'strike']],
 ['twist', [185,.62,.2,-.07,-.05,1,-32,1,'creak'],[325,.23,.58,.09,.02,1.18,35,1,'knock'],[485,1,1,.04,.04,1.8,22,1,'snap'],[665,1,1,0,0,2.58,-15,1,'strike']],
 ['reach', [165,.26,.26,0,0,.83,0],[305,.85,.85,0,.04,1.15,0,1,'snap'],[445,.62,.62,0,.02,1.09,-4],[595,1,1,0,.01,1.94,3,1,'strike'],[770,1,1,0,0,2.28,0]],
 ['twitch', [125,.47,.21,-.09,.07,1.18,-14,1,'knock'],[220,.19,.42,.08,-.03,1.07,13],[300,.52,.3,-.08,-.06,1.4,-9,1,'knock'],[455,.21,.19,0,.04,1,0,.22],[575,1,1,0,0,2.56,8,1,'strike']],
 ['sink', [180,.14,.77,.19,.16,1.1,24,1,'drag'],[370,.12,.42,.1,.26,.84,31,.26],[480,.15,.97,.2,.12,1.25,22,1,'snap'],[675,1,1,-.045,-.01,2.47,-13,1,'strike']],
 ['sidefold', [170,.77,.12,-.2,.02,1.12,-42,1,'creak'],[380,.86,.14,-.16,.08,1.23,-53],[505,1,1,-.05,.02,1.69,-30,1,'snap'],[625,1,1,0,.02,2.54,-5,1,'strike']],
 ['crown', [165,.25,.25,.04,-.19,1.2,8,1,'knock'],[305,.12,.12,0,-.34,.89,14,0],[445,1,1,0,-.31,1,10,0,'snap'],[585,1,1,0,.04,2.33,-10,1,'strike'],[745,1,1,0,0,2.62,0]],
 ['kneel', [245,.44,.43,0,.2,.85,4,1,'drag'],[475,.13,.16,-.01,.3,.77,-11],[635,.79,.82,0,.16,1.36,-17,1,'snap'],[790,1,1,.025,-.04,2.42,8,1,'strike']],
 ['ram', [145,.94,.23,-.2,0,1.31,-11,1,'snap'],[295,.43,.2,-.11,.03,.88,-4],[410,1,.54,-.08,-.03,1.74,-15,1,'knock'],[535,1,1,.04,0,2.66,7,1,'strike']],
 ['inversion', [205,.19,.18,0,-.04,.81,45,1,'creak'],[385,.48,.47,-.02,0,1.13,114,.72],[515,1,1,0,.05,1.45,174,1,'snap'],[685,1,1,0,0,2.55,180,1,'strike']]
]
const smooth=t=>t*t*(3-2*t)
export function breachSequence(id,initial){
 const [name,...rows]=tracks[id]
 const keys=[[0,initial,initial,0,0,1,0,1],...rows]
 const end=keys.at(-1)[0]
 // Trigger sliding sounds during travel and hard transients near contact.
 const cues=[]
 for(let i=1;i<keys.length;i++){
  const prev=keys[i-1],key=keys[i],sound=key[8]
  if(!sound)continue
  const duration=key[0]-prev[0]
  const fraction=sound==='strike'?(prev[7]<.5?.84:.76):
   sound==='snap'?.81:sound==='knock'?.69:.32
  const at=prev[0]+Math.round(duration*fraction)
  const travel=(key[2]-prev[2])-(key[1]-prev[1])
  const direction=sound==='strike'?prev[3]*2.1+key[3]:travel*.75+key[3]
  cues.push({at,sound,pan:Math.max(-.8,Math.min(.8,direction))})
 }
 const contact=cues.find(c=>c.sound==='strike').at
 return {name,keys,end,cues,next:0,contact}
}
export function sampleBreach(seq,ms,calm=false){
 const {keys,end}=seq
 let i=1
 while(i<keys.length-1&&ms>keys[i][0])i++
 const a=keys[i-1],b=keys[i]
 const t=Math.min(1,Math.max(0,(ms-a[0])/(b[0]-a[0])))
 // Let the head lag the moving panels, then carry through the impact.
 const door=smooth(t)
 const u=b[8]==='strike'?smooth(t*t):door
 const after=Math.max(0,Math.min(1,(ms-seq.contact)/190))
 const recoil=Math.sin(Math.PI*after)**2
 const mix=(k,f=u)=>(a[k]??1)*(1-f)+(b[k]??1)*f
 const advance=smooth(Math.min(1,ms/end))
 const left=calm?keys[0][1]+(1-keys[0][1])*advance:mix(1,door)
 const right=calm?left:mix(2,door)
 const dark=smooth(Math.min(1,Math.max(0,(ms-end-125)/220)))
 return {left,right,gap:(left+right)/2,advance,zoom:calm?1:mix(5)*(1+.055*recoil),roll:calm?0:mix(6)*Math.PI/180,
  x:calm?0:mix(3),y:calm?0:mix(4)-.012*recoil,alpha:calm?1:mix(7,door),dark,done:ms>=end+360,ms}
}
