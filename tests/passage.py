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
        t.wait_for_selector('#splash',state='hidden');go('#skip')
        go('#enter');go('#introSkip');go('#mapAudio');go('#wing0');view('hall')
        def check_scene(kind,delay):
            t.wait_for_selector('#board[data-scare="'+kind+'"]')
            t.wait_for_timeout(delay)
            assert t.evaluate('''()=>{const c=document.querySelector('#presence');return !c.hidden && c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(v=>v)}''')
            snap(kind+'9')
        check_scene('hall',1600)
        for direction in ('up','down'):
            go('#'+direction);view('travel')
            assert t.is_hidden('#presence')
            view('hall')
        go('#rooms button');wait('door')
        assert t.is_hidden('#presence')
        go('#open');wait('idle');go('.target');wait('pause');assert '1/20' in t.inner_text('#count')
        assert not errors,errors
        print(mobile,'passage OK',flush=True)
        b.close()
if __name__=='__main__':
    for mobile in [False,True]:check(mobile)
