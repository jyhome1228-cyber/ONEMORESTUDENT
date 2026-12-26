import os
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

def check(case):
    mobile,pattern=case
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
        t.goto('https://game.test/?practice')
        go=t.tap if mobile else t.click
        def wait(state):
            t.wait_for_function('s => document.querySelector("main").dataset.phase === s',arg=state)
        wait("idle")
        go("#sound")
        for block in (True,False):
            wait("idle")
            t.evaluate("Math.random=()=>.01")
            go(".target")
            wait("rush")
            go("#close")
            t.wait_for_function("document.querySelector('#door').dataset.hits==='3'")
            assert t.evaluate("parseFloat(getComputedStyle(document.querySelector('#glass')).opacity)>0")
            if os.getenv("QA_CAPTURE"): t.screenshot(path=f"/tmp/glass{mobile}.png")
            t.wait_for_function("document.querySelector('#door').dataset.hits==='5'")
            wait("idle")
            t.evaluate("Math.random=()=>.88")
            go(".target")
            wait("rush")
            assert t.get_attribute("main","data-attack")=="follow"
            assert '구조 완료' in t.inner_text("#msg")
            if block:
                if mobile:go("#close")
                else:t.keyboard.press("Space")
            wait("end")
            assert '1명 구조' in t.inner_text("#result")
            assert ('모방자' in t.inner_text("#result"))!=block
            print(mobile,block,"OK",flush=True)
            if block:
                t.evaluate("Math.random=()=>.01")
                go("#again")
        assert not errors,errors
        b.close()
if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=1) as pool:
        list(pool.map(check,[(False,None),(True,None)]))
