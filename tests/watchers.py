import os
from pathlib import Path
import mimetypes
from playwright.sync_api import sync_playwright

for mobile in (False,True):
    with sync_playwright() as p:
        b=p.chromium.launch(args=["--disable-gpu"],executable_path=os.getenv("CHROMIUM_PATH"))
        w,h=(390,844) if mobile else (1280,720)
        t=b.new_page(viewport={"width":w,"height":h},has_touch=mobile,is_mobile=mobile)
        errors=[]
        t.on("pageerror",lambda e:errors.append(str(e)))
        t.add_init_script("Math.random=()=>.01")
        def serve(route):
            name=route.request.url.split('game.test/')[1].split('?')[0] or 'index.html'
            route.fulfill(path=Path(name),content_type='text/javascript' if name.endswith('.mjs') else mimetypes.guess_type(name)[0])
        t.route('https://game.test/**',serve)
        t.goto('https://game.test/')
        go=t.tap if mobile else t.click
        t.wait_for_selector('#splash',state='hidden')
        go('#skip');go('#startAudio');go('#enter');go('#wing0')
        t.wait_for_selector('#board[data-watch="visible"]')
        initial=t.locator('#presence').is_visible()
        assert initial
        if os.getenv("QA_CAPTURE"):t.screenshot(path=f"/tmp/watcher-{mobile}.png")
        # The ghost height is clamped by the smaller viewport dimension.
        box=t.locator('#board').bounding_box()
        H=min(box['height']*.24,box['width']*.35)
        x=box['x']+box['width']*.465
        y=box['y']+box['height']*.67-H*.55
        if mobile:t.touchscreen.tap(round(x),round(y))
        else:t.mouse.move(x,y)
        t.wait_for_selector('#board[data-watch="dispelled"]')
        t.wait_for_selector('#presence',state='hidden')
        t.wait_for_function("Number(document.querySelector('#board').dataset.followSteps)>=2")
        go('#planBack')
        t.wait_for_selector('#board[data-view="plan"]')
        assert t.locator('#board').get_attribute('data-follow-steps') is None
        assert not errors,errors
        print('Mobile' if mobile else 'PC','beam dispels distant mimic, following footsteps stop on map',flush=True)
        b.close()
