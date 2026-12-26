import os
from playwright.sync_api import sync_playwright
from concurrent.futures import ThreadPoolExecutor
def test(m):
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
  t=b.new_page(viewport=dict(width=390 if m else 1280,height=844 if m else 720),has_touch=bool(m),is_mobile=bool(m))
  t.set_default_timeout(11000)
  t.on('pageerror',lambda e: print(e,flush=True))
  t.add_init_script('Math.random=()=>.01')
  t.goto('http://localhost:8765/?practice')
  def go(s): (t.tap if m else t.click)(s)
  def wait(s): t.wait_for_selector('main[data-phase="'+s+'"]')
  wait('idle')
  go('#sound');go('.target');wait('rush')
  if m: go('#close')
  else:t.keyboard.press('Space')
  wait('idle');go('.target');wait('end');print(m,t.inner_text('#result'),flush=True)
  assert '1명 구조' in t.inner_text('#result')
  go('#again');go('.target');wait('rush');wait('end');assert '모방자' in t.inner_text('#result');print(m,'caught OK',flush=True)
  b.close()
with ThreadPoolExecutor() as ex:list(ex.map(test,[0,1]))
