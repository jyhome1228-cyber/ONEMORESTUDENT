import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox'],**({'proxy':{'server':os.environ['HTTPS_PROXY']}} if os.getenv('LIVE') and os.getenv('HTTPS_PROXY') else {}))
 m=bool(int(os.getenv('MOBILE','0')))
 t=b.new_page(viewport=dict(width=390,height=844) if m else dict(width=1366,height=768),is_mobile=m,has_touch=m,ignore_https_errors=True)
 errors=[]
 t.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and 'Failed to load resource' not in msg.text else None)
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(os.getenv('LIVE','http://127.0.0.1:8766/'),timeout=60000)
 def press(el='#action'):
  (t.tap if m else t.click)(el)
 def phase(name):
  t.wait_for_function("n=>document.body.dataset.phase===n",arg=name,timeout=12000)
 t.wait_for_timeout(1100)
 assert t.locator('#intro a').count()==0
 t.screenshot(path=f'/tmp/in12{m}.jpg')
 for n in [10,15,20]:
  t.evaluate("n=>localStorage.setItem('oms.roll20.v1',JSON.stringify({order:Array.from({length:20},(_,i)=>i),count:n,pending:true}))",n)
  t.reload();press('#start');phase('event')
  press('.choices button')
  if n==10:
   phase('choose');assert t.locator('body').evaluate("b=>b.classList.contains('blackout')")
   continue
  t.wait_for_timeout(600)
  t.screenshot(path=f'/tmp/ev{m}{n}.jpg')
  phase('end')
  assert t.evaluate("JSON.parse(localStorage.getItem('oms.roll20.v1')).pending")
  t.reload();press('#start');phase('event');press('.choices button')
  if n==15:
   for k in range(3):press('.lit')
   phase('closed')
  else:
   for k in range(4):
    target=t.locator('.choices button:enabled').first
    (target.tap if m else target.click)()
   phase('end')
   assert '전원 귀가' in t.inner_text('h1')
   assert not t.evaluate("localStorage.getItem('oms.roll20.v1')")
 assert not errors,errors
 print('PASS',m)
