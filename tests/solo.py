import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox'],**({'proxy':{'server':os.environ['HTTPS_PROXY']}} if os.getenv('LIVE') and os.getenv('HTTPS_PROXY') else {}))
 for mobile in [False,True]:
  t=b.new_page(viewport=dict(width=390,height=844) if mobile else dict(width=1366,height=768),is_mobile=mobile,has_touch=mobile,ignore_https_errors=True)
  t.set_default_timeout(12000)
  errors=[]
  t.on('pageerror',lambda e:print(e,flush=True) or errors.append(str(e)))
  t.add_init_script("""window.cues=[];const orig=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){if(this.context.state==='running' && !fx.hidden)cues.push(fx.dataset.id+fx.dataset.frame);return orig.apply(this,args)}""")
  t.add_init_script('Math.random=()=>0.33')
  t.goto(os.getenv('LIVE','http://127.0.0.1:8766/'),timeout=60000)
  def click(label):
   el=t.get_by_role('button',name=label,exact=True)
   (el.tap if mobile else el.click)()
  click('수색 시작')
  for s in ['출석부','책상 아래','복도','창문','교실 문','복도 끝','화장실','안쪽 칸','보건실','오른쪽 침대','현관','신발장','화장실','첫째 칸','현관','출입구']:
   click(s)
   if s in ['책상 아래','창문','안쪽 칸','신발장','교실 문']:
    i=['책상 아래','창문','안쪽 칸','신발장','교실 문'].index(s)
    t.wait_for_function("document.querySelector('#fx').dataset.frame==='2' && !document.querySelector('#fx').hidden && document.querySelector('#fx').dataset.id==='"+str(i)+"'")
    assert all(str(i)+str(j) in t.evaluate('cues') for j in [2]),t.evaluate('cues')
    if i==4:t.screenshot(path=f'/tmp/check{mobile}.png')
    t.wait_for_selector('#fx',state='hidden')
  assert t.locator('h1').inner_text()=='전원 귀가' and not errors,errors
  click('다시 수색');click('소리 켜짐');assert '출석부' in t.locator('#goal').inner_text()
  print('PASS',mobile,flush=True)
  t.close()
