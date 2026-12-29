from playwright.sync_api import sync_playwright
from pathlib import Path
import mimetypes,os,json
root=Path.cwd()
src=(root/'rebuild/index.html').read_text()
hook="""window.__watchQA={state:()=>({level,x,z,started,paused,ready:ready23,won,watch:watch&&{closed:watch.closed,remaining:watch.remaining,reopened:watch.reopened,pending:watch.pending.length,targets:watch.targets.map(t=>({...t})),slots:watchSlots.map(s=>({id:s.id,x:s.x,z:s.z,zone:s.zone,slide:s.slide}))},decoys:helpers.filter(h=>h.root.visible&&!h.person.real).length,ghost:current().root.userData.phase}),go:(f,id)=>{while(level<f)syncStorey(1);while(level>f)syncStorey(-1);const s=watchSlots[id];const inward=s.x<0?1:-1;for(let d=.45;d<=2.05;d+=.15)for(const dz of [0,.3,-.3,.6,-.6]){const a=s.x+inward*d,b=s.z+dz;if(free(a,b)&&circuit(a,b)===s.zone){x=a;z=b;yaw=Math.atan2(-(s.x-x),-(s.z-z));pitch=0;return true}}return false},returnHome:()=>{while(level>1)syncStorey(-1);x=21;z=11.4;yaw=0},reopen:()=>{for(const p of watch.pending)p.due=elapsed-1},quiet:()=>{visitAfter=elapsed+999;quiet22=elapsed+999;current().dismiss()},step:(dt)=>{watchTick(dt);updateUse(dt)}};"""
src=src.replace('built33=true;showSheet();boot33.hidden=true',hook+'\nbuilt33=true;showSheet();boot33.hidden=true')
with sync_playwright() as p:
 for mobile in [False,True]:
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
  t=b.new_page(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':720},is_mobile=mobile,has_touch=mobile)
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  def serve(r):
   f=root/(r.request.url.split('game.test/')[1].split('?')[0].rstrip('/') or 'index.html')
   if f.is_dir():f=f/'index.html'
   if f==root/'rebuild/index.html':r.fulfill(body=src,content_type='text/html')
   elif f.exists():r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
   else:r.fulfill(status=404,body='')
  t.route('http://game.test/**',serve)
  t.route('https://**',lambda r:r.abort())
  t.add_init_script("Math.random=()=>.1")
  t.set_default_timeout(100000)
  t.goto('http://game.test/rebuild/?chapter=2',wait_until='domcontentloaded')
  t.wait_for_function('window.__watchQA || document.querySelector("#boot33 span")?.textContent?.includes("WebGL을")')
  print('boot',mobile,errors,flush=True)
  assert t.evaluate('!!window.__watchQA'),errors
  t.wait_for_selector('#resume:visible')
  go=t.tap if mobile else t.click
  go('#resume');t.wait_for_function('window.__watchQA.state().ready')
  go('#resume');t.wait_for_function('!window.__watchQA.state().paused')
  t.evaluate('window.__watchQA.quiet()')
  def state():return t.evaluate('window.__watchQA.state()')
  st=state();print('start',mobile,st['level'],st['watch']['remaining'],len(st['watch']['slots']),flush=True)
  assert st['level']==1 and st['watch']['remaining']==20 and st['decoys']>0
  for floor in range(1,5):
   for slot in st['watch']['slots']:
    assert t.evaluate('a=>window.__watchQA.go(a.floor,a.id)',{'floor':floor,'id':slot['id']}), (floor,slot['id'])
  first=st['watch']['targets'][0]
  assert t.evaluate('a=>window.__watchQA.go(a.floor,a.id)',first)
  t.wait_for_function('document.querySelector("#action").textContent.includes("창문 닫기")&&!document.querySelector("#action").hidden')

  if os.getenv('QA_CAPTURE'):t.screenshot(path='/tmp/watch-'+('mobile' if mobile else 'pc')+'.png')
  if mobile:t.tap('#action')
  else:t.keyboard.press('KeyE')
  t.wait_for_function('window.__watchQA.state().watch.closed===1')
  print('closed 1',mobile,flush=True)
  t.evaluate('window.__watchQA.go(2,0);window.__watchQA.reopen()')
  t.wait_for_function('window.__watchQA.state().watch.reopened===1')
  assert state()['watch']['remaining']==20
  for target in state()['watch']['targets']:
   if not t.evaluate('a=>window.__watchQA.go(a.floor,a.id)',target):raise RuntimeError('unreachable '+str(target))
   t.wait_for_function('document.querySelector("#action").textContent.includes("창문 닫기")&&!document.querySelector("#action").hidden')
   if mobile:t.tap('#action')
   else:t.keyboard.press('KeyE')
   t.wait_for_function('a=>!window.__watchQA.state().watch.targets.find(t=>t.floor===a.floor&&t.id===a.id).open',arg=target)
  assert state()['watch']['remaining']==0
  t.evaluate('window.__watchQA.returnHome()')
  t.wait_for_function('window.__watchQA.state().watch.remaining===1')
  q=next(q for q in state()['watch']['targets'] if q['open'])
  assert t.evaluate('a=>window.__watchQA.go(a.floor,a.id)',q)
  t.wait_for_function('!document.querySelector("#action").hidden && document.querySelector("#action").textContent.includes("창문 닫기")')
  if mobile:t.tap('#action')
  else:t.keyboard.press('KeyE')
  t.wait_for_function('window.__watchQA.state().watch.closed===20')
  t.evaluate('window.__watchQA.returnHome()')
  t.wait_for_function('document.querySelector("#action").textContent.includes("경비실 복귀")&&!document.querySelector("#action").hidden')
  if mobile:t.tap('#action')
  else:t.keyboard.press('KeyE')
  t.wait_for_selector('#finish[open]')
  print('finished',mobile,t.inner_text('#clearTitle'),errors,flush=True)
  assert not errors,errors
  # Chapter 1 smoke, same engine and original mission UI.
  t.goto('http://game.test/rebuild/',wait_until='domcontentloaded')
  t.wait_for_function('window.__watchQA')
  assert t.evaluate('window.__watchQA.state().level===2 && window.__watchQA.state().watch===null')
  assert t.locator('#stageMenu').is_visible()
  print('chapter1 smoke OK',mobile,flush=True)
  b.close()
