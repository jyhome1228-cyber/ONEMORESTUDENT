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
 t.evaluate("()=>{const rng=Math.random;Math.random=()=>document.querySelector('#intro').hidden?.4:rng()}")
 press('#start')
 phase('closed');press();phase('student');phase('rush');press()
 phase('closed');press();phase('found');press();phase('choose')
 assert t.inner_text('#goal')=='구조 1 / 20'
 t.wait_for_selector('#row canvas')
 t.screenshot(path=f'/tmp/stalls{m}.jpg')
 press('#row button:nth-child(1)');t.wait_for_function("document.querySelector('#msg').textContent.includes('오른쪽')");phase('rush');press();phase('warning')
 t.wait_for_selector('#row .burst');phase('rush');press();phase('choose')
 assert t.is_disabled('#row button:first-child')
 press('#row button:nth-child(2)');phase('found');press();phase('closed')
 assert t.inner_text('#goal')=='구조 2 / 20'
 press();phase('search');press('.handle');press('.handle');phase('rush');phase('end')
 t.reload();assert '2/20' in t.inner_text('#start')
 t.evaluate("()=>{const x=JSON.parse(localStorage.getItem('oms.roll20.v1'));x.count=19;localStorage.setItem('oms.roll20.v1',JSON.stringify(x))}")
 t.reload();press('#start');phase('choose')
 for i in range(1,4):
  press(f'#row button:nth-child({i})')
  t.wait_for_function("['rush','found','empty'].includes(document.body.dataset.phase)",timeout=12000)
  found=t.locator('body').get_attribute('data-phase')=='found'
  press()
  if found:break
  t.wait_for_function("['warning','rush','choose'].includes(document.body.dataset.phase)")
  if t.locator('body').get_attribute('data-phase')!='choose':phase('rush');press()
  phase('choose')
 phase('event')
 for _ in range(5):
  target=t.locator('.choices button:enabled').first
  (target.tap if m else target.click)()
 phase('end')
 assert '20명' in t.inner_text('#story')
 assert not t.evaluate("localStorage.getItem('oms.roll20.v1')")
 assert not errors,errors
 print('PASS campaign',m)
