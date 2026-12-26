from playwright.sync_api import sync_playwright
from pathlib import Path
import mimetypes,os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
 for mobile in [False,True]:
  t=b.new_page(viewport=dict(width=390 if mobile else 1280,height=844 if mobile else 720),has_touch=mobile,is_mobile=mobile)
  t.set_default_timeout(12000)
  def serve(route):
   name=route.request.url.split('game.test/')[1] or 'index.html'
   route.fulfill(path=Path(name),content_type='text/javascript' if name.endswith('.mjs') else mimetypes.guess_type(name)[0])
  t.route('https://game.test/**',serve)
  t.add_init_script('if(!window.x)Math.random=()=>.01')
  t.goto('https://game.test/')
  go=t.tap if mobile else t.click
  def wait(mode):t.wait_for_function('m=>document.querySelector("main").dataset.phase===m',arg=mode)
  go('#enter')
  for i in range(20):
   t.locator('#rooms button').nth(i).click()
   wait('door')
   assert not t.locator('.target').first.is_visible()
   if len(t.locator('.target').all())==2:break
   go('#back')
  go('#sound');go('#open');wait('idle')
  print(mobile,'entry OK',flush=True)
  go('.target');wait('walk');go('#close');wait('door')
  assert not t.locator('.target').first.is_visible()
  go('#open');wait('idle');assert t.locator('.target').count()==1
  print(mobile,'reopen OK',flush=True)
  t.add_init_script('window.x=58;Math.random=()=>((window.x=Math.imul(window.x,1664525)+1013904223>>>0)/4294967296)')
  t.reload();go('#enter')
  for name in ['의무실','남화장실']:
   loc=t.locator('#rooms button').filter(has_text=name).first
   if mobile:loc.tap()
   else:loc.click()
   wait('door');go('#open');wait('idle')
   assert t.locator('.target').first.is_visible()
   print(mobile,name,'OK',flush=True)
   go('#back')
  t.close()
 b.close()
