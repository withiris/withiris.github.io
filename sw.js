// 测试服（beta/ 文件夹）和正式版在同一个网站下，缓存是共用的：各用各的名字，更新时只清自己那一家的旧缓存
const B=true||/\/beta\/$/.test(self.registration.scope),F='rain2-',C=F+'91fc1a18',V="12-24 16:25 · 2c999ca · 91fc1a18",mine=k=>k.startsWith(F)&&(B||!k.startsWith('yuji-beta-'));
// 装的时候：首页、manifest、小图标和首屏脚本必须都存上（有一个取不到就这次不装，旧的离线版照常用，下次再装）；
// 别的页面脚本和大图标一个一个存，哪个失败就跳过（打开那页时再取）。小岛脚本和光影文件不预存，第一次真画小岛时取到就存下（下面 fetch 里存）。
// 文件名带内容指纹的（app-/c-/isle-…js）上一版缓存里有就直接拿来用，不再下载一遍
const HASH={"./":"2f4660e034bb79f39049f6ad7dd92b84b435201d982630e6a4a3e1e8fd1997c3","manifest.webmanifest":"2646845bf16c2c6d5a8b42b94594b2600b3fd6424e76611f16a3f2e0bd0421a5","icon-192.png":"19bf418d8fc82182173481992ac47b573c1282f1f887c14db669f8c93f25a065","app-JATUBJOH.js":"bf39d62d2902ab934a5031f8f124704979f4cadce8cd9d4a76281bf36f4302e7","c-FR34HII4.js":"6828a9839c1157be73e30317ca5ea8530aad5a22b0f093e1a0d9d01a498930b9","c-UHI2OQE5.js":"e67890b928034b9ce9edbe5ede11bfac1cf83061b6e83791e0391ada5cc09e4e","c-VTYTA46D.js":"424681301c8d7579f4695af908386df008f02aa64bd2d1dee99d36897e76bf43","c-ZOYBJZPS.js":"6f7edbfceca5ccd980d6884b03581197d1d639bd8e544f517767df66141fa882","c-5YUKQ7MH.js":"a2fc16b14d284dc7dfafb8a11ab94ca6f98c21709cff69a2803dbcef63c7f933","c-M64FDABU.js":"97fe1651da9fd7885a83da0ec4104037641a3e82e37c0500c5a6691edaba341a","c-GXYRG5RS.js":"837c69360ac3a4e0c582b28737ac3fdf3821ced70cd0616a9da6686a1115959f","c-Y5RIXGTI.js":"6c5469a7a72af38aad6d320351e6afc64a3faf8a49d9ca07c5cba9c6acf6d014","c-PHGEFI4C.js":"8e3fbe74570a87a0e9ed16442b8e590c4fe53bf39992d24228b7af36351584c6","c-UHYVWQ35.js":"19de4f43b618e3df8bb70851e581f909b95de9efcc26392847d09d3f376bb30d","c-WBPLNNQN.js":"ead1c15fc35d6c4307422c3154e85128ca9fc72ad985c73bab329054954d1ddc","c-3QY6UO7K.js":"27546701ab4e1ae5b8cde962c18d532cf7cd3e362635b2195be68b18c1f70319","c-SFPSXHU6.js":"0fe8e9454b86cd5fc1f87ff3c2b8d55a19baacb70d78c51efca001139981307d"},REQ=["./","manifest.webmanifest","icon-192.png","app-JATUBJOH.js","c-FR34HII4.js","c-UHI2OQE5.js","c-VTYTA46D.js","c-ZOYBJZPS.js","c-5YUKQ7MH.js","c-M64FDABU.js","c-GXYRG5RS.js","c-Y5RIXGTI.js","c-PHGEFI4C.js","c-UHYVWQ35.js","c-WBPLNNQN.js","c-3QY6UO7K.js","c-SFPSXHU6.js"],OPT=["icon-512.png","c-LFMENVUS.js","c-7P264MCU.js","c-6RKIO7FY.js","c-5RSNITYK.js","c-4DF56UDC.js","c-NPMC7UFS.js","c-37SGB3D7.js","c-52FMEEDF.js","c-E7KB6XGZ.js","c-7LO6V6R6.js","c-RSTTNEZE.js","c-CLOTXA2Z.js","c-M3KWHTTW.js","c-2JZXD7GZ.js","c-3M5T6UGD.js","c-ZALSIAAO.js","c-4Q757APB.js","c-QSOJ7BH2.js","c-3EXEII7W.js","c-I5SHV2MZ.js","c-WLSB7OYA.js","c-ICPJOKD2.js","c-IQBJNYF4.js","c-VFMCCEG3.js"],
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
