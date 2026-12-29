from playwright.sync_api import sync_playwright
from pathlib import Path
import mimetypes,os,json
root=Path.cwd()
src=(root/'rebuild/index.html').read_text()
hook='window.__watchQA={state:()=>({paused,ready:ready23})};'+Path('tests/watch-audit.js').read_text()
src=src.replace('updateClassroomVisibility();distance6();leaks6();scene.updateMatrixWorld();render41(dt);submit23()', 'if(!window.fast||window.sampleShot){window.sampleShot=false;updateClassroomVisibility();distance6();leaks6();scene.updateMatrixWorld();render41(dt);if(!window.fast)submit23()}')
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
  t.set_default_timeout(100000)
  t.goto('http://game.test/rebuild/?chapter=2',wait_until='domcontentloaded')
  t.wait_for_function('window.__watchQA || document.querySelector("#boot33 span")?.textContent?.includes("WebGL을")')
  print('boot',mobile,errors,flush=True)
  assert t.evaluate('!!window.__watchQA'),errors
  t.wait_for_selector('#resume:visible')
  go=t.tap if mobile else t.click
  go('#resume');t.wait_for_function('window.__watchQA.state().ready')
  go('#resume');t.wait_for_function('!window.__watchQA.state().paused')

  import base64
  a=t.evaluate('()=>{window.fast=true;return audit()}')
  print(mobile,len(a),[x for x in a if x[2]!='ok'],errors,flush=True)
  assert len(a)==72 and all(row[2]=="ok" for row in a) and not errors
  for mode in ['ghost']:
   url=t.evaluate("m=>m==='east'?shot(1,10,2.1,'open'):shot(1,1,m==='ghost'?(innerWidth<500?.56:.44):2.84,m)",mode)
   Path('/tmp/w6-'+str(mobile)+'-'+mode+'.jpg').write_bytes(base64.b64decode(url.split(',')[1]))
  b.close()
