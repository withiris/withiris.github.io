// 测试服（beta/ 文件夹）和正式版在同一个网站下，缓存是共用的：各用各的名字，更新时只清自己那一家的旧缓存
const B=true||/\/beta\/$/.test(self.registration.scope),F='rain2-',C=F+'d95671e1',V="d95671e1",mine=k=>k.startsWith(F)&&(B||!k.startsWith('yuji-beta-'));
// 装的时候：首页、manifest、小图标和首屏脚本必须都存上（有一个取不到就这次不装，旧的离线版照常用，下次再装）；
// 别的页面脚本和大图标一个一个存，哪个失败就跳过（打开那页时再取）。小岛脚本和光影文件不预存，第一次真画小岛时取到就存下（下面 fetch 里存）。
// 文件名带内容指纹的（app-/c-/isle-…js）上一版缓存里有就直接拿来用，不再下载一遍
const HASH={"./":"896f030c437f5e70f94ba29c1e019ebfe65d43acc0a59adba3689bc57e5df6a3","manifest.webmanifest":"2646845bf16c2c6d5a8b42b94594b2600b3fd6424e76611f16a3f2e0bd0421a5","icon-192.png":"19bf418d8fc82182173481992ac47b573c1282f1f887c14db669f8c93f25a065","app-W43OZLOI.js":"1a1f38a59d54c9b694d3acc614b7007ecb3685765cc60f333210f944b1c474f0","c-PHLEIAJR.js":"f9a28519ca31ac4c0823fd498fe6eaa9aa23aea37ce83d9de22c1d5c69b23a81","c-7I2NQ63A.js":"9f454cdcde24f1fd958ad61ee4bf20a2a9bcf95e5b9fcbf4b2806b936cf13127","c-EG2FS7T7.js":"ae5d071f220e3a935f9377f926bd74b9f2a1f64f23eda36f7328c6c0eefa0737","c-VKPHCGHY.js":"f2924c2b335e27dfeba662cb81eaf03650b1c2f2e957f3b49a4b4c96bcff2a6a","c-TENEKCJ6.js":"b44df16178c789a34f98e9b3a1334dcc00db2d7bed00656fc6b909cb5375b1da","c-HJ77GAWG.js":"a6962158813fc82237a11b04dedd372ca30a8bd7c4c77595880ce524cb2e6ec3","c-GXYRG5RS.js":"837c69360ac3a4e0c582b28737ac3fdf3821ced70cd0616a9da6686a1115959f","c-N7Z2WIAD.js":"7862b4c83831f12f95001e0504e34774715ca4c6f45e4f97179fef519dd8c476","c-MLC5LSVW.js":"ee2df86817f16394cce2cc6f300376e0d22da0623fa3e1abc0e3960c8606e54c","c-4EJ4HRNL.js":"34f8e9c4fb0ccb968f31838c397d162fa44843fdb099e0f74e220c9927206710","c-MZKB7EL4.js":"2609c863dbfdad9e5b53887b78ab0c33f7de6e6b8c90ea701d3b4cd955d23f97","c-3QY6UO7K.js":"27546701ab4e1ae5b8cde962c18d532cf7cd3e362635b2195be68b18c1f70319","c-GRVDTFLT.js":"d3793f5d8fdb2ac3b1737f55d748fa574cc281725b147689dac322e5e5676f45"},REQ=["./","manifest.webmanifest","icon-192.png","app-W43OZLOI.js","c-PHLEIAJR.js","c-7I2NQ63A.js","c-EG2FS7T7.js","c-VKPHCGHY.js","c-TENEKCJ6.js","c-HJ77GAWG.js","c-GXYRG5RS.js","c-N7Z2WIAD.js","c-MLC5LSVW.js","c-4EJ4HRNL.js","c-MZKB7EL4.js","c-3QY6UO7K.js","c-GRVDTFLT.js"],OPT=["icon-512.png","c-5UNC6GNR.js","c-KNWNE42B.js","c-LGFJ6VS5.js","c-GXA4OZWS.js","c-DUOWW3EK.js","c-D25QR5FZ.js","c-S4JKHFPL.js","c-ODYX6PUD.js","c-QQQYMHLS.js","c-CP5KTNPA.js","c-S72IT7H3.js","c-YMOGIYYL.js","c-AXLSLIKR.js","c-P5UYLUUP.js","c-NK3OJHAR.js","c-QASS65W2.js","c-2VPZ4SZ7.js","c-KSURMR5H.js","c-O2VCPQDW.js","c-SBGQONYY.js","c-TBEGX4LJ.js","c-BTH2GLFA.js","c-WOG4Z6BN.js","c-PQZ6CCY4.js"],
get=u=>(/^(app|c|isle)-[0-9A-Za-z]+\.js$/.test(u)?caches.match(u):Promise.resolve()).then(m=>m||fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(u);return r}));
const matches=async(u,r)=>{
 if(!r||!r.ok||r.redirected)return false;
 const bytes=await r.clone().arrayBuffer();
 const d=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(d,n=>n.toString(16).padStart(2,'0')).join('')===HASH[u]
};
async function install(){
 // 必需项全部校验成功才开始写。首页最后写，失败时保留原本已存在的可用缓存。
 const files=await Promise.all(REQ.map(async u=>{
  let r=await get(u);
  if(!await matches(u,r)){
   r=await fetch(new Request(u,{cache:'no-store'}));
   if(!await matches(u,r))throw new Error('启动文件不匹配 '+u)
  }
  return [u,r]
 }));
 const fresh=!await caches.has(C);
 const c=await caches.open(C);
 try{
  await Promise.all(files.slice(1).map(([u,r])=>c.put(u,r)));
  await c.put(...files[0])
 }catch(err){if(fresh)await caches.delete(C);throw err}
 await Promise.allSettled(OPT.map(u=>get(u).then(r=>c.put(u,r))));
 await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(install()));
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&mine(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 有网时每次都向网站核对（no-cache），不吃浏览器那 10 分钟的缓存，发布的新版下次打开就拿到；没网时才用存着的。
// 导航等网络最多 3.5 秒。新首页只能由安装完成的新版接管，不能把旧缓存的启动页换成尚未安装完成的版本。
// 只有打开页面时才拿首页兜底，别的文件（光影、图标）取不到就算取不到，不拿一页 HTML 冒充
// 正式版的缓存不接管测试服（beta/）的请求；退回缓存时只在自己这一家的缓存里找，正式版和测试服不会串。打开页面（带 ?add= 之类参数的也一样）统一存在 './' 这一个键下
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;if(!B&&/^beta\d*\//.test(u.pathname.slice(new URL(self.registration.scope).pathname.length)))return;if(u.pathname.endsWith('/gpt-status.json'))return;const nav=q.mode==='navigate';
// 文件名带内容指纹的脚本和光影文件内容永远不变：缓存里有就直接用（网慢时不卡在这里），没有才去网站取
if(/\/((app|c|isle)-[0-9A-Za-z]+\.js|bake-[\w-]+\.bin)$/.test(u.pathname)){e.respondWith(caches.open(C).then(c=>c.match(q,{ignoreSearch:true})).then(m=>m||caches.match(q,{ignoreSearch:true})).then(m=>m||fetch(q).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,cp)).catch(()=>{}))}return r})));return}
const net=()=>fetch(q.url,{cache:'no-cache',credentials:'same-origin'}).then(async r=>{
 if(nav){
  const scope=new URL(self.registration.scope).pathname;
  if(u.pathname!==scope&&u.pathname!==scope+'index.html')return r;
  if(!await matches('./',r)){
   const saved=await old();
   if(saved)return saved;
   return Response.error()
  }
 }else if(r.ok&&!r.redirected){
  const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,cp)).catch(()=>{}))
 }
 return r.redirected?new Response(r.body,{status:r.status,statusText:r.statusText,headers:r.headers}):r
});
const old=()=>caches.open(C).then(c=>(nav?c.match('./'):c.match(q,{ignoreSearch:true})));
e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done){done=true;clearTimeout(t);res(r)}};const t=nav?setTimeout(()=>old().then(m=>{if(m)fin(m)}),3500):0;
net().then(r=>{if(r.ok)return fin(r);old().then(m=>fin(m||r))},()=>old().then(m=>fin(m||Response.error())))}))});
// 网站出错（5xx、部署中 404）时用手机上存着的那份，不显示错误页（上面 r 不 ok 就退回缓存）
// 页面问这一版是哪一版（新版接手时，页面本来就是新版就不提示刷新）
self.addEventListener('message',e=>{if(e.data==='v'&&e.source)e.source.postMessage({v:V})});
// 点提醒通知：回到雨记
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
