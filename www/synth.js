'use strict';
const names='eɪ biː siː diː iː ɛf dʒiː eɪtʃ aɪ dʒeɪ keɪ ɛl ɛm ɛn oʊ piː kjuː ɑɹ ɛs tiː juː viː dʌbəljuː ɛks waɪ ziː'.split(' ');
const dict={hello:'həlˈoʊ',world:'wɜɹld',the:'ðə',book:'bʊk',ok:'oʊkeɪ',and:'ænd',apple:'æpəl',windows:'wɪndoʊz',iphone:'aɪfoʊn',open:'oʊpən',you:'ju',to:'tu',of:'əv',in:'ɪn',is:'ɪz',a:'eɪ',on:'ɑn',for:'fɔɹ',that:'ðæt',it:'ɪt',this:'ðɪs',chat:'tʃæt',novel:'nɑvəl'};
self.pronounceEnglish=async s=>[s.replace(/[a-z]+/gi,w=>dict[w.toLowerCase()]||w.toLowerCase().split('').map(c=>names[c.charCodeAt(0)-97]).join(' '))];
importScripts('stable.js','pinyin.js','mandarin.js','ort.wasm.min.js');
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL('.',self.location.href).href;
ort.env.logLevel='error';
const remote='https://huggingface.co/onnx-community/Kokoro-82M-v1.1-zh-ONNX/resolve/main/onnx/model_quantized.onnx';
const hash='a39469be791eeaa3089c1ed5e58b8731d1f2462ea0e7dae2bc44388e58f973d8',size=127356597;
const cacheKey=new URL('cached-'+hash+'.onnx',self.location.href).href;
let session,voices={},stored,mp3,chunks,total,fromParts=false;
const step=message=>postMessage({message});
async function load(source){
 let bytes;if(source instanceof File){
 if(source.size!==size)throw Error('请选择听屿配套的 127,356,597 字节语音模型');
 bytes=await source.arrayBuffer()
 }else if(source==='native'){
 let view=new Uint8Array(size),at=0;
 for(let n=0;n<8;n++){let res=await fetch('./model/part'+n+'.bin');if(!res.ok)throw Error('安装包缺少语音模型');
 let chunk=new Uint8Array(await res.arrayBuffer());view.set(chunk,at);at+=chunk.length}
 if(at!==size)throw Error('语音模型不完整');bytes=view.buffer
 }else{
 try{const c=await caches.open('tingyu-model');let r=await c.match(cacheKey);if(r){stored=true;return r.arrayBuffer()}}catch{}
 step('正在准备手机声库…');
 let localParts;
 try{localParts=await caches.open('tingyu-chunks-v1')}catch{}
 fromParts=!!localParts;
 try{
 const view=new Uint8Array(size);let offset=0;
 for(let i=0;i<8;i++){const url='./model/part'+i+'.bin';let r=await localParts?.match(url);if(!r){fromParts=false;r=await fetch(url)}if(!r.ok)throw Error();const a=new Uint8Array(await r.arrayBuffer());if(a.length<9000000)throw Error();view.set(a,offset);offset+=a.length;step('准备轻量音色 '+Math.round(100*offset/size)+'%')}
 if(offset!==size)throw Error();bytes=view.buffer;
 }catch{

 step('正在连接模型站点…');
 let res=await fetch(remote,{credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('暂时无法下载，请选择本地语音包');
 if(res.body){let pos=0,view=new Uint8Array(size),reader=res.body.getReader(),last=-1;
 for(;;){let p=await reader.read();if(p.done)break;view.set(p.value,pos);pos+=p.value.length;let n=Math.floor(pos*100/size);if(last!==n){step('下载语音包 '+n+'%');last=n}}
 bytes=view.buffer
 }else bytes=await res.arrayBuffer()
 }
 }
 if(bytes.byteLength!==size)throw Error('模型不完整，请重新导入');
 if(source!=='native'){
 if(!crypto.subtle)throw Error('请通过 HTTPS 打开听屿，再载入模型');
 let got=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(got!==hash)throw Error('语音包校验失败，请使用配套语音包');
 if(fromParts)stored=true;else try{let c=await caches.open('tingyu-model');await c.put(cacheKey,new Response(bytes));stored=true}catch{stored=false}
 }
 return bytes
}
async function init(source){
 if(session)return;step('正在加载离线人声…');let raw=await load(source);step('正在启动声音引擎…');
 session=await ort.InferenceSession.create(stableGraph(raw),{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false});
}
async function voice(name){
 if(!voices[name]){let res=await fetch('./voices/'+name+'.bin');if(!res.ok)throw Error('角色资源没有加载成功');
 const v=new Float32Array(await res.arrayBuffer());if(v.length!==130560)throw Error('角色文件损坏');voices[name]=v
 }return voices[name]
}
async function render(o){
 await init(o.source);
 const ph=await toPhones(o.text.replace(/[“”「」《》【】]/g,'').replace(/…+/g,'，').trim());
 const tokens=[...ph].filter(ch=>vocab[ch]!=null).map(ch=>vocab[ch]);
 if(!tokens.length)return new Float32Array(2400);
 if(tokens.length>504){if(o.text.length<2)throw Error('此段文字无法发音');let i=Math.ceil(o.text.length/2);let a=await render({...o,text:o.text.slice(0,i)}),b=await render({...o,text:o.text.slice(i)}),v=new Float32Array(a.length+b.length);v.set(a);v.set(b,a.length);return v}
 const start=tokens.length*256, style=(await voice(o.id)).slice(start,start+256);
 if(o.mix){const v2=await voice(o.partner);for(let i=0;i<256;i++)style[i]+=o.mix*(v2[start+i]-style[i])}
 const data={input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...tokens,0],BigInt),[1,tokens.length+2]),style:new ort.Tensor('float32',style,[1,256]),speed:new ort.Tensor('float32',Float32Array.of(Math.max(.6,Math.min(1.8,o.speed/o.pitch))),[1])};
 const result=await session.run(data);let a=result.waveform.data;
 if(a.length<50||!Number.isFinite(a[Math.floor(a.length/2)]))throw Error('语音合成失败，请切换角色或系统声音');
 let pitch=o.pitch, len=Math.floor((a.length-1)/pitch),out=new Float32Array(len),peak=.001;
 for(let i=0;i<len;i++){let t=i*pitch,j=t|0;let x=a[j]+(a[j+1]-a[j])*(t-j);out[i]=x;if(Math.abs(x)>peak)peak=Math.abs(x)}
 const scale=Math.min(2.4,.91/peak);
 for(let i=0;i<len;i++)out[i]*=scale*Math.min(1,i/150,(len-i)/170);
 return out
}
function encode(a,pause){
 let v=new Int16Array(a.length+Math.round(pause*24));for(let i=0;i<a.length;i++)v[i]=Math.round(Math.max(-1,Math.min(1,a[i]))*32767);
 for(let i=0;i<v.length;i+=1152){let b=mp3.encodeBuffer(v.subarray(i,i+1152));if(b.length){chunks.push(b);total+=b.length}}
 if(total>190000000)throw Error('导出音频过大，请按章导出')
}
let chain=Promise.resolve();
async function task({key,op,data}){
 try{
 let answer,transfers=[];
 if(op==='init'){await init(data);answer={stored}}
 else if(op==='begin'){if(!self.lamejs)importScripts('lame.min.js');mp3=new lamejs.Mp3Encoder(1,24000,96);chunks=[];total=0}
 else if(op==='finish'){chunks.push(mp3.flush());answer=new Blob(chunks,{type:'audio/mpeg'});chunks=mp3=null}
 else if(op==='abort'){chunks=mp3=null}
 else if(op==='encode')encode(data.a,data.pause);
 else if(op==='say'||op==='append'){let a=await render(data);if(op==='append')encode(a,data.pause);else{answer=a;transfers=[a.buffer]}}
 postMessage({key,answer},transfers)
 }catch(e){postMessage({key,error:String(e.message||e).slice(0,260)})}
}
self.onmessage=e=>{chain=chain.then(()=>task(e.data))};