// One scroll surface. Lesson engines retain exclusive ownership of progression and storage.
window.NGTrail = (() => {
  'use strict';
  const $=id=>document.getElementById(id), scroller=$('ngJourneyScroller'), list=$('homeSessionRows'),
    panel=$('n5MapStage'), runner=$('view-n5'), N=window.NGN5V130, K=window.NGKanaWorkshop, E=window.NGLearningEngineV103;
  const zones=['hiragana','katakana','n5'], names=['Desa Sakura','Pelabuhan Aozora','Kota Harukaze'], levels=['Hiragana','Katakana','N5 Bab 1'];
  const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let zone=0, progress=[], groups=[], source=[], anchor, req=0, running=false, observer, raf=0;
  const reduced=()=>!!(document.documentElement.classList.contains('ng-reduced-motion') || E?.getPrefs()?.reducedMotion);
  const ico=d=>`<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const lock=ico('M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3M12 14v3');
  const chest='<svg aria-hidden="true" width="44" height="37" viewBox="0 0 52 43" stroke="#793f26" stroke-width="2"><rect x="3" y="3" width="46" height="37" rx="8" fill="#e88937"/><path d="M5 14h42v10H5zM5 28h42v7H5z" fill="#a55128"/><path d="M9 4h5v35H9zM38 4h5v35h-5zM3 18h46v5H3z" fill="#ffdd60"/><rect x="20" y="15" width="12" height="13" rx="3" fill="#fff195"/><circle cx="26" cy="21" r="1.4"/></svg>';
  function describe(d,z){
    const label=d.row && (z===1?d.row.kLabel:d.row.label);
    const first=d.row && (z===1?d.row.kChars:d.row.hChars)?.[0];
    switch(d.type){
      case 'lesson':return [first||label?.[0],label,d.row.title];
      case 'graduation':return ['卒','Ujian akhir','Wisuda '+levels[z]];
      case 'review':return ['↻',d.mode==='lookalike'?'Huruf mirip':'Ulasan',d.title];
      case 'row_review':return ['↻','Ulangan '+(first||''),d.title];
      case 'unit_review':return ['★','Unit '+d.chapterNum,d.title];
      case 'chest':return [chest,d.claimed?'Diklaim':d.koban+' Koban',d.title];
      case 'checkpoint':return [d.id,d.title,d.desc];
      case 'exam':return ['試','Shiken','Ujian akhir Bab 1'];
      case 'preview':return [d.id,'Bab '+d.id,'Pratinjau N5'];
    }
  }
  function model(){
    const info=N.trailInfo();
    const n5=info.checkpoints.map(cp=>({...cp,isCurrent:cp.isCurrent&&!info.shikenUnlocked,passed:cp.completed===cp.sessions.length}));
    n5.push({type:'exam',isCurrent:info.shikenUnlocked,unlocked:info.shikenUnlocked});
    for(let i=2;i<=25;i++)n5.push({type:'preview',id:i,unlocked:false});
    const kana=zones.slice(0,2).map(s=>E.getJourneyMapModel(s));
    progress=[...kana.map(k=>[k.coreMastered,k.coreTotal,'huruf']), [info.done,info.total,'sesi']];
    return [...kana.map(k=>k.items.filter(d=>d.type!=='signpost')),n5];
  }
  function node(d,z,k){
    const [icon,title]=describe(d,z), done=d.claimed||d.passed||['mastery','completed'].includes(d.status);
    const face=done?ico('M4 13l5 5L21 6'):d.type==='chest'?chest:!d.unlocked?lock:icon;
    const state=d.isCurrent?'current':done?'done':d.unlocked?'ready':'locked';
    const stateName={current:'Pos aktif',done:'Selesai',ready:'Siap',locked:'Terkunci'}[state];
    const sideClass = (k % 2 === 1) ? 'dv-friend dv-friend-right' : 'dv-friend dv-friend-left';
    return `<button class="dv-node dv-${state}" type="button" data-pos="${k}" data-kind="${d.type}" aria-label="${safe(title)} · ${stateName}" aria-haspopup="dialog" ${d.isCurrent?'aria-current="step"':''}>
      <span class="dv-cap">${face}</span><span class="dv-label">${safe(title)}</span>
      ${d.isCurrent?`<span class="${sideClass}" aria-hidden="true"><span class="dv-call">${d.done||d.completed?'Lanjut!':'Mulai!'}</span><span class="dv-pet"></span></span>`:''}
      </button>`;
  }
  const mounted = new Set();
  let visObs;
  function mountTile(t){
    if(!t || mounted.has(t)) return;
    const sec = t.closest('[data-region]');
    if(!sec) return;
    const z = +sec.dataset.region;
    const total = sec.children.length;
    const art = t.querySelector('.dv-art');
    if(art && !art.firstChild) art.innerHTML = NGDiorama.tile(z, +t.dataset.tile, total);
    const pet = t.querySelector('.dv-pet');
    if(pet && !pet.firstChild){
      pet.innerHTML = window.NGKemonoV127?.render('koro',null,'dv'+z) || NGShiba.renderSVG(NGShiba.loadShiba(),'dv'+z);
      if(!reduced()) window.KoroMotion?.registerContainer(pet,{followPointer:false});
    }
    mounted.add(t);
  }
  function unmountTile(t){
    if(!t || !mounted.has(t)) return;
    const pet = t.querySelector('.dv-pet');
    if(pet && pet.firstChild){
      window.KoroMotion?.disposeContainer(pet);
      pet.replaceChildren();
    }
    const art = t.querySelector('.dv-art');
    if(art) art.replaceChildren();
    t.classList.remove('is-visible');
    mounted.delete(t);
  }
  function primeAround(tile){
    if(!tile) return;
    mountTile(tile);
    tile.classList.add('is-visible');
    let prev = tile.previousElementSibling, next = tile.nextElementSibling;
    for(let step=0; step<2; step++){
      if(prev){ mountTile(prev); prev = prev.previousElementSibling; }
      if(next){ mountTile(next); next = next.nextElementSibling; }
    }
  }
  function render(){
    if(!E||!K||!N){list.textContent='Modul belajar belum tersedia. Muat ulang halaman.';return}
    if(running||!document.body.classList.contains('trail-open'))return;
    close();
    const prev=scroller.scrollTop;
    observer?.disconnect(); visObs?.disconnect();
    mounted.forEach(unmountTile);
    source=model();dirty=true;
    list.classList.toggle('dv-still',!!reduced());
    list.innerHTML=NGDiorama.sprites()+source.map((items,z)=>{
      let html='';
      for(let k=0;k<items.length;k+=2){
        html+=`<div class="dv-tile" data-tile="${k/2}"><div class="dv-art" aria-hidden="true"></div>${node(items[k],z,k)}${items[k+1]?node(items[k+1],z,k+1):''}</div>`;
      }
      return `<section data-region="${z}" aria-label="${names[z]}">${html}</section>`;
    }).join('');
    groups=[...list.querySelectorAll('[data-region]')];
    scroller.scrollTop=prev;
    const tiles=[...list.querySelectorAll('.dv-tile')];
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(es=>{
        for(const en of es){
          if(!en.target.isConnected) continue;
          if(en.isIntersecting) mountTile(en.target);
          else unmountTile(en.target);
        }
      },{root:scroller,rootMargin:'1600px 0px'});
      visObs=new IntersectionObserver(es=>{
        for(const en of es){
          if(!en.target.isConnected) continue;
          if(en.isIntersecting){
            mountTile(en.target);
            en.target.classList.add('is-visible');
          } else {
            en.target.classList.remove('is-visible');
          }
        }
      },{root:scroller,rootMargin:'140px 0px'});
      tiles.forEach(t=>{ observer.observe(t); visObs.observe(t); });
      // Prime first 4 tiles immediately for zero-flash initial paint
      tiles.slice(0,4).forEach(t=>{ mountTile(t); t.classList.add('is-visible'); });
    } else {
      tiles.forEach(t=>{ mountTile(t); t.classList.add('is-visible'); });
    }
    sync();
  }
  function currentZone(){
    const y=scroller.getBoundingClientRect().top+scroller.clientHeight*.25;
    return groups[2].getBoundingClientRect().top<=y?2:groups[1].getBoundingClientRect().top<=y?1:0;
  }
  let dirty=true;
  function sync(){
    raf=0;
    if(!groups.length||!scroller.clientHeight||running)return;
    zone=currentZone();
    if($('topPageTag').textContent===names[zone] && !dirty)return;
    dirty=false;
    const [n,total,unit]=progress[zone];
    const pct=Math.round(n*100/Math.max(total,1));
    $('homeRingCaption').textContent=n+' dari '+total+' '+unit;
    $('homeRingPct').textContent=pct+'%';
    $('homeRingArc').style.strokeDashoffset=163.36*(1-pct/100);
    $('topPageTag').textContent=names[zone];
    $('topPageSub').textContent=levels[zone];
    $('mobilePageTag').textContent=names[zone];
    $('trailNav').querySelectorAll('[data-zone]').forEach((b,i)=>b.setAttribute('aria-pressed',String(zone===i)));
    if(zone<2)homeSessScript=zones[zone];
    $('trailActive').title='Pos aktif · '+names[zone];
  }
  function jump(target,smooth=true){
    if(!groups.length)return;
    close();
    const current=target==='active';
    const z=current?zone:zones.indexOf(target);
    const group=groups[z];if(!group)return;
    const el=current?(group.querySelector('.dv-current')||group.querySelector('.dv-tile:last-child .dv-node:last-of-type')):group;
    const start=scroller.scrollTop+group.getBoundingClientRect().top-scroller.getBoundingClientRect().top;
    const top=start+Math.max(0,el.getBoundingClientRect().top-group.getBoundingClientRect().top-(current?scroller.clientHeight*.34:0));
    const targetTile = el.closest?.('.dv-tile') || group.firstElementChild;
    primeAround(targetTile);
    // Skip distant scenery on inter-zone jumps. Animate only the approach.
    const delta=top-scroller.scrollTop;
    if(smooth&&!reduced()&&Math.abs(delta)>scroller.clientHeight*1.5){
      scroller.scrollTop=Math.max(0,top-Math.sign(delta)*Math.min(scroller.clientHeight*.42,290));
    }
    scroller.scrollTo({top:Math.max(0,top),behavior:smooth&&!reduced()?'smooth':'instant'});
    if(!smooth||reduced())sync();
  }
  function close(focus=false){
    req++;
    if(panel.firstChild){N?.closePortals();panel.replaceChildren()}
    if(focus)anchor?.focus({preventScroll:true});
  }
  function position(pop){
    if(!anchor?.isConnected||!pop)return;
    const a=anchor.getBoundingClientRect(),b=$('homeCenterCol').getBoundingClientRect(),box=scroller.getBoundingClientRect();
    const x=a.left-b.left+a.width/2;
    const w=pop.offsetWidth,h=pop.offsetHeight;
    const cx=Math.min(b.width-w/2-9,Math.max(w/2+9,x));
    const above=a.bottom+h+46>box.bottom&&a.top-h-18>box.top;
    const y=Math.max(box.top+5,Math.min(box.bottom-h-6,above?a.top-h-14:a.bottom+41));
    pop.style.setProperty('left',cx+'px','important');pop.style.top=(y-b.top)+'px';
    pop.classList.toggle('dv-above',above);
    pop.classList.toggle('dv-fits',pop.scrollHeight<=pop.clientHeight);
    pop.classList.toggle('dv-centered',!above&&y<a.bottom+34);
    pop.style.setProperty('--pin',x-cx+w/2+'px');
    pop.querySelector('button')?.focus({preventScroll:true});
  }
  function pop(title,sub,body,eyebrow=levels[zone]){
    panel.innerHTML=`<div class="n5-node-popover" role="dialog" aria-label="${safe(title)}">
      <span class="n5-pop-arrow"></span><button class="n5-pop-close" data-action="close" aria-label="Tutup">×</button>
      <div class="n5-pop-eyebrow">${safe(eyebrow)}</div><h3 class="n5-pop-title">${safe(title)}</h3>
      <div class="n5-pop-sub">${safe(sub)}</div>${body}</div>`;
    position(panel.firstElementChild);
  }
  const act=(key,label,secondary=false)=>`<button type="button" class="${secondary?'dv-secondary':'n5-pop-cta'}" data-action="${key}">${label}</button>`;
  let selected=null;
  function kana(d,z){
    const sc=zones[z], [,title,sub]=describe(d,z), row=d.type==='lesson';
    let desc=row?sub:d.subtitle||sub,options='';
    if(!d.unlocked){
      desc=row?E.getRowPrereqMessage(sc,d.row.id):'Selesaikan '+(d.prereqLabel||'pos sebelumnya')+' dulu.';
      if(row&&E.canTakeMasteryChallenge?.(sc,d.row.id)?.eligible)options+=act('mastery','Tantangan penguasaan');
      options+=act('active','Ke pos aktif',true);
    }else if(d.claimed){desc='Hadiah ini sudah kamu ambil.'}
    else{
      const snap=E.loadSnapshot();
      if(snap&&snap.script===sc&&snap.rowId===(d.rowId||d.row?.id)&&!snap.completed)options+=act('resume','Lanjutkan sesi');
      if(row){
        desc += ' · '+(d.done||0)+'/'+d.total+' huruf';
        options+=`<div class="dv-chars">${(z?d.row.kChars:d.row.hChars).map(ch=>'<span>'+safe(ch)+'</span>').join('')}</div>`;
      }
      options+=act('start',d.type==='chest'?'Ambil '+d.koban+' Koban':d.type.includes('review')?'Mulai ulasan':d.type==='graduation'?'Mulai ujian':d.done?'Latih lagi':'Mulai belajar');
      if(row&&['mastery','completed'].includes(d.status))options+=act('mini','Latihan huruf ini',true);
    }
    pop(d.type==='chest'?d.title:title,desc,options,levels[z]+' · Unit '+d.chapterNum);
  }
  async function academy(d){
    if(d.type==='preview')return pop('Bab '+d.id,'Materi bab ini sedang disiapkan.',act('active','Ke pos aktif'),'Pratinjau N5');
    if(d.type==='exam'&&!d.unlocked)return pop('Shiken Bab 1',`Selesaikan 19 sesi dulu. Progresmu ${N.getSummaryStats().done}/19.`,act('active','Ke pos aktif'));
    const id=req;
    pop('Harukaze','Memuat Bab 1…','');
    try{ await N.mount(runner) }
    catch(err){if(id===req)pop('Bab 1 belum termuat',err.message,act('retry','Coba lagi'));return}
    if(id!==req)return;
    panel.replaceChildren();
    if(d.type==='exam')return pop('Shiken Bab 1','19 sesi selesai. Siap untuk ujian?',act('exam','Mulai Shiken'));
    N.openCheckpointSheet(d.id);
  }
  function extras(){
    const info=N.trailInfo();
    return '<div class="dv-tools">'+(info.resume?'<button data-n5-resume="1">Lanjutkan sesi terakhir</button>':'')+
      '<button data-n5-kanji="1">Kanji</button><button data-n5-countries="1">Negara</button><button data-n5-review="1">Ulasan ('+info.dueReviews+')</button></div>';
  }
  list.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-pos]');if(!btn)return;
    const same=anchor===btn&&panel.firstChild;
    close();if(same)return;
    anchor=btn;
    const z=+btn.closest('[data-region]').dataset.region,d=source[z][btn.dataset.pos];
    selected={d,z};window.NGSfxEngineV11?.play('tap');
    if(z===2)academy(d);else kana(d,z);
  });
  panel.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.matches('[data-n5-review],[data-n5-kanji],[data-n5-countries]')){close();return}
    const key=b.dataset.action;if(!key)return;
    const {d,z}=selected, sc=zones[z];close(key==='close');
    if(key==='close')return;
    if(key==='active'){zone=z;dirty=true;return jump('active')}
    if(key==='retry')return academy(d);
    if(key==='exam')return N.openShiken();
    if(key!=='start')return K.startTrailTask(sc,key,d.rowId||d.row?.id);
    if(!d.unlocked)return;
    switch(d.type){
      case 'lesson':case 'graduation':return K.open(sc,d.row.id);
      case 'row_review':return K.startTrailTask(sc,'row_review',d.rowId);
      case 'unit_review':return K.startUnitReview(sc,d.chapterId);
      case 'review':return d.mode==='lookalike'?K.startLookalikes(sc):K.startAdaptiveReview(sc);
      case 'chest':{
        const res=E.claimChest(sc,d.id);
        if(res?.ok){window.NGSfxEngineV11?.play('celebrate');showToast('+'+res.added+' Koban');renderHome()}
        else showToast('Peti belum bisa diklaim.');
      }
    }
  });
  function enterRun(){
    close();running=true;
    document.body.classList.add('is-n5-fullscreen');
    document.documentElement.classList.add('is-n5-fullscreen');
    $('view-home').inert=true;
    runner.classList.remove('hidden','anim-in');runner.scrollTop=0;
    if(!history.state?.n5run)history.pushState({mode:'app',tab:'home',n5run:true},'','#n5-sesi');
  }
  function leave(){
    close();
    N.closePortals();
    if(!running)return;
    running=false;
    N.unmount();$('view-home').inert=false;
    runner.classList.add('hidden');runner.replaceChildren();
  }
  function returnFromRun(){
    leave();
    if(history.state?.n5run)history.back();
    else renderHome();
  }
  $('trailNav').onclick=ev=>{
    const b=ev.target.closest('button');if(b)jump(b.dataset.zone||'active');
  };
  document.addEventListener('pointerdown',ev=>{
    if(panel.firstChild&&!panel.contains(ev.target)&&!ev.target.closest('[data-pos]'))close();
  });
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&panel.firstChild)close(true)});
  scroller.addEventListener('scroll',()=>{
    if(panel.firstChild)close();
    if(!raf)raf=requestAnimationFrame(sync);
  },{passive:true});
  let unitHeight=0;
  const resize=()=>{
    const h=list.querySelector('.dv-tile')?.offsetHeight;
    if(h && unitHeight && unitHeight!==h)scroller.scrollTop=scroller.scrollTop*h/unitHeight;
    if(h)unitHeight=h;
    sync();if(panel.firstElementChild)position(panel.firstElementChild)};
  new ResizeObserver(resize).observe(scroller);
  return {render,jump,position,enterRun,leave,returnFromRun,extras};
})();
