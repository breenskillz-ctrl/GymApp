// Emulator check: back gesture with the set editor open. node back.mjs <package> <expect: stays|closes>
import { execSync } from 'node:child_process';
const [pkg, expect] = process.argv.slice(2);
const sh = (c) => execSync(c, { encoding: 'utf8' }).trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const front = () => /(topResumedActivity|mResumedActivity).*/.exec(sh('adb shell dumpsys activity activities'))?.[0] || '';
const open = () => front().includes(pkg + '/');
sh(`adb shell am start -W -n ${pkg}/app.loadlog.MainActivity`);
let pid, ws, pages;
for (let i = 0; i < 40; i++) {
  await wait(1500);
  try {
    pid = sh(`adb shell pidof ${pkg}`);
    sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${pid}`);
    pages = await (await fetch('http://127.0.0.1:9333/json')).json();
    ws = pages.find((p) => p.url.includes('github.io'))?.webSocketDebuggerUrl;
    if (ws) break;
  } catch { /* not ready */ }
}
if (!ws) { console.log('no page', pid, JSON.stringify(pages), front()); process.exit(1); }
const s = new WebSocket(ws); await new Promise((r, j) => { s.onopen = r; s.onerror = j; });
let id = 0; const wanted = new Map();
s.onmessage = (m) => { const d = JSON.parse(m.data); wanted.get(d.id)?.(d.result); };
const ev = (expression) => new Promise((r) => { wanted.set(++id, r); s.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, userGesture: true, returnByValue: true, awaitPromise: true } })); }).then((x) => x?.result?.value);
const st = () => ev("document.body.dataset.screen + '/' + document.querySelectorAll('.modal-backdrop.open').length + (document.querySelector('#drawer.open') ? '/drawer' : '')");
let fail = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'FAIL', n, x); if (!v) fail = 1; };
// Real touch in the middle of an element
const tap = async (sel) => {
  const p = JSON.parse(await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,d:devicePixelRatio,h:innerHeight})})()`));
  const top = Number(/\[\d+,(\d+)\]/.exec(sh('adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb shell cat /sdcard/u.xml').split('android.webkit.WebView')[1] || '')?.[1] || 0);
  sh(`adb shell input tap ${Math.round(p.x * p.d)} ${Math.round(p.y * p.d + top)}`); await wait(900);
};
const back = async () => { sh('adb shell input keyevent 4'); await wait(1200); };
await wait(3000);
await ev(`(()=>{const d=new Date(),z=(n)=>String(n).padStart(2,'0');localStorage['gymapp.seenVersion']='99';localStorage['gymapp.v1']=JSON.stringify({profileSkipped:true,log:{[d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())]:{title:'',entries:[{id:'a',ex:'bench-press',sets:[{w:100,r:5,done:true,lvl:'normal'}]}]}},settings:{}});location.hash='';location.reload()})()`);
await wait(6000);
console.log('start', await st(), await ev('navigator.userAgent'));
await tap('#tabbar [data-view=log]'); ok('log open', (await st()) === 'log/0', await st());
await tap('.set-col'); ok('set editor open', (await st()) === 'log/1', await st());
// The first back may only hide the on-screen keyboard
if (/mInputShown=true/.test(sh('adb shell dumpsys input_method'))) { await back(); console.log('keyboard hidden', await st()); }
await back();
if (expect === 'closes') { ok('old APK leaves the app (the bug)', !open(), front()); process.exit(fail); }
ok('still open', open(), front()); ok('only the editor closed', (await st()) === 'log/0', await st());
await back(); ok('back to Home', open() && (await st()) === 'home/0', await st());
await tap('[data-open-drawer]'); ok('menu open', (await st()) === 'home/0/drawer', await st());
await back(); ok('menu closed', open() && (await st()) === 'home/0', await st());
await tap('#tabbar [data-view=notes]'); await tap('[data-new]'); ok('note open', (await st()) === 'notes/1', await st());
if (/mInputShown=true/.test(sh('adb shell dumpsys input_method'))) await back();
await back(); ok('note closed', open() && (await st()) === 'notes/0', await st());
await back(); await back(); await back(); ok('leaves from Home', !open(), front());
process.exit(fail);
