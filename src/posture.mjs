// Full, connected silhouette deformation. Coordinates are relative to the original
// sprite (head, shoulders, waist, knees, feet), not independent cut-out limbs.
const profiles=[
 // name, stance height, head offset, shoulder offset, waist offset, knee offset, spread, cadence
 ['hinged-neck',.91,.16,.06,-.025,.025,1.02,3.2],
 ['dragging-leg',.92,-.075,-.04,.045,-.105,1.01,1.55],
 ['back-arch',.94,-.17,.082,.048,-.025,.95,2.1],
 ['shoulder-first',.83,.042,.145,.065,-.02,1.16,2.8],
 ['low-fold',.61,.20,.12,-.06,.09,1.38,1.8],
 ['pendulum',.87,-.145,-.08,.035,.067,1.09,2.2],
 ['stretched-spine',1.09,.018,-.025,.025,-.015,.83,3.7],
 ['side-drag',.78,.125,.17,.045,-.1,1.13,1.35],
 ['broken-stilt',1.03,-.10,.03,-.07,.08,.87,2.65],
 ['head-led',.88,.23,.09,.02,-.01,.96,4.2],
 ['floor-fold',.57,-.22,-.15,.055,-.06,1.46,1.4],
 ['twisted-waist',.93,.07,-.115,.135,-.045,1.08,2.55],
 ['rigid-drift',1.02,.04,.024,-.01,.01,.96,.85],
 ['spasmodic-hunch',.75,.14,-.045,-.065,.026,1.16,4.5],
 ['one-sided-sink',.68,-.19,-.13,-.055,.09,1.23,1.7],
 ['sideways-fold',.73,.22,.14,.02,-.08,1.26,2.05],
 ['jerking-crown',.97,-.12,.065,.01,.055,.9,4.9],
 ['slow-knee-bend',.64,.065,-.06,.09,.12,1.31,1.12],
 ['locked-shoulder',.89,-.17,-.15,.05,-.04,1.04,2.95],
 ['inverted-sway',.81,.15,-.13,.11,-.07,1.12,3.65]
]
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const smooth=x=>x*x*(3-2*x)
export function posture(id,phase=0,q=0,{crawl=false,still=false,reduced=false,grapple=false}={}){
 const [name,base,head,shoulder,waist,knee,spread,cadence]=profiles[((id%20)+20)%20]
 const s=grapple?.38:1,ending=grapple?0:smooth(clamp((q-.58)/.42))
 const wave=still||reduced?0:Math.sin(phase*cadence),pulse=still||reduced?0:Math.sin(phase*cadence*2.1)
 const intensity=(reduced?.23:1)*s
 const low=crawl?(1-ending)*Math.max(.22,base-.65):0
 const height=grapple?1:clamp((base-low+(wave*.025)*intensity)*(1-ending)+ending,.49,1.12)
 const factor=intensity*(1-ending*.58)
 return {name,height,spread:1+(spread-1)*factor+low*.55,
  offsets:[(head+wave*.046)*factor,(shoulder+pulse*.024)*factor,(waist-wave*.027)*factor,(knee+pulse*.036)*factor,0]}
}
// Interpolated cross sections form a continuous body; the lowest row always
// remains at the same foot anchor. Width and displacement vary continuously.
export function crossSection(p,t){
 const knots=[0,.24,.48,.76,1]
 const i=t<=.24?0:t<=.48?1:t<=.76?2:3
 const u=smooth(clamp((t-knots[i])/(knots[i+1]-knots[i])))
 const center=p.offsets[i]+(p.offsets[i+1]-p.offsets[i])*u
 const spreading=Math.sin(Math.PI*t)**2
 return {center,width:1+(p.spread-1)*(.34+.66*spreading)}
}
// Adaptive affine strips with shared boundaries, rather than detached head/limb
// layers. Adaptive count keeps distant silhouettes cheap on phones.
export function warpBody(ctx,frame,x,top,W,H,p,amount=1){
 const count=Math.ceil(Math.min(28,Math.max(16,H/30)))
 const height=H*p.height
 const saved=ctx.globalAlpha
 ctx.globalAlpha=saved*amount
 for(let i=0;i<count;i++){
  const t0=i/count,t1=(i+1)/count,a=crossSection(p,t0),b=crossSection(p,t1)
  const sy=Math.round(frame.height*t0),ey=Math.round(frame.height*t1)
  if(ey<=sy)continue
  const y0=top+height*t0,y1=top+height*t1
  // Affine center shear across the strip; narrow overlap only covers raster seams.
  const dw=W*(a.width+b.width)/2,dx0=x+a.center*H-dw/2
  const overlap=Math.min(1.25,(y1-y0)*.18)
  ctx.save()
  ctx.transform(1,0,(b.center-a.center)*H/(y1-y0),1,dx0,y0)
  ctx.drawImage(frame,0,sy,frame.width,ey-sy,0,-(i?overlap:0),dw,y1-y0+(i?overlap:0)+(i<count-1?overlap:0))
  ctx.restore()
 }
 ctx.globalAlpha=saved
}
// Authored mutations are already posed and must not be sheared into strips.
// Preserve their photographed neckline, fingers and body edge.
export function apparitionPosture(look,id,phase,q=0,options={}){
 const p=posture(id,phase,q,options)
 if(!look?.authoredPose)return p
 return {...p,height:options.crawl?1-.18*(1-smooth(clamp((q-.58)/.42))):1,
  lean:options.still||options.reduced?0:Math.sin(phase*(1.3+(id%5)*.27))*.023}
}
export function apparition(ctx,look,x,y,H,light,id,phase,q=0,options={}){
 if(!look?.frame)return
 const p=apparitionPosture(look,id,phase,q,options),W=H*look.frame.width/look.frame.height
 const top=y-H*p.height
 ctx.save()
 ctx.globalAlpha*=options.opacity??1
 if(look.authoredPose){
  ctx.translate(x,y);ctx.rotate(p.lean)
  const opacity=ctx.globalAlpha
  if(look.shade)ctx.drawImage(look.shade,-W/2,-H*p.height,W,H*p.height)
  ctx.globalAlpha=opacity*light
  ctx.drawImage(look.frame,-W/2,-H*p.height,W,H*p.height)
 }else{
  if(look.shade)warpBody(ctx,look.shade,x,top,W,H,p)
  warpBody(ctx,look.frame,x,top,W,H,p,light)
 }
 ctx.restore()
}
