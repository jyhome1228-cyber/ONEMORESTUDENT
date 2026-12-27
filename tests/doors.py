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
 for j in range(3):
  press('#start')
  phase('closed')
  if j==0:
   press();phase('inspect');press();phase('closed')
  for k in range(5):
   press()
   t.wait_for_function("['rush','empty','found'].includes(document.body.dataset.phase)",timeout=16000)
   kind=t.locator('body').get_attribute('data-phase')
   if kind=='rush':
    if j==0:
     t.wait_for_timeout(1700)
     (t.touchscreen.tap if m else t.mouse.click)(t.viewport_size['width']/2,t.viewport_size['height']*.91)
     phase('end')
     assert '늦게' in t.locator('h1').inner_text()
     break
    if k==0 and j==1:
     t.wait_for_timeout(620)
    if not m and j==2:t.keyboard.press('Space')
    else:press()
    phase('closed')
   elif kind=='empty':press();phase('closed')
   else:
    press();phase('end')
    assert t.locator('h1').inner_text()=='전원 귀가'
    break
  assert not errors,errors
  print('PASS',m,j,t.locator('h1').inner_text(),flush=True)
