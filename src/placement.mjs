// Coordinates are measured on the original scene, not the device viewport.
// The feet, not the sprite centre, are the anchors. All tracks follow clear floor.
import {plate} from './rooms.mjs'
const paths={
 '0:0':[.51,.50,.80,.90,.057], '0:1':[.52,.51,.80,.90,.057],
 '0:2':[.51,.50,.80,.91,.052], '0:3':[.51,.50,.80,.91,.052],
 '1:0':[.51,.50,.78,.92,.075], '1:1':[.50,.50,.76,.90,.10],
 '1:2':[.51,.51,.80,.92,.066], '1:3':[.50,.50,.79,.91,.075],
 '2:0':[.51,.50,.80,.92,.055], '2:1':[.51,.50,.81,.92,.052],
 '3:0':[.50,.50,.80,.93,.077], '3:1':[.50,.50,.80,.93,.077],
 '3:2':[.50,.50,.80,.93,.077], '3:3':[.50,.50,.80,.93,.077],
 '4:0':[.50,.50,.83,.93,.073], '4:1':[.50,.50,.83,.93,.073],
 '4:2':[.50,.50,.83,.93,.073], '4:3':[.50,.50,.83,.93,.073]
}
export const isStall=room=>room.endsWith('/여화장실')
// Door rectangles (x, top, width, height) measured from the dedicated bathroom plate.
export const stallDoors=[[.200,.247,.181,.565],[.413,.247,.183,.565],[.627,.247,.182,.565]]
export function roomTrack(room){
 if(isStall(room))return {far:.5,front:.5,farY:.80,nearY:.91,spread:.08}
 const p=plate(room)
 const [far,front,farY,nearY,spread]=room==='B1/기계실'?[.51,.50,.79,.91,.074]:p?paths[p.slice(0,2).join(':')]??[.5,.5,.83,.92,.065]:[.71,.69,.82,.93,.052]
 return {far:p?.[2]?1-far:far,front:p?.[2]?1-front:front,farY,nearY,spread}
}
export function roomSlots(room,count){
 if(isStall(room))return stallDoors.map(([x,y,w,h])=>[x+w/2,y+h+.041,.43])
 const {far,front,farY,nearY,spread}=roomTrack(room)
 const gap=room.startsWith("2F/")&&!plate(room)?(count===3?.09:.07):Math.max(spread,count===3?.108:.077)
 const left=[front-gap,nearY,.53],right=[front+gap,nearY-.008,.51]
 return count===3?[[far,farY,.42],left,right]:count===1?[[front,nearY,.56]]:[left,right]
}
export function projectRoom(room,w,h,ratio=1672/941){
 const track=roomTrack(room),stall=isStall(room)
 const bh=Math.min(h,w*(stall?.86:1.52)),bw=bh*ratio
 const center=stall?.5:(track.far+track.front)/2
 const x0=bw<=w?(w-bw)/2:Math.min(0,Math.max(w-bw,w/2-bw*center))
 return {x0,y0:(h-bh)/2,bw,bh}
}
// The sprite grows at the same time its feet descend the perspective plane.
export function walkPose(room,slot,p){
 const {front}=roomTrack(room),[sx,sy,sh]=slot
 const depth=Math.max(0,Math.min(1,p))
 const bend=isStall(room)?Math.min(1,depth*1.45):depth
 return [sx+(front-sx)*bend,sy+(1.025-sy)*depth,sh+(.88-sh)*depth]
}
