'use strict';
(() => {
  const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mainPage=!!$('page-reservation');
  let active='reservation',finance='payroll';
  const titles={home:'ホーム',reservation:'予約管理','shift-calendar':'シフト表','customer-master':'顧客マスタ','therapist-profile':'セラピスト情報','master-mgmt':'マスタ管理','interview-mgmt':'面接管理','line-mgmt':'LINE管理',broadcast:'アナウンス',scout:'外注報酬','my-reservations':'予約確認','shift-submit':'シフト提出','sales-input':'売上入力','manual-view':'マニュアル',checkout:'退勤チェック',settlement:'精算'};
  function visible(button){return button&&button.style.display!=='none';}
  const header=document.createElement('header');header.id='rd-header';header.innerHTML='<a href="/" class="rd-brand"><span class="rd-logo">S</span>SALON <b>DESK</b></a><span class="rd-brand-sep"></span><div id="rd-store-slot"></div><div id="rd-preview-toolbar"><span class="rd-preview-label">FULL SYSTEM PREVIEW</span></div>';document.body.prepend(header);header.querySelector('a').href='/'+location.search;
  const badge=$('store-name-badge');if(badge)$('rd-store-slot').append(badge);
  if(window.__FULL_PREVIEW__){
    const sel=document.createElement('select');sel.setAttribute('aria-label','プレビュー店舗');sel.innerHTML=window.__previewData.stores.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');const url=new URL(location.href);const aliases={herroom:0,remens:1,premium:2,neverland:3,stella:4};const param=url.searchParams.get('store');sel.value=param&&aliases[param]!==undefined?window.__previewData.stores[aliases[param]].id:param||window.__previewData.stores[0].id;sel.addEventListener('change',()=>{url.searchParams.set('store',sel.value);url.searchParams.delete('token');location.href=url.href;});$('rd-preview-toolbar').append(sel);
    const logs=document.createElement('button');logs.className='rd-log-button';logs.textContent='送信ログ 0';logs.addEventListener('click',showEvents);$('rd-preview-toolbar').append(logs);window.addEventListener('preview-event',()=>logs.textContent='送信ログ '+window.__previewEvents.filter(e=>!e.kind.startsWith('local-')).length);
  }
  if(!mainPage)return;
  document.body.classList.add('rd-main');
  // 元HTMLではアナウンス・外注報酬がmain-app外にあるため、共通の余白内へ移す。
  for(const id of ['page-broadcast','page-scout']){const page=$(id);if(page&&!$('main-app').contains(page))$('main-app').append(page);}
  const main=$('main-app'),nav=$('nav'),side=document.createElement('aside');side.id='rd-sidebar';side.innerHTML='<div class="rd-caption">WORKSPACE</div>';header.after(side);side.append(nav);side.insertAdjacentHTML('beforeend','<div class="rd-sidebar-foot">現行の全画面を使用したデザイン統合版<br>プレビューの送信・保存は架空データのみ<br><a id="rd-role-preview" style="color:var(--accent)" href="#">セラピスト画面を確認</a></div>');
  const previewRole=$('rd-role-preview');if(previewRole&&window.__FULL_PREVIEW__){const storeSelect=header.querySelector('select');const th=window.__previewData.therapists.find(t=>t.store_id===storeSelect.value);previewRole.href='/?store='+storeSelect.value+'&token='+encodeURIComponent('preview-'+th.id);}else if(previewRole)previewRole.remove();
  if(window.__FULL_PREVIEW__&&new URL(location.href).searchParams.has('token')){const back=document.createElement('a');back.textContent='管理者へ';back.className='rd-log-button';back.href='/?store='+header.querySelector('select').value;$('rd-preview-toolbar').append(back);}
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
  const heading=document.createElement('section');heading.id='rd-page-heading';heading.innerHTML='<div class="rd-notice"><span>DESIGN INTEGRATION / 架空データで全画面を確認</span><a href="/ranking.html">ランキング</a></div><h1 class="rd-page-title" id="rd-title">予約管理</h1><div class="rd-page-caption" id="rd-caption">既存の機能・計算・入力項目を維持したプレビュー</div>';main.prepend(heading);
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
  function sync(name){active=name;const inFinance=name==='settlement';document.body.classList.toggle('rd-finance',inFinance);tabs.hidden=!inFinance;$('rd-title').textContent=titles[name]||name;$('rd-caption').textContent=inFinance?'売上・給料とLINE・回収を、ひとつの精算画面で確認':'既存の機能・入力項目を維持したデザイン統合版';document.querySelectorAll('#rd-bottom button').forEach(b=>b.classList.toggle('active',b.dataset.page===name));homeButton.classList.toggle('active',name==='home');if(inFinance)$('tab-payroll').classList.add('active');window.scrollTo({top:0});}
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
  function showMenu(){const old=$('rd-menu');if(old)old.remove();const menu=document.createElement('div');menu.id='rd-menu';const buttons=[...nav.querySelectorAll('button')].filter(b=>visible(b)&&b.id!=='tab-sales-report');menu.innerHTML='<section class="rd-panel" role="dialog" aria-modal="true" aria-label="全メニュー"><div class="rd-panel-header">全メニュー<button data-menu-close>閉じる</button></div><div class="rd-menu-grid">'+buttons.map(b=>`<button data-proxy="${b.id}">${esc(b.textContent)}</button>`).join('')+'<a href="/cash.html'+location.search+'">金庫管理</a><a href="/ranking.html">ランキング</a>'+($('rd-role-preview')?'<a href="'+esc($('rd-role-preview').href)+'">セラピスト画面を確認</a>':'')+'</div></section>';document.body.append(menu);menu.addEventListener('click',e=>{const b=e.target.closest('[data-proxy]');if(b){activateNavigation(b.dataset.proxy);menu.remove();}if(e.target===menu||e.target.closest('[data-menu-close]'))menu.remove();});menu.querySelector('button').focus();}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('rd-menu')?.remove();$('rd-events')?.remove();}});
  window.addEventListener('DOMContentLoaded',()=>{const timer=setInterval(()=>{if($('main-app').style.display!=='none'){clearInterval(timer);if(!userNavigated&&!document.body.classList.contains('therapist-mode'))window.showPage('home');}},50);setTimeout(()=>clearInterval(timer),10000);});
  function showEvents(){const old=$('rd-events');if(old)old.remove();const panel=document.createElement('div');panel.id='rd-events';const events=(window.__previewEvents||[]).filter(e=>!e.kind.startsWith('local-'));panel.innerHTML='<section class="rd-panel" role="dialog" aria-modal="true" aria-label="送信プレビュー"><div class="rd-panel-header">送信プレビュー<button data-events-close>閉じる</button></div><p style="color:#8c99aa;font-size:12px">実際のLINE・外部サイトへの送信はありません。</p>'+events.map(e=>'<div class="rd-event"><strong>'+esc(e.kind)+'</strong>'+esc(e.message)+'</div>').join('')+(!events.length?'<div class="rd-event">まだ送信操作はありません。給料画面などから送信を試せます。</div>':'')+'</section>';document.body.append(panel);panel.addEventListener('click',e=>{if(e.target===panel||e.target.closest('[data-events-close]'))panel.remove();});panel.querySelector('button').focus();}
})();

// 到着案内のルームマスタ統合（独立プレビュー内のみ）。既存の予約・案内文は維持。
(() => {
  if (!document.getElementById('room-form-card')) return;
  const fields = [
    ['building','建物・入口の説明（事前に表示）','textarea','部屋番号は書かず、建物や入口までの道順を入力'],
    ['map','地図URL（事前に表示）','url','https://...'],
    ['photos','建物・入口の写真URL（1行1枚・最大5枚）','textarea','部屋番号が写っていない写真を使用してください'],
    ['number','部屋番号（開始2分前から表示）','text','例：101号室'],
    ['entry','入室方法（開始2分前から表示）','textarea','例：インターホンを押さず、そのままお入りください']
  ];
  const section = document.createElement('section');
  section.className = 'rd-arrival-master';
  const title = document.createElement('h3'); title.textContent = 'お客様到着ページの案内'; section.append(title);
  const note = document.createElement('p'); note.textContent = '予約で選択したルームの情報を案内に使用します。プレビューでは画面内だけで保存され、再読み込みで初期化されます。'; section.append(note);
  for (const [key,label,type,placeholder] of fields) {
    const group = document.createElement('div'); group.className = 'form-group';
    const caption = document.createElement('label'); caption.htmlFor = 'rd-arrival-'+key; caption.textContent = label;
    const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
    if (type !== 'textarea') input.type = type; else input.rows = 3;
    input.id = caption.htmlFor; input.placeholder = placeholder;
    group.append(caption,input); section.append(group);
  }
  const preview = document.createElement('div'); preview.className = 'rd-arrival-preview'; section.append(preview);
  const form = document.getElementById('room-form-card');
  form.querySelector('[onclick="saveRoomMaster()"]').parentElement.before(section);
  const values = new Map();
  const keyFor = id => STORE_ID + ':' + id;
  function render() {
    preview.replaceChildren();
    const heading = document.createElement('strong'); heading.textContent = '写真の確認'; preview.append(heading);
    const urls = document.getElementById('rd-arrival-photos').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,5);
    const note = document.createElement('p'); note.textContent = urls.length ? urls.length+'枚を設定。外部画像はこのプレビューでは読み込みません。' : '写真は未設定です。'; preview.append(note);
  }
  section.addEventListener('input',render);
  const originalOpen = window.openRoomForm;
  window.openRoomForm = function(...args) {
    originalOpen.apply(this,args);
    const data = values.get(keyFor(args[0])) || {};
    for (const [key] of fields) document.getElementById('rd-arrival-'+key).value = data[key] || '';
    render();
  };
  const originalApi = window.apiGet;
  window.apiGet = async function(action,params) {
    if (action !== 'saveRoomMaster') return originalApi.apply(this,arguments);
    const data = Object.fromEntries(fields.map(([key])=>[key,document.getElementById('rd-arrival-'+key).value.trim()]));
    const urls = data.photos.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if (urls.length > 5) throw Error('写真は最大5枚まで設定できます');
    for (const raw of [data.map,...urls].filter(Boolean)) {
      let url; try { url = new URL(raw); } catch { throw Error('地図・写真には正しいhttps URLを入力してください'); }
      if (url.protocol !== 'https:') throw Error('地図・写真にはhttps URLを入力してください');
    }
    const store = STORE_ID;
    const result = await originalApi.apply(this,arguments);
    values.set(store+':'+result.id,data);
    return result;
  };
})();

// 管理者通知と備品受取通知の動作プレビュー。外部への登録・送信は行わない。
(() => {
  if (!window.__FULL_PREVIEW__) return;
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const trigger=document.createElement('button'); trigger.textContent='管理者通知'; trigger.className='btn btn-secondary btn-sm'; $('rd-preview-toolbar')?.append(trigger);
  const recipients=[]; let code=null;
  function openSettings(){
    $('rd-notify-settings')?.remove();
    const host=document.createElement('div');host.id='rd-notify-settings';host.className='rd-notify-overlay';
    host.innerHTML='<section class="rd-panel" role="dialog" aria-modal="true" aria-label="管理者通知"><div class="rd-panel-header">管理者通知<button data-close>閉じる</button></div><p>動作プレビューです。LINE登録・送信は行われません。</p><h3>LINE通知先の登録</h3><p>登録コードを発行 → 公式LINEに「通知登録 コード」を送信 → 管理者が確認して有効化します。</p><label for="rd-notify-role">通知先の役割</label><select id="rd-notify-role"><option value="primary">主担当</option><option value="backup">予備担当</option></select><button data-code class="btn btn-primary">登録コードを発行（デモ）</button><p data-code-result aria-live="polite"></p><div data-recipients></div><h3>姫予約</h3><p>即時通知・画面上部の警告・未確認時の再通知。確認済みでも承認・却下までは対応待ちです。</p><button data-hime class="btn btn-secondary">姫予約の通知を試す</button><h3>備品受取</h3><p>発注時の配達日数から到着予定日を計算。同じ部屋の出勤者に受取確認を通知します。未受取は翌日も確認対象。出勤者なし・LINE未登録は管理者へ。</p></section>';
    document.body.append(host);
    host.addEventListener('click',e=>{
      if(e.target===host||e.target.closest('[data-close]'))host.remove();
      if(e.target.closest('[data-code]')){
        const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);code='DEMO-'+bytes[0].toString(36).toUpperCase();
        host.querySelector('[data-code-result]').textContent='通知登録 '+code+'（実登録不可）';
        const button=document.createElement('button');button.className='btn btn-secondary';button.textContent='LINEからの登録申請を再現';
        button.onclick=()=>{const role=$('rd-notify-role').value;recipients.push({role,enabled:false});const row=document.createElement('p');row.textContent=(role==='primary'?'主担当':'予備担当')+'：デモ管理者（承認待ち） ';const approve=document.createElement('button');approve.textContent='確認して有効化（デモ）';approve.onclick=()=>{row.textContent=(role==='primary'?'主担当':'予備担当')+'：デモ管理者（有効）';};row.append(approve);host.querySelector('[data-recipients]').append(row);button.remove();};
        host.querySelector('[data-code-result]').append(button);
      }
      if(e.target.closest('[data-hime]')){
        $('rd-hime-alert')?.remove(); const alert=document.createElement('aside');alert.id='rd-hime-alert';alert.setAttribute('role','alert');alert.innerHTML='<strong>【デモ】姫予約の承認待ちがあります</strong><p>確認と承認は別の操作です。予約内容を確認してください。</p><button data-seen>確認した</button> <button data-open>予約を開く</button> <button data-end>デモ終了</button>';
        document.body.append(alert);host.remove();
        alert.addEventListener('click',e=>{if(e.target.closest('[data-seen]')){alert.querySelector('strong').textContent='【デモ】確認済み・承認待ち';e.target.disabled=true;}if(e.target.closest('[data-open]')){if($('page-reservation'))window.showPage('reservation');else location.href='/'+location.search;}if(e.target.closest('[data-end]'))alert.remove();});
      }
    });
  }
  trigger.onclick=openSettings;
  if($('master-panel-store')){const entry=document.createElement('button');entry.className='btn btn-secondary';entry.textContent='管理者LINE通知の設定';entry.onclick=openSettings;$('master-panel-store').prepend(entry);}
  if(!$('page-admin-orders'))return;
  const panel=document.createElement('section');panel.className='card rd-receipt-plan';panel.innerHTML='<h3>受取通知の予定</h3><p>到着予定日の同じ部屋の承認済み出勤者が通知対象です。実際のLINE送信・自動再通知は未接続です。</p><button class="btn btn-secondary" data-receipt-refresh>通知予定を更新</button><div data-receipt-list aria-live="polite"></div>';$('page-admin-orders').prepend(panel);
  function render(){
    const db=window.__previewData;const orders=db.supply_orders.filter(o=>o.store_id===STORE_ID);
    const plans=orders.map(o=>({order:o,plan:window.SalonNotificationPlan.receiptPlan(o,db.shifts,db.therapists,STORE_ID)})).filter(p=>p.plan);
    panel.querySelector('[data-receipt-list]').innerHTML=plans.map(({order:o,plan:p})=>'<article class="rd-receipt-item"><strong>'+esc(o.supply_name)+' / '+esc(o.room_name)+'</strong><p>到着予定：'+p.expected+'<br>通知先：'+(p.recipients.map(t=>esc(t.name)).join('、')||'該当者なし')+(p.needsAdmin?' ／ 管理者の確認が必要':'')+'</p><details><summary>LINE通知文を確認</summary><p>'+esc(p.message)+'</p><p>［受取完了］から既存の受取操作へ。誰か1人が完了すれば通知対象から外れます。</p></details></article>').join('')||'<p>受取通知を予定している発注はありません。</p>';
  }
  panel.querySelector('[data-receipt-refresh]').onclick=render;
  const previous=window.openStatusModal;
  window.openStatusModal=function(...args){previous.apply(this,args);const input=$('modal-delivery-days');if(!input)return;const note=document.createElement('p');note.className='rd-delivery-note';input.parentElement.after(note);const update=()=>{const days=Number(input.value);if(!Number.isInteger(days)||days<0||days>30){note.textContent='0〜30日を入力してください';return;}const day=new Date(Date.now()+9*3600000+days*86400000).toISOString().slice(0,10);note.textContent='到着予定：'+day+'。当日の「'+(args[4]||'対象ルーム')+'」出勤者へ受取確認を通知します（プレビューでは送信しません）。';};input.addEventListener('input',update);update();};
  const change=window.changeOrderStatus;
  window.changeOrderStatus=async function(...args){if(args[1]==='ordered'){const value=Number($('modal-delivery-days')?.value);if(!Number.isInteger(value)||value<0||value>30){window.showToast('配達日数は0〜30日で入力してください');return;}}await change.apply(this,args);render();};
  const received=window.markReceived;
  if(received)window.markReceived=async function(...args){await received.apply(this,args);render();};
  const load=window.loadAdminOrders;
  window.loadAdminOrders=async function(...args){await load.apply(this,args);render();};
  render();
})();
