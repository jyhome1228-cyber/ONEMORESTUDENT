"""Validate alpha cutouts, identity pairing and normal rescue on real browser.
Run against local HTTP, or set GAME_URL for the public deployment."""
import os
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
URL=os.getenv('GAME_URL','http://127.0.0.1:8765/')
def run(mobile):
 with sync_playwright() as p:
  opts={'executable_path':os.getenv('CHROMIUM_PATH','/tmp/chromium'),'args':['--no-sandbox','--disable-dev-shm-usage']}
  if URL.startswith('https') and os.getenv('HTTPS_PROXY'):opts['proxy']={'server':os.environ['HTTPS_PROXY']}
  browser=p.chromium.launch(**opts)
  page=browser.new_page(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':720},is_mobile=mobile,has_touch=mobile,ignore_https_errors=True)
  page.set_default_timeout(25000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script('Math.random=()=>.01')
  def phase(s):page.wait_for_function('s=>document.querySelector("main").dataset.phase===s',arg=s)
  for i in range(5):
   page.goto(URL.rstrip('/')+f'/classic.html?practice&identity={i}&pattern=direct',wait_until='domcontentloaded')
   phase('idle')
   assert page.locator('main').get_attribute('data-pair-refresh')=='01-ready'
   assert page.locator('main').get_attribute('data-ghost-refresh')=='01-eyeless'
   data=page.evaluate('''async i=>{
    const {installRefreshedPairs,refreshedPair01,installEyelessPairs,eyelessPair01}=await import('./src/cast.mjs?v=30b');
    const atlas=new Image();atlas.src='./assets/'+refreshedPair01.path+'.webp';await atlas.decode();
    const cast=[[],[],[]];if(!installRefreshedPairs(cast,atlas))throw Error('install');
    const normals=cast[0].map(o=>o.frame.toDataURL()),oldGhosts=cast[1].map(o=>o.frame.toDataURL());
    const ghostAtlas=new Image();ghostAtlas.src='./assets/'+eyelessPair01.path+'.webp';await ghostAtlas.decode();
    if(!installEyelessPairs(cast,ghostAtlas))throw Error('eyeless install');
    if(cast[0].some((o,i)=>o.frame.toDataURL()!==normals[i]))throw Error('normal sprites changed');
    if(cast[1].some((o,i)=>!o.eyeless||o.frame.toDataURL()===oldGhosts[i]))throw Error('ghost revision missing');
    const signatures=new Set();
    for(let row=0;row<2;row++)for(let j=0;j<5;j++){
      const o=cast[row][j],f=o.frame,{width:w,height:h}=f;
      const pixels=f.getContext('2d').getImageData(0,0,w,h).data;let opaque=0,clear=0;
      for(let k=3;k<pixels.length;k+=4){if(pixels[k]>127)opaque++;if(pixels[k]===0)clear++}
      if(o.pairSet!==1||opaque/(w*h)<.25||clear/(w*h)<.08||signatures.has(f.toDataURL()))throw Error('bad/duplicate cutout');
      signatures.add(f.toDataURL());
    }
    if(!cast[1][i].authoredPose||!cast[1][i].head)throw Error('missing authored pose');
    window.normalSeen=false;
    const {width,height}=cast[0][i].frame;
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(src,...a){
     if(src instanceof HTMLCanvasElement&&src.width===width&&src.height===height)window.normalSeen=true;
     return draw.call(this,src,...a)
    };
    return {count:signatures.size,normal:[width,height]};
   }''',i)
   assert data['count']==10
   (page.tap if mobile else page.click)('.target[aria-label="실루엣 2"]')
   phase('walk')
   page.wait_for_function('window.normalSeen')
   phase('pause')
   assert '학생 1명 구조' in page.locator('#msg').inner_text()
   assert not errors,errors
   print('PASS', 'MOBILE' if mobile else 'PC','normal',i+1,'10 unique transparent cutouts, matched normal rescue',flush=True)
  browser.close()
if __name__=='__main__':
 with ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(run,[False,True]))
