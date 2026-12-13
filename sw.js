// 测试服（beta/ 文件夹）和正式版在同一个网站下，缓存是共用的：各用各的名字，更新时只清自己那一家的旧缓存
const B=true||/\/beta\/$/.test(self.registration.scope),F='rain2-',C=F+'5d8f59b9',V="12-11 19:08 · e10fd6d · 5d8f59b9",mine=k=>k.startsWith(F)&&(B||!k.startsWith('yuji-beta-'));
// 装的时候：首页、manifest、小图标和首屏脚本必须都存上（有一个取不到就这次不装，旧的离线版照常用，下次再装）；
// 别的页面脚本和大图标一个一个存，哪个失败就跳过（打开那页时再取）。小岛脚本和光影文件不预存，第一次真画小岛时取到就存下（下面 fetch 里存）。
// 文件名带内容指纹的（app-/c-/isle-…js）上一版缓存里有就直接拿来用，不再下载一遍
const REQ=["./","manifest.webmanifest","icon-192.png","app-RXTZ7MTR.js","c-ZH3EXKZS.js","c-JVIAPLD5.js","c-FR3W4CPR.js","c-MUML52CU.js","c-FCIHJAW4.js","c-UQSBACXK.js","c-GXYRG5RS.js","c-22GOCWMO.js","c-G7EXJDKY.js","c-DSSA34PX.js","c-UBMSMACR.js","c-3QY6UO7K.js","c-IP6G3O4M.js"],OPT=["icon-512.png","c-J7ADUYYS.js","c-PBTUND25.js","c-Y7UJE63N.js","c-D2WBKGHD.js","c-4VQGTQXA.js","c-6JGXT53U.js","c-WLRQO5CM.js","c-BBCU6JDZ.js","c-3MUOP7AC.js","c-3YIVRMG7.js","c-ZMVIWRJF.js","c-PZHMN4HL.js","c-TZ2W6EPM.js","c-R2PEF7K3.js","c-IIQPOS5H.js","c-ULSFOPH6.js","c-SRKKFF7S.js","c-6SUW5UQH.js","c-SHIZFE7D.js","c-GCMZYYKM.js","c-AWMFFSPX.js","c-ECRSCIOR.js","c-GLRV25YG.js","c-I7XLUMEJ.js"],
get=u=>(/^(app|c|isle)-[0-9A-Za-z]+\.js$/.test(u)?caches.match(u):Promise.resolve()).then(m=>m||fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(u);return r}));
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(REQ.map(u=>get(u).then(r=>c.put(u,r)))).then(()=>Promise.allSettled(OPT.map(u=>get(u).then(r=>c.put(u,r)))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&mine(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 有网时每次都向网站核对（no-cache），不吃浏览器那 10 分钟的缓存，发布的新版下次打开就拿到；没网时才用存着的。
// 打开 app（导航请求）时网络 3.5 秒还没回就先用存着的那份：地铁里、信号一格时不再白屏干等；网络回来的新版照样存下，下次打开就是新的。
// 只有打开页面时才拿首页兜底，别的文件（光影、图标）取不到就算取不到，不拿一页 HTML 冒充
// 正式版的缓存不接管测试服（beta/）的请求；退回缓存时只在自己这一家的缓存里找，正式版和测试服不会串。打开页面（带 ?add= 之类参数的也一样）统一存在 './' 这一个键下
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;if(!B&&/^beta\d*\//.test(u.pathname.slice(new URL(self.registration.scope).pathname.length)))return;if(u.pathname.endsWith('/gpt-status.json'))return;const nav=q.mode==='navigate';
// 文件名带内容指纹的脚本和光影文件内容永远不变：缓存里有就直接用（网慢时不卡在这里），没有才去网站取
if(/\/((app|c|isle)-[0-9A-Za-z]+\.js|bake-[\w-]+\.bin)$/.test(u.pathname)){e.respondWith(caches.open(C).then(c=>c.match(q,{ignoreSearch:true})).then(m=>m||caches.match(q,{ignoreSearch:true})).then(m=>m||fetch(q).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,cp)).catch(()=>{}))}return r})));return}
const net=()=>fetch(q.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{if(r.ok&&!r.redirected){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(nav?'./':q,cp)).catch(()=>{}))}return r.redirected?new Response(r.body,{status:r.status,statusText:r.statusText,headers:r.headers}):r});
const old=()=>caches.open(C).then(c=>(nav?c.match('./'):c.match(q,{ignoreSearch:true})));
e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done){done=true;clearTimeout(t);res(r)}};const t=nav?setTimeout(()=>old().then(m=>{if(m)fin(m)}),3500):0;
net().then(r=>{if(r.ok)return fin(r);old().then(m=>fin(m||r))},()=>old().then(m=>fin(m||Response.error())))}))});
// 网站出错（5xx、部署中 404）时用手机上存着的那份，不显示错误页（上面 r 不 ok 就退回缓存）
// 页面问这一版是哪一版（新版接手时，页面本来就是新版就不提示刷新）
self.addEventListener('message',e=>{if(e.data==='v'&&e.source)e.source.postMessage({v:V})});
// 点提醒通知：回到雨记
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
