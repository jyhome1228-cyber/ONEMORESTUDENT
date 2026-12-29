// South guard office. Static fittings are batched by geometry and material.
window.buildNightOffice=function(T,room,surfaces,load,world=room){
 const batches=new Map(),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,18)
 const plain=color=>new T.MeshBasicMaterial({color})
 const lit=(color,metalness=.14)=>new T.MeshStandardMaterial({color,roughness:.68,metalness,emissive:color,emissiveIntensity:.095})
 function item(geo,mat,x,y,z,a,b,c,rx=0,ry=0,rz=0){
  const key=geo.id+' '+mat.id
  if(!batches.has(key))batches.set(key,{geo,mat,poses:[]})
  const m=new T.Object3D();m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(a,b,c);m.updateMatrix()
  batches.get(key).poses.push(m.matrix)
 }
 const B=(...a)=>item(cube,...a),C=(m,x,y,z,r,h,rx=0,rz=0)=>item(tube,m,x,y,z,r,h,r,rx,0,rz)
 const metal=lit(0x41514d),dark=lit(0x141d1e),edge=lit(0x65716a),gold=lit(0xb39156,.42),paper=lit(0xe5dabc),oak=lit(0x975c37),ink=lit(0x202628),red=lit(0x972f22)
 oak.map=surfaces[0]
 const amber=plain(0xffdf93),green=plain(0x81dfc2),white=plain(0xe3ebe7)
 let seed=1953
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function art(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d');draw(g,w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return new T.MeshBasicMaterial({map:t})
 }
 function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function age(g,w,h){
  const im=g.getImageData(0,0,w,h),d=im.data
  for(let i=0;i<d.length;i+=4){let k=(rnd()-.5)*17;for(let j=0;j<3;j++)d[i+j]+=k}
  g.putImageData(im,0,0)
 }
 function wall(warm){
  return art(512,768,(g,w,h)=>{
   rect(g,'#545853',0,0,w,h);rect(g,'#253d39',0,479,w,289)
   for(let x=0;x<w;x+=42){rect(g,'#162824',x,480,2,288);rect(g,'#475450',x+2,480,1,288)}
   for(let i=0;i<1800;i++)rect(g,'rgba(18,15,8,.12)',rnd()*w,rnd()*h,rnd()*3,2+rnd()**5*92)
   for(let i=0;i<1300;i++)rect(g,'rgba(32,20,10,.17)',rnd()*w,476-rnd()**3*75,1+rnd()*5,rnd()*6)
   const a=g.createLinearGradient(0,0,0,h)
   for(const [u,v] of [[0,.82],[.12,.24],[.5,0],[.62,.32],[.72,.14],[1,.8]])a.addColorStop(u,'rgba(2,7,10,'+v+')')
   rect(g,a,0,0,w,h)
   if(warm){const b=g.createRadialGradient(205,380,10,205,380,322);b.addColorStop(0,'rgba(255,184,93,.59)');b.addColorStop(1,'rgba(223,133,65,0)');rect(g,b,0,0,w,h)}
   age(g,w,h)
  })
 }
 const plaster=wall(false),pool=wall(true)
 const floor=art(768,1152,(g,w,h)=>{
  rect(g,'#111719',0,0,w,h)
  for(let i=0;i<w;i+=96)for(let j=0;j<h;j+=96){
   rect(g,'#4e514d',i,j,94,94);rect(g,'rgb(47,52,51)',i+1,j+1,93,93)
   rect(g,'rgba(138,146,132,'+rnd()*.11+')',i,j,94,94)
  }
  for(const [x,y,r,c] of [[345,220,340,'#526866'],[174,650,240,'#8b673e'],[120,600,170,'#060808'],[650,970,190,'#080b0c']]){
   const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c+'00');rect(g,v,0,0,w,h)
  }
  age(g,w,h)
 })
 const ceiling=art(512,768,(g,w,h)=>{
  rect(g,'#101416',0,0,w,h)
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=128)rect(g,'#303634',x+1,y+1,62,126)
  age(g,w,h)
 })
 B(floor,21,-.014,10.36,4.54,.032,6.74);B(ceiling,21,3.02,10.4,4.7,.12,6.9)
 for(const d of [-1,1]){
  for(const [x,z,w,b] of [[21+d*1.16,8.22,.12,2.46],[21+d*1.7,9.4,1.18,.15],[21+d*2.28,11.6,.14,4.5]]){
   B(d<0&&z>9?pool:plaster,x,1.5,z,w,3,b)
   for(const [y,h,m] of [[.08,.16,dark],[1.13,.06,metal],[1.173,.012,edge],[2.91,.1,dark]])B(m,x,y,z,w+.043,h,b+.043)
  }
  B(metal,21+d*1.09,1.43,9.47,.093,2.86,.133)
  B(dark,21+d*1.04,1.42,9.534,.019,2.84,.034)
  C(edge,21+d*1.044,2.69,8.22,.024,2.44,Math.PI/2)
  for(let z=7.2;z<9.4;z+=.68)C(dark,21+d*1.044,2.69,z,.031,.041,Math.PI/2)
 }
 B(plaster,21,1.5,13.73,4.6,3,.15)
 for(const y of [.07,1.14,2.9])B(metal,21,y,13.64,4.45,.085,.065)
 B(metal,21,2.78,9.445,2.24,.34,.16)
 B(dark,21,2.615,9.45,2.24,.036,.2)
 B(dark,21,2.916,11.45,1.42,.09,.31)
 for(const z of [11.39,11.51])C(white,21,2.853,z,.028,1.31,0,Math.PI/2)
 function label(txt,bg,fg,sz=64){
  return art(512,112,(g,w,h)=>{rect(g,bg,0,0,w,h);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);g.font='bold '+sz+'px sans-serif';g.textAlign='center';g.fillStyle=fg;g.fillText(txt,256,79);age(g,w,h)})
 }
 const sign=label('경  비  실','#183832','#d1cfad')
 B(sign,21,2.83,6.84,1.63,.34,.038);B(label('비 상 구   ↑','#1c5649','#d4eddb'),21,2.777,9.54,.93,.203,.02)
 // Desk, recessed pedestal, drawers and steel feet.
 B(oak,19.75,.783,10.45,1.69,.085,1.15)
 B(dark,19.75,.716,10.45,1.64,.045,1.11)
 for(const x of [19.05,20.43])for(const z of [10,10.9])B(metal,x,.36,z,.058,.71,.058)
 B(metal,19.29,.37,10.45,.62,.71,.96)
 for(let i=0;i<3;i++){B(edge,19.29,.171+i*.219,10.94,.554,.197,.033);B(dark,19.29,.208+i*.219,10.972,.183,.024,.043)}
 B(metal,19.76,.47,10,1.47,.43,.042)
 B(ink,19.8,.841,10.12,.53,.033,.24);B(dark,19.8,1.03,10.09,.082,.37,.079)
 B(dark,19.8,1.349,10.09,1.215,.736,.108)
 const feed=load('./watch-cameras.jpg?v=7');feed.colorSpace=T.SRGBColorSpace
 B(new T.MeshBasicMaterial({map:feed}),19.8,1.36,10.149,1.14,.641,.01)
 B(ink,19.8,1.36,10.157,1.149,.012,.012);B(ink,19.8,1.36,10.157,.012,.649,.012)
 B(green,20.318,1.012,10.152,.036,.008,.008)
 B(dark,19.76,.842,10.617,.526,.032,.204)
 for(let j=0;j<5;j++)for(let k=0;k<16;k++)B(metal,19.533+k*.03,.863,10.545+j*.035,.026,.012,.03)
 B(ink,20.13,.845,10.595,.14,.03,.18);B(edge,20.13,.868,10.59,.06,.027,.102)
 // Articulated task light, thermos, mug, patrol book and a pencil.
 C(dark,19.09,.845,10.41,.115,.04)
 C(gold,19.065,1.081,10.41,.014,.474,0,.15)
 C(gold,19.152,1.405,10.41,.013,.32,0,-.91)
 C(dark,19.03,1.313,10.41,.033,.056,Math.PI/2)
 item(new T.CylinderGeometry(.058,.147,.147,24),metal,19.286,1.432,10.41,1,1,1,0,0,.24)
 C(amber,19.305,1.362,10.41,.134,.014,0,.24)
 C(metal,19.109,.992,10.759,.056,.327);C(edge,19.109,1.157,10.759,.052,.04)
 C(paper,19.282,.887,10.692,.049,.121);C(ink,19.282,.949,10.692,.043,.004)
 item(new T.TorusGeometry(.031,.007,8,16),paper,19.331,.89,10.692,1,1,1)
 B(red,20.285,.837,10.829,.334,.021,.324,0,.09)
 const record=art(384,384,(g,w,h)=>{
  rect(g,'#cbba98',0,0,w,h);g.fillStyle='#35342c';g.font='bold 28px sans-serif';g.fillText('야 간 순 찰 일 지',72,47)
  for(let i=0;i<11;i++)rect(g,'#746950',20,72+i*28,344,1)
  for(const x of [20,80,275,364])rect(g,'#746950',x,72,1,280)
  g.font='16px sans-serif';g.fillText('시간',32,91);g.fillText('점검 내용',143,91);g.fillText('확인',297,91)
  for(let i=0;i<4;i++){g.fillText('0'+i+':00',25,120+i*28);g.fillText('본관  '+(i+1)+'층',96,120+i*28)}
  g.strokeStyle='#9c3923';g.lineWidth=3;g.beginPath();g.arc(313,122,16,0,7);g.stroke();age(g,w,h)
 })
 B(record,20.285,.851,10.829,.311,.004,.302,0,.09)
 C(gold,20.395,.863,10.85,.006,.175,1.57,.22)
 // Raised key hooks and individual keys, with a recessed backing.
 B(dark,22.66,1.698,9.533,.91,1.098,.096)
 B(oak,22.66,1.698,9.591,.868,1.05,.052)
 B(label('열 쇠 보 관 함','#364441','#efdfbe',58),22.66,2.098,9.631,.786,.166,.032)
 const loop=new T.TorusGeometry(.025,.004,6,18)
 for(let j=0;j<4;j++)for(let k=0;k<5;k++){
  const x=22.342+k*.158,y=1.922-j*.198
  B(paper,x,y+.034,9.627,.081,.03,.01);C(dark,x,y,9.652,.008,.064,Math.PI/2)
  if((k+j*3)%7===1)continue
  item(loop,gold,x,y-.021,9.668,1,1,1)
  B((j+k)%4===0?red:metal,x,y-.06,9.669,.039,.046,.01)
  B(gold,x,y-.115,9.672,.01,.073,.01);B(gold,x+.01,y-.14,9.672,.017,.022,.01)
 }
 // Analog clock, electrical conduit and notices.
 const clock=art(384,384,(g,w,h)=>{
  rect(g,'#a69f85',0,0,w,h);g.translate(192,192);g.textAlign='center';g.textBaseline='middle';g.font='bold 30px sans-serif';g.fillStyle='#1a2526'
  for(let i=1;i<=12;i++)g.fillText(i,137*Math.sin(i*Math.PI/6),-137*Math.cos(i*Math.PI/6))
  for(let i=0;i<60;i++){g.rotate(Math.PI/30);rect(g,'#212927',-2,-175,4,i%5?7:15)}
  rect(g,'#171e20',-4,-131,8,143);g.rotate(Math.PI/3);rect(g,'#171e20',-7,-98,14,111);g.rotate(1.6);rect(g,'#7b301f',-2,-148,4,177)
 })
 C(dark,19.351,2.22,9.54,.255,.097,Math.PI/2)
 item(new T.CircleGeometry(1,48),clock,19.351,2.22,9.598,.232,.232,1)
 for(const x of [19.846,19.892])C(metal,x,1.57,9.508,.014,2.67)
 B(edge,19.867,1.966,9.538,.198,.211,.08)
 for(let i=0;i<5;i++)B(dark,19.867,1.956+i*.015,9.582,.143,.005,.006)
 B(metal,22.688,1.081,13.168,.914,2.164,.82)
 for(let j=0;j<5;j++){
  B(edge,22.69,.268+j*.406,12.736,.848,.377,.053)
  B(ink,22.69,.286+j*.406,12.69,.202,.042,.067)
  B(paper,22.69,.375+j*.406,12.703,.17,.066,.017)
 }
 for(let k=0;k<7;k++)B(k===2?red:dark,22.382+k*.082,2.317,13,.078,.32,.299)
 // Worn vinyl chair and a shift board facing the desk.
 const seat=lit(0x362d25)
 C(dark,19.91,.256,11.37,.044,.414)
 C(metal,19.91,.083,11.37,.257,.056)
 B(seat,19.91,.458,11.37,.464,.095,.435,0,-.14)
 for(const x of [19.75,20.035])B(metal,x,.664,11.565,.026,.484,.031,.08)
 B(seat,19.893,.893,11.593,.49,.34,.087,.1,-.11)
 B(oak,18.841,1.87,11.04,.056,.927,1.23)
 B(ink,18.875,1.87,11.04,.02,.862,1.167)
 for(let i=0;i<4;i++){
  const z=10.68+i*.229,y=1.93+(i%2)*.17
  B(i===1?record:paper,18.89,y,z,.009,.322,.215,(i-1.6)*.058)
  for(let row=0;row<8;row++)B(i===1?metal:edge,18.896,y+.082-row*.024,z,.002,.004,.103+rnd()*.055)
  B(i===1?red:gold,18.902,y+.141,z,.02,.016,.018)
 }
 B(label('당 직 근 무 표','#d4ccb5','#29271e'),18.891,1.575,11,.68,.146,.009,0,Math.PI/2)
 const shadow=art(128,128,g=>{
  const v=g.createRadialGradient(64,64,0,64,64,64)
  v.addColorStop(0,'rgba(0,0,0,.89)');v.addColorStop(.44,'rgba(0,0,0,.54)');v.addColorStop(1,'rgba(0,0,0,0)')
  rect(g,v,0,0,128,128)
 })
 shadow.transparent=true;shadow.depthWrite=false
 const pad=new T.PlaneGeometry(1,1)
 for(const [x,y,z,w,d] of [[19.75,.006,10.49,2.38,1.64],[19.91,.006,11.37,.97,.8],[19.8,.828,10.12,1.03,.495],[19.09,.828,10.41,.41,.34],[19.14,.828,10.78,.3,.24],[19.31,.828,10.70,.17,.15],[19.78,.828,10.622,.8,.31],[20.28,.828,10.82,.5,.37]])item(pad,shadow,x,y,z,w,d,1,-Math.PI/2)
 // Bake transforms once so repeated key teeth, desk keys and trim stay cheap.
 for(const {geo,mat,poses} of batches.values()){
  const mesh=new T.InstancedMesh(geo,mat,poses.length)
  poses.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();room.add(mesh)
 }
 const light=new T.PointLight(0xffbc71,1.1,1.92,1.8);light.position.set(19.31,1.279,10.51);world.add(light)
 const fill=new T.PointLight(0xd4efe7,2.4,4.1,1.7);fill.position.set(21,2.61,11.12);world.add(fill)
 // Keep the shader light count stable across stair transitions.
 return active=>{light.intensity=active?1.1:0;fill.intensity=active?2.4:0}
}
