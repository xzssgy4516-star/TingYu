'use strict';
const roles=[
 ['清禾','温柔女声','zf_001',1,1,'Xiaoxiao'],
 ['江屿','沉稳男声','zm_010',.97,.98,'Yunyang'],
 ['云朵','少女感','zf_002',1.04,1.06,'Xiaoyi'],
 ['小川','少年感','zm_011',1.04,1.06,'Yunxia'],
 ['秋姨','年长女声','zf_017',.89,.93,'Yunye','SeniorFemale'],
 ['松伯','年长男声','zm_013',.90,.92,'Yunze','SeniorMale'],
 ['果果','女孩风格','zf_006',1.04,1.18,'Xiaoyou'],
 ['阿星','男孩风格','zm_015',1.06,1.17,'Yunye','Boy'],
 ['知夏','知性女声','zf_003',.98,.99,'Xiaomo'],
 ['远山','纪实男声','zm_012',.94,.95,'Yunze'],
 ['素月','睡前女声','zf_038',.87,.97,'Xiaoshuang'],
 ['闻舟','青年男声','zm_014',1.01,1.02,'Yunxi']
];
const defaults={engine:'system',voice:0,speed:1,pitch:0,volume:.95,gap:320,mix:0,partner:2,ensemble:true,dialog:false,second:1,systemName:'',font:20,dark:false,region:'eastasia',dict:'',style:'自然'};
const Speech=(()=>{
 let sample,worker,next=1,pending=new Map,ctx,src,abort,serial=0,timer,secret='',sysEnd=null,preview=false,states=new Map,loading=false;
 const native=!!window.TINGYU_NATIVE||!!window.AndroidReader;
 function invoke(op,data){
 if(!worker){
 worker=new Worker('./synth.js');
 worker.onmessage=({data:r})=>{if(r.message){status(r.message);return}
 const p=pending.get(r.key);if(!p)return;pending.delete(r.key);if(r.error)p.reject(Error(r.error));else p.resolve(r.answer)};
 worker.onerror=()=>{for(const p of pending.values())p.reject(Error('此设备未能启动离线引擎，请换用系统声音'));pending.clear();worker?.terminate();worker=null};
 }
 return new Promise((resolve,reject)=>{let key=next++;pending.set(key,{resolve,reject});worker.postMessage({key,op,data})})
 }
 const status=s=>{if(typeof engineStatus==='function')engineStatus(s)};
 function options(item,role){
 let txt=item.text;
 if(cfg.dict)for(let line of cfg.dict.split('\n').slice(0,50)){let [from,to]=line.split('=');if(from?.trim()&&to?.trim())txt=txt.replaceAll(from.trim(),()=>to.trim()).slice(0,500)}
 txt=txt.replace(/著(?=呢|吧|呀|吗|么)/g,'着');
 let x=Drama.attrs(item),n=role??x.n;
 let [name,desc,id,rate,tone,az,act]=roles[n],factor=cfg.style==='舒缓'?.9:cfg.style==='明快'?1.08:1;
 let speed=Math.min(1.85,Math.max(.55,cfg.speed*rate*factor*(item.head?.94:1)));
 let pitch=Math.min(1.4,Math.max(.72,tone*2**(cfg.pitch/12)));
 if(cfg.engine==='studio'){
 speed=cfg.speed*factor;pitch=2**(cfg.pitch/12)*([1,1,1,1.035,.94,1,1.075,1.13,.97,1,.99,1][n])
 }else{speed*=x.fx[0];pitch*=x.fx[1]}
 return {text:txt,speed,pitch,emotion:x.emotion,guide:x.guide,id,mix:cfg.ensemble&&item.who?0:cfg.mix,partner:roles[cfg.partner][2],az,act,n,pause:Math.round((item.head?1.65:item.end?1:.21)*cfg.gap),source:native?'native':'cache'}
 }
 async function azure(o){
 if(!secret||!/^[a-z0-9]{3,28}$/.test(cfg.region))throw Error('请先在声音设置中填写 Azure 区域和密钥');
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),percent=v=>(v>=1?'+':'')+Math.round(100*(v-1))+'%';
 const s='<prosody rate="'+percent(o.speed)+'" pitch="'+percent(o.act?o.pitch/roles[o.n][4]:o.pitch)+'">'+esc(o.text)+'</prosody>';
 const xml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="zh-CN"><voice name="zh-CN-'+o.az+'Neural">'+(o.act?'<mstts:express-as style="calm" role="'+o.act+'">'+s+'</mstts:express-as>':s)+'</voice></speak>';
 abort=new AbortController();const control=abort,t=setTimeout(()=>control.abort(),35000);
 try{const r=await fetch('https://'+cfg.region+'.tts.speech.microsoft.com/cognitiveservices/v1',{method:'POST',headers:{'Ocp-Apim-Subscription-Key':secret,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'raw-24khz-16bit-mono-pcm'},body:xml,signal:control.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('Azure 语音返回 '+r.status+'，请检查区域、密钥和额度');
 let a=new Int16Array(await r.arrayBuffer());if(!a.length)throw Error('语音服务未返回音频');return Float32Array.from(a,v=>v/32768)
 }finally{clearTimeout(t)}
 }
 function wake(){
 if(!ctx||ctx.state==='closed'){ctx=new (window.AudioContext||window.webkitAudioContext)()}
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,24000);s.connect(ctx.destination);s.start()
 }
 function stop(keepAhead=false){
 serial++;if(sample){sample.pause();sample=null}clearTimeout(timer);sysEnd=null;if(!keepAhead)abort?.abort();if(src){src.onended=null;try{src.stop()}catch{}src=null}
 if(window.AndroidReader)window.AndroidReader.stop();
 else if(window.webkit?.messageHandlers?.speak)window.webkit.messageHandlers.speak.postMessage({action:'stop'});
 else window.speechSynthesis?.cancel();
 preview=false;status('')
 }
 function voices(){return Array.from(window.speechSynthesis?.getVoices()||[]).sort((a,b)=>Number(/^zh/i.test(b.lang))-Number(/^zh/i.test(a.lang)))}
 window.nativeDone=(id,error)=>{if(Number(id)===serial&&sysEnd)sysEnd(error)};
 function system(o,token,done,fail){
 let called=false;
 sysEnd=err=>{if(token!==serial||called)return;called=true;clearTimeout(timer);if(err)fail(Error('系统声音不可用，请安装中文语音或换用离线人声'));else done()};
 if(window.AndroidReader){AndroidReader.speak(o.text,o.speed,o.pitch,cfg.volume,token);return}
 if(window.webkit?.messageHandlers?.speak){window.webkit.messageHandlers.speak.postMessage({action:'say',...o,volume:cfg.volume,token});return}
 if(!window.speechSynthesis)throw Error('浏览器不支持系统朗读，请选择离线人声');
 const u=new SpeechSynthesisUtterance(o.text),v=voices(),cn=v.filter(a=>/^zh[-_](?:CN|Hans)/i.test(a.lang)),pool=cn.length?cn:v.filter(a=>/^zh/i.test(a.lang));
 let selected=v.find(a=>a.name===cfg.systemName);
 if(!selected){let match=pool.filter(a=>(o.n%2?/yun|男|kangkang|yunyang|himhim/i:/xiao|女|huihui|yaoyao|tingting|meijia/i).test(a.name));
 let avail=match.length?match:pool;selected=avail[Math.floor(o.n/2)%avail.length]}
 if(selected){u.voice=selected;u.lang=selected.lang}else u.lang='zh-CN';
 u.pitch=o.pitch;u.volume=cfg.volume;u.rate=o.speed;let end=sysEnd;
 u.onend=()=>end();u.onerror=e=>end(e.error||'error');u.onstart=()=>{if(token===serial)clearTimeout(timer)};
 timer=setTimeout(()=>end('timeout'),15000);window.speechSynthesis.speak(u)
 }
 async function studio(o){
 let r=await fetch('./speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({n:o.n,text:o.text,mood:o.emotion,guide:o.guide,speed:o.speed,pitch:o.pitch})});
 if(!r.ok)throw Error(r.status===403?'连接已过期，请在电脑重新开启连接':'显卡合成未完成。请关闭其他占显存的程序，再点播放，或切换到离线人声。');
 let a=new Int16Array(await r.arrayBuffer());if(!a.length)throw Error('没有收到语音');return Float32Array.from(a,v=>v/32768)
 }
 function cached(o){
 let key=JSON.stringify([cfg.engine,cfg.region,o]);if(!states.has(key)){
 if(states.size>=5)states.delete(states.keys().next().value);
 const p=(cfg.engine==='studio'?studio(o):cfg.engine==='azure'?azure(o):invoke('say',o)).catch(e=>{states.delete(key);throw e});p.catch(()=>{});states.set(key,p)
 }return states.get(key)
 }
 async function play(item,future,done,fail,role){
 stop(true);let token=serial;preview=role!=null;
 const o=options(item,role);
 const finish=()=>{if(token===serial){status('');timer=setTimeout(()=>{if(token===serial){preview=false;done()}},preview?0:o.pause)}};
 try{
 if(preview&&cfg.engine==='local'&&!cfg.mix&&cfg.pitch===0&&cfg.speed===1&&cfg.style==='自然'){
 sample=new Audio('./voices/'+o.id+'.mp3');sample.volume=cfg.volume;sample.onended=finish;
 sample.onerror=()=>{if(token===serial)fail(Error('试听音频无法播放'))};await sample.play();return
 }
 if(cfg.engine==='system'){system(o,token,finish,fail);return}
 wake();status(cfg.engine==='studio'?'正在演播 · '+roles[o.n][0]+' · '+o.emotion+'，首次加载需稍候':'正在合成…');let a=await cached(o);
 if(token!==serial)return;
 status('');if(ctx.state!=='running'){await ctx.resume();if(token!==serial)return}
 const b=ctx.createBuffer(1,a.length,24000);b.copyToChannel(a,0);
 src=ctx.createBufferSource();src.buffer=b;let gain=ctx.createGain();gain.gain.value=cfg.volume;
 src.connect(gain);gain.connect(ctx.destination);src.onended=finish;src.start();
 if(future&&!preview)cached(options(future))
 }catch(e){if(token===serial){preview=false;status('');fail(e)}}
 }
 async function encode(items,report,guard){
 if(cfg.engine==='system')throw Error('系统声音不提供音频文件，请切到离线人声或云端人声');
 await invoke('begin');
 try{for(let i=0;i<items.length;i++){
 if(!guard())throw Error('已取消导出');report(i,items.length);
 let o=options(items[i]);
 if(['studio','azure'].includes(cfg.engine)){const a=await cached(o);await invoke('encode',{a,pause:o.pause})}
 else await invoke('append',o);
 }if(!guard())throw Error('已取消导出');return await invoke('finish')
 }catch(e){await invoke('abort').catch(()=>{});throw e}
 }
 return {play,stop,encode,voices,native,init:source=>invoke('init',source),setKey:s=>{secret=s;states.clear()},keyReady:()=>!!secret,isPreview:()=>preview,loaded:()=>!!worker}
})();