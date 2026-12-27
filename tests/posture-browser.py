"""Exercise all 20 deterministic practice encounters at PC and mobile sizes.
Set GAME_URL to the deployed site to use real served files instead of local HTTP.
"""
import os, sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
URL=os.getenv('GAME_URL','http://127.0.0.1:8765/')
PATTERNS=['direct','freeze','blackout','crawl','vanish']
def run(task):
    mobile,ids=task
    with sync_playwright() as p:
        options={'executable_path':os.getenv('CHROMIUM_PATH','/tmp/chromium'),'args':['--no-sandbox','--disable-dev-shm-usage']}
        if URL.startswith('https') and os.getenv('HTTPS_PROXY'):
            options['proxy']={'server':os.environ['HTTPS_PROXY']}
        b=p.chromium.launch(**options)
        t=b.new_page(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':720},has_touch=mobile,is_mobile=mobile,ignore_https_errors=True)
        t.set_default_timeout(25000)
        errors=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.add_init_script('Math.random=()=>.01')
        def phase(name):t.wait_for_function('s=>document.querySelector("main").dataset.phase===s',arg=name)
        def hold(on):
            if mobile:
                t.locator('#close').dispatch_event('pointerdown' if on else 'pointerup',{'button':0,'pointerId':17,'pointerType':'touch','isPrimary':True})
            elif on:t.keyboard.down('Space')
            else:t.keyboard.up('Space')
        for id in ids:
            pattern=PATTERNS[id%5]
            for fail in [False,True]:
                r=t.goto(URL.rstrip('/')+f'/classic.html?practice&identity={id}&pattern={pattern}',wait_until='domcontentloaded')
                assert r.status==200
                assert t.locator('script[src*="classroom.mjs?v=30c"]').count()==1
                phase('idle')
                assert t.locator('main').get_attribute('data-pair-refresh')=='01-ready'
                assert t.locator('main').get_attribute('data-ghost-refresh')=='01-eyeless'
                action=t.tap if mobile else t.click
                action('.target[aria-label="실루엣 1"]')
                if pattern in ['freeze','blackout','vanish']:phase(pattern)
                phase('rush')
                main=t.locator('main')
                assert main.get_attribute('data-ghost-identity')==str(id)
                assert main.get_attribute('data-ghost-appearance')==str(id)
                assert main.get_attribute('data-posture')
                assert main.get_attribute('data-attack')==pattern
                if not fail and id in (0,4,10,12,18):
                    t.wait_for_timeout(220)
                    t.screenshot(path=f'/tmp/phase26-{mobile}-{id}-rush.png')
                hold(True);phase('grapple')
                assert main.get_attribute('data-intrusion-identity')==str(id)
                assert main.get_attribute('data-intrusion-appearance')==str(id)
                assert main.get_attribute('data-intrusion-assets')=='ready'
                assert t.locator('#grappleHands').count()==0
                if not fail and id in (0,4,10,12,18):
                    t.wait_for_timeout(160)
                    t.screenshot(path=f'/tmp/phase26-{mobile}-{id}-grapple.png')
                if fail:
                    hold(False);phase('breach')
                    assert main.get_attribute('data-breach')
                    assert t.locator('#grappleFace').is_visible()
                    assert t.locator('#close').is_disabled()
                    phase('end')
                    assert t.locator('#result').get_attribute('data-outcome')=='caught'
                else:
                    t.wait_for_function("Number(document.querySelector('.track').getAttribute('aria-valuenow'))>=25")
                    hold(False);t.wait_for_timeout(100);hold(True)
                    phase('pause');hold(False)
                    assert '막았습니다' in t.locator('#msg').inner_text()
                assert not errors,errors
                print('PASS', 'MOBILE' if mobile else 'PC',id,pattern,'caught' if fail else 'defended',flush=True)
        b.close()
if __name__=='__main__':
    ids=list(map(int,sys.argv[1:])) or list(range(20))
    groups=[(mobile,ids[i::2]) for mobile in [False,True] for i in range(2) if ids[i::2]]
    with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(run,groups))
