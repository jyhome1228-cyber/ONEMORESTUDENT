import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox'],**({'proxy':{'server':os.environ['HTTPS_PROXY']}} if os.getenv('LIVE') and os.getenv('HTTPS_PROXY') else {}))
 m=bool(int(os.getenv('MOBILE','0')))
 t=b.new_page(viewport=dict(width=390,height=844) if m else dict(width=1366,height=768),is_mobile=m,has_touch=m,ignore_https_errors=True)
 errors=[]
 t.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'Failed to load resource' not in msg.text else None)
 t.on('pageerror',lambda e:errors.append(str(e)))
 url=os.getenv('LIVE','http://127.0.0.1:8766/');t.goto(url+('&' if '?' in url else '?')+'quick',timeout=60000)
 def press(el='#action'):
  (t.tap if m else t.click)(el)
 def phase(name):
  t.wait_for_function("n=>document.body.dataset.phase===n",arg=name,timeout=12000)
 assert t.evaluate("""async()=>{
 const {pairedAtlases,refreshedPair01,frameFrom}=await import('./src/cast.mjs?v=student20')
 let count=0
 for(const sheet of [refreshedPair01,...pairedAtlases.slice(1)]){
  const img=new Image();img.src='./assets/'+sheet.path+'.webp';await img.decode()
  for(const rect of sheet.rects.flat()){
   const {frame}=frameFrom(img,rect)
   if(frame.getContext('2d').getImageData(0,0,frame.width,frame.height).data.some((v,i)=>i%4===3&&v>128))count++
  }
 }
 return count
 }""")==40
 t.evaluate("()=>{const rng=Math.random;Math.random=()=>document.querySelector('#intro').hidden?.12:rng()}")
 press('#start');phase('closed')
 for expected in ['retry','rush','rush','retry','found']:
  press();phase('student')
  if expected=='retry':
   t.wait_for_timeout(600);press();phase('closed')
   assert t.inner_text('#action')=='다시 열기'
  elif expected=='rush':
   phase('rush');t.wait_for_timeout(350);press();phase('closed')
  else:
   phase('found');press();phase('end')
   assert t.inner_text('h1')=='전원 귀가'
 assert not errors,errors
 print('PASS 40 frames, retries, two reveals and rescue',m)
