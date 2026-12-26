import os
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

def check(case):
    mobile=case
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        t=b.new_page(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":720},has_touch=mobile,is_mobile=mobile)
        t.set_default_timeout(30000)
        errors=[]
        t.on("pageerror",lambda e:errors.append(str(e)))
        t.add_init_script("Math.random=()=>.01")
        from pathlib import Path
        import mimetypes
        def serve(route):
            name=route.request.url.split('game.test/')[1].split('?')[0] or 'index.html'
            route.fulfill(path=Path(name),content_type='text/javascript' if name.endswith('.mjs') else mimetypes.guess_type(name)[0])
        t.route('https://game.test/**',serve)
        t.goto('https://game.test/')
        go=t.tap if mobile else t.click
        def wait(state):
            t.wait_for_function('s => document.querySelector("main").dataset.phase === s',arg=state)
        def snap(tag):
            if os.getenv("QA_CAPTURE"):t.screenshot(path=f"/tmp/{tag}{mobile}.png")
        def view(name):
            t.wait_for_selector(f'#board[data-view="{name}"]')
        go('#enter');view('plan');snap('plan')
        go('#wing0');view('hall');snap('hall')
        go('#up');view('travel');view('hall')
        assert '2층' in t.inner_text('#location')
        go('#down');view('hall')
        assert '1층' in t.inner_text('#location')
        for wing in (0,1):
            if wing:go('#planBack');go('#wing1');view('hall')
            for i in range(7 if not wing else 3):
                btn=t.locator('#floors button').nth(i)
                if btn.is_enabled():
                    btn.tap() if mobile else btn.click()
                    view('hall')
                assert t.locator('#rooms button').count()==2
                assert t.locator('#floors button').nth(i).is_disabled()
            print(mobile,wing,'floors OK',flush=True)
        go('#rooms button');wait('door');snap('door')
        go('#open');wait('idle');snap('idle')
        go('.target');wait('walk');snap('walk');go('#close')
        t.wait_for_function('()=>["door","map"].includes(document.querySelector("main").dataset.phase)')
        if t.get_attribute('main','data-phase')=='door':go('#back')
        view('hall')
        score=t.inner_text('#score')
        go('#planBack');go('#wing0');view('hall')
        assert t.inner_text('#score')==score
        assert not errors,errors
        print(mobile,'OK',flush=True)
        b.close()
if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=1) as pool:
        list(pool.map(check,[False,True]))
