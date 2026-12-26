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
        def drag(selector):
            box=t.locator(selector).first.bounding_box()
            x,y=box['x']+box['width']/2,box['y']+box['height']/2
            dx=60 if x<t.viewport_size['width']/2 else -60
            if mobile:
                c=t.context.new_cdp_session(t)
                for kind,i in [('touchStart',0),('touchMove',1),('touchMove',2),('touchEnd',2)]:
                    c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x+dx*i/2,'y':y+20*i}]})
                c.detach()
            else:
                t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+dx,y+40,steps=4);t.mouse.up()
            t.wait_for_timeout(150)
            assert t.is_visible('#torch')
            assert abs(t.evaluate('parseFloat(document.querySelector("main").style.getPropertyValue("--tx"))')-100*(x+dx)/t.viewport_size['width'])<2
        tiles=set()
        t.emulate_media(reduced_motion='reduce')
        t.evaluate("Math.random=()=>.6")
        go('#enter');view('plan');snap('plan')
        go('#wing0');view('hall');snap('hall')
        drag('#rooms button')
        if mobile:go('#torch')
        else:t.keyboard.press('f')
        assert t.get_attribute('#torch','aria-pressed')=='false'
        go('#torch')
        go('#up');view('hall')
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
                tiles.add(t.get_attribute('#board','data-tile'))
                snap('tile'+str(wing)+str(i))
                assert t.locator('#rooms button').count()==2
                assert t.locator('#floors button').nth(i).is_disabled()
            print(mobile,wing,'floors OK',flush=True)
        assert len(tiles)==10
        go('#rooms button:has-text("남화장실")');wait('door');snap('door')
        go('#open');wait('idle');drag('.target');snap('idle')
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
