'use strict';
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(act,txt,cls='',title='')=>'<button type="button" class="'+cls+'" data-action="'+act+'" '+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+'>'+txt+'</button>';
const ib=(act,name,title,size=22,cls='ico')=>btn(act,icon(name,size),cls,title);
const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('tingyu.'+key))??fallback}catch{return fallback}};
function set(key,val){try{localStorage.setItem('tingyu.'+key,JSON.stringify(val));return true}catch{return false}}
const cfg=Object.assign({},defaults,{engine:window.TINGYU_STUDIO?'studio':'local'},get('settings',{}));
if(cfg.engine==='azure'||(cfg.engine==='studio'&&!window.TINGYU_STUDIO))cfg.engine='local';
if(!get('v2',false)){cfg.engine=window.TINGYU_STUDIO?'studio':'local';cfg.ensemble=true;set('settings',cfg);set('v2',true)}
const saveCfg=()=>set('settings',cfg);
let page='home',sheet='',books=[],current,doc,db,playing=false,query='',activeID,noticeTimer,nap=0,napEnd=false,engineMsg='',busy=false,job=0,downloadURL='',lastPage='home',focusBack,view='cover',voiceFilter='全部',previewing=-1,restore=0;
const demo=[
['灯塔来信','睡前故事',0,'第一章  迟到的信\n海边的邮局每天五点关门。可那天，钟分明已经敲过了六下，木门上的铃铛忽然响了。\n“请问，寄往灯塔的信，还来得及吗？”\n说话的是个背着蓝色书包的小姑娘。她踮起脚，把一封淡黄色的信放在柜台上。收信人那一栏，只端端正正地写着四个字，十年后收。\n老邮差想了想，把信收进了胸前的口袋。\n“来得及。只要有人在等，信就不算迟。”\n第二章  回声\n十年以后，一个年轻的女人走下渡轮，沿着旧石阶，一步一步爬上灯塔。守塔人递给她一封信，纸角已经微微发黄。\n她拆开信，认出了小时候的自己。\n“长大以后，你还会停下来看海吗？”\n她走上露台。海面上最后一束光，正穿过云隙，落在归来的小船上。她没有去看手表。\n那天，她一直坐到星星升起。'],
['星空的回声','科学随笔',1,'仰望夜空时，我们看见的，是一封封赶了很久的信。\n阳光抵达地球，需要大约八分钟。假如你在日落前闭上眼，照在眼睑上的那一缕暖意，出发时，太阳还悬在屋顶之上。\n离我们更远的恒星，送来的光可能已经走过几十年。你出生那年出发的一束光，也许恰好在今夜，落进某个人的眼睛。\n夜空把不同年代的消息，轻轻铺在同一张幕布上。'],
['风过竹林','自然散文',2,'雨停时，我沿着石阶，走进山后的竹林。\n最先听见的，是一滴水从高处落下，敲在宽大的叶子上。接着，又是一滴。\n风从谷底吹上来，整座山像翻过了一页书。\n我在长椅上坐了一会儿，才发现自己已经很久没有这样，安安静静地听完一场雨了。'],
['答案与迷宫','数学趣谈',3,'给你一张画满岔路的迷宫图，再给你一支笔。要找到一条出路，可能要花些工夫。\n可如果朋友已经用红线标好了路线，你只要顺着它走一遍，就知道这条路通不通。\n寻找答案和检查答案，是两件不同的事。数学家好奇的是，如果一类问题的答案可以很快检查，我们是否也总能很快找到答案？\n这就是人们谈论的，P 与 NP 问题。普通迷宫本身有高效的解法。它只帮助我们感受，找和验，有什么区别。'],
['晚风电台','城市故事',4,'夜里十一点，末班车沿着江边缓缓行驶。司机把电台的声音调低了一点。\n“今晚的最后一首歌，送给还在回家路上的人。”\n后排的女孩抬起头。隔着玻璃，整座城市的灯光像一条缓慢游动的鱼。快到站了，街角的小店还亮着灯。她忽然想多走一站，再听一会儿风。'],
['橘子熟了','生活小记',5,'外婆寄来一箱橘子。打开的时候，有一片叶子还连在枝上。\n小时候，我总挑最大的那一颗。外婆却说，试试这颗小的，它挂在树最外面，晒足了太阳。\n我剥开一个小橘子，清亮的香气一下子铺满了整个房间。原来一个冬天，也能装在手心里。']
].map(([title,tag,art,text],i)=>({id:'d'+i,title,tag,art,text,demo:true,date:0}));
demo.unshift({title:'末班船',id:'play1',tag:'四人广播剧',art:0,text:episode,demo:true,date:1});
function notify(s,ms=3300){clearTimeout(noticeTimer);$('#note').textContent=s;$('#note').classList.toggle('on',!!s);noticeTimer=setTimeout(()=>$('#note').classList.remove('on'),ms)}
function report(e){console.error(e);notify(e.message||String(e),5200)}
function graphDB(){
 return new Promise((resolve,reject)=>{let r=indexedDB.open('TingYuLibrary',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('books',{keyPath:'id'});
 r.onsuccess=()=>{db=r.result;resolve()};r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('书架正被另一个页面占用'))})
}
function op(method,arg){return new Promise((resolve,reject)=>{if(!db)return reject(Error('本机存储暂时不可用'));let t=db.transaction('books',method==='getAll'?'readonly':'readwrite'),s=t.objectStore('books'),r=arg===undefined?s[method]():s[method](arg);t.oncomplete=()=>resolve(r.result);t.onabort=()=>reject(Error('书架写入失败，请检查可用空间'))})}
function hydrate(b){Object.assign(b,{pos:0,total:0,marks:[],last:0,done:false},get('pos.'+b.id,{}));return b}
function persist(b=current){if(b)set('pos.'+b.id,{pos:b.pos,total:b.total,marks:b.marks,last:b.last,done:b.done})}
const recent=()=>[...books].sort((a,b)=>Math.max(b.last,b.date)-Math.max(a.last,a.date));
const ratio=b=>b.done?100:Math.floor(100*b.pos/Math.max(1,b.total));
const chIndex=(i=current.pos)=>Math.max(0,doc.chapters.findLastIndex?doc.chapters.findLastIndex(c=>c.at<=i):doc.chapters.filter(c=>c.at<=i).length-1);
const chapterName=()=>doc.chapters[chIndex()].name;
function choose(b){
 if(current!==b){const data=loadBook(b);halt();current=b;doc=data;direction();b.total=data.items.length;b.pos=Math.max(0,Math.min(b.pos,b.total-1));set('current',b.id);persist()}
}
function halt(){playing=false;previewing=-1;Speech.stop();if('mediaSession'in navigator)navigator.mediaSession.playbackState='paused';sync()}
function failed(e){halt();report(e);if(cfg.engine==='local'&&!Speech.native&&!busy)modal('engine')}
function run(){
 if(!current||busy||sheet==='showcase')return;
 if(cfg.ensemble&&cfg.engine==='system'&&doc.names?.length){
  cfg.engine=window.TINGYU_STUDIO?'studio':'local';saveCfg();notify('多人对话使用独立音色。要使用系统声音，可关闭多人分角色演播。',4800)
 }
 if(current.done){current.pos=0;current.done=false}
 playing=true;previewing=-1;current.last=Date.now();persist();sync();
 if('mediaSession'in navigator){navigator.mediaSession.playbackState='playing';if(window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:current.title,artist:voiceLabel(),album:'听屿'})}
 const i=current.pos, atEnd=doc.chapters[chIndex()+1]?.at===i+1;
 Speech.play(doc.items[i],atEnd&&napEnd?null:doc.items[i+1],()=>{
 if(!playing)return;
 if(i+1>=doc.items.length){current.done=true;napEnd=false;persist();halt();notify('已听完《'+current.title+'》');return}
 current.pos=i+1;persist();
 if(napEnd&&atEnd){napEnd=false;halt();notify('本章已听完');return}
 run()
 },failed)
}
function jump(i,resume=playing){
 if(!current)return;halt();current.pos=Math.max(0,Math.min(doc.items.length-1,i));current.done=false;persist();sync();if(resume)run()
}
function toggle(){if(playing)halt();else run()}
function voiceLabel(){return cfg.engine==='system'?(cfg.systemName||'系统声音'):roles[cfg.voice][0]}
const engineLabel=()=>({studio:'千问情感演播',system:'系统朗读',local:'离线人声',azure:'Azure 云端'})[cfg.engine];
const playI=(size=24)=>icon(playing?'pause':'play',size);
function pt(b){return b.done?'已经听完':b.last?'已听 '+ratio(b)+'%':(b.demo?b.tag:b.text.length.toLocaleString()+' 字')}
function cover(b,cls=''){return '<div class="cover '+cls+'">'+artwork(b.art)+'<b>'+esc(Array.from(b.title).slice(0,9).join(''))+'</b></div>'}
function nav(bottom=false){return '<nav class="'+(bottom?'mobile':'topnav')+'">'+[['home','听书','audio'],['library','书架','books'],['voices','声音','mic'],['settings','我的','gear']].map(([p,t,k])=>btn('page:'+p,(bottom?icon(k,23):'')+t,page===p?'selected':'')).join('')+'</nav>'}
function header(){return '<header><div class="wrap head">'+btn('page:home',logo+'听屿','logo')+nav()+'<div class="right">'+ib('search','search','搜索书架')+btn('import',icon('plus',20)+'<span>导入</span>','solid small','导入文档')+'</div></div></header>'}
function mini(){if(!current)return '';return '<aside class="mini"><div class="wrap">'+btn('player',cover(current,'tiny')+'<span><b>'+esc(current.title)+'</b><small id="minor"></small></span>','track')+'<div class="minic">'+ib('prev','prev','上一段',21,'ico desk')+btn('play',playI(),'round playstate','播放')+ib('next','next','下一段',21)+'</div><div class="mix desk">'+btn('voice',icon('mic',18)+esc(voiceLabel()),'tag')+btn('tune',cfg.speed+'×','tag')+ib('chapters','list','章节列表')+'</div><i class="bar"><i id="progress"></i></i></div></aside>'}
function cards(list){return '<div class="cards">'+list.map(b=>btn('open:'+b.id,cover(b)+'<strong>'+esc(b.title)+'</strong><small>'+esc(pt(b))+'</small>','tile')).join('')+'</div>'}
function rows(list){return list.map(b=>'<div class="row bookrow">'+btn('open:'+b.id,cover(b,'tiny')+'<span><b>'+esc(b.title)+'</b><small>'+esc(pt(b))+' · '+(b.demo?'听屿原创':esc(b.tag))+'</small></span>','track')+ib('listen:'+b.id,playing&&current===b?'pause':'play','播放或暂停《'+b.title+'》',20,'light round')+ib('more:'+b.id,'more','管理《'+b.title+'》')+'</div>').join('')||'<div class="empty">没有找到书籍</div>'}
function head(title,action='',label=''){return '<div class="heading"><h2>'+title+'</h2>'+(action?btn(action,label,'muted'):'')+'</div>'}
function home(){
 let b=current;const mine=recent().filter(x=>!x.demo),recentBooks=recent().filter(x=>x.last||!x.demo).slice(0,3);
 return '<section class="hero"><div class="panorama">'+landscape(0,true)+'</div><div class="heroText"><div class="eyebrow">'+icon('wave',19)+(b.last?'继续收听':b.demo?'听屿精选 · '+b.tag:'我的新书')+'</div><h1>'+esc(b.title)+'</h1><p>'+esc(b.last?chapterName()+' · '+pt(b):b.id==='play1'?'码头上，只剩下一盏灯。':b.demo?b.text.split('\n').find(l=>l.length>15)?.split(/[。！？]/)[0]+'。':b.text.slice(0,50))+'</p>'+btn('hero',playI(21)+'<span id="herot">'+(playing?'暂停播放':b.last&&!b.done?'继续播放':'立即收听')+'</span>','solid heroBtn')+'</div></section>'+stage()+
 '<div class="shortcuts">'+[['import','up','导入文件','电子书、文档与字幕'],['paste','paste','粘贴文章','复制网页正文来听'],['voice','mic','挑选声音','试听与调音'],['timer','moon','定时关闭','睡前安心听']].map(([a,k,t,d],i)=>btn(a,'<i class="spot bg'+i+'">'+icon(k,25)+'</i><span><b>'+t+'</b><small>'+d+'</small></span>','shortcut')).join('')+'</div>'+
 (recentBooks.length?head('最近在听','page:library','全部书架')+'<div class="panel">'+rows(recentBooks)+'</div>':'')+
 head('听屿短篇','page:library','全部书籍')+cards(books.filter(x=>x.demo))+
 (!mine.length?'<section class="hint">'+icon('doc',23)+'<span>把喜欢的文章放进书架，下一次打开，接着上次那一句听。</span></section>':'')
}
function library(){
 const filter=b=>b.title.toLowerCase().includes(query.trim().toLowerCase());
 return head('我的书架','paste','粘贴正文')+'<div class="actions">'+btn('import','导入文件','light')+btn('mergeShelf','合并书架散篇','light')+'</div>'+'<label class="search">'+icon('search',21)+'<input id="q" placeholder="搜索书名" value="'+esc(query)+'"></label><div id="matches">'+matches(filter)+'</div>'
}
function matches(fn){let own=recent().filter(b=>!b.demo&&fn(b)),sample=recent().filter(b=>b.demo&&fn(b));return '<div class="panel">'+(own.length?rows(own):'<div class="empty">'+(query?'未找到匹配的导入内容':'还没有导入的书')+btn('import','导入文档','light')+'</div>')+'</div>'+head('原创试听')+'<div class="panel">'+rows(sample)+'</div>'}
function player(){
 let b=current;
 return '<div class="playerTop">'+ib('back','back','返回')+''+btn('director',icon('mic',19)+'角色与情绪','castbtn')+'<div>'+ib('mark','mark','添加或移除书签')+ib('more:'+b.id,'more','更多操作')+'</div></div><section class="player">'+
 '<div class="album">'+cover(b,'big')+'<h1>'+esc(b.title)+'</h1><p id="chapter"></p></div><div class="console">'+
 '<div id="caststrip"></div><div class="caption" id="excerpt"></div><div id="stateMsg" role="status"></div><input aria-label="按段跳转" id="seek" type="range" min="0" max="'+Math.max(1,b.total-1)+'" value="'+b.pos+'"><div class="time"><span id="position"></span>'+btn('reading','查看全文','muted')+'<span id="percent"></span></div>'+
 '<div class="controls">'+ib('chprev','prev','上一章',22)+btn('prev','上段','textbtn','上一段')+btn('play',playI(34),'round playstate large','播放')+btn('next','下段','textbtn','下一段')+ib('chnext','next','下一章',22)+'</div>'+
 '<div class="tools">'+[['chapters','list','目录'],['voice','mic','声音'],['tune','gear',cfg.speed+'×'],['timer','timer',nap||napEnd?'计时中':'定时'],['export','down','导出']].map(([a,k,t])=>btn(a,icon(k,24)+t)).join('')+'</div></div></section>'
}
function excerpt(){let i=current.pos;return [i-1,i,i+1].map(v=>doc.items[v]?btn('at:'+v,(v===i?'<small>'+Drama.attrs(doc.items[v]).emotion+' </small>':'')+esc(doc.items[v].text),v===i?'line active':'line'):'<div class="line"></div>').join('')}
function engineStatus(t){engineMsg=t;for(const el of $$('.engmsg,#stateMsg'))el.textContent=t;if($('#minor')&&current)$('#minor').textContent=t||(playing?stamp(doc.items[current.pos]):voiceLabel()+' · '+pt(current))}
function sync(){
 if(!current)return;
 for(let b of $$('.playstate')){b.innerHTML=playI(b.classList.contains('large')?34:23);b.setAttribute('aria-label',playing?'暂停':'播放');b.title=playing?'暂停':'播放'}
 if($('#herot')){$('#herot').textContent=playing?'暂停播放':current.last&&!current.done?'继续播放':'立即收听';$('.heroBtn svg').outerHTML=playI(21)}
 if($('#progress'))$('#progress').style.width=ratio(current)+'%';
 if($('#caststrip'))$('#caststrip').innerHTML=caststrip();
 if($('#seek')){$('#seek').value=current.pos;$('#percent').textContent=ratio(current)+'%';$('#position').textContent=(current.pos+1)+' / '+current.total+' 段';$('#excerpt').innerHTML=excerpt();$('#chapter').textContent=doc.items[current.pos]?.head?voiceLabel()+' · '+engineLabel():chapterName();$('.playerTop [data-action=mark]').classList.toggle('saved',current.marks.includes(current.pos))}
 if($('#full')){$$('.readline').forEach(n=>n.classList.toggle('active',n.dataset.action==='at:'+current.pos))}
 engineStatus(engineMsg)
}
function theme(){document.documentElement.classList.toggle('night',cfg.dark);document.documentElement.style.setProperty('--font',cfg.font+'px')}
function render(){
 theme();$('#root').innerHTML=(page==='player'?'':header())+'<main class="wrap '+page+'">'+({home,library,player,voices,settings})[page]()+'</main>'+(page==='player'?'':mini()+nav(true));sync()
}
function opts(list,selected){return list.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(t)+'</option>').join('')}
function select(k,t,list){return '<label class="setting"><b>'+t+'</b><select data-k="'+k+'">'+opts(list,cfg[k])+'</select></label>'}
function switcher(k,t){return '<label class="setting"><b>'+t+'</b><input data-k="'+k+'" type="checkbox" '+(cfg[k]?'checked':'')+'></label>'}
const choices=roles.map(([name,desc],i)=>[i,name+' · '+desc]);
function profile(){return '<div class="profile">'+portrait(cfg.voice)+'<div><b>'+esc(voiceLabel())+'</b><small>'+engineLabel()+' · '+cfg.speed+'×</small></div>'+btn('engine','切换引擎','light')+'</div>'}
function voices(inSheet=false){
 let group=['全部','女声','男声','年长','童声'];
 return (inSheet?'':head('声音工坊','tune','调节声音')+btn('feel','听同一个人的三种情绪','light'))+profile()+'<p class="dim">这里设置默认旁白。人物对白请在播放器上方的「角色与情绪」里调整。</p>'+
 '<p class="dim">'+(cfg.engine==='studio'?'千问 1.7B · 9 款基础音色搭配 12 种角色预设。年龄为表演风格，部分预设共用底声。进入播放器的「角色与情绪」可逐句指定演法。':cfg.engine==='system'?'此时用设备自带的语音。角色会调整音高和语速，原声音色取决于设备。选择离线人声可听到 12 种不同音色。':cfg.engine==='local'?'普通话本地合成。年龄是声音表演风格，童声和年长感通过调音模拟。':'使用 Azure 普通话语音。试听和朗读都会把对应文段发送给 Azure。')+'</p>'+
 '<div class="filters">'+group.map(g=>btn('filter:'+g,g,g===voiceFilter?'active':'')).join('')+'</div><div class="voicegrid">'+
 roles.map(([name,desc],i)=>voiceFilter==='全部'||(voiceFilter==='女声'&&i%2===0)||(voiceFilter==='男声'&&i%2===1)||(voiceFilter==='年长'&&[4,5].includes(i))||(voiceFilter==='童声'&&[6,7].includes(i))?
 '<div class="speaker '+(cfg.voice===i?'picked':'')+'">'+btn('pick:'+i,portrait(i)+'<span><b>'+name+'</b><small>'+desc+'</small></span>','choose')+
 ib('test:'+i,previewing===i?'pause':'play','试听'+name,17,'round light')+'</div>':'').join('')+'</div><div class="engmsg" role="status">'+esc(engineMsg)+'</div>'+
 (inSheet?'<div class="actions">'+btn('tune','音色与语速','light')+btn('close','完成','solid')+'</div>':'')
}
function settings(){
 return head('我的听屿')+offlineLink()+profile()+'<div class="panel settinglist">'+
 [['engine','wave','语音引擎',engineLabel()],['tune','gear','声音与语速',cfg.speed+'×'],['dict','text','多音字纠正','按词替换'],['timer','timer','定时关闭',timerText()],['theme',cfg.dark?'sun':'moon','夜间模式',cfg.dark?'已开启':'已关闭'],['help','info','使用帮助','支持的格式与隐私']].map(([a,k,t,h])=>btn(a,icon(k)+'<b>'+t+'</b><span>'+esc(h)+'</span>','setting')).join('')+'</div>'+
 '<p class="dim">书架、书签与进度保存在这台设备上。清除应用数据会移除本机书架，请保留文档原件。</p>'
}
function timerText(){return napEnd?'本章结束':nap?'剩余 '+Math.max(1,Math.ceil((nap-Date.now())/60000))+' 分钟':'未开启'}
function range(k,t,min,max,step,unit='',mult=1){return '<label class="range"><span><b>'+t+'</b><output id="'+k+'Val">'+Number((cfg[k]*mult).toFixed(2))+unit+'</output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" data-k="'+k+'" data-unit="'+unit+'" data-mul="'+mult+'" value="'+cfg[k]+'"></label>'}
function tuning(){return '<div class="tuning">'+select('style','演播节奏',['自然','舒缓','明快'].map(v=>[v,v]))+range('speed','语速',.65,1.65,.05,'×')+range('pitch','音高',-4,4,.5,' 半音')+range('gap','段落停顿',0,1300,50,' 毫秒')+range('volume','播放音量',0,1,.05,'%',100)+
 (cfg.engine==='local'?select('partner','融合另一种音色',choices)+range('mix','融合比例',0,.8,.05,'%',100):'')+
 switcher('ensemble','多人分角色演播')+range('font','跟读字号',16,32,1,' px')+'</div><p class="dim">调节在下一段或重新播放后生效。在「角色与情绪」里给人物配音，支持姓名（情绪）：对白。</p><div class="engmsg"></div><div class="actions">'+btn('reset','恢复默认','muted')+btn('test:'+cfg.voice,'试听','light')+btn('close','完成','solid')+'</div>'}
function engines(){
 const pool=Speech.voices();
 return '<section class="engines">'+(window.TINGYU_STUDIO?'<h3>千问情感演播 · 广播剧</h3><p>用电脑的显卡演绎台词，模型与音色已就绪。首次合成需要加载，听过的段落会缓存在电脑上。</p>'+btn('usestudio','启用情感演播','solid')+'<hr>':'')+'<h3>离线人声 · 普通话</h3><p>'+(Speech.native?'随安装包提供，使用本机计算，首次合成可能需要一点时间。':'首次朗读会自动缓存约 127 MB 语音包。缓存保存在当前浏览器，清理缓存后需要重新载入。')+'</p><div class="actions">'+btn('uselocal',Speech.native||get('model',false)?'启用离线人声':'下载并启用','solid')+(Speech.native?'':btn('filemodel','选择语音包','light'))+'</div><div class="engmsg" role="status">'+esc(engineMsg)+'</div>'+
 '<hr><h3>系统朗读</h3><p>开箱即用，适合性能较低的设备。音色与联网需求由系统提供的语音服务决定，仅供播放。</p>'+
 (pool.length?select('systemName','系统声音',[['','自动选择中文'],...pool.map(v=>[v.name,v.name+' · '+v.lang])]):'')+btn('system','使用系统声音','light')+
 '<hr><h3>Azure 云端人声</h3><p>可选。使用你自己的 Azure Speech 资源，按服务商规则可能产生费用。开启后，朗读、预取下一段及导出的文字将发送至微软。密钥仅保留在本次应用会话。</p>'+
 '<label>资源区域<input id="region" value="'+esc(cfg.region)+'" placeholder="例如 eastasia"></label><label>语音密钥<input type="password" id="secret" autocomplete="off" placeholder="'+(Speech.keyReady()?'已临时配置':'仅输入自己的 Speech 密钥')+'"></label>'+btn('cloud','同意发送并启用云端','light')+(Speech.keyReady()?btn('forget','清除密钥','muted'):'')+'</section>'
}
function openPanel(title,html,wide=false){
 if(!$('#layer').innerHTML)focusBack=document.activeElement;
 $('#root').inert=true;document.body.classList.add('locked');
 $('#layer').innerHTML='<div class="shade"><section class="sheet '+(wide?'wide':'')+'" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="sheethead"><h2 id="modalTitle">'+title+'</h2>'+ib('close','close','关闭')+'</div><div class="sheetbody">'+html+'</div></section></div>';
 $('.sheethead button').focus({preventScroll:true})
}
function close(){
 if(busy)return;
 if($('#show'))$('#show').pause();if(Speech.isPreview()){Speech.stop();previewing=-1}
 if(downloadURL){URL.revokeObjectURL(downloadURL);downloadURL=''}
 batch=[];sheet='';$('#layer').innerHTML='';$('#root').inert=false;document.body.classList.remove('locked');focusBack?.focus?.({preventScroll:true});sync()
}
function modal(kind){
 if(busy)return;
 let b=books.find(x=>x.id===activeID)||current;sheet=kind;
 switch(kind){
 case 'paste':openPanel('粘贴文章','<label>标题<input id="title" maxlength="120" placeholder="留空时使用正文开头"></label><label>正文<textarea rows="9" id="body" placeholder="从网页复制文章正文并粘贴到这里。可一次粘贴多个段落。"></textarea></label><p class="dim">可以直接粘贴小说，或写成「小雨（焦急）：快回来！」。只粘贴网址无法获取正文。也可以把网页另存为 HTML 后导入。</p><div class="actions">'+btn('clipboard','读剪贴板','light')+btn('addtext','加入书架并打开','solid')+'</div>');break;
 case 'voice':openPanel('选择旁白声音',voices(true),true);break;
 case 'engine':openPanel('选择语音引擎',engines());break;
 case 'tune':openPanel('声音与跟读',tuning());break;
 case 'dict':openPanel('发音词典','<p>每行填写一条规则，例如“重庆=崇庆”。只影响送去朗读的文字，原文保持不变。最多 50 条。</p><textarea id="words" rows="8" maxlength="1800" placeholder="重庆=崇庆">'+esc(cfg.dict)+'</textarea>'+btn('words','保存词典','solid'));break;
 case 'timer':openPanel('定时关闭','<p>'+timerText()+'</p><div class="filters">'+[10,15,30,45,60,90].map(n=>btn('nap:'+n,n+' 分钟','light')).join('')+'</div><div class="actions">'+btn('nap:end','听完本章','light')+btn('nap:0','关闭定时','solid')+'</div>');break;
 case 'chapters':openPanel('章节与书签','<div class="toc">'+doc.chapters.map((c,i)=>btn('goto:'+c.at,icon(i===chIndex()?'wave':'list',18)+esc(c.name),i===chIndex()?'active':'')).join('')+'</div>'+head('我的书签')+'<div class="toc">'+(current.marks.map(i=>btn('goto:'+i,'第 '+(i+1)+' 段 · '+esc(doc.items[i]?.text.slice(0,22)))).join('')||'<p class="dim">在播放页轻点书签图标，即可记下这一段。</p>')+'</div>');break;
 case 'reading':{let at=Math.floor(current.pos/100)*100;openPanel('跟读原文','<div id="full"></div>',true);full(at);break}
 case 'more':openPanel('管理书籍','<h3>'+esc(b.title)+'</h3><p>'+b.text.length.toLocaleString()+' 字 · '+esc(pt(b))+'</p><div class="toc">'+btn('restart:'+b.id,icon('play')+'从头收听')+btn('exportbook:'+b.id,icon('down')+'导出 MP3')+(b.demo?'':btn('rename',icon('edit')+'修改书名')+btn('delete',icon('bin')+'从书架删除','danger'))+'</div>');break;
 case 'rename':openPanel('修改书名','<input id="name" maxlength="120" value="'+esc(b.title)+'">'+btn('renamed','保存','solid'));break;
 case 'delete':openPanel('删除书籍','<p>将删除本机书架中的《'+esc(b.title)+'》及其进度和书签。原始文件会保留。</p><div class="actions">'+btn('close','取消','light')+btn('remove','确认删除','solid')+'</div>');break;
 case 'export':openPanel('制作有声书','<h3>'+esc(current.title)+'</h3><p>'+engineLabel()+' · '+esc(voiceLabel())+'</p>'+(cfg.engine==='system'?'<p>导出音频需要使用离线人声或云端人声。先切换引擎，再点导出。</p>'+btn('engine','切换引擎','solid'):'<p>按当前角色、语速与停顿，逐段制作 24 kHz 的 MP3 文件。保持应用在前台。长书建议按章导出。'+(cfg.engine==='azure'?'所选文字会发送给 Azure 并计入用量。':'')+'</p><div class="toc">'+btn('make:chapter',icon('down')+'当前章节 · '+esc(chapterName()))+btn('make:all',icon('books')+'整本书（单文件）')+btn('make:sample',icon('mic')+'试做当前一段')+'</div>'));break;
 case 'help':openPanel('使用帮助','<h3>开始收听</h3><p>从主页导入文件，或复制文章正文，粘贴后加入书架。进入播放页可点击原文定位、切换声音、加书签、定时和导出。</p><h3>格式与限制</h3><p>支持 TXT（UTF-8、GB18030、带标记的 UTF-16）、Markdown、HTML、DOCX、EPUB、带文字层的 PDF、PPTX、ODT、FB2、基础 RTF、CSV、TSV、SRT、VTT、LRC 等。复杂表格和分栏顺序可能需要手动整理。加密书、扫描件、旧版 DOC、图片不直接识别。</p><h3>隐私与后台</h3><p>书架保存在本机，不跨设备同步。离线人声在本机生成，普通话效果最佳，英文和生僻字可能误读。系统声音可能联网，云端朗读发送文本到 Azure。锁屏后系统可能暂停应用，可先导出 MP3 交给音乐播放器。</p><h3>快捷键</h3><p>空格键播放或暂停，左右方向键切换段落。拖入文档也能导入。</p>'+btn('licenses','开源组件声明','light'));break
 }
}
function full(start){
 let end=Math.min(start+100,doc.items.length);$('#full').innerHTML=(start?btn('full:'+(start-100),'前 100 段','light'):'')+doc.items.slice(start,end).map((v,j)=>btn('at:'+(start+j),esc(v.text),'readline '+(current.pos===start+j?'active':''))).join('')+(end<doc.items.length?btn('full:'+end,'接着看','light'):'');
 $('.sheetbody').scrollTop=0;$('#full .active')?.scrollIntoView({block:'center'})
}
function gotoPage(dest){
 if(page!=='player'&&dest==='player')lastPage=page;
 if(page==='voices'&&Speech.isPreview()){Speech.stop();previewing=-1}
 page=dest;render();window.scrollTo(0,0)
}
function refreshVoices(){let y=$('.sheetbody')?.scrollTop||0;if(sheet==='voice'){modal('voice');$('.sheetbody').scrollTop=y}else if(page==='voices'&&!sheet)render()}
function preview(n){
 if(previewing===n&&Speech.isPreview()){halt();refreshVoices();return}
 halt();previewing=n;refreshVoices();Speech.play({text:'山里的雨停了。你听，风从竹林那头，慢慢地吹过来了。',end:true},null,()=>{previewing=-1;refreshVoices()},e=>{failed(e);refreshVoices()},n)
}
function setEngine(engine){halt();cfg.engine=engine;saveCfg();close();render();notify('已启用'+engineLabel())}
function progress(title,s,canCancel=false){
 sheet='working';openPanel(title,'<p id="workMsg" role="status">'+esc(s)+'</p><progress></progress><div class="engmsg"></div>'+(canCancel?btn('cancel','取消','light'):''));$('.sheethead button').disabled=true
}
async function localModel(source){
 halt();busy=true;progress('准备离线人声','首次启动可能需要一点时间，请保持页面打开。');
 try{let info=await Speech.init(source);if(!Speech.native)set('model',!!info.stored);busy=false;setEngine('local');if(!info.stored&&!Speech.native)notify('语音包仅本次有效，可用空间不足或不支持缓存')}
 catch(e){busy=false;close();modal('engine');notify('载入失败，可选择本机语音包或使用系统声音。'+e.message,6500)}
}
async function addBook(title,text,tag){
 let parsed=Drama.read(text);let b={id:'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),title:title.trim().slice(0,120)||text.slice(0,22),tag,art:(books.length+2)%6,text,date:Date.now()};
 await op('put',b);hydrate(b);b.total=parsed.items.length;books.push(b);return b
}
let batch=[];
function arrange(files){
 const fromShelf=!files;
 batch=fromShelf?books.filter(b=>!b.demo).map(b=>({title:b.title,book:b})):
 files.map(file=>({title:file.name.replace(/\.[^.]+$/,''),file}));
 if(batch.length<2){notify('请先导入至少两篇内容');return}
 batch.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN',{numeric:true}));
 sheet='merge';
 openPanel('合成一本','<label>新书名<input id="volume" maxlength="120" placeholder="我的合集"></label>'+
 '<p>按下方顺序连播，原书和进度保留。新书从头开始，重新分角。</p>'+
 '<div class="actions">'+btn('allparts','全选','light')+btn('noneparts','清空选择','light')+'</div>'+
 '<div id="parts">'+batch.map((p,i)=>'<div style="display:flex;align-items:center;gap:6px;padding:6px 0"><label style="display:flex;align-items:center;gap:8px;flex:1;min-width:0"><input style="width:20px;height:20px;flex:none" type="checkbox" value="'+i+'" '+(fromShelf?'':'checked')+'><span>'+esc(p.title)+'</span></label>'+btn('upPart:'+i,'↑','light','上移 '+p.title)+btn('downPart:'+i,'↓','light','下移 '+p.title)+'</div>').join('')+'</div>'+
 '<p id="mergeInfo" role="status"></p><div class="actions">'+(fromShelf?'':btn('separate','分别导入全部文件','light'))+btn('combine','合成一本','solid')+'</div>')
}
async function combine(){
 const selected=$$('#parts input:checked').map(el=>batch[+el.value]);
 const info=$('#mergeInfo');
 if(selected.length<2){info.textContent='请至少勾选两篇';return}
 const title=$('#volume').value.trim()||'我的合集';
 const chunks=[];let size=0;
 busy=true;$('#parts').inert=true;
 try{
  for(const p of selected){
   info.textContent='正在处理 '+p.title;
   let text;
   try{text=p.book?p.book.text:(await Reader.read(p.file)).text;Drama.read(text)}
   catch(e){throw Error(p.title+' · '+e.message)}
   const name=p.title.replace(/[\r\n“「『‘]/g,' ').trim().slice(0,66);
   const heading=/^(?:第\s*[一二三四五六七八九十百千万零〇两\d]+\s*[章节回卷集篇讲]|chapter\s+\d+\b|序章|尾声)/i;
   const first=text.trimStart().split('\n',1)[0].trim();
   if(first.length>=90||!heading.test(first)){
    const label=heading.test(name)?name:'第'+(chunks.length+1)+'篇 '+name;
    text=label+'\n'+text
   }
   size+=text.length+(chunks.length?2:0);
   if(size>3500000)throw Error('超过 350 万字符，请减少选中的篇数后分卷合并');
   chunks.push(text)
  }
  const b=await addBook(title,chunks.join('\n\n'),'合集');
  busy=false;close();query='';choose(b);gotoPage('player');notify('已合并 '+selected.length+' 篇，可在目录中切换')
 }catch(e){info.textContent=e.message;report(e)}
 finally{busy=false;if($('#parts'))$('#parts').inert=false}
}
async function importFiles(files,separate=false){
 if(!busy&&!separate&&files.length>1)return arrange(files);
 if(!files.length||busy)return;busy=true;progress('导入文档','正在读取…');let errs=[],added=[];
 for(let file of files){
 const info=t=>$('#workMsg').textContent=t;info(file.name);
 try{let {title,text}=await Reader.read(file,info);added.push(await addBook(title,text,file.name.split('.').pop().toUpperCase()))}
 catch(e){errs.push(file.name+' · '+e.message)}
 }
 busy=false;close();
 if(added.length){choose(added[0]);query='';gotoPage(added.length>1?'library':'player');notify('已导入 '+added.length+' 本')}
 if(errs.length){sheet='errors';openPanel('有 '+errs.length+' 个文件未导入',errs.map(t=>'<p>'+esc(t)+'</p>').join(''))}
}
async function make(mode){
 halt();busy=true;let token=++job;
 let i=chIndex(),start=mode==='all'?0:mode==='chapter'?doc.chapters[i].at:current.pos,end=mode==='all'?doc.items.length:mode==='chapter'?(doc.chapters[i+1]?.at??doc.items.length):start+1;
 let name=(current.title+(mode==='all'?'':mode==='chapter'?'-'+chapterName():'-试听')).replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,105)+'.mp3';
 progress('正在制作 MP3','准备声音…',true);
 try{
 let blob=await Speech.encode(doc.items.slice(start,end),(i,n)=>{$('progress').value=i/n;$('#workMsg').textContent='第 '+(i+1)+' / '+n+' 段，请保持页面打开。'},()=>token===job);
 if(token!==job)return;
 busy=false;sheet='ready';downloadURL=URL.createObjectURL(blob);
 openPanel('音频已生成','<h3>'+esc(name)+'</h3><p>'+(blob.size/1048576).toFixed(2)+' MB · MP3</p><audio controls src="'+downloadURL+'"></audio><div class="actions"><a class="solid" id="saveAudio" download="'+esc(name)+'" href="'+downloadURL+'">保存 MP3</a>'+(navigator.canShare&&navigator.canShare({files:[new File([blob],name,{type:'audio/mpeg'})]})?btn('share','分享或存储','light'):'')+'</div>');
 if(window.TINGYU_STUDIO&&!window.TINGYU_PHONE){
 let b=$('#saveAudio');b.textContent='保存到导出目录';b.onclick=async e=>{e.preventDefault();try{let r=await fetch('./save',{method:'POST',headers:{'Content-Type':'audio/mpeg','X-Name':encodeURIComponent(name)},body:blob});if(!r.ok)throw Error('没有保存成功');b.textContent='已保存到导出目录';notify('已存入 '+(await r.text()),6500)}catch(e){report(e)}}
 }
 if(window.AndroidReader)$('#saveAudio').onclick=async e=>{e.preventDefault();try{AndroidReader.beginFile(name);for(let pos=0;pos<blob.size;pos+=49152){let bytes=new Uint8Array(await blob.slice(pos,pos+49152).arrayBuffer());AndroidReader.filePart(btoa(String.fromCharCode(...bytes)))}AndroidReader.endFile()}catch(e){report(e)}};
 if($('[data-action=share]'))$('[data-action=share]').onclick=()=>navigator.share({files:[new File([blob],name,{type:'audio/mpeg'})]}).catch(()=>{})
 }catch(e){if(token===job){busy=false;close();report(e)}}
}

async function action(key){
 const [a,v]=key.split(':'),book=books.find(x=>x.id===(v||activeID)),n=Number(v);
 if(busy&&a!=='cancel')return;
 switch(a){
 case 'page':query='';gotoPage(v);break;
 case 'search':query='';gotoPage('library');$('#q').focus();break;
 case 'mergeShelf':arrange();break;
 case 'allparts':case 'noneparts':for(const el of $$('#parts input'))el.checked=a==='allparts';break;
 case 'upPart':case 'downPart':{
  const row=$('#parts input[value="'+n+'"]').parentNode.parentNode;
  const up=a==='upPart',next=up?row.previousElementSibling:row.nextElementSibling;
  if(next){if(up)next.before(row);else next.after(row);row.scrollIntoView({block:'nearest'})}
  break
 }
 case 'combine':await combine();break;
 case 'separate':{const files=batch.map(p=>p.file);close();await importFiles(files,true);break}
 case 'import':$('#files').click();break;
 case 'filemodel':$('#pack').click();break;
 case 'open':case 'listen':{let same=current===book;choose(book);gotoPage('player');if(a==='listen'||!same)toggle();break}
 case 'player':gotoPage('player');break;
 case 'hero':if(current.id==='play1'&&!current.last&&!playing)showcase();else{gotoPage('player');toggle()};break;
 case 'back':gotoPage(lastPage);break;
 case 'play':toggle();break;
 case 'prev':case 'next':jump(current.pos+(a==='prev'?-1:1));break;
 case 'chprev':case 'chnext':{let c=doc.chapters[chIndex()+(a==='chprev'?-1:1)];if(c)jump(c.at);else if(a==='chprev')jump(0);else notify('已经是最后一章');break}
 case 'mark':{let idx=current.marks.indexOf(current.pos);if(idx>=0)current.marks.splice(idx,1);else current.marks.push(current.pos);persist();sync();notify(idx>=0?'已移除书签':'书签已保存到目录');break}
 case 'at':case 'goto':close();jump(n,a==='goto'||playing);break;
 case 'full':full(n);break;
 case 'filter':voiceFilter=v;refreshVoices();break;
 case 'pick':{let on=playing;halt();cfg.voice=n;if(cfg.engine==='system')cfg.systemName='';saveCfg();render();refreshVoices();notify('默认旁白已选 '+roles[n][0]+' · '+engineLabel());if(on)run();break}
 case 'test':preview(n);break;
 case 'close':close();if(page==='voices'||page==='settings')render();break;
 case 'nap':napEnd=v==='end';nap=n>0?Date.now()+n*60000:0;close();render();notify('定时关闭 · '+timerText());break;
 case 'theme':cfg.dark=!cfg.dark;saveCfg();render();break;
 case 'reset':for(let k of ['speed','pitch','mix','partner','gap','volume','ensemble','dialog','second','font','style'])cfg[k]=defaults[k];saveCfg();render();modal('tune');break;
 case 'words':cfg.dict=$('#words').value.trim();saveCfg();close();notify('已保存发音词典');break;
 case 'director':director();break;
 case 'fix':fixLine(v);break;
 case 'retake':retake();break;
 case 'multiEngine':enableCast();director();break;
 case 'offline':await offline();break;
 case 'installpack':await downloadPack();break;
 case 'direct':director(n);break;
 case 'showcase':showcase();break;
 case 'feel':feelings();break;
 case 'castreel':reel();break;
 case 'replay':replay(n);break;
 case 'asvoice':close();cfg.voice=n;saveCfg();render();notify('已将'+roles[n][0]+'设为默认旁白');break;
 case 'editshow':close();choose(books.find(b=>b.id==='play1'));gotoPage('player');director(0);break;
 case 'speakline':close();gotoPage('player');jump(n,true);break;
 case 'resetcast':if(confirm('重置本书的角色、逐句情绪和表演指导？')){current.direction={cast:{},lines:{}};set('direction.'+current.id,current.direction);Drama.plan(doc,current.direction);sync();director()}break;
 case 'pair':await pair();break;
 case 'startlan':await lan($('#lanIP').value);break;
 case 'stoplan':await lan('');break;
 case 'usestudio':setEngine('studio');break;
 case 'system':cfg.ensemble=false;setEngine('system');notify('系统朗读使用单人声音。开启多人分角色演播会切回独立声库。',4600);break;
 case 'uselocal':await localModel(Speech.native?'native':'download');break;
 case 'forget':Speech.setKey('');setEngine('system');break;
 case 'cloud':{let region=$('#region').value.trim().toLowerCase(),key=$('#secret').value.trim();if(!/^[a-z0-9]{3,28}$/.test(region)||(!key&&!Speech.keyReady()))return notify('请检查语音资源的区域和密钥');cfg.region=region;if(key)Speech.setKey(key);setEngine('azure');break}
 case 'clipboard':try{$('#body').value=await navigator.clipboard.readText()}catch{notify('请长按正文框或按 Ctrl+V 直接粘贴')};break;
 case 'addtext':{let t=Reader.clean($('#body').value);let b=await addBook($('#title').value,t,'文章');close();choose(b);gotoPage('player');break}
 case 'more':activeID=v;modal('more');break;
 case 'exportbook':case 'restart':close();choose(book);gotoPage('player');if(a==='restart')jump(0,true);else modal('export');break;
 case 'renamed':{let name=$('#name').value.trim();if(!name)return notify('请填写书名');await op('put',{...book,title:name});book.title=name;close();render();break}
 case 'remove':if(!book.demo){await op('delete',book.id);books=books.filter(b=>b!==book);set('pos.'+book.id,null);set('direction.'+book.id,null);set('parser21.'+book.id,null);set('oldDirection.'+book.id,null);if(current===book)choose(recent()[0]);close();gotoPage('library')}break;
 case 'make':await make(v);break;
 case 'cancel':job++;busy=false;Speech.stop();close();notify('导出已取消');break;
 case 'licenses':{let t=await (await fetch('./licenses.txt')).text();openPanel('开源组件声明','<pre>'+esc(t)+'</pre>');break}
 default:modal(a)
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-action]');if(b)action(b.dataset.action).catch(report);else if(e.target.classList.contains('shade'))action('close')});
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.k;
 if(el.id==='q'){query=el.value;$('#matches').innerHTML=matches(b=>b.title.toLowerCase().includes(query.trim().toLowerCase()))}
 if(el.id==='seek')$('#position').textContent=(+el.value+1)+' / '+current.total+' 段';
 if(!k){if(el.dataset.duo)recast(el);else directChange(el);return;}
 cfg[k]=el.type==='checkbox'?el.checked:typeof defaults[k]==='number'?Number(el.value):el.value;saveCfg();theme();directChange(el);
 if(el.type==='range')$('#'+k+'Val').textContent=Number((cfg[k]*Number(el.dataset.mul)).toFixed(2))+el.dataset.unit;
 if(k==='ensemble'&&cfg.ensemble)enableCast();
 if(k==='speed')$$('[data-action=tune]').filter(b=>!b.closest('.sheet')&&b.textContent.includes('×')).forEach(b=>b.lastChild.textContent=cfg.speed+'×')
});
document.addEventListener('change',e=>{
 let el=e.target;
 if(el.id==='seek')jump(Number(el.value));
 if(el.id==='files'){let list=Array.from(el.files);el.value='';importFiles(list).catch(report)}
 if(el.id==='pack'&&el.files[0]){let f=el.files[0];el.value='';localModel(f)}
});
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>{e.preventDefault();importFiles(Array.from(e.dataTransfer.files)).catch(report)});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(sheet)action('close');else if(page==='player')action('back');return}
 if(sheet||busy||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();action(e.key==='ArrowLeft'?'prev':'next')}
});
window.appBack=()=>{if(sheet){action('close');return true}if(page!=='home'){gotoPage(page==='player'?lastPage:'home');return true}return false};
setInterval(()=>{if(nap&&Date.now()>=nap){nap=0;halt();notify('已定时关闭');if(!sheet)render()}},1000);
if('mediaSession'in navigator)for(const [cmd,fn] of Object.entries({play:()=>!playing&&run(),pause:halt,nexttrack:()=>jump(current.pos+1),previoustrack:()=>jump(current.pos-1)}))try{navigator.mediaSession.setActionHandler(cmd,fn)}catch{}
async function start(){
 let stored=[];try{await graphDB();stored=await op('getAll')}catch{notify('书架存储不可用，建议用常规浏览窗口打开。',5000)}
 books=[...demo,...stored].map(hydrate);choose(books.find(b=>b.id===get('current',null))||recent()[0]);render();
 let params=new URLSearchParams(location.search);if(params.has('shareText')||params.has('shareUrl')){modal('paste');$('#title').value=params.get('shareTitle')||'';$('#body').value=params.get('shareText')||params.get('shareUrl');history.replaceState(null,'',location.pathname)}
 if(location.hash==='#pair'&&window.TINGYU_STUDIO)pair().catch(report);
 if(location.hash==='#demo')showcase();
 if(!Speech.native&&'serviceWorker'in navigator&&location.protocol==='https:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{});
 if(location.hash==='#offline')offline().catch(report)
 }
 if(window.TINGYU_STUDIO||window.TINGYU_LITE){const ping=()=>fetch('./alive',{cache:'no-store'}).catch(()=>{});setInterval(ping,45000)}
}
start().catch(report);