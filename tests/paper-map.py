import os
from pathlib import Path
import mimetypes
from playwright.sync_api import sync_playwright

for mobile in (False,True):
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page=browser.new_page(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":720},has_touch=mobile,is_mobile=mobile)
        page.emulate_media(reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        def serve(route):
            path=route.request.url.split('game.test/')[1].split('?')[0] or 'index.html'
            route.fulfill(path=Path(path),content_type='text/javascript' if path.endswith('.mjs') else mimetypes.guess_type(path)[0])
        page.route("https://game.test/**",serve)
        page.goto("https://game.test/")
        go=page.tap if mobile else page.click
        go("#skip")
        assert "마지막 출석 이후, 20명의 학생이 사라졌습니다." in page.inner_text(".premise")
        assert "모든 목소리를 믿지는 마세요." in page.inner_text(".premise")
        go("#enter")
        page.wait_for_selector('#board[data-view="plan"]')
        page.wait_for_function("document.querySelector('#chart img').naturalWidth > 0")
        assert page.locator('#chart img').get_attribute('src').endswith('grounds-paper.webp')
        for wing,label in ((1,"별관 1층"),(0,"본관 1층")):
            go("#wing"+str(wing))
            page.wait_for_selector('#board[data-view="hall"]')
            assert label in page.inner_text("#location")
            go("#planBack")
            page.wait_for_selector('#board[data-view="plan"]')
        assert not errors,errors
        print("Mobile" if mobile else "PC", "map navigation and intro OK")
        browser.close()
