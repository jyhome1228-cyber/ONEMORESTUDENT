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
 t.evaluate("()=>{const rng=Math.random;Math.random=()=>document.querySelector('#intro').hidden?.38:rng()}")
 press('#start');phase('map')
 press('.cross');phase('map');press('.walk');phase('map')
 if m:press('.turn')
 press('[data-room="15"]');phase('choose')
 for i in [1,2]:
  press(f'#row button:nth-child({i})')
  phase('rush' if i==1 else 'student')
  assert t.is_visible('#stalls') and t.is_visible(f'#row button.ajar:nth-child({i})')
  if i==1:
   press();phase('warning');phase('rush');press();phase('choose')
  else:
   phase('found');press();phase('map')
 press('.cross');phase('map');press('.cross');phase('map');press('.walk');phase('map')
 assert t.is_disabled('[data-room="15"]')
 assert not errors,errors
 print('PASS',m)
