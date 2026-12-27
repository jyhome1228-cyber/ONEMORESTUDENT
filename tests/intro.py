"""Real HTML5 playback, audio opt-out, skip, playback failure and game entry on PC/mobile."""
import os, re
from playwright.sync_api import sync_playwright

URL=os.getenv('GAME_URL','http://127.0.0.1:8765/')
BROWSER=os.getenv('CHROMIUM_PATH','/usr/bin/chromium')
def wait_phase(page,phase):
    page.wait_for_function("phase=>document.querySelector('main').dataset.phase===phase",arg=phase)
def title(page):
    page.goto(URL)
    page.wait_for_selector('#splash',state='hidden')
    page.locator('#skip').click()
    page.wait_for_selector('#enter:enabled')
    wait_phase(page,'title')

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=BROWSER,args=['--disable-dev-shm-usage'])
    for mobile in (False,True):
        viewport={'width':390,'height':844} if mobile else {'width':1280,'height':720}
        errors=[]
        page=browser.new_page(viewport=viewport,is_mobile=mobile,has_touch=mobile)
        page.on('pageerror',lambda e: errors.append(str(e)))
        title(page)
        assert page.locator('#startAudio').inner_text()=='소리 끄기'
        go=page.tap if mobile else page.click
        go('#enter');wait_phase(page,'intro')
        page.wait_for_function("()=>{const v=document.querySelector('#startVideo');return v.currentTime>1&&!v.paused&&v.readyState>=2}")
        state=page.locator('#startVideo').evaluate("v=>({w:v.videoWidth,h:v.videoHeight,d:v.duration,muted:v.muted,src:v.currentSrc})")
        assert (state['w'],state['h'])==((720,1280) if mobile else (1920,1080)),state
        assert abs(state['d']-8)<.1 and not state['muted'],state
        assert page.locator('#board').is_hidden()
        for selector in ('#introSound','#introSkip'):
            b=page.locator(selector).bounding_box()
            assert b and b['x']>=0 and b['y']>=0 and b['x']+b['width']<=viewport['width']+.1 and b['y']+b['height']<=viewport['height']+.1
        page.wait_for_function("document.querySelector('#startVideo').currentTime>5.8")
        if os.getenv('QA_CAPTURE'):page.screenshot(path='/tmp/intro-'+('mobile' if mobile else 'pc')+'.png')
        page.wait_for_selector('#board[data-view="plan"]')
        assert page.locator('#startCinematic').is_hidden()
        assert page.locator('#mapAudio').inner_text()=='소리 끄기'
        assert page.locator('#startVideo').evaluate('v=>v.paused&&!v.getAttribute("src")')
        go('#wing0');page.wait_for_selector('#board[data-view="hall"]')
        go('#rooms button:visible');go('#open');wait_phase(page,'idle')
        assert not errors,errors
        page.close()
        print(('MOBILE' if mobile else 'PC')+' full video + audio state + game entry PASS',flush=True)
        page=browser.new_page(viewport=viewport,is_mobile=mobile,has_touch=mobile)
        title(page)
        go=page.tap if mobile else page.click
        go('#startAudio');assert page.locator('#startAudio').inner_text()=='소리 켜기'
        go('#enter');wait_phase(page,'intro')
        page.wait_for_function("document.querySelector('#startVideo').currentTime>.25")
        assert page.locator('#startVideo').evaluate('v=>v.muted')
        go('#introSound');assert not page.locator('#startVideo').evaluate('v=>v.muted')
        go('#introSound');assert page.locator('#startVideo').evaluate('v=>v.muted')
        go('#introSkip');page.wait_for_selector('#board[data-view="plan"]')
        assert page.locator('#mapAudio').inner_text()=='소리 켜기'
        page.close()
        print(('MOBILE' if mobile else 'PC')+' mute toggle + skip PASS',flush=True)
    page=browser.new_page(reduced_motion='reduce')
    title(page);page.click('#enter');page.wait_for_selector('#board[data-view="plan"]')
    assert page.locator('#startCinematic').is_hidden()
    page.close()
    print('Reduced motion PASS',flush=True)
    page=browser.new_page()
    page.route(re.compile(r'/assets/intro/start-.*\.(mp4|webm)(\?.*)?$'),lambda route:route.abort())
    title(page);page.click('#enter');page.wait_for_selector('#introFallback');page.click('#introSkip');page.wait_for_selector('#board[data-view="plan"]')
    assert page.locator('#startCinematic').is_hidden()
    page.close()
    print('Media failure fallback PASS',flush=True)
    browser.close()
