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
 for i in range(20):
  if i:t.reload(timeout=60000)
  def press(el):
   (t.tap if m else t.click)(el)
  t.wait_for_selector('#start')
  t.evaluate("""i=>{
   let k=20
   const rng=Math.random
   Math.random=()=>{if(!document.querySelector('#intro').hidden)return rng()
    const n=k--;return n===i?0:n>0?.999:0}
   window.hits=[]
   const orig=OscillatorNode.prototype.start
   OscillatorNode.prototype.start=function(...args){
    if(document.body.dataset.phase==='rush')hits.push(performance.now())
    return orig.apply(this,args)}
  }""",i)
  press('#start');press('#action')
  t.wait_for_function("document.body.dataset.phase==='rush'",timeout=12000)
  assert t.locator('#fx').get_attribute('data-id')==str(i)
  t.wait_for_timeout(680)
  assert t.evaluate('hits.length')>=2
  if os.getenv('CAPTURE_RUSH'):t.screenshot(path=f'/tmp/stride{m}-{i}.jpg')
  press('#action')
  t.wait_for_function("document.body.dataset.phase==='closed'",timeout=4500)
  assert not errors,errors
  print('PASS',m,i,flush=True)
