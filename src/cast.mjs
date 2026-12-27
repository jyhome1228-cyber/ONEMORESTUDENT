import {rects} from './rects.mjs'
// The two rows of the new atlas depict the same five identities.
const firstPair=[
 [[121,4,170,472],[428,26,158,447],[727,2,167,474],[1047,30,142,443],[1344,7,156,469]],
 [[104,486,191,479],[423,511,161,450],[721,486,184,480],[1038,521,156,440],[1333,498,185,467]]
]
// Additional atlas coordinates follow the same two-row identity layout.
const secondPair=[
 [[118,5,178,473],[440,27,145,447],[717,7,187,470],[1031,24,163,453],[1341,12,160,467]],
 [[115,485,180,480],[439,508,147,452],[719,489,185,476],[1040,502,154,460],[1341,494,166,470]]
]
const thirdPair=[
 [[114,20,176,464],[439,13,150,470],[726,11,163,472],[1030,22,179,461],[1335,5,183,479]],
 [[122,504,170,462],[440,503,142,462],[730,504,168,461],[1039,502,168,464],[1333,491,183,475]]
]
const fourthPair=[
 [[115,16,172,468],[436,20,157,463],[724,5,172,479],[1035,24,159,459],[1333,3,192,481]],
 [[117,501,174,467],[441,501,149,465],[726,487,172,481],[1036,506,161,462],[1330,487,205,482]]
]
export const pairedAtlases=[
 {path:"characters/paired-01",offset:0,rects:firstPair},
 {path:"characters/paired-02",offset:5,rects:secondPair},
 {path:"characters/paired-03",offset:10,rects:thirdPair,faces:[[123,503,130,130],[445,502,130,130],[729,503,130,130],[1035,501,134,134],[1338,490,134,134]]},
 {path:"characters/paired-04",offset:15,rects:fourthPair,faces:[[130,500,133,133],[446,501,138,138],[741,487,138,138],[1049,506,133,133],[1348,487,140,140]]}
]
export function frameFrom(img,[x,y,w,h]){
 const frame=document.createElement('canvas')
 frame.width=w;frame.height=h
 const c=frame.getContext('2d')
 c.drawImage(img,x,y,w,h,0,0,w,h)
 const shade=frame.cloneNode()
 const d=shade.getContext('2d')
 d.drawImage(frame,0,0);d.globalCompositeOperation='source-in'
 d.fillStyle='#070a09';d.fillRect(0,0,w,h)
 return {frame,shade}
}
export function castSheets(images,paired=[]){
 const result=rects.map((group,i)=>group.map((rect,j)=>frameFrom(images[i+(j>=15?8:3*Math.floor(j/5))],rect)))
 for(const [k,{offset,rects:cells,faces}] of pairedAtlases.entries()){
  const atlas=paired[k]
  if(!atlas?.naturalWidth||cells.length!==2)continue
  for(let row=0;row<2;row++)for(let i=0;i<5;i++){
   result[row][offset+i]={...frameFrom(atlas,cells[row][i]),paired:true}
  }
  for(let i=0;i<5;i++){
   const [x,y,w,h]=cells[1][i]
   const size=Math.round(h*.28)
   result[2][offset+i]=frameFrom(atlas,faces?.[i]??[Math.max(x,Math.round(x+w/2-size/2)),y,Math.min(w,size),size])
  }
 }
 return result
}
export function figure(ctx,{frame,shade},x,y,H,light,opacity=1){
 const W=H*frame.width/frame.height
 ctx.save()
 ctx.globalAlpha=opacity
 ctx.drawImage(shade,x-W/2,y-H,W,H)
 ctx.globalAlpha=opacity*light
 ctx.drawImage(frame,x-W/2,y-H,W,H)
 ctx.restore()
}
export function contact(ctx,x,y,H){
 ctx.save();ctx.translate(x,y);ctx.scale(H*.24,H*.034)
 const g=ctx.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'#000b');g.addColorStop(1,'#0000')
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
// Alternate planted feet. The upper body pivots about the pelvis.
export function stride(ctx,look,x,y,H,light,n,panic,rush=false){
 const phase=n*Math.PI,step=Math.sin(phase),weight=Math.cos(phase)
 const rise=step*step*(panic?.014:.006)
 const hip=y-(.36+rise)*H
 contact(ctx,x,y,H)
 for(const side of [-1,1]){
  const lift=Math.max(0,side*step)
  ctx.save()
  ctx.translate(x,hip)
  ctx.rotate(side*weight*(panic?.048:.020))
  ctx.scale(1,1+rise/.36-lift*lift*(panic?.17:.07))
  ctx.beginPath();ctx.rect(side<0?-H:0,0,H,H);ctx.clip()
  figure(ctx,look,0,.36*H,H,light)
  ctx.restore()
 }
 ctx.save()
 ctx.translate(x,hip)
 ctx.rotate(weight*(rush?.060:panic?.025:.010))
 ctx.beginPath();ctx.rect(-H,-H,2*H,H*1.024);ctx.clip()
 figure(ctx,look,0,.36*H,H,light)
 ctx.restore()
}

// Extra close-range apparitions, including dedicated game-over portraits.
export function installOmens(cast,atlas){
 const cells=[[27,109,320,775],[421,0,245,883],[735,80,297,803],[1073,95,313,786],[1468,56,257,827]]
 const heads=[[64,112,158,158],[469,0,150,150],[802,78,158,158],[1073,93,313,230],[1514,58,163,163]]
 cast.omens=cells.map((rect,i)=>({...frameFrom(atlas,rect),face:frameFrom(atlas,heads[i])}))
}

// Head crops are independent of body bounds for bent necks and suspended masks.
const nightmareCells=[
 [[46,94,258,782],[395,111,261,765],[745,3,270,874],[1107,97,266,780],[1462,138,260,739]],
 [[37,66,278,806],[386,87,288,782],[750,66,262,807],[1080,0,305,870],[1410,0,338,871]],
 [[45,27,271,850],[398,75,266,802],[737,11,274,866],[1104,91,269,786],[1459,100,280,776]],
 [[48,24,283,850],[402,34,283,839],[756,20,277,855],[1096,44,296,829],[1451,7,279,868]]
]
const heads=[
 [[58,80,170],[445,100,165],[797,0,164],[1155,87,165],[1515,195,160]],
 [[100,55,160],[440,75,174],[785,48,190],[1126,22,204],[1484,42,190]],
 [[45,23,165],[445,65,166],[800,6,166],[1128,80,175],[1516,87,180]],
 [[100,27,175],[455,28,170],[808,11,170],[1150,28,172],[1510,0,155]]
]
export function installNightmares(cast,sheets){
 sheets.forEach((img,k)=>{
  if(!img?.naturalWidth)return
  nightmareCells[k].forEach((rect,i)=>{
   const id=k*5+i,[x,y,size]=heads[k][i]
   cast[1][id]={...frameFrom(img,rect),paired:true,head:[x+size/2-rect[0],y+size/2-rect[1],size]}
   cast[2][id]=frameFrom(img,[x,y,size,size])
  })
 })
}

// Batch 01: authored paired silhouettes, individually bounded by the source alpha.
// This is installed after the legacy nightmare sheets so the old five monsters
// cannot overwrite the students' corresponding transformations.
export const refreshedPair01={
 path:'characters/paired-refresh-01',
 rects:[
  [[125,6,152,503],[415,28,151,476],[680,6,179,502],[998,29,157,477],[1268,7,161,503]],
  [[109,509,177,512],[398,544,181,476],[670,527,209,493],[954,523,207,498],[1265,553,185,466]]
 ],
 faces:[[124,509,112,112],[439,546,100,100],[702,529,115,115],[1005,525,110,110],[1290,555,120,120]]
}
export function installRefreshedPairs(cast,atlas){
 if(atlas?.naturalWidth!==1536||atlas?.naturalHeight!==1024)return false
 const {rects,faces}=refreshedPair01
 for(let i=0;i<5;i++){
  const normal=rects[0][i],monster=rects[1][i],face=faces[i]
  cast[0][i]={...frameFrom(atlas,normal),paired:true,pairSet:1}
  cast[1][i]={...frameFrom(atlas,monster),paired:true,pairSet:1,authoredPose:true,
   head:[face[0]+face[2]/2-monster[0],face[1]+face[3]/2-monster[1],face[2]]}
  cast[2][i]=frameFrom(atlas,face)
 }
 return true
}

// Revision of M01–M05 only. Keep every pixel in the already approved ST01–ST05
// atlas; this higher-resolution row contains the eyeless supernatural forms.
export const eyelessPair01={
 path:'characters/paired-refresh-01-eyeless',
 rects:[[119,28,240,691],[526,37,246,681],[927,7,282,711],[1347,17,271,701],[1789,55,263,663]],
 faces:[[128,28,150,150],[573,37,150,150],[976,7,150,150],[1399,17,150,150],[1847,68,160,160]]
}
export function installEyelessPairs(cast,atlas){
 if(atlas?.naturalWidth!==2172||atlas?.naturalHeight!==724)return false
 for(let i=0;i<5;i++){
  const monster=eyelessPair01.rects[i],face=eyelessPair01.faces[i]
  cast[1][i]={...frameFrom(atlas,monster),paired:true,pairSet:1,authoredPose:true,eyeless:true,
   head:[face[0]+face[2]/2-monster[0],face[1]+face[3]/2-monster[1],face[2]]}
  cast[2][i]=frameFrom(atlas,face)
 }
 return true
}
