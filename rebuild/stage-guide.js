/* Stage 01 introduction. Uses only existing game assets and does not advance gameplay. */
(() => {
  'use strict';
  const stages=[
    {image:'hall.webp',alt:'불이 꺼진 학교 복도',title:'학생이 남아 있다.',body:'본관 1~4층 어딘가에 진짜 학생 한 명이 숨어 있습니다. 복도와 교실을 직접 돌아다니며 학생을 찾으세요.',pc:[['WASD','이동'],['마우스','시점 이동'],['F','손전등']],mobile:[['왼쪽 스틱','이동'],['오른쪽 드래그','시점 이동'],['손전등','켜기 · 끄기']]},
    {image:'main-2f-classroom.webp',alt:'어두운 교실과 책상',title:'모든 학생이 사람은 아니다.',body:'교실과 화장실을 꼼꼼히 살피세요. 학생에게 다가가 어깨를 두드리면 정체를 확인할 수 있습니다. 모든 학생이 진짜는 아닙니다.',pc:[['R','학생의 어깨 두드리기'],['E','문·사물 상호작용']],mobile:[['학생 터치','또는 어깨 두드리기 버튼']]},
    {image:'door.webp',alt:'닫을 수 있는 교실문',title:'문을 닫아라.',body:'교실문과 화장실 칸 문은 직접 열고 닫을 수 있습니다. 추격당할 때는 문을 닫아 시간을 벌고, 닫힌 문을 잠가 귀신이 들어오는 것을 막으세요.',pc:[['E','문 열기 · 닫기'],['L','닫힌 문 잠금 · 해제']],mobile:[['문 열기 · 닫기','상호작용 버튼'],['잠그기','닫힌 문 잠금']]},
    {image:'lost.webp',alt:'어두운 복도에 나타난 귀신',title:'귀신에게서 살아남아라.',body:'귀신이 나타나면 시야에서 벗어나세요. 캐비닛이나 책상 아래에 숨을 수 있습니다. 달리기는 스태미너를 소모하므로 안전한 곳에서 걷거나 멈춰 회복하세요.',pc:[['Shift','이동 중 길게 눌러 달리기'],['Space','한 번 눌러 180° 회전 후 1초 자동 질주'],['E','사물함 · 책상 아래 숨기']],mobile:[['달리기','켜기 · 끄기'],['뒤돌기','한 번 눌러 180° 회전 후 1초 자동 질주'],['숨기','사물함 · 책상 버튼']]},
    {image:'main-1f-entrance.webp',alt:'학교 1층 출입구',title:'학교를 빠져나가라.',body:'구조 완료 안내가 나오면 1층으로 내려가세요. 동쪽 끝 초록 불빛을 따라 운동장 출입문을 찾아 나가면 챕터 1이 끝납니다.',pc:[['P / Esc','지도 · 일시정지']],mobile:[['일시정지','지도 확인']]}
  ];
  let sheet,root,resume,mobile=false,index=0,ready=false,menu;
  const $=id=>document.getElementById(id);
  let entryOverlay=null,entryTimer=0,entryEndTimer=0;
  const staminaCopy='달리면 체력(스태미너)이 줄어듭니다. 오래 달리면 속도가 느려지며, 걷거나 멈추면 회복됩니다.';
  function staminaGuide(){
    const box=document.createElement('div');box.className='sg-stamina';
    box.innerHTML='<span class="sg-stamina-label">체력 · 스태미너</span><div class="sg-stamina-meter" aria-hidden="true"><i></i></div><span class="sg-stamina-text">'+staminaCopy+'</span>';
    return box;
  }
  function pauseStamina(target){
    if(target&&!target.querySelector('.sg-stamina'))target.append(staminaGuide());
  }
  function cancelEntry(){
    clearTimeout(entryTimer);clearTimeout(entryEndTimer);
    entryOverlay?.remove();entryOverlay=null;
    document.body.classList.remove('omsEntering');
  }
  function beginEntry(onReveal,onFinish){
    cancelEntry();
    const overlay=document.createElement('div');overlay.id='omsEntry';overlay.setAttribute('role','status');
    overlay.innerHTML='<div class="oe-curtain" aria-hidden="true"></div><p>학교 수색 시작</p>';
    document.body.append(overlay);entryOverlay=overlay;document.body.classList.add('omsEntering');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    entryTimer=setTimeout(()=>{
      if(entryOverlay!==overlay)return;
      onReveal();
      if(entryOverlay!==overlay)return;
      overlay.classList.add('revealing');
      entryEndTimer=setTimeout(()=>{if(entryOverlay===overlay){cancelEntry();onFinish?.()}},reduced?240:1100);
    },reduced?450:1150);
  }
  const assetBase=new URL('../assets/backgrounds/',document.currentScript.src);
  const imageCache=new Map();
  function preload(i){
    if(!stages[i]||imageCache.has(i))return;
    const image=new Image();image.src=new URL(stages[i].image,assetBase).href;imageCache.set(i,image);
  }
  function opening(target,button){
    // Preload the failure artwork even when the player skips onboarding.
    preload(3);
    imageCache.get(3)?.decode().catch(()=>{});
    sheet=target;resume=button;
    sheet.classList.add('stageSelect');
    if(!menu){
      menu=document.createElement('div');menu.id='stageMenu';menu.setAttribute('aria-label','챕터 선택');
      const chapters=[
        {title:'학생 구출',description:'학교에 남은 학생을 구출하고 탈출하세요.',available:true},
        {title:'야간경비',available:true,description:'1~4층의 열린 창문을 닫으세요.'},
        {title:'지하실 정화조',description:'정화조에 갇힌 고양이를 구출하세요.'},
        {title:'저주받은 운동장',description:'운동장에서 학교를 탈출할 열쇠를 찾으세요.'}
      ];
      menu.innerHTML=chapters.map((chapter,i)=>
        '<div class="sg-stage '+(chapter.available?'sg-available':'sg-upcoming')+'"'+(chapter.available?'':' aria-disabled="true"')+'>'+
        '<span class="sg-stage-number">CHAPTER '+String(i+1).padStart(2,'0')+'</span>'+
        '<strong>'+chapter.title+'</strong>'+
        (chapter.available?'<div class="sg-stage-start"></div>':'<span class="sg-stage-notice">오픈 예정</span><span class="sg-stage-desc">'+chapter.description+'</span>')+
        '</div>'
      ).join('');
      menu.querySelectorAll('.sg-stage-start')[1].innerHTML='<a id="nightStart" href="?chapter=2">들어가기</a>';
      sheet.querySelector('.brief').insertBefore(menu,sheet.querySelector('#keys'));
    }
    resume.hidden=false;resume.textContent='들어가기';menu.querySelector('.sg-stage-start').append(resume);
    menu.hidden=false;
  }
  function build(){
    const el=document.createElement('section');
    el.id='omsStageGuide';el.hidden=true;el.setAttribute('aria-label','챕터 1 게임 방법');
    el.innerHTML='<div class="sg-top"><span>CHAPTER 01 · 학생 구출</span><span>수색 안내</span></div><div class="sg-content"><div class="sg-visual"><img class="sg-image" alt=""><span class="sg-image-label"></span></div><div class="sg-copy"><div class="sg-progress"><span class="sg-position" aria-live="polite"></span><div class="sg-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div><h2 id="sgTitle60" class="sg-title" tabindex="-1"></h2><p class="sg-body"></p><div class="sg-controls"></div></div></div><div class="sg-bottom"><button type="button" class="sg-skip">건너뛰기</button><div class="sg-actions"><button type="button" class="sg-prev">이전</button><button type="button" class="sg-next">다음</button></div></div>';
    el.querySelector('.sg-prev').onclick=()=>go(index-1,true);
    el.querySelector('.sg-next').onclick=()=>go(index+1,true);
    el.querySelector('.sg-skip').onclick=()=>go(stages.length-1,true);
    el.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'&&index>0){e.preventDefault();go(index-1,true)}
      if(e.key==='ArrowRight'&&index<stages.length-1){e.preventDefault();go(index+1,true)}
    });
    sheet.append(el);return el;
  }
  function setReady(value){
    ready=!!value;
    if(!root||root.hidden)return;
    resume.disabled=!ready;
    resume.textContent=ready?'수색 시작':'학교에 들어가는 중…';
  }
  function go(next,focus=false){
    if(!root||root.hidden)return;
    index=Math.max(0,Math.min(stages.length-1,next));
    const data=stages[index],last=index===stages.length-1;
    root.setAttribute('data-step',String(index+1));
    root.querySelector('.sg-position').textContent=(index+1)+' / '+stages.length;
    root.querySelectorAll('.sg-bars i').forEach((bar,i)=>bar.classList.toggle('active',i<=index));
    const picture=root.querySelector('.sg-image');
    picture.src=new URL(data.image,assetBase).href;picture.alt=data.alt;
    root.querySelector('.sg-image-label').textContent=['본관 복도','교실·화장실 수색','문 열기 · 잠금','추격 · 은신','1층 탈출'][index];
    root.querySelector('.sg-title').textContent=data.title;
    root.querySelector('.sg-body').textContent=data.body;
    const controls=root.querySelector('.sg-controls');controls.replaceChildren();
    const label=document.createElement('span');label.className='sg-control-title';label.textContent=mobile?'모바일 조작':'PC 조작';controls.append(label);
    for(const [key,action] of mobile?data.mobile:data.pc){
      const row=document.createElement('div'),kbd=document.createElement('kbd'),desc=document.createElement('span');row.className='sg-control-row';kbd.textContent=key;desc.textContent=action;row.append(kbd,desc);controls.append(row);
    }
    controls.append(staminaGuide());
    root.querySelector('.sg-prev').disabled=index===0;
    root.querySelector('.sg-next').hidden=last;root.querySelector('.sg-skip').hidden=last;
    resume.hidden=!last;setReady(ready);
    if(focus){sheet.scrollTop=0;root.querySelector('.sg-title').focus({preventScroll:true});}
    preload(index+1);
  }
  function show(target,touch,button){
    sheet=target;resume=button;mobile=!!touch;ready=false;index=0;
    if(!root)root=build();
    sheet.classList.add('stageGuide');sheet.setAttribute('aria-labelledby','sgTitle60');root.hidden=false;
    if(menu)menu.hidden=true;
    root.querySelector('.sg-actions').append(resume);
    go(0,true);
  }
  function close(){
    if(!root||root.hidden)return;
    root.hidden=true;resume.hidden=false;resume.disabled=false;
    sheet.querySelector('.brief').append(resume);
    sheet.classList.remove('stageGuide');sheet.setAttribute('aria-labelledby','title5');
  }
  window.OMSStageGuide=Object.freeze({opening,show,close,setReady,pauseStamina,beginEntry,cancelEntry,entryActive:()=>!!entryOverlay,active:()=>!!root&&!root.hidden});
})();
