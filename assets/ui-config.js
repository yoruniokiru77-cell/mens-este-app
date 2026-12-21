'use strict';
// デザインだけを旧画面へ切り替える。認証・権限・DB接続は変更しない。
(() => {
  const query=new URLSearchParams(location.search);
  window.__SALON_REDESIGN__ = query.get('ui') !== 'legacy';
})();
