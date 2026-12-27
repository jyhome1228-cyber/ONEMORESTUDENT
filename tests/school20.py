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
 press('#start')
 count=0
 for i in range(260):
  t.wait_for_function("['event','map','choose','closed','rush','empty','found','end'].includes(document.body.dataset.phase)",timeout=30000)
  kind=t.locator('body').get_attribute('data-phase')
  if kind=='event':
   t.wait_for_function("document.body.dataset.phase!=='event'||document.querySelector('.choices button:not(:disabled)')")
   if t.locator('body').get_attribute('data-phase')!='event':continue
   btn=t.locator('.choices button:enabled').first
   if t.locator('.choices .lit').count():btn=t.locator('.choices .lit')
   instruction=btn.inner_text();print(instruction,flush=True)
   (btn.tap if m else btn.click)()
   if instruction=="손전등 켜기":t.wait_for_function("document.body.dataset.phase!=='event'")
   continue
  if kind=='end':
   if count==20 and '전원 귀가' in t.inner_text('h1'):break
   print('retry',count,flush=True)
   press('#start')
   continue
  if kind=='map':
   room=t.locator('#campus [data-room]:enabled').first
   if m and room.get_attribute('data-room') and int(room.get_attribute('data-room'))%2!=int(t.locator('.passage').get_attribute('data-look')):press('.turn')
   print('room',room.get_attribute('data-room'),flush=True)
   (room.tap if m else room.click)()
   continue
  if kind=='choose':
   options=t.locator('#row button:enabled')
   (options.first.tap if m else options.first.click)()
  else:
   if kind=='rush' and '복도 · 뒤' in t.inner_text('#place'):print('transformed',flush=True)
   if kind=='rush' and '다시' in t.inner_text('#msg'):print('ambush',flush=True)
   if kind in ['rush','found'] and t.is_visible('#campus'):
    assert t.is_visible('.portal.opened') and not t.is_visible('#stalls')
   press()
  if kind=='found':
   count+=1
   assert str(count)+' / 20' in t.inner_text('#goal')
   print(count,flush=True)
 assert count==20 and '전원 귀가' in t.inner_text('h1') and not errors,(count,errors)
 assert not t.evaluate("localStorage.getItem('oms.roll20.v1')")
 print('PASS',m,flush=True)
