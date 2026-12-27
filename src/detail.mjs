// Apply a bounded luminance high pass once per static room, never per animation frame.
export function roomDetail(ctx){
 const {width:w,height:h}=ctx.canvas
 if(w*h>4600000||w<3||h<3)return
 const frame=ctx.getImageData(0,0,w,h),pixels=frame.data
 const luma=new Uint8Array(w*h)
 for(let i=0,j=0;i<luma.length;i++,j+=4)luma[i]=(pixels[j]+2*pixels[j+1]+pixels[j+2])>>2
 for(let y=1;y<h-1;y++)for(let i=y*w+1;i<(y+1)*w-1;i++){
  const v=4*luma[i]-luma[i-1]-luma[i+1]-luma[i-w]-luma[i+w]
  if(Math.abs(v)<4)continue
  const d=Math.max(-12,Math.min(12,v*.32)),j=i*4
  pixels[j]+=d;pixels[j+1]+=d;pixels[j+2]+=d
 }
 ctx.putImageData(frame,0,0)
}
