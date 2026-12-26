const floors=['1F','2F','3F','4F','5F','A1F','A2F','A3F']
const plates={'1F':[0,0],'3F':[0,1],'4F':[0,2],'5F':[0,3],B1:[1,0],ROOF:[1,1],A1F:[1,3],A2F:[2,0],A3F:[2,1]}
export function plate(room){
 const [floor,name]=room.split('/')
 if(name==='의무실')return [1,2]
 if(name.endsWith('화장실')){
  const i=floors.indexOf(floor)
  if(name.startsWith('여')&&i<4)return [2,3,i%2,[0,155,204,60,260,315,120,180][i]]
  return [3+Math.floor(i/4),i%4,name.startsWith('여'),name.startsWith('여')?90:0]
 }
 return plates[floor]||null
}
