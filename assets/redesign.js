'use strict';
if(window.__SALON_REDESIGN__ === true){
'use strict';
(() => {
  const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mainPage=!!$('page-reservation');
  let active='reservation',finance='payroll';
  const titles={home:'ホーム',reservation:'予約管理','shift-calendar':'シフト表','customer-master':'顧客マスタ','therapist-profile':'セラピスト情報','master-mgmt':'マスタ管理','interview-mgmt':'面接管理','line-mgmt':'LINE管理',broadcast:'アナウンス',scout:'外注報酬','my-reservations':'予約確認','shift-submit':'シフト提出','sales-input':'売上入力','manual-view':'マニュアル',checkout:'退勤チェック',settlement:'精算'};
  function visible(button){return button&&button.style.display!=='none';}
  const header=document.createElement('header');header.id='rd-header';header.innerHTML='<a href="/" class="rd-brand"><span class="rd-logo">S</span>SALON <b>DESK</b></a><span class="rd-brand-sep"></span><div id="rd-store-slot"></div><div id="rd-preview-toolbar"></div>';document.body.prepend(header);header.querySelector('a').href='/'+location.search;
  document.addEventListener('click',e=>{const link=e.target.closest('[data-legacy-ui]');if(link){const url=new URL(location.href);url.searchParams.set('ui','legacy');link.href=url.pathname+url.search+url.hash;}});
  const badge=$('store-name-badge');if(badge)$('rd-store-slot').append(badge);
  if(!mainPage)return;
  document.body.classList.add('rd-main');
  // 元HTMLではアナウンス・外注報酬がmain-app外にあるため、共通の余白内へ移す。
  for(const id of ['page-broadcast','page-scout']){const page=$(id);if(page&&!$('main-app').contains(page))$('main-app').append(page);}
  const main=$('main-app'),nav=$('nav'),side=document.createElement('aside');side.id='rd-sidebar';side.innerHTML='<div class="rd-caption">WORKSPACE</div>';header.after(side);side.append(nav);side.insertAdjacentHTML('beforeend','<div class="rd-sidebar-foot">SALON DESK<br><a href="?ui=legacy" data-legacy-ui>従来の画面で開く</a></div>');
  // 未提出者は必要なときだけ展開。既存の更新・通知ボタンと取得処理は維持する。
  const unsubmitted=$('cal-unsubmitted-list')?.closest('.card');
  if(unsubmitted){
    unsubmitted.id='rd-unsubmitted-panel';unsubmitted.hidden=true;unsubmitted.style.display='none';
    const toggle=document.createElement('button');toggle.type='button';toggle.className='btn btn-secondary btn-sm';toggle.textContent='翌週未提出者を表示';toggle.setAttribute('aria-controls',unsubmitted.id);toggle.setAttribute('aria-expanded','false');toggle.style.marginBottom='12px';
    unsubmitted.before(toggle);toggle.onclick=()=>{const open=toggle.getAttribute('aria-expanded')!=='true';unsubmitted.hidden=!open;unsubmitted.style.display=open?'':'none';toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'翌週未提出者を閉じる':'翌週未提出者を表示';};
  }
  const originalButtons=[...nav.querySelectorAll('button')];for(const b of originalButtons)b.textContent=b.textContent.trim().replace(/^[^\p{L}\p{N}]+/u,'');
  const homeButton=document.createElement('button');homeButton.id='tab-home';homeButton.textContent='ホーム';homeButton.onclick=()=>window.showPage('home');nav.prepend(homeButton);
  if($('tab-payroll')){$('tab-payroll').textContent='精算';$('tab-payroll').onclick=()=>window.showPage('settlement');}
  const heading=document.createElement('section');heading.id='rd-page-heading';heading.innerHTML='<div class="rd-notice"><span>SALON DESK</span><a href="/ranking.html">ランキング</a></div><h1 class="rd-page-title" id="rd-title">予約管理</h1><div class="rd-page-caption" id="rd-caption">店舗管理</div>';main.prepend(heading);
  const tabs=document.createElement('div');tabs.id='rd-settlement-tabs';tabs.hidden=true;tabs.innerHTML=[['payroll','給料・LINE送信'],['collection','回収管理'],['report','売上確認']].map(([id,label])=>`<button data-finance="${id}">${label}</button>`).join('')+'<button class="rd-cash-action" data-finance-cash>金庫</button>';heading.after(tabs);tabs.addEventListener('click',e=>{if(e.target.closest('[data-finance-cash]')){window.openCashManagement();return;}const b=e.target.closest('[data-finance]');if(b)openFinance(b.dataset.finance);});
  const home=document.createElement('div');home.className='page';home.id='page-home';tabs.after(home);
  const bottom=document.createElement('nav');bottom.id='rd-bottom';bottom.setAttribute('aria-label','管理者メニュー');bottom.innerHTML=[['home','⌂','ホーム'],['reservation','▦','予約'],['shift-calendar','▤','シフト'],['settlement','▥','精算'],['menu','☰','メニュー']].map(([id,i,label])=>`<button data-page="${id}"><span aria-hidden="true">${i}</span>${label}</button>`).join('');document.body.append(bottom);
  // iPhoneでも各ボタン自身でクリックを受け、全メニューと同じ既存ナビを使う。
  let userNavigated=false;
  function activateNavigation(id){
    const button=$(id);
    if(!button||button.disabled||!visible(button))return;
    userNavigated=true;
    button.click();
  }
  nav.addEventListener('click',()=>{userNavigated=true;},true);
  const bottomTargets={home:'tab-home',reservation:'tab-reservation','shift-calendar':'tab-shift-calendar',settlement:'tab-payroll'};
  const wireBottomNavigation=()=>{
    bottom.style.pointerEvents='auto';
    for(const button of bottom.querySelectorAll('button')){
      button.style.pointerEvents='auto';
      button.style.touchAction='manipulation';
    }
  };
  for(const button of bottom.querySelectorAll('button')){
    button.type='button';
    button.addEventListener('click',()=>{
      if(button.dataset.page==='menu')showMenu();
      else activateNavigation(bottomTargets[button.dataset.page]);
    });
  }
  window.addEventListener('pageshow',wireBottomNavigation);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wireBottomNavigation();});
  wireBottomNavigation();
  // Two legacy pages contain the same LINE IDs; use one shared live component.
  const sharedLine=$('master-panel-therapist'),linePage=$('page-line-mgmt');
  const sharedMarker=document.createComment('shared-line-master-location');
  if(sharedLine&&linePage){sharedLine.before(sharedMarker);linePage.replaceChildren();}
  function mountLine(inLinePage){if(!sharedLine||!linePage)return;if(inLinePage){linePage.append(sharedLine);sharedLine.style.display='';}else if(sharedMarker.parentNode)sharedMarker.parentNode.insertBefore(sharedLine,sharedMarker.nextSibling);}
  const legacyMasterTab=window.switchMasterTab;if(legacyMasterTab)window.switchMasterTab=function(name){mountLine(false);return legacyMasterTab(name);};
  const legacyShow=window.showPage;
  function sync(name){active=name;const inFinance=name==='settlement';document.body.classList.toggle('rd-finance',inFinance);tabs.hidden=!inFinance;$('rd-title').textContent=titles[name]||name;$('rd-caption').textContent=inFinance?'売上・給料とLINE・回収を、ひとつの精算画面で確認':'店舗管理';document.querySelectorAll('#rd-bottom button').forEach(b=>b.classList.toggle('active',b.dataset.page===name));homeButton.classList.toggle('active',name==='home');if(inFinance)$('tab-payroll').classList.add('active');window.scrollTo({top:0});}
  function openFinance(section){finance=section;if(section==='report')legacyShow('sales-report');else{legacyShow('payroll');window.switchPayrollTab(section==='collection'?'collection':'payroll');}sync('settlement');tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.finance===section));}
  window.showPage=function(name){if(name==='line-mgmt')mountLine(true);else if(name==='master-mgmt')mountLine(false);if(name==='settlement')return openFinance('payroll');if(name==='sales-report')return openFinance('report');if(name==='payroll')return openFinance('payroll');if(name==='home'){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.querySelectorAll('#nav button').forEach(p=>p.classList.remove('active'));home.classList.add('active');sync('home');void loadHome();return;}legacyShow(name);sync(name);};
  let homeRequest=0;
  async function loadHome(){
    const request=++homeRequest,store=STORE_ID;
    home.innerHTML='<div class="card">本日の出勤・予約を読み込んでいます…</div>';
    try{
      const status=window.SalonHomeStatus,now=Date.now(),cutoff=window._bizCutoffHour??3,day=status.businessDay(now,cutoff);
      const from=new Date(status.midnight(day)+cutoff*3600000).toISOString(),to=new Date(status.midnight(day)+(24+cutoff)*3600000).toISOString();
      async function all(make){const out=[];for(let offset=0;;){const {data,error}=await make().range(offset,offset+499);if(error)throw error;out.push(...(data||[]));if(!data||data.length<500)return out;offset+=data.length;}}
      const [data,shifts,reservations]=await Promise.all([
        window.apiGetCached('getInitialData',{}),
        all(()=>_sb.from('shifts').select('*').eq('store_id',store).eq('date',day).eq('status','approved').order('id')),
        all(()=>_sb.from('reservations').select('*').eq('store_id',store).gte('date',from).lt('date',to).order('id'))
      ]);
      if(request!==homeRequest||store!==STORE_ID||active!=='home')return;
      const today=status.summarize({therapists:data.therapists||[],shifts,reservations,now,cutoff});
      const shortcuts=[['reservation','＋','予約を入力'],['reservation','▦','予約一覧'],['shift-calendar','▤','シフト表'],['settlement','▥','売上・給料・回収'],['customer-master','♙','顧客マスタ'],['therapist-profile','♧','セラピスト情報'],['line-mgmt','▣','LINE管理'],['master-mgmt','⚙','マスタ管理']];
      home.innerHTML='<section class="rd-home-lead"><div><small>'+esc(day.replaceAll('-','/'))+' / 本日の営業状況</small><strong>今日の出勤 '+today.length+'人</strong></div><button class="btn btn-secondary" data-home-refresh>更新</button></section>'+
        '<section class="card rd-home-card rd-today-card"><div class="rd-today-heading"><h2>今日の出勤・予約</h2><span>最短60分コース・インターバルを考慮</span></div><div class="rd-today-columns"><span>セラピスト / 出勤</span><span>最短ご案内</span><span>本日の予約</span></div>'+
        (today.map(t=>'<article class="rd-today-row"><div class="rd-today-person"><strong>'+esc(t.name)+'</strong><small>'+t.windows.map(w=>status.format(w.start)+'–'+status.format(w.end)+(w.room?' / '+esc(w.room):'')).join('<br>')+'</small></div><div class="rd-today-available"><span class="rd-availability '+(t.status==='available'?'available':'ended')+'">'+(t.earliest!==null?'最短 '+status.format(t.earliest)+'〜':t.status==='finished'?'本日の受付終了':'空き枠なし')+'</span></div><div class="rd-today-bookings">'+(t.bookings.map(r=>'<button type="button" data-home-reservation="'+esc(r.id)+'" aria-label="'+esc(t.name)+' '+status.format(r.start)+'からの予約詳細" class="rd-reservation-chip '+(r.end*60000+status.midnight(day)<=now?'past':'')+'"><b>'+status.format(r.start)+'〜</b> '+r.duration+'分コース'+(r.pending?' <em>承認待ち</em>':'')+'</button>').join('')||'<span class="rd-no-booking">予約はありません</span>')+'</div></article>').join('')||'<div class="rd-today-empty">本日の承認済みシフトはありません。</div>')+
        '<div class="rd-today-footer"><span>キャンセル・欠勤・お休み・未承認シフトは除外。予約の追加・変更後は更新できます。</span><button data-home-page="reservation">予約管理を開く</button></div></section>'+
        '<div class="rd-home-grid"><section class="card rd-home-card"><h2>よく使う</h2><div class="rd-quick-grid">'+shortcuts.map(([id,i,label])=>'<button data-home-page="'+id+'"><span class="rd-quick-icon">'+i+'</span>'+label+'</button>').join('')+'</div></section><div><section class="card rd-home-card"><h2>精算</h2>'+[['payroll','給料・LINE送信','雑費・交通費・保証を確認して送信'],['collection','回収管理','店舗ごとの回収基準を確認'],['report','売上確認','期間別・セラピスト別・ルーム別']].map(([id,title,desc])=>'<div class="rd-home-line"><div><strong>'+title+'</strong><small>'+desc+'</small></div><button data-home-finance="'+id+'">開く</button></div>').join('')+'</section><section class="card rd-home-card"><h2>その他の業務</h2>'+[['supply.html','備品・在庫・発注'],['cash.html','金庫管理'],['ranking.html','ランキング']].map(([file,label])=>'<div class="rd-home-line"><span>'+label+'</span><button data-external="'+file+'">開く</button></div>').join('')+'</section></div></div>';
    }catch(e){if(request===homeRequest&&active==='home')home.innerHTML='<div class="card">本日の状況を取得できませんでした：'+esc(e.message)+'</div>';}
  }
  setInterval(()=>{if(active==='home'&&document.visibilityState==='visible')void loadHome();},60000);
  // 詳細は予約IDと店舗で再取得し、ホーム表示後の変更も反映する。
  let detailRequest=0;
  const detail=document.createElement('div');detail.id='rd-reservation-detail';
  detail.style.cssText='display:none;position:fixed;inset:0;z-index:20000;background:#17223880;overflow:auto;padding:24px 14px';
  document.body.append(detail);
  function closeHomeReservation(){++detailRequest;window._hideModal(detail.id);}
  detail.addEventListener('click',e=>{if(e.target===detail||e.target.closest('[data-detail-close]'))closeHomeReservation();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&detail.style.display!=='none')closeHomeReservation();});
  async function openHomeReservation(id){
    if(!id)return;
    const request=++detailRequest,store=STORE_ID;
    const shell=content=>'<div class="card" role="dialog" aria-modal="true" aria-label="予約詳細" style="max-width:520px;margin:auto;background:white;padding:22px;border-radius:12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:16px"><h2 style="font-size:18px;margin:0">予約詳細</h2><button type="button" class="btn btn-secondary btn-sm" data-detail-close>閉じる</button></div>'+content+'</div>';
    detail.innerHTML=shell('<p role="status">読み込み中…</p>');window._showModal(detail.id);detail.querySelector('button').focus();
    try{
      const {data:r,error}=await _sb.from('reservations').select('*').eq('store_id',store).eq('id',id).maybeSingle();
      if(request!==detailRequest||store!==STORE_ID)return;
      if(error)throw error;
      if(!r){detail.innerHTML=shell('<p>この予約は見つかりませんでした。</p>');return;}
      const yen=n=>'¥'+Number(n||0).toLocaleString('ja-JP');
      const rows=[['状態',r.status==='cancelled'?'キャンセル済み':r.is_hime&&!r.is_hime_approved?'姫予約・承認待ち':'予約確定'],['予約日時',_fmtDatetimeJp(r.date)],['セラピスト',r.therapist_name||'未割り当て'],['お客様',r.customer_name||'未入力'],['電話番号',r.customer_tel||'未入力'],['コース',(r.course_min||60)+'分'],['会計金額',yen(r.price)],['割引',yen(r.discount)],['指名区分',NOMINATION_LABEL[r.nomination||'free']||r.nomination||'フリー'],['メモ',r.memo||'なし']];
      detail.innerHTML=shell('<dl>'+rows.map(([label,value])=>'<div style="padding:12px 0;border-bottom:1px solid #edf0f5"><dt style="font-size:12px;color:#718099">'+esc(label)+'</dt><dd style="margin:5px 0 0;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(value)+'</dd></div>').join('')+'</dl>');
      detail.querySelector('button').focus();
    }catch(e){if(request===detailRequest&&store===STORE_ID)detail.innerHTML=shell('<p role="alert">予約詳細を取得できませんでした。閉じてもう一度タップしてください。</p>');}
  }
  home.addEventListener('click',e=>{const booking=e.target.closest('[data-home-reservation]');if(booking){void openHomeReservation(booking.dataset.homeReservation);return;}if(e.target.closest('[data-home-refresh]')){void loadHome();return;}const p=e.target.closest('[data-home-page]'),f=e.target.closest('[data-home-finance]'),x=e.target.closest('[data-external]');if(p)window.showPage(p.dataset.homePage);if(f)openFinance(f.dataset.homeFinance);if(x)location.href='/'+x.dataset.external+location.search;});
  function showMenu(){const old=$('rd-menu');if(old)old.remove();const menu=document.createElement('div');menu.id='rd-menu';const buttons=[...nav.querySelectorAll('button')].filter(b=>visible(b)&&b.id!=='tab-sales-report');menu.innerHTML='<section class="rd-panel" role="dialog" aria-modal="true" aria-label="全メニュー"><div class="rd-panel-header">全メニュー<button data-menu-close>閉じる</button></div><div class="rd-menu-grid">'+buttons.map(b=>`<button data-proxy="${b.id}">${esc(b.textContent)}</button>`).join('')+'<a href="/cash.html'+location.search+'">金庫管理</a><a href="/ranking.html">ランキング</a>'+'</div></section>';document.body.append(menu);menu.addEventListener('click',e=>{const b=e.target.closest('[data-proxy]');if(b){activateNavigation(b.dataset.proxy);menu.remove();}if(e.target===menu||e.target.closest('[data-menu-close]'))menu.remove();});menu.querySelector('button').focus();}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('rd-menu')?.remove();$('rd-events')?.remove();}});
  window.addEventListener('DOMContentLoaded',()=>{const timer=setInterval(()=>{if($('main-app').style.display!=='none'){clearInterval(timer);if(!userNavigated&&!document.body.classList.contains('therapist-mode'))window.showPage('home');}},50);setTimeout(()=>clearInterval(timer),10000);});
})();


}
