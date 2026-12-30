const ASSETS=["./", "./index.html","./demo.mp3","./emotions.mp3","./drama.js","./ui.js", "./app.js", "./art.js", "./audio.js", "./fflate.js", "./icon.png", "./lame.min.js", "./mandarin.js", "./manifest.webmanifest", "./ort-wasm-simd-threaded.mjs", "./ort-wasm-simd-threaded.wasm", "./ort.wasm.min.js", "./pdf.mjs", "./pdf.worker.mjs", "./pinyin.js", "./reader.js", "./small.png", "./stable.js", "./style.css", "./synth.js", "./voices/zf_001.bin", "./voices/zf_001.mp3", "./voices/zf_002.bin", "./voices/zf_002.mp3", "./voices/zf_003.bin", "./voices/zf_003.mp3", "./voices/zf_006.bin", "./voices/zf_006.mp3", "./voices/zf_017.bin", "./voices/zf_017.mp3", "./voices/zf_038.bin", "./voices/zf_038.mp3", "./voices/zm_010.bin", "./voices/zm_010.mp3", "./voices/zm_011.bin", "./voices/zm_011.mp3", "./voices/zm_012.bin", "./voices/zm_012.mp3", "./voices/zm_013.bin", "./voices/zm_013.mp3", "./voices/zm_014.bin", "./voices/zm_014.mp3", "./voices/zm_015.bin", "./voices/zm_015.mp3"];
ASSETS.push(...Array.from({length:12},(_,i)=>'./voices/acting'+i+'.mp3'));
const CACHE='tingyu-web-v2.1.1';
const CORE=ASSETS.filter(f=>!f.endsWith('.mp3')||f.startsWith('./voices/'));
const CHUNKS=[[16777216, "be4b62bd2689d489daa581af0171ec25ce0e3048a586aeaca6cf3030545d0367"], [16777216, "21dfaa4a2ad5b9af59ee4e9566680ac3588d4959437f69824766f89b5abc6f72"], [16777216, "f3c4c882996f7a5b4fd6d4c822229252bbc2a6b1564d80b8ce7357362698b99e"], [16777216, "56ce1f05f58d43e0ff16ffc32317d6798bbd5fb954064332e8db3de699d3b03c"], [16777216, "f7faa8d2db6ecd70ce3210f3845b93c350afb0a3b4e77873f470fddf1babf48c"], [16777216, "694c65214310ece277b63e742af9e4756c1ce44a3c2143c878c33374fc3884b2"], [16777216, "edf253b560345d544a50efa7e84aee68090865233b1d809ff9a7853eb7e38eff"], [9916085, "78f19a3f23bbc8c996efdd83bb5024e03de61ea206d8a362f8b1bde664eca5e1"]];
const savedKey=new URL('cached-a39469be791eeaa3089c1ed5e58b8731d1f2462ea0e7dae2bc44388e58f973d8.onnx',self.location.href).href;
const parts='tingyu-chunks-v1';
const urls=CHUNKS.map((_,i)=>'./model/part'+i+'.bin');
function safeAsset(r){return r?.ok&&!r.redirected}
async function loadFile(f){
 for(let k=0;k<3;k++){
  let ac=new AbortController(),id=setTimeout(()=>ac.abort(),60000);
  try{
   let r=await fetch(f,{cache:'no-store',signal:ac.signal});
   if(safeAsset(r)){let buf=await r.arrayBuffer();if(buf.byteLength)return new Response(buf,{headers:{'Content-Type':r.headers.get('content-type')||'application/octet-stream'}})}
  }catch{}finally{clearTimeout(id)}
 }
 throw Error('网络连接中断，已保留成功的部分，请点继续下载')
}
async function valid(r,i){
 if(!safeAsset(r))return false;
 let a=await r.arrayBuffer();
 if(a.byteLength!==CHUNKS[i][0])return false;
 let digest=await crypto.subtle.digest('SHA-256',a);
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===CHUNKS[i][1]
}
async function prepare(write,port){
 const c=await caches.open(CACHE),partial=await caches.open(parts),old=await caches.open('tingyu-model');
 const existing=new Set((await c.keys()).map(k=>k.url));
 const needs=ASSETS.filter(p=>!existing.has(new URL(p,self.location.href).href));
 if(write){
  let done=0;const jobs=needs.slice();
  await Promise.all(Array.from({length:3},async()=>{
   while(jobs.length){
    const f=jobs.shift();
    port.postMessage({step:'保存程序和角色音色 '+done+' / '+needs.length,percent:Math.round(18*done/Math.max(needs.length,1))});
    await c.put(f,await loadFile(f));done++
   }
  }))
 }
 const full=await old.match(savedKey);
 let hasFull=!!full;
 if(full&&write){
  let bytes=await full.arrayBuffer();
  hasFull=bytes.byteLength===127356597&&Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')===savedKey.split('cached-')[1].split('.')[0];
  if(!hasFull)await old.delete(savedKey)
 }
 const existingParts=new Set((await partial.keys()).map(k=>k.url));
 let count=0;
 if(!hasFull)for(let i=0;i<8;i++){
  let f=urls[i],exists=existingParts.has(new URL(f,self.location.href).href);
  if(write){
   port.postMessage({step:'下载并校验声库 · 第 '+(i+1)+' / 8 部分',percent:18+i*10});
   if(!exists||!await valid(await partial.match(f),i)){
    let r=await loadFile(f);
    if(!await valid(r.clone(),i))throw Error('语音资源校验未通过，请点继续下载');
    await partial.put(f,r);exists=true
   }
  }
  if(exists)count++
 }
 const checks=new Set((await c.keys()).map(k=>k.url));
 return {complete:CORE.every(f=>checks.has(new URL(f,self.location.href).href))&&(hasFull||count===8)}
}
self.addEventListener('message',e=>{
 if(!['installPack','inspectPack'].includes(e.data?.type)||!e.ports[0])return;
 const port=e.ports[0];
 e.waitUntil(prepare(e.data.type==='installPack',port).then(info=>port.postMessage(info)).catch(e=>port.postMessage({error:e.name==='QuotaExceededError'?'可用空间不足，请腾出约 300 MB 后重试':e.message})))
});
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 const vital=['./','./index.html','./app.js','./style.css','./reader.js','./drama.js','./audio.js','./ui.js','./fflate.js','./art.js','./synth.js'];
 await Promise.all(vital.map(async p=>c.put(p,await loadFile(p))));
 const optional=ASSETS.filter(p=>!vital.includes(p));
 await Promise.all(Array.from({length:5},async()=>{while(optional.length){let p=optional.shift();try{let r=await fetch(p);if(safeAsset(r))await c.put(p,r)}catch{}}}));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const k of await caches.keys())if(k.startsWith('tingyu-web-')&&k!==CACHE)await caches.delete(k)
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 const path='./'+u.pathname.slice(1);
 if(urls.includes(path)){
  e.respondWith((async()=>{let c=await caches.open(parts);return (await c.match(path))||fetch(r)})());return
 }
 if(!ASSETS.includes(path)&&!path.startsWith('./cmaps/')&&path!=='./licenses.txt')return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),a=await c.match(path);
  if(a){
   const m=(r.headers.get('range')||'').match(/^bytes=(\d+)-(\d*)$/);
   if(m&&path.endsWith('.mp3')){
    let all=await a.arrayBuffer(),n=all.byteLength,start=+m[1],end=m[2]?Math.min(+m[2],n-1):n-1;
    if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
    return new Response(all.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+n,'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}})
   }
   return a
  }
  const b=await fetch(r);
  if(b.status===200&&!b.redirected)await c.put(path,b.clone());return b
 })())
});