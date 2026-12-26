import os
from pathlib import Path
import mimetypes
from playwright.sync_api import sync_playwright

for mobile in (False,True):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        t=b.new_page(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":720},has_touch=mobile,is_mobile=mobile)
        errors=[]
        t.on("pageerror",lambda e:errors.append(str(e)))
        def serve(route):
            name=route.request.url.split('game.test/')[1].split('?')[0] or 'index.html'
            route.fulfill(path=Path(name),content_type='text/javascript' if name.endswith('.mjs') else mimetypes.guess_type(name)[0])
        t.route('https://game.test/**',serve)
        t.goto('https://game.test/')
        go=t.tap if mobile else t.click
        def snap(tag):
            if os.getenv("QA_CAPTURE"):t.screenshot(path=f"/tmp/{tag}{mobile}.png")
        t.wait_for_selector('#splash')
        t.wait_for_timeout(650);snap('splash18')
        t.wait_for_selector('#splash',state='hidden')
        go('#skip')
        t.wait_for_selector('#enter:enabled')
        snap('logo18')
        t.evaluate("let x=3;Math.random=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)")
        go('#enter');t.wait_for_selector('#board[data-view="plan"]')
        go('#route0 button:has-text("B1")')
        t.wait_for_selector('#board[data-view="travel"]')
        assert '지하 1층' in t.inner_text('#arrivalFloor')
        t.wait_for_timeout(300);snap('basement18')
        t.wait_for_selector('#board[data-view="hall"]')
        go('#rooms button:has-text("기계실")');go('#open')
        t.wait_for_function('document.querySelector("main").dataset.phase==="idle"')
        assert t.locator('main').get_attribute('data-room-type')=='mechanical'
        snap('machine18')
        assert not errors,errors
        b.close()
        print("Mobile" if mobile else "PC","logo, basement and mechanical room OK",flush=True)
