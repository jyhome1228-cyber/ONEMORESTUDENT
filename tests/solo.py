import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox'],**({'proxy':{'server':os.environ['HTTPS_PROXY']}} if os.getenv('LIVE') and os.getenv('HTTPS_PROXY') else {}))
 m=bool(int(os.getenv('MOBILE','0')))
 t=b.new_page(viewport=dict(width=390,height=844) if m else dict(width=1366,height=768),is_mobile=m,has_touch=m,ignore_https_errors=True)
 errors=[]
 t.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'Failed to load resource' not in msg.text else None)
 t.on('pageerror',lambda e:errors.append(str(e)))
 # Select the first, second and third primary apparition at each hotspot.
 t.add_init_script("""window.cues=[];const orig=OscillatorNode.prototype.start;
 OscillatorNode.prototype.start=function(...args){
 if(this.context.state==='running'&&!fx.hidden)cues.push(fx.dataset.id+':'+fx.dataset.frame)
 return orig.apply(this,args)}""")
 def click(name):
  el=t.get_by_role('button',name=name,exact=True)
  (el.tap if m else el.click)()
 for k in range(4):
  t.goto(os.getenv('LIVE','http://127.0.0.1:8766/'),timeout=60000)
  click('수색 시작')
  for room,spot,ids in [('교실','책상 아래',[0,5,12,15]),('복도','창문',[1,9,11,16]),('복도','교실 문',[4,7,10,17]),('현관','계단',[3,6,13,18]),('화장실','첫째 칸',[2,8,None,19]),('교실','창가',[None,None,14,None])]:
   i=ids[k]
   if i is None:continue
   click(room)
   t.evaluate("""k=>{let count=0;Math.random=()=>new Error().stack.includes('at encounter ')&&++count===2?[.1,.39,.69,.95][k]:.08}""",k)
   click(spot)
   t.wait_for_function("id=>cues.includes(id+':2')",arg=i,timeout=8000)
   t.wait_for_timeout(110)
   t.screenshot(path=f'/tmp/phase5-{m}-{i}.jpg')
   t.wait_for_function("!document.body.hasAttribute('aria-busy') && fx.hidden")
   assert not errors,errors
   print('PASS',m,i,flush=True)
