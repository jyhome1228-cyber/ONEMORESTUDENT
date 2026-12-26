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
        for block in [True,False]:
            t.evaluate("v=>{Math.random=()=>v}",{"direct":.01,"freeze":.28,"blackout":.48,"crawl":.68,"vanish":.92}[pattern])
            go(".target")
            if pattern not in ("direct","crawl"):
                wait(pattern)
                assert t.is_enabled("#close")
            wait("rush")
            assert t.get_attribute("main","data-attack")==pattern
            if block:
                if mobile: go("#close")
                else: t.keyboard.press("Space")
                wait("idle")
                t.evaluate("Math.random=()=>.1")
                go(".target")
                t.wait_for_function('document.querySelector("main").dataset.panic==="true"')
                wait("end")
                assert "1명 구조" in t.inner_text("#result")
                t.evaluate("Math.random=()=>.01")
                go("#again")
            else:
                wait("end")
                assert "모방자" in t.inner_text("#result")
        assert not errors,errors
        print(mobile,pattern,"OK",flush=True)
        b.close()
if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=1) as pool:
        list(pool.map(check,[(m,p) for p in ["crawl","vanish","freeze","blackout","direct"] for m in [False,True]]))
