import os
from playwright.sync_api import sync_playwright

def check(case):
    mobile=case
    with sync_playwright() as p:
        b=p.chromium.launch(args=["--disable-gpu","--disable-dev-shm-usage"],executable_path=os.getenv("CHROMIUM_PATH"))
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
        wait('title');snap('opening');go('#nextScene');go('#nextScene');t.wait_for_timeout(600);snap('last');go('#nextScene');snap('cover')
        go('#startAudio');go('#enter');view('plan');t.wait_for_timeout(520);snap('plan')
        go('#wing0');view('hall');snap('hall')
        go('#rooms button:has-text("102호")');go('#open');wait('idle')
        go('.target');wait('pause');wait('idle')
        assert '1/20' in t.inner_text('#count')
        go('#back');go('#up');view('hall')
        go('#rooms button:has-text("202호")');go('#open');wait('idle')
        go('.target')
        t.wait_for_function("document.querySelector('#msg').textContent.includes('아까')")
        t.wait_for_function("document.querySelector('#msg').textContent.includes('살려')")
        snap('help')
        wait('rush')
        if mobile:go('#close')
        else:t.keyboard.press('Space')
        wait('pause')
        t.wait_for_selector('#inside')
        t.wait_for_timeout(400);snap('inside')
        wait('door')
        assert t.is_hidden('#inside')
        assert '1/20' in t.inner_text('#count')
        assert not errors,errors
        print(mobile,'psychological events OK',flush=True)
        b.close()
if __name__=='__main__':
    for mobile in [True,False]:check(mobile)
