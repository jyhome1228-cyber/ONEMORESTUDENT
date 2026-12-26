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
        wait('title');assert t.locator('#cover h1').is_visible();snap('start12')
        go('#enter');view('plan');t.wait_for_timeout(600);snap('plan12')
        go('#mapAudio')
        go('#route0 button:has-text("2F")');view('hall')
        go('#rooms button:has-text("202호")');go('#open');wait('idle')
        go('.target');wait('rush')
        assert t.is_enabled('#close')
        t.wait_for_timeout(620);snap('rush12')
        wait('end');t.wait_for_timeout(480);snap('end12')
        assert 'GAME OVER' in t.inner_text('#result')
        assert t.locator('#record dd').count()==3
        go('#home');wait('title');go('#enter');view('plan')
        assert '구조 0 /' in t.inner_text('#score')
        assert not errors,errors
        print(mobile,'night OK',flush=True)
        b.close()
if __name__=='__main__':
    for mobile in [False,True]:check(mobile)
