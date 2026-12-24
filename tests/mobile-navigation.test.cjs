const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('assets/redesign.js','utf8');
function setup(){
 const calls=[],buttons=['home','reservation','shift-calendar','settlement','menu'].map(page=>({dataset:{page},style:{},addEventListener(type,fn){this[type]=fn;}}));
 const elements=Object.fromEntries(['tab-home','tab-reservation','tab-shift-calendar','tab-payroll'].map(id=>[id,{style:{},click(){calls.push(id);}}]));
 let interval,ready;const bottom={style:{},querySelectorAll:()=>buttons};const context=vm.createContext({$:id=>id==='main-app'?{style:{}}:elements[id],visible:b=>b.style.display!=='none',bottom,nav:{addEventListener(type,fn){this.click=fn;}},showMenu:()=>calls.push('menu'),window:{addEventListener(type,fn){ready=fn;},showPage:page=>calls.push(page)},document:{addEventListener(){},body:{classList:{contains:()=>false}}},setInterval:fn=>(interval=fn,1),clearInterval(){},setTimeout(){}});
 vm.runInContext(source.slice(source.indexOf('  let userNavigated=false;'),source.indexOf('  // Two legacy pages')),context);
 vm.runInContext(source.slice(source.indexOf("  window.addEventListener('DOMContentLoaded'"),source.lastIndexOf('})();')),context);
 return {calls,buttons,elements,context,start(){ready();interval();}};
}
test('下部の4画面は既存メニューと同じボタンを1回ずつ呼ぶ',()=>{const s=setup();s.buttons.forEach(b=>{assert.equal(b.type,'button');b.click();});assert.deepEqual(s.calls,['tab-home','tab-reservation','tab-shift-calendar','tab-payroll','menu']);});
test('ユーザーが選んだ画面は遅延した初期ホーム表示で上書きしない',()=>{const s=setup();s.buttons[1].click();s.start();assert.deepEqual(s.calls,['tab-reservation']);});
test('未操作時は従来通りホームから始める',()=>{const s=setup();s.start();assert.deepEqual(s.calls,['home']);});
test('無効・非表示のメニューを下部ナビから実行しない',()=>{const s=setup();s.elements['tab-reservation'].disabled=true;s.elements['tab-shift-calendar'].style.display='none';s.buttons[1].click();s.buttons[2].click();assert.deepEqual(s.calls,[]);});
