'use strict';
const episode='旁白（讲述）：末班船已经靠岸。码头上，只剩下一盏灯。\n小雨（焦急）：等等！先别开船！我爷爷还没下来呢！\n船长（坚定）：姑娘，你往身后看。\n爷爷（温柔）：傻丫头，爷爷在这儿呢。\n小雨（释然）：爷爷……你可吓死我了。我还以为，你又不回来了。\n爷爷（温柔）：这回不走了。咱们，回家。';
function stage(){
 const local=window.TINGYU_STUDIO&&!window.TINGYU_PHONE;
 return offlineLink()+'<section class="stage"><div class="stageInfo"><span class="castface">'+[0,2,1,5].map(portrait).join('')+'</span><span><b>末班船 <em>四人广播剧</em></b><small>听听小雨从焦急到释然的变化</small></span></div><div class="stageBtns">'+btn('showcase',icon('play',17)+'试听 29 秒','solid')+btn('castreel','12 人试音','light')+btn('director','角色与情绪','light')+'</div></section>'+
 (local?'<div class="devices"><span>'+engineLabel()+' · 本机合成</span>'+btn('pair','手机连接电脑','muted')+'</div>':'<p class="dim studioNote">'+(window.TINGYU_PHONE?'电脑联动中 · 合成文字会经局域网发到你的电脑':'试听为电脑演播版。手机独立朗读使用轻量音色，电脑联动可生成同款情绪声音。')+'</p>')
}
function showcase(){
 halt();if($('#show'))$('#show').pause();sheet='showcase';
 openPanel('末班船 · 四人广播剧','<audio id="show" controls preload="auto" playsinline src="./demo.mp3"></audio><p class="dim">本机合成样音 · 千问语音 · 约 29 秒</p><div class="script">'+episode.split('\n').map((line,i)=>'<div class="cue" data-cue="'+i+'">'+portrait([0,2,1,5,2,5][i])+'<div><small>'+line.split('：')[0]+'</small>'+line.split('：')[1]+'</div></div>').join('')+'</div><div class="actions">'+btn('feel','再听情绪对比','light')+btn('editshow','打开分角色剧本','light')+btn('close','完成','solid')+'</div>');
 const a=$('#show');a.volume=cfg.volume;
 a.ontimeupdate=()=>{let k=[0,5.52,9.65,12.53,15.61,24.5].filter(t=>t<=a.currentTime).length-1;$$('.cue').forEach((el,i)=>el.classList.toggle('live',k===i))};
 a.play().catch(()=>notify('请点上方播放键试听'))
}
function feelings(){
 halt();if($('#show'))$('#show').pause();sheet='showcase';
 openPanel('同一个女孩，三种情绪','<audio id="show" controls playsinline src="./emotions.mp3"></audio><p class="dim">前 3 句由同一位角色演绎。点选任一句可以重听。</p><div class="script">'+[['生气','你明明答应过我的！为什么还要骗我？'],['开心','真的呀？太好了，等我一下！我马上就来！'],['难过','我以为，只要我一直等，你就会回来的。'],['低语 · 男声','别出声，外面好像有人。'],['讲述 · 旁白','雨声渐渐停了，窗外的树叶上，最后一滴水，落了下来。']].map(([m,t],i)=>'<button class="cue" style="width:100%;text-align:left;justify-content:flex-start">'+portrait([2,2,2,1,0][i])+'<span><small>'+m+'</small>'+t+'</span></button>').join('')+'</div><div class="actions">'+btn('showcase','听四人广播剧','light')+btn('close','完成','solid')+'</div>');
 const a=$('#show'),times=[0,3.09,7.61,15.49,18.58];a.volume=cfg.volume;
 a.ontimeupdate=()=>{let k=times.filter(t=>t<=a.currentTime+.03).length-1;$$('.cue').forEach((el,i)=>el.classList.toggle('live',k===i))};
 $$('.cue').forEach((el,i)=>el.onclick=()=>{a.currentTime=times[i];a.play().catch(()=>{})});a.play().catch(()=>{})
}
function direction(){
 if(!current.direction)current.direction=get('direction.'+current.id,{cast:{},lines:{}});
 return current.direction
}
function stamp(it){let x=Drama.attrs(it);return esc(x.who)+' · '+roles[x.n][0]+' · '+x.emotion}
function director(index=current.pos){
 halt();sheet='director';direction();
 let edits=current.direction,first=Math.floor(index/12)*12,end=Math.min(doc.items.length,first+12);
 let names=['旁白',...(doc.names||[])];
 const opt=choices;
 openPanel('角色与情绪','<div class="direct">'+
 '<div class="setting"><b>'+esc(current.title)+'</b><span>'+names.length+' 个角色</span></div>'+switcher('ensemble','多人分角色演播')+castingHTML()+
 '<p class="dim">'+(cfg.engine==='studio'?'广播剧模式 · 本机显卡生成。第一次合成需要加载模型，长文可以先导出 MP3。':'独立版按情绪调整语速和音调。')+'自动分角可能猜错，下方可逐句修正。</p>'+
 '<details><summary>全书配音表</summary>'+names.slice(0,200).map((name,i)=>{
 let role=i?(doc.items.find(it=>it.who===name)?.voice??doc.actors?.get(name)):cfg.voice;
 return '<label class="setting"><b>'+esc(name)+'</b><select data-cast="'+esc('@'+name)+'">'+opts([['','自动 · '+roles[role||0][0]],...opt],edits.cast['@'+name]??'')+'</select></label>'}).join('')+'</details>'+
 '<div class="directnav">'+(first?btn('direct:'+(first-1),'上一页','muted'):'<span></span>')+'<small>'+(first+1)+' – '+end+' / '+doc.items.length+'</small>'+(end<doc.items.length?btn('direct:'+end,'下一页','muted'):'<span></span>')+'</div>'+
 doc.items.slice(first,end).map((it,j)=>{
 let i=j+first,row=edits.lines[i]||{},attr=Drama.attrs(it);
 return '<article class="take '+(index===i?'focus':'')+'" id="take'+i+'"><div class="takehead">'+portrait(attr.n)+'<b>'+esc(attr.who)+(it.guess?' · 推测':'')+'</b><span>'+roles[attr.n][0]+(attr.n%2?' · 男':' · 女')+'</span>'+btn('speakline:'+i,'从这听','muted')+'</div><p>'+esc(it.text)+'</p>'+
 '<div class="directopts"><select aria-label="本句声音" data-row="'+i+'" data-prop="n">'+opts([['','跟随角色'],...opt],row.n??'')+'</select><select aria-label="本句情绪" data-row="'+i+'" data-prop="mood">'+opts([['','自动 · '+it.emotion],...Drama.moods.map(m=>[m,m])],row.mood||'')+'</select></div>'+
 (cfg.engine==='studio'?'<input aria-label="表演提示" data-row="'+i+'" data-prop="guide" maxlength="96" placeholder="加一句表演指导，如忍住眼泪，最后两个字放轻" value="'+esc(row.guide||'')+'">':'')+'</article>'
 }).join('')+'<div class="actions">'+btn('resetcast','重置本书','muted')+btn('close','完成','solid')+'</div></div>',true);
 if(index!==first)$('#take'+index)?.scrollIntoView({block:'center'});
}
function directChange(el){
 let {row,prop,cast}=el.dataset;if(sheet!=='director'||(!cast&&row==null&&el.dataset.k!=='ensemble'))return;
 const d=direction();
 if(cast){if(el.value==='')delete d.cast[cast];else d.cast[cast]=+el.value}
 if(row!=null){let item=d.lines[row]||{};if(prop==='guide')delete item.take;if(el.value==='')delete item[prop];else item[prop]=prop==='n'?+el.value:el.value;d.lines[row]=item}
 if(cast||prop==='n'){enableCast();let ck=$('[data-k=ensemble]');if(ck)ck.checked=true;Drama.plan(doc,d)}
 keepCast();refreshCast();
 sync()
}
async function pair(){
 if(!window.TINGYU_STUDIO||window.TINGYU_PHONE)return;
 halt();sheet='pair';let r=await fetch('./connect').then(r=>r.json());
 openPanel('手机连接电脑','<p>手机和电脑连上同一个可信 Wi-Fi，点击开启后，用手机相机扫码。手机上的待配音文字通过局域网明文传给这台电脑，生成的声音直接传回。请勿分享二维码。</p>'+
 (r.url?'<img class="qr" alt="本次手机连接二维码" src="./qr?'+Date.now()+'"><p class="dim">'+esc(r.url)+'</p><p>可扫码连接，停止后链接失效。连续 30 分钟无连接会自动关闭。</p>'+btn('stoplan','停止连接','light'):r.ips.length?'<label>本机网络<select id="lanIP">'+opts(r.ips.map(ip=>[ip,ip]),r.ips[0])+'</select></label><div class="actions">'+btn('startlan','开启临时连接','solid')+'</div>':'<p>没有找到可用的局域网地址，请先连接家庭 Wi-Fi。</p>')+
 '<p class="dim">如果系统询问网络访问，请只允许专用网络。访客 Wi-Fi 可能会隔离设备。</p>')
}
async function lan(ip){
 let r=await fetch('./connect',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ip})});if(!r.ok)throw Error('连接未开启，请检查电脑网络');await pair()
}
const reelTags=['讲述','低语','开心','焦急','温柔','温柔','惊喜','坚定','难过','讲述','低语','生气'];
function reel(){
 halt();sheet='showcase';
 openPanel('12 人试音','<audio controls id="show" playsinline></audio><p class="dim">每种角色选了一句不同的台词。'+(cfg.engine==='studio'?'点头像试听，点「选用」设置为旁白。':'样音由电脑生成。手机独立朗读使用轻量音色，实际效果不同。')+'</p><div class="voicegrid">'+roles.map(([name,desc],i)=>'<div class="speaker" data-speaker="'+i+'">'+btn('replay:'+i,portrait(i)+'<span><b>'+name+' · '+reelTags[i]+'</b><small>'+desc+'</small></span>','choose')+(cfg.engine==='studio'?btn('asvoice:'+i,'选用','muted'):ib('replay:'+i,'play','试听'+name,16,'round light'))+'</div>').join('')+'</div><div class="actions">'+btn('feel','同一角色三种情绪','light')+btn('close','完成','solid')+'</div>',true);
 replay(0)
}
function replay(i){
 let a=$('#show');if(!a)return;
 const play=()=>{a.volume=cfg.volume;a.src='./voices/acting'+i+'.mp3';a.play().catch(()=>notify('请点上面的播放按钮'));$$('[data-speaker]').forEach(x=>x.classList.toggle('picked',+x.dataset.speaker===i))};
 a.onended=()=>{if(i<11&&$('#show')===a){i++;play()}};play()
}

function castingHTML(){
 const d=direction(),choice=(kind,def)=>opts(choices.filter(([v])=>v%2===kind),def);
 return '<section class="duobox"><div class="duotitle"><b>男女对读</b><small>仅本书</small></div>'+
 '<label class="setting"><b>对白分配</b><select data-duo="mode" aria-label="对白分配">'+opts([['auto','自动识别多人'],['maleFirst','男女对读 · 男先说'],['femaleFirst','男女对读 · 女先说']],d.mode||'auto')+'</select></label>'+
 '<div class="duorow"><label>男角色<select data-duo="male" aria-label="男角色">'+choice(1,d.male??1)+'</select></label><label>女角色<select data-duo="female" aria-label="女角色">'+choice(0,d.female??2)+'</select></label></div>'+
 '<p class="dim">识别到“他说、她说”时按原文分声。没有线索时按先后顺序分配。旁白用你在「声音」选的讲书人。单句和全书配音表优先。</p>'+
 (cfg.engine==='system'?'<p class="dim">系统朗读可能只提供一种声音。'+btn('multiEngine','切到多音色引擎','light')+'</p>':'')+'</section>'
}
function keepCast(){
 if(!set('direction.'+current.id,direction()))notify('设备空间不足，本次改动没有保存')
}
function enableCast(){
 cfg.ensemble=true;
 if(cfg.engine==='system')cfg.engine=window.TINGYU_STUDIO?'studio':'local';
 saveCfg()
}
function recast(el){
 let d=direction(),k=el.dataset.duo;
 d[k]=k==='mode'?el.value:+el.value;
 if(k!=='mode'&&(!d.mode||d.mode==='auto')){d.mode='maleFirst';$('[data-duo=mode]').value=d.mode}
 enableCast();keepCast();Drama.plan(doc,d);let ck=$('[data-k=ensemble]');if(ck)ck.checked=true;refreshCast();sync()
}
function refreshCast(){
 for(const selector of $$('select[data-cast]')){
  const name=selector.dataset.cast.slice(1);
  const n=name==='旁白'?cfg.voice:(doc.items.find(i=>i.who===name)?.voice??0);
  selector.options[0].textContent='自动 · '+roles[n][0]
 }
 for(let node of $$('.take')){
  const it=doc.items[+node.id.slice(4)],n=Drama.attrs(it).n;
  node.querySelector('.face').outerHTML=portrait(n);
  node.querySelector('.takehead span').textContent=roles[n][0]+(n%2?' · 男':' · 女')
 }
}
function fixLine(v){
 const d=direction(),i=current.pos,x=doc.items[i];
 const row=d.lines[i]||{};
 let on=playing;halt();
 if(v==='clear')delete row.n;else{row.n=v==='f'?(d.female??2):(d.male??1);enableCast()}
 if(Object.keys(row).length)d.lines[i]=row;else delete d.lines[i];
 keepCast();sync();notify(v==='clear'?'本句已恢复自动分配':'本句已改为'+(v==='f'?'女声':'男声')+' · '+roles[row.n][0]);
 if(on)run()
}
function retake(){
 if(cfg.engine!=='studio')return;

 const i=current.pos,d=direction(),row=d.lines[i]||{};
 halt();
 current.done=false;row.take=((row.take||0)%Drama.takeCount)+1;
 d.lines[i]=row;keepCast();sync();notify('正在重新演播本句');run()
}
function caststrip(){
 const it=doc.items[current.pos],x=Drama.attrs(it),forced=direction().lines[current.pos]?.n!=null;
 return '<div class="whochip">'+esc(x.who)+(it.guess?'（推测）':'')+' · '+(x.n%2?'男声':'女声')+' '+roles[x.n][0]+'</div><div class="fixbtns">'+btn('fix:m','这句改男声',forced&&x.n%2?'active':'')+btn('fix:f','这句改女声',forced&&!(x.n%2)?'active':'')+(cfg.engine==='studio'?btn('retake','换个读法',''):'')+(forced?btn('fix:clear','还原',''):'')+'</div>'
}
function positionKey(it){return it.text.replace(/\s|[“”"「」『』‘’：:，,。？！!?]/g,'').slice(0,22)}
function remap(old,data,book,d){
 if(!old?.items?.length||!data.items.length)return;
 let cursor=0;const indices=new Map(),important=new Set([book.pos,...book.marks,...Object.keys(d.lines).map(Number)]);
 const cache=data.items.map(positionKey);
 for(let k=0;k<old.items.length;k++){
  const key=positionKey(old.items[k]);let target=-1;
  for(let j=cursor;j<Math.min(cursor+12,cache.length);j++){
   if(cache[j]===key||key.length>3&&(cache[j].includes(key)||key.includes(cache[j])&&cache[j].length>3)){target=j;break}
  }
  if(target>=0)cursor=target+1;else cursor=Math.min(cache.length,cursor+1);
  if(important.has(k))indices.set(k,target>=0?target:Math.max(0,cursor-1))
 }
 const place=i=>indices.get(i)??Math.min(i,data.items.length-1);
 book.pos=place(book.pos);book.marks=book.marks.map(place);
 const revised={};for(let [k,row] of Object.entries(d.lines)){let j=place(+k);if(old.items[k]&&positionKey(old.items[k])===cache[j])revised[j]=row}
 d.lines=revised
}
function loadBook(b){
 const data=Drama.read(b.text),d=b.direction||get('direction.'+b.id,{cast:{},lines:{}});
 d.lines=d.lines||{};d.cast=d.cast||{};
 if(!get('parser21.'+b.id,false)){
  if((b.pos||b.marks.length||Object.keys(d.lines).length)&&typeof LegacyDrama!=='undefined'){
   let legacy;try{legacy=LegacyDrama.read(b.text)}catch{}
   if(Object.keys(d.lines).length)set('oldDirection.'+b.id,d);
   remap(legacy,data,b,d)
  }
  if(set('direction.'+b.id,d))set('parser21.'+b.id,true)
 }
 b.direction=d;Drama.plan(data,d);return data
}
function offlineLink(){
 if(Speech.native)return '';
 return '<div class="localLink">'+btn('offline',icon('down',18)+'下载到本机 · 离线听书','light')+'<span id="offhint">'+(get('pack21',false)?'已准备过离线资源，可点开复查':'无需开电脑')+'</span></div>'
}
async function offline(){
 halt();sheet='offline';
 const installed=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 openPanel('下载到本机','<div class="install"><h3>手机独立听书</h3>'+
 (installed?'<p>当前从主屏幕打开。</p>':'<p>iPhone 请先在 Safari 点「分享」→「添加到主屏幕」。如果有「作为网页 App 打开」，请打开它。再从桌面图标进入本页下载，避免重复缓存。</p>')+
 '<p>保存约 127 MB 的语音模型、12 组音色和播放程序。请保持页面打开。声音在手机上合成，无需连接 Windows。图文 PDF 的部分字体映射可能需要联网。</p>'+
 '<progress id="offlineMeter" max="100" value="0"></progress><p id="offlineStatus" role="status">正在检查本机资源…</p><div class="actions">'+btn('installpack','下载并检查','solid')+btn('close','完成','light')+'</div><p class="dim">书架和离线资源只在当前设备保存。系统清理网站数据后可能需要重新下载，请保留原文。</p></div>');
 const label=$('#offlineStatus'),bar=$('#offlineMeter'),button=$('[data-action=installpack]');
 if(!('serviceWorker'in navigator)||!window.caches||!crypto.subtle){button.disabled=true;label.textContent='当前浏览器不支持离线保存，请用 Safari 或 Chrome 正常窗口打开。';return}
 try{
  const info=await offlineTask(false,()=>{});
  if(sheet!=='offline'||busy)return;
  if(info.complete){bar.value=100;label.textContent='已下载到本机 · 可以独立朗读 TXT';button.textContent='重新检查';set('pack21',true)}
  else{label.textContent=(ios&&!installed?'建议先添加到主屏幕，再从图标进入。':'')+'待准备离线资源。';set('pack21',false)}
 }catch{if(sheet==='offline'&&!busy)label.textContent='需要联网完成首次安装，请用 Safari 打开后重试。'}
}
async function offlineTask(install,progress){
 const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
 const active=await Promise.race([navigator.serviceWorker.ready,new Promise((_,bad)=>setTimeout(()=>bad(Error('启动离线服务超时，请联网重试')),55000))]);
 if(!active.active)throw Error('请重新打开听屿，再完成下载');
 return new Promise((resolve,reject)=>{
  let channel=new MessageChannel(),timer;
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>{channel.port1.close();reject(Error('下载超时，可以点继续下载'))},125000)};
  reset();channel.port1.onmessage=e=>{
   let r=e.data;reset();
   if(r.step){progress(r);return}
   clearTimeout(timer);channel.port1.close();
   r.error?reject(Error(r.error)):resolve(r)
  };
  active.active.postMessage({type:install?'installPack':'inspectPack'},[channel.port2])
 })
}
async function downloadPack(){
 let label=$('#offlineStatus'),bar=$('#offlineMeter'),button=$('[data-action=installpack]');
 if(!label||busy)return;
 busy=true;button.disabled=true;button.textContent='准备中…';label.textContent='检查储存空间和网络…';
 try{
  if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
  let result=await offlineTask(true,info=>{bar.value=info.percent;label.textContent=info.step});
  if(!result.complete)throw Error('资源未保存完整，请联网重试');
  bar.value=100;label.textContent='已下载到本机 · 12 组离线音色可用。可关闭电脑，导入 TXT 开始播放。';
  cfg.engine='local';cfg.ensemble=true;saveCfg();set('model',true);set('pack21',true);button.textContent='重新检查';
  if($('#offhint'))$('#offhint').textContent='已下载到本机'
 }catch(err){label.textContent=err.message||'请连接稳定的 Wi-Fi 后继续下载';button.textContent='继续下载'}finally{busy=false;button.disabled=false}
}