const floors=[
 ['1F','1','의무실 교무실 남화장실 여화장실'],
 ['2F','2','과학실 음악실 남화장실 여화장실'],
 ['3F','3','도서실 남화장실 여화장실'],
 ['4F','4','방송실 남화장실 여화장실'],
 ['5F','5','자습실 남화장실 여화장실'],
 ['B1','B1','기계실 급식실 창고'],
 ['ROOF','','옥상 출입문 물탱크'],
 ...[ '미술실','컴퓨터실','강당' ].map((room,i)=>['A'+(i+1)+'F','A'+(i+1),room+' 남화장실 여화장실'])
]
export const school=floors.map(([zone,prefix,special])=>({
 zone,rooms:[...(prefix?Array.from({length:5},(_,i)=>prefix+'0'+(i+1)):[]),...special.split(' ')].map(name=>({
 id:zone+'/'+name,name,kind:name==='의무실'?'curtain':name.endsWith('화장실')?'stall':'silhouette'
 }))
}))
