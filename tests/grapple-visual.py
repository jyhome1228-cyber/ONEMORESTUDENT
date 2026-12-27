"""Exercise the real grapple and result flow in desktop and mobile viewports."""
import mimetypes, os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

def run(mobile):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
        t=b.new_page(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':720},has_touch=mobile,is_mobile=mobile)
        errors=[]
        t.on('pageerror',lambda err:errors.append(str(err)))
        def serve(route):
            name=route.request.url.split('game.test/')[1].split('?')[0] or 'index.html'
            if name=='src/classroom.mjs':
                # Select the newly illustrated mimic deterministically, no game logic changed.
                src=Path(name).read_text().replace('ghost=actor.look;actor.revealed=true','ghost=12;actor.revealed=true')
                route.fulfill(body=src,content_type='text/javascript')
            else:route.fulfill(path=Path(name),content_type='text/javascript' if name.endswith('.mjs') else mimetypes.guess_type(name)[0])
        t.route('https://game.test/**',serve)
        t.add_init_script('Math.random=()=>.01')
        go=t.tap if mobile else t.click
        def phase(name):t.wait_for_function('s=>document.querySelector("main").dataset.phase===s',arg=name,timeout=30000)
        def hold(on):
            if mobile:
                t.locator('#close').dispatch_event('pointerdown' if on else 'pointerup',{'button':0,'pointerId':17,'pointerType':'touch','isPrimary':True})
            elif on:t.keyboard.down('Space')
            else:t.keyboard.up('Space')
        t.goto('https://game.test/?practice')
        for fail in (False,True):
            phase('idle')
            go('.target[aria-label="실루엣 1"]')
            phase('rush');hold(True);phase('grapple')
            assert t.locator('main').get_attribute('data-intrusion-art')=='close-body'
            assert t.locator('main').get_attribute('data-intrusion-assets')=='ready'
            assert t.locator('#grappleHands').count()==0
            t.wait_for_timeout(125)
            t.screenshot(path=f'/tmp/grapple-v25-{mobile}-{fail}.png',animations='disabled')
            if fail:
                hold(False);phase('breach')
                assert t.locator('#close').is_disabled()
                assert t.locator('#grappleFace').is_visible()
                t.wait_for_timeout(115)
                t.screenshot(path=f'/tmp/braced-{mobile}.jpg')
                t.wait_for_timeout(285)
                t.screenshot(path=f'/tmp/burst-{mobile}.jpg')
                assert t.locator('#door').evaluate("e=>Number(e.style.getPropertyValue('--gap'))")>.85
                phase('end')
                assert t.locator('#result').get_attribute('data-outcome')=='caught'
                assert 'lost.webp?v=25' in t.locator('#result').evaluate("e=>getComputedStyle(e, '::before').backgroundImage")
                t.wait_for_timeout(400)
                t.screenshot(path=f'/tmp/grapple-v25-result-{mobile}.png',animations='disabled')
            else:
                t.wait_for_function("Number(document.querySelector('.track').getAttribute('aria-valuenow'))>=25")
                hold(False);t.wait_for_timeout(120);hold(True)
                phase('pause');hold(False)
                assert '막았습니다' in t.locator('#msg').inner_text()
                t.goto('https://game.test/?practice')
        assert not errors,errors
        print(f'PASS {mobile=} integrated sprite, hold/release, caught result, no browser errors',flush=True)
        b.close()

with ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(run,[False,True]))
