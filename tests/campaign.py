import os,mimetypes
from pathlib import Path
from playwright.sync_api import sync_playwright
from concurrent.futures import ThreadPoolExecutor
def test(mobile):
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
  t=b.new_page(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':720},is_mobile=mobile,has_touch=mobile)
  def serve(route):
   f=Path(route.request.url.split('game.test/')[1] or 'index.html')
   route.fulfill(path=f,content_type='text/javascript' if f.suffix=='.mjs' else mimetypes.guess_type(f)[0])
  t.route('https://game.test/**',serve)
  t.add_init_script("""Math.random=()=>.01
  const raf=requestAnimationFrame
  window.requestAnimationFrame=f=>raf(t=>f(t*6))""")
  t.set_default_timeout(20000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto('https://game.test/')
  go=t.tap if mobile else t.click
  def wait(mode):t.wait_for_function('m=>document.querySelector("main").dataset.phase===m',arg=mode)
  wait('title');go('#enter');wait('map')
  def hall():t.wait_for_selector('#board[data-view="hall"]')
  def next_room():
   if t.is_visible('#wing0'):go('#wing0');hall()
   if t.is_enabled('#leave'):
    go('#planBack');go('#leave');wait('end')
    assert 'C+' in t.inner_text('#result')
    return False
   if not t.locator('#rooms button:enabled').count():
    if not t.locator('#floors .remaining').count():
     go('#planBack');go('#wing1');hall()
    if not t.locator('#rooms button:enabled').count():
     go('#floors .remaining');hall()
   go('#rooms button:enabled')
   return True
  for run in range(2):
   while True:
    mode=t.get_attribute('main','data-phase')
    if mode=='map' and not next_room():break
    if t.get_attribute('main','data-phase')=='door':
     assert not t.locator('.target').first.is_visible()
     go('#open');wait('idle')
    if not t.is_visible('.target:visible'):
     for x,y in [(.215,.62),(.81,.46)]:
      if mobile:t.touchscreen.tap(x*390,y*844)
      else:t.mouse.move(x*1280,y*720)
      t.wait_for_timeout(750)
      if t.is_visible('.target:visible') or t.get_attribute('main','data-phase')!='idle':break
     if not t.is_visible('.target:visible'):
      t.wait_for_function('()=>["idle","map"].includes(document.querySelector("main").dataset.phase)')
      continue
    print(mobile,run,t.inner_text('#count'),flush=True);go('.target:visible')
    t.wait_for_function('()=>["pause","rush"].includes(document.querySelector("main").dataset.phase)')
    if t.get_attribute('main','data-phase')=='rush':
     if run==0:
      wait('end');assert 'GAME OVER' in t.inner_text('#result');go('#again');wait('map');break
     go('#close')
    t.wait_for_function('()=>["idle","door","map"].includes(document.querySelector("main").dataset.phase)')
  go('#home');wait('title');assert not errors,errors
  print(mobile,'campaign OK',flush=True)
  b.close()
with ThreadPoolExecutor(max_workers=1) as ex:list(ex.map(test,[False,True]))
