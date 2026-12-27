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
 print(t.locator('script').first.get_attribute('src'),flush=True)
 t.evaluate("""()=>{window.log=[];new MutationObserver(()=>{if(!fx.hidden)log.push([fx.dataset.id,Math.round(ghost.getBoundingClientRect().x)])}).observe(fx,{attributes:true,attributeFilter:['hidden']})}""")
 def click(label):
  el=t.get_by_role('button',name=label,exact=True)
  (el.tap if m else el.click)()
  t.wait_for_function("!document.body.hasAttribute('aria-busy') && fx.hidden")
 for j in range(3):
  click('수색 시작' if not j else '다시 수색')
  for s in ['출석부','책상 아래','복도','창문','교실 문','복도 끝','화장실','안쪽 칸','보건실','오른쪽 침대','현관','신발장']:click(s)
  dest=t.locator('#goal').inner_text().split('/')[-1].strip().split(' · ')
  for s in dest+['현관','출입구']:click(s)
  assert t.locator('h1').inner_text()=='전원 귀가' and not errors,errors
  print('PASS',m,j,dest,t.evaluate('log.splice(0)'),flush=True)
