// Rig the original uniform and limbs once per student. Coordinates are in body heights.
const cache=new Map()
const skirts=new Set([1,3,6,8,11,13,16,18])
const widths=[.205,.207,.215,.194,.205,.235,.193,.227,.188,.195,.215,.184,.194,.203,.228,.212,.196,.218,.192,.228]
function rig(look,id){
 if(cache.has(look))return cache.get(look)
 const img=look.frame,W=img.width,H=img.height,w=W/H
 const skirt=skirts.has(id),hem=skirt?.688:.568
 const half=Math.min(w*.365,widths[id]/2)
 const armStart=.177
 const parts=[]
 function piece(points){
  const el=document.createElement('canvas');el.width=W;el.height=H
  const c=el.getContext('2d')
  c.translate(W/2,0);c.scale(H,H);c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath();c.clip();c.drawImage(img,-w/2,0,w,1)
  c.globalCompositeOperation='source-atop';c.fillStyle='#02050935';c.fillRect(-w/2,0,w,1)
  parts.push(el)
 }
 // The skirt remains a single garment while the knees move beneath it.
 for(const s of [-1,1])piece([[0,hem-.027],[s*(half+.004),hem-.027],[s*w,.74],[s*w,1],[0,1]])
 piece([[-w,0],[w,0],[w,.22],[half+.012,.26],[half,.48],[half+.008,hem+.012],[-half-.008,hem+.012],[-half,.48],[-half-.012,.26],[-w,.22]])
 for(const s of [-1,1])piece([[s*(half-.015),armStart],[s*w,armStart],[s*w,.646],[s*half,.646],[s*(half-.008),.43]])
 const value={parts,w,half,hem}
 if(cache.size>=3){
  const oldest=cache.keys().next().value
  for(const surface of cache.get(oldest).parts)surface.width=0
  cache.delete(oldest)
 }
 cache.set(look,value);return value
}
export function runBody(c,look,id,x,y,H,beat,lean,drive,light,shift,twist,plants){
 const {parts,w,half,hem}=rig(look,id)
 const theta=beat*Math.PI,weight=Math.cos(theta),swing=Math.sin(theta)
 const bob=drive*(.023*Math.abs(swing)-.011)
 const hip=.55,base=hip-bob
 c.save();c.translate(x,y-H);c.scale(H,H)
 c.globalAlpha=Math.min(1,light*1.28)
 function part(index,a=0,b=1){
  const im=parts[index]
  c.drawImage(im,0,a*im.height,im.width,(b-a)*im.height,-w/2,a,w,b-a)
 }
 // Soft contact at the planted shoe. The other heel lifts clear of the floor.
 c.save();c.translate(0,1);c.scale(.21,.028)
 const shadow=c.createRadialGradient(0,0,0,0,0,1)
 shadow.addColorStop(0,'#020303ed');shadow.addColorStop(1,'#02030300')
 c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
 for(const s of [-1,1]){
  const k=s<0?0:1,phase=(beat+(s===1?1:0))%2
  const flight=Math.max(0,Math.sin(Math.PI*Math.max(0,phase-.52)/1.48))*drive
  const knee=.772,anchor=hem-.02
  let ankle=1-.175*flight-.022*drive*(1-Math.cos(phase*Math.PI))
  const joint=knee-.094*flight-.016*drive*weight*s
  const dx=s*(.032+.009*(id%3))*flight
  let plant=s*.014*drive*Math.sin(phase*Math.PI)
  if(plants){
   if(phase<.52){
    const pin=plants[k]??={x:x+s*.056*H,y}
    const strength=1-Math.max(0,phase-.32)/.2
    plant+=Math.max(-.08,Math.min(.08,(pin.x-x)/H-s*.056))*strength
    ankle+=Math.max(-.09,Math.min(.03,(pin.y-y)/H))*strength
   }else plants[k]=null
  }
  function bone(a,b,u,v,dx0,dx1){
   c.save();c.translate(dx0,u);c.transform(1,0,(dx1-dx0)/(b-a),(v-u)/(b-a),0,0)
   c.translate(0,-a);part(k,a,Math.min(1,b+.005));c.restore()
  }
  bone(anchor,knee,anchor-bob,joint,0,dx)
  bone(knee,1,joint,ankle,dx,plant)
 }
 c.translate(shift,base);c.rotate(lean);c.translate(0,-hip)
 function arm(s){
  const i=s<0?3:4
  const fixed=(id===2&&s<0)||(id===3&&s>0)
  const shoulder=s*half,elbow=.409
  const pump=drive*(fixed?.26:1)
  const angle=s*(.25+.22*s*weight)*pump+s*twist
  c.save();c.translate(shoulder,.213);c.rotate(-angle);c.translate(-shoulder,-.213)
  part(i,0,elbow+.004)
  // Cover the bending seam with the same sleeve texture.
  c.save();c.beginPath();c.arc(shoulder+s*.017,elbow,.031,0,2*Math.PI);c.clip()
  part(i,elbow-.033,elbow+.033);c.restore()
  c.translate(shoulder,elbow);c.rotate(s*(.18+.96*Math.max(0,s*weight))*pump);c.scale(1,1-.21*pump*Math.max(0,s*weight));c.translate(-shoulder,-elbow)
  part(i,elbow-.012,1);c.restore()
 }
 const back=weight>0?-1:1
 arm(back)
 c.save();c.translate(0,hip);c.transform(1,0,swing*.049*drive,1,0,0);c.translate(0,-hip)
 part(2);c.restore();arm(-back)
 c.restore()
}
