// Zone, warning, possible tells, reaction to a rescue, transformation distances.
export const rules={
 B1:['바닥 긁는 소리 뒤에는 낮게 기어온다.','crawl crawl blackout',.16,[.29,.46,.59]],
 '1F':['뒷걸음질 치는 순간 문을 닫아라.','direct freeze direct',.12,[.36,.49,.61]],
 '2F':['불이 꺼지면 옆에서 다시 나타난다.','blackout vanish blackout',.18,[.31,.51,.65]],
 '3F':['발소리가 멎으면 두 번 끊어 달린다.','freeze freeze direct',.19,[.42,.55,.69]],
 '4F':['붉은 불빛과 함께 잔상이 뒤따른다.','blackout direct freeze',.22,[.38,.5,.63]],
 '5F':['가까이 올 때까지 학생 흉내를 낸다.','direct freeze vanish',.28,[.65,.73,.81]],
 ROOF:['바람이 불면 크게 휘어 달려온다.','vanish direct vanish',.26,[.33,.52,.68]],
 A1F:['그림자가 둘로 갈라지면 문을 닫아라.','freeze direct blackout',.22,[.4,.53,.66]],
 A2F:['화면이 끊길 때마다 한 걸음씩 다가온다.','vanish blackout direct',.24,[.32,.45,.62]],
 A3F:['첫 돌진이 멎어도 끝난 게 아니다.','direct freeze direct',.34,[.35,.57,.71]]
}
export function encounter(zone,random=Math.random){
 const [hint,pool,tail,turns]=rules[zone]
 const choices=pool.split(' ')
 const pattern=choices[Math.floor(random()*choices.length)]
 const delay=pattern==='blackout'?320+random()*250:pattern==='vanish'?480+random()*410:470+random()*600
 return {zone,hint,pattern,delay,tail:random()>1-tail,turn:turns[Math.floor(random()*3)],side:random()<.5?-1:1,offset:.9+.2*random()}
}
export function motion(a,q){
 const s=a.side*a.offset,fade=1-q
 let dx=0,depth=q,echo=0
 switch(a.zone){
 case 'B1':dx=.09*s*Math.sin(7*q)*fade;break
 case '1F':depth=q<.22?-q*.75:(q-.22)/.78*1.165-.165;break
 case '2F':dx=.31*s*fade**2;break
 case '3F':depth=q<.28?q*1.4:q<.55?.392:.392+.608*(q-.55)/.45;break
 case '4F':echo=.12*s*fade;break
 case '5F':depth=Math.sqrt(q);break
 case 'ROOF':dx=.29*s*Math.sin(Math.PI*q);break
 case 'A1F':echo=.26*s*Math.sin(Math.PI*q);break
 case 'A2F':depth=q<.75?Math.floor(q*8)/8:q;dx=(Math.floor(q*8)%2?1:-1)*s*.08*fade;break
 case 'A3F':depth=q<.36?q*1.83:q<.58?.6588-(q-.36)*.85:.4718+(q-.58)*.5282/.42;break
 }
 return {depth,dx,echo}
}
