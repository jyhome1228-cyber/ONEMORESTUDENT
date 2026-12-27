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
 for i in range(175):
  t.wait_for_function("['search','choose','closed','rush','empty','found','end'].includes(document.body.dataset.phase)",timeout=30000)
  kind=t.locator('body').get_attribute('data-phase')
  if kind=='end':
   if count==20:break
   print('retry',count,flush=True)
   press('#start')
   continue
  if kind=='search':
   target=t.locator('#lesson .sunk') if t.locator('#lesson .sunk').count() else t.locator('#lesson button:enabled').first
   print(t.locator('#lesson').get_attribute('data-spot'),flush=True)
   (target.tap if m else target.click)()
   continue
  if kind=='choose':
   options=t.locator('#row button:enabled')
   (options.first.tap if m else options.first.click)()
  else:
   if kind=='rush' and '복도 · 뒤' in t.inner_text('#place'):print('transformed',flush=True)
   if kind=='rush' and '다시' in t.inner_text('#msg'):print('ambush',flush=True)
   press()
  if kind=='found':
   count+=1
   assert str(count)+' / 20' in t.inner_text('#goal')
   print(count,flush=True)
 assert count==20 and '전원 귀가' in t.inner_text('h1') and not errors,(count,errors)
 print('PASS',m,flush=True)
