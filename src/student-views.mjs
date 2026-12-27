import {pairedAtlases,refreshedPair01,frameFrom} from './cast.mjs?v=student20'
const sheets=[refreshedPair01,...pairedAtlases.slice(1)]
const sources=new Map(),views=new Map()
export function studentView(id){
 if(views.has(id))return views.get(id)
 const sheet=sheets[Math.floor(id/5)]
 let src=''
 const view={get src(){return src},async decode(){
  if(src)return
  let image=sources.get(sheet.path)
  if(!image){image=new Image();image.src='./assets/'+sheet.path+'.webp';sources.set(sheet.path,image)}
  await image.decode()
  if(src)return
  const col=id%5
  view.pair=sheet.rects.map(row=>frameFrom(image,row[col]))
  const {frame}=view.pair[1]
  const canvas=document.createElement('canvas')
  const size=480
  canvas.width=size*3;canvas.height=size
  const c=canvas.getContext('2d')
  const face=sheet.faces?.[col],rect=sheet.rects[1][col]
  const cx=face?face[0]-rect[0]+face[2]/2:frame.width*.5
  const cy=face?face[1]-rect[1]+face[3]*.39:frame.height*.11
  // Keep the same identity through the approach. Fade the shoulders into shadow.
  for(let j=0;j<3;j++){
   const zoom=[1,1.48,2.45][j]*size/frame.height
   c.save();c.translate(j*size,0);c.beginPath();c.rect(0,0,size,size);c.clip()
   c.filter='brightness(78%) contrast(118%) saturate(65%)'
   c.drawImage(frame,size/2-(j?cx:frame.width/2)*zoom,j?size*[0,.21,.31][j]-cy*zoom:0,frame.width*zoom,frame.height*zoom)
   c.filter='none';c.globalCompositeOperation='destination-in'
   const fade=c.createLinearGradient(0,0,0,size)
   for(const [t,a] of [[0,0],[.045,1],[.72,1],[1,0]])fade.addColorStop(t,'rgba(0,0,0,'+a+')')
   c.fillStyle=fade;c.fillRect(0,0,size,size);c.restore()
  }
  src=canvas.toDataURL('image/webp',.94)
 }}
 views.set(id,view);return view
}
export async function studentCast(){
 const cast=[[],[],[]]
 for(const sheet of sheets){
  const image=new Image();image.src='./assets/'+sheet.path+'.webp';await image.decode()
  for(let col=0;col<5;col++){
   const i=cast[0].length
   for(let row=0;row<2;row++)cast[row][i]={...frameFrom(image,sheet.rects[row][col]),paired:true}
   const [x,y,w,h]=sheet.rects[1][col],size=Math.round(h*.28)
   cast[2][i]=frameFrom(image,sheet.faces?.[col]??[x+Math.round((w-size)/2),y,size,size])
  }
 }
 return cast
}
