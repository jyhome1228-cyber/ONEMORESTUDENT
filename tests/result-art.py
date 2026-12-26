import os
from pathlib import Path
import mimetypes
from playwright.sync_api import sync_playwright

for mobile in (False,True):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        t=b.new_page(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":720},has_touch=mobile,is_mobile=mobile)
        def serve(route):
            name=route.request.url.split('game.test/')[1].split('?')[0] or 'index.html'
            route.fulfill(path=Path(name),content_type='text/javascript' if name.endswith('.mjs') else mimetypes.guess_type(name)[0])
        t.route('https://game.test/**',serve)
        for expected in ("caught","safe"):
            t.add_init_script("Math.random=()=>.01")
            t.goto("https://game.test/?practice")
            go=t.tap if mobile else t.click
            def phase(mode):
                t.wait_for_function("s=>document.querySelector('main').dataset.phase===s",arg=mode)
            phase('idle')
            if expected=="safe":
                go('.target[aria-label="실루엣 2"]');phase('pause');phase('idle')
            go('.target[aria-label="실루엣 1"]');phase('rush')
            if expected=="safe":go('#close')
            phase('end')
            assert t.locator('#result').get_attribute('data-outcome')==expected
            assert "result.svg" in t.locator('#result h1').evaluate("e=>getComputedStyle(e).backgroundImage")
            if os.getenv("QA_CAPTURE"):
                t.wait_for_timeout(500);t.screenshot(path=f"/tmp/result-{expected}-{mobile}.png")
        print("Mobile" if mobile else "PC","both result artworks OK",flush=True)
        b.close()
