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
        def light(x,y):
            X,Y=x*t.viewport_size['width'],y*t.viewport_size['height']
            if mobile:t.touchscreen.tap(X,Y)
            else:t.mouse.move(X,Y)
            t.wait_for_timeout(900)
        t.evaluate("Math.random=()=>.6")
        go('#enter');view('plan');snap('chart11')
        go('#wing0');view('hall');snap('hall11')
        go('#rooms button:has-text("101호")');wait('door');go('#open');wait('idle')
        snap('desk11')
        go('#torch');light(.79,.45)
        assert '사라졌습니다' not in t.inner_text('#msg')
        go('#torch');light(.79,.45)
        assert '사라졌습니다' in t.inner_text('#msg')
        assert '0/20' in t.inner_text('#count')
        light(.215,.61 if not mobile else .65)
        assert '책상 밑' in t.inner_text('#msg')
        go('#back');view('hall')
        go('#rooms button:has-text("101호")');go('#open');wait('idle')
        go('.target');wait('pause');view('hall')
        assert '구조 1 /' in t.inner_text('#score')
        go('#planBack');snap('progress11')
        go('#route0 button:has-text("2F")');view('hall')
        go('#rooms button:has-text("201호")');go('#open');wait('idle')
        snap('locker11');light(.83,.46)
        assert '사물함' in t.inner_text('#msg')
        go('.target');wait('pause');view('hall')
        assert '구조 2 /' in t.inner_text('#score')
        assert not errors,errors
        print(mobile,'discovery OK',flush=True)
        b.close()
if __name__=='__main__':
    for mobile in [False,True]:check(mobile)
