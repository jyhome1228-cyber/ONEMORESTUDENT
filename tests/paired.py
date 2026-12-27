"""Check both sprite atlases and actual rescue/reveal on desktop and touch screens."""
import os
from pathlib import Path
import mimetypes
from playwright.sync_api import sync_playwright

for mobile in (False, True):
    with sync_playwright() as p:
        b=p.chromium.launch(args=["--disable-gpu"],executable_path=os.getenv("CHROMIUM_PATH"))
        t=b.new_page(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":720},has_touch=mobile,is_mobile=mobile)
        errors=[]
        t.on("pageerror",lambda e:errors.append(str(e)))
        def serve(route):
            name=route.request.url.split('game.test/')[1].split('?')[0] or 'index.html'
            route.fulfill(path=Path(name),content_type='text/javascript' if name.endswith('.mjs') else mimetypes.guess_type(name)[0])
        t.route('https://game.test/**',serve)
        t.goto("https://game.test/")
        t.wait_for_selector('#splash',state='hidden')
        go=t.tap if mobile else t.click
        go('#skip')
        t.wait_for_selector('#enter:enabled')
        info=t.evaluate("""async()=>{
          const {castSheets,pairedAtlases}=await import('./src/cast.mjs')
          const load=async path=>{const im=new Image();im.src='./assets/'+path+'.webp';await im.decode();return im}
          const legacy=await Promise.all(['students5','ghosts5','faces5','students-b','ghosts-b','faces-b','students-c','ghosts-c','students-d','ghosts-d'].map(n=>load('characters/'+n)))
          const atlases=await Promise.all(pairedAtlases.map(o=>load(o.path)))
          const cast=castSheets(legacy,atlases),fallback=castSheets(legacy,[atlases[0],atlases[1],null])
          const bounds=[],signatures=[]
          for(let row=0;row<2;row++)for(let i=0;i<20;i++){
            const f=cast[row][i]
            if(!!f.paired!==(i<15))throw Error('Incorrect pairing '+row+':'+i)
            if(!!fallback[row][i].paired!==(i<10))throw Error('Incorrect fallback '+row+':'+i)
            if(i<15){
              const k=Math.floor(i/5),rect=pairedAtlases[k].rects[row][i%5]
              const [x,y,w,h]=rect
              if(x<0||y<0||x+w>atlases[k].naturalWidth||y+h>atlases[k].naturalHeight)throw Error('Crop outside atlas')
              if(f.frame.width!==w||f.frame.height!==h)throw Error('Wrong sprite size')
              const pix=f.frame.getContext('2d').getImageData(0,0,w,h).data
              let fill=0;for(let j=3;j<pix.length;j+=4)if(pix[j]>127)fill++
              if(fill/(w*h)<.20||fill/(w*h)>.95)throw Error('Missing or opaque cutout')
              const sig=f.frame.toDataURL();if(signatures.includes(sig))throw Error('Duplicate sprite')
              signatures.push(sig);bounds.push([w,h])
            }
          }
          if(cast[2].length!==15)throw Error('Missing closeup')
          window.spriteDraws=new Set()
          const original=CanvasRenderingContext2D.prototype.drawImage
          CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
            if(src instanceof HTMLCanvasElement&&src.height>=350&&src.width<300)window.spriteDraws.add(src.width+'x'+src.height)
            return original.call(this,src,...args)
          }
          return {normal:bounds[11].join('x'),ghost:bounds[25].join('x')}
        }""")
        t.evaluate("document.querySelector('#enter').addEventListener('click',()=>{let x=11;Math.random=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)},{capture:true,once:true})")
        go('#enter')
        go('#wing0')
        t.wait_for_selector('#board[data-view="hall"]')
        assert t.locator('#rooms button:has-text("교무실")').count()==1, t.inner_text('#rooms')
        go('#rooms button:has-text("교무실")');go('#open')
        def phase(name):
            t.wait_for_function("name=>document.querySelector('main').dataset.phase===name",arg=name)
        phase('idle')
        t.evaluate('window.spriteDraws.clear()')
        go('.target[aria-label="실루엣 30"]')
        phase('walk')
        t.wait_for_function('size=>window.spriteDraws.has(size)',arg=info['normal'])
        phase('pause')
        assert '1/20' in t.inner_text('#count')
        phase('idle')
        t.evaluate('window.spriteDraws.clear()')
        go('.target[aria-label="실루엣 29"]')
        phase('rush')
        t.wait_for_function('size=>window.spriteDraws.has(size)',arg=info['ghost'])
        go('#close')
        phase('pause')
        assert '1/20' in t.inner_text('#count')
        assert not errors,errors
        print('Mobile' if mobile else 'PC','15 pairs / 30 separate cutouts, fallback, new student rescue and new mimic reveal OK',flush=True)
        b.close()
