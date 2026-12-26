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
        t.add_init_script("Math.random=()=>.01;const raf=requestAnimationFrame;window.requestAnimationFrame=f=>raf(t=>f(t*5))")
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
        import json,subprocess
        cases=json.loads(subprocess.check_output(['node','tests/floors.mjs']))
        t.emulate_media(reduced_motion="reduce")
        go('#skip')
        for j,(zone,seed,name,hint,pattern,who) in enumerate(cases):
            t.evaluate('''seed=>{let x=seed;Math.random=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)}''',seed)
            go('#enter' if not j else '#again');view('plan')
            t.evaluate("Math.random=()=>.1")
            if not j:go('#mapAudio')
            label='옥상' if zone=='ROOF' else zone
            go('#route'+('1' if zone.startswith('A') else '0')+' button:has-text("'+label+'")')
            view('hall')
            assert t.inner_text('#omen')==hint
            go('#rooms button:has-text("'+name+'")');go('#open');wait('idle')
            go('.target[aria-label="실루엣 '+str(who)+'"]');wait('rush')
            assert t.get_attribute('main','data-zone')==zone
            assert t.get_attribute('main','data-attack')==pattern
            assert t.is_enabled('#close')
            if j==9:
                if mobile:go('#close')
                else:t.keyboard.press('Space')
                wait('pause')
            else:wait('end')
            print(mobile,zone,pattern,'OK',flush=True)
        assert not errors,errors
        b.close()
if __name__=='__main__':
    for m in [False,True]:check(m)

