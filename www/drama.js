'use strict';
const Drama=(()=>{
 const moods=['自然','讲述','焦急','惊喜','释然','温柔','难过','生气','低语','紧张','开心','坚定','疑惑'];
 const fx=[[1,1],[.97,.98],[1.14,1.08],[1.09,1.12],[.92,.98],[.91,1],[.83,.92],[1.08,.96],[.84,.94],[1.07,1.03],[1.09,1.07],[.96,.95],[.95,1.05]];
 const idea=[['焦急',/快点|快来|急忙|焦急|等等|救命|别走|喊道|急道|快跑|急切|快！/],['惊喜',/惊喜|惊呼|居然|竟然|不敢相信|天哪|真的吗|哇[！啊]/],['释然',/松了|放心了|吓死|还好|幸好|终于|释然/],['难过',/哽咽|流泪|泪水|抽泣|哭|悲伤|委屈|难过|呜呜|伤心/],['生气',/滚[！开]|可恶|愤怒|生气|怒|闭嘴|吼|住口|混蛋|凭什么/],['低语',/压低|低声|小声|耳语|低语|悄声|嘘/],['紧张',/紧张|发抖|怕|颤|恐惧|别过来/],['开心',/高兴|欣喜|开心|哈哈|嘻嘻|大笑|笑道|欢呼|太好了/],['温柔',/安慰|含笑|温柔|轻声|微笑|别担心|别急|没事|柔声/],['坚定',/一定|必须|保证|坚定|坚决|绝不/],['疑惑',/不解|疑惑|[?？]/]];
 function mood(s,def){return idea.find(([,r])=>r.test(s))?.[0]||def}
 const female=/^(?:女|女方|女一|女二|姐|妹|妈|娘|女的|女孩儿|女配|女主人公)$|她|女士|姑娘|女孩|女生|女声|女人|女孩子|奶娘|女医生|女警|女生|少妇|女友|闺蜜|小妹|夫人|丫鬟|女童|老太太|姑娘|女朋友|阿姐|女子|少女|小姐|公主|女主|姐姐|妹妹|母亲|阿姨|嫂子|奶奶|外婆|婆婆|夫人|娘子|妻子|媳妇|妈妈|师姐|师妹|女儿|丫头|闺女|太太|新娘|皇后|女王|老婆|王妃|女侠|小雨|小雪|小梅|林夏|小红|小丽|小美|小芳|小雅|小兰|小月|小花|姑姑|阿娘|婶婶|大姐|大妈|女同学/;
 const male=/^(?:男|男方|男一|男二|哥|弟|爸|爹|男的|男孩儿|男配|男主人公)$|他|男士|男生|男人|男子|男声|男孩|少年|男主|大哥|哥哥|弟弟|父亲|爸爸|大叔|老伯|老爷|爷爷|大爷|老先生|公子|大伯|老邮差|老者|老头|船长|小明|小王|小刚|小强|师兄|师弟|先生|将军|丈夫|老公|少爷|王爷|皇帝|儿子|外公|叔叔|小伙|大叔|小子|大汉|男友|男童|男朋友|公公|小哥|二哥|阿哥|老爸/;
 const verbs='(?:开口问|开口说|开口道|开口|轻声说|回答|答复|反问|问道|回应|说道|说着|问她|问他|问我|答道|笑问|回了一句|说了一句|说道|应道|开口回答|接话|接道|接着说|追问|回道|问|说|笑道|喊道|吼道|道|喊|叫|吼|嘀咕|嘟囔|解释|叹|答|嚷|惊呼|质问|安慰|打断|提醒|嘲讽|喃喃|低语|怒斥|冷笑|笑|哭诉|嘱咐|应道|应声|应了一声|嘶吼|命令|告诫|补充|嗔道|劝道|说道)';
 const verbEnd=new RegExp(verbs+'(?:道|着|了|出声|了一声|了一句|起来)?$');
 const mods=/(?:便|忙|也|遂|又忙|才|赶紧|便又|正|只听|随即|却|顿时|连忙|忽然|急忙|又|低声|小声|轻声|轻轻|轻|高声|大声|转身|微笑着|笑着|笑|温柔|冷冷|平静|焦急|惊讶|开心|紧张|生气|慢慢|压低声音|愤怒|柔声|怒|急|缓缓|着急|淡淡|悄声|颤声|不禁|犹豫|小心翼翼|咬牙|忍不住|点点头|点头|摇头|低着头|抬头|一脸疑惑|轻叹|开口|接着|眨了眨眼|喃喃|赶紧|哽咽|一边哭一边|泣不成声|哭着|突然|赶忙|微微一笑|苦笑|皱眉|地|着)$/;
 function strip(s){for(let i=0;i<8;i++){const n=s.replace(mods,'');if(s===n)break;s=n}return s}
 const labelRx=/^([\u4e00-\u9fff·]{1,8}|[a-zA-Z]{1,16})\s*(?:[（(【\[]([^）)】\]]{1,10})[）)】\]])?\s*[：:]\s*(.+)$/u;
 const badLabel=/^(?:时间|作者|翻译|标题|导语|原文|摘要|正文|简介|注意|说明|提示|例如|来源|小结|日期|结论|备注|链接|网址|https?|注|第.+|问题|答案|原因|地址|地点|内容|电话|例子|序言|前言|书名|出版社|结果|参考|总结|其中|背景|方法|警告|读者|理由|编辑|译者|编者|邮箱|书名|备注|来自|更新|答案是)$/i;
 const ambiguous=/^(?:你|您|人群|有人|对方|那人|众人|大家|他们|她们|我们|你们|几人|其中一人|声音|一个声音|有人在|接着|突然|随即|连忙|随后|接下来|最后|继续|不过|同时|便|才|只|又|还|地|听到|这才|不由|看着|转头|然后|当即|谁|什么|难道|不|忍不住)$/;
 const sexOf=w=>female.test(w)?'f':male.test(w)?'m':'';
 // Weak name hints only choose between otherwise unknown voices. Explicit cues and book settings win.
 const hint=w=>/[婷娜妮嫣娟婉媛姗娅黛妍婧婕娴蕾瑶琳薇萱]/.test(w)?'f':/[鹏雄伟磊刚强浩锋杰凯俊勇]/.test(w)?'m':'';
 function infer(raw,after=false){
  let ctx=raw.trim().replace(/^[，。！？、,!?]\s*/,'');
  if(!ctx)return '';
  const spans=ctx.split(/[。？！!?；;“”「」『』]/).map(v=>v.trim()).filter(Boolean);
  let a=(after?spans[0]:spans.at(-1))||'';
  a=a.replace(/[：:，,\s]+$/g,'').replace(/^[，,、\s]+/,'');
  if(after)a=a.split(/[，,：:]/)[0];
  const m=a.match(verbEnd);
  if(!m){
   // A colon following an action often introduces a line spoken by its subject.
   if(!after&&/[：:]$/.test(ctx)){
    const action=a.match(/^([\u4e00-\u9fff·]{1,5}?)(?:缓缓|轻轻|忽然|突然|转身|笑了|点了|摇了|皱了|望着|抬起|看着|点头|停顿|沉默|一愣|一惊|顿了|一笑|一叹|推开|走到|抿了|叹了|抬头|开了口|看了)/);
    if(action&&!ambiguous.test(action[1]))return action[1]
   }
   return ''
  }
  let left=a.slice(0,m.index).trim();
  let cut=left.split(/[,，]/),last=cut.pop()||'';
  let v=strip(last).trim();
  if(!v&&cut.length){
   v=cut.slice().reverse().find(t=>!(/^(?:慌|急|忙|笑|见|便|却|连忙|一时|忍不住|似乎|随即|然后|又|抬|轻|低|脸|不禁|摇|点|含|赶|看|想|转|停|走|叹|皱|压|伸|沉|慢|一边)/.test(t)))||cut[0]
  }
  v=v.replace(/^(?:这时|这时候|随后|只听见|只听|只见|此时|忽然|突然|接着|于是|一旁的|身边的|站在旁边的|那位|那个|一个|年轻的|那名|那|一名|而|但|但是|然后|原来是)/,'').trim();
  v=v.split(/(?:见问|听罢|听后|听见|一听|看了|看见|看完|望了|盯了|摸挲|摸着|摸了|伸手|抬手|放下|接过|凑到|拉着|拉住|看著|望著|转过身|转头|转身|对着|冲着|面向|望向|看向|看着|望着|盯着|听完|听了|闻言|抬头|低头|回过头|扭头|推门|停下|走过来|走上前|忍不住|走到|拍了|抿了|皱了|眨了|摇了|点了|叹了|笑了|一边|开口|回头|对|冲|朝|向|跟)/)[0];
  v=strip(v).trim();
  // A subject pronoun can be followed by a whole action phrase.
  if(/^[他她](?!们|的|人|家|俩)/.test(v))v=v[0];
  if(!v||ambiguous.test(v)||!/^([\u4e00-\u9fff·]{1,6}|[a-zA-Z]{1,16})$/.test(v))return '';
  return v
 }
 function read(text){
  if(typeof text!=='string'||text.length>3500000)throw Error('请把书分成 350 万字以内的分卷');
  const parts=[],names=[],actors=new Map(),sexes=new Map(),used=new Set(),seenBySex={m:'',f:''};
  const preferred={f:[2,8,0,10,4,6],m:[1,3,11,9,5,7]};
  const anonymous=['对白甲','对白乙'];
  let prev='',pair=[],scene=0,lead='',tail='',cutScene=false;
  function newScene(){prev='';pair=[];seenBySex.m=seenBySex.f='';lead='';tail='';cutScene=true;scene++}
  function put(str,who='',m='',guess=false,context='',forced=''){
   str=str.trim();if(!str||!/[0-9A-Za-z\u00c0-\u02af\u3007\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uff10-\uff19]/.test(str))return;
   if(who==='旁白')who='';
   if(who){
    let sex=forced||sexOf(who);
    if(forced)sexes.set(who,forced);
    if(/^(他|她)$/.test(who)&&seenBySex[sex])who=seenBySex[sex];
    if(!sex)sex=sexes.get(who)||'';
    if(!actors.has(who)){
     const wanted=sex||hint(who)||(prev&&actors.has(prev)?(actors.get(prev)%2?'f':'m'):'f');
     let special=/爷爷|老爷|大伯|老伯|老人|老邮差|大叔|老先生|老者|外公/.test(who)?5:/奶奶|婆婆|大娘|外婆|阿姨/.test(who)?4:/男孩|弟弟/.test(who)?7:/女孩|妹妹|小姑娘/.test(who)?6:-1;
     const pool=preferred[wanted];
     let n=special>=0&&special%2===(wanted==='m'?1:0)?special:pool.find(k=>!used.has(k))??pool[0];
     if(sex)sexes.set(who,sex);
     actors.set(who,n);used.add(n);names.push(who)
    }
    if(sex&&!/^(他|她)$/.test(who))seenBySex[sex]=who;
    pair=[who,...pair.filter(k=>k!==who)].slice(0,2);prev=who
   }
   let emotion=moods.includes(m)?m:mood(context+' '+str,who?'自然':'讲述');
   parts.push({str,who,actor:actors.get(who)??0,emotion,guess,sex:who?sexes.get(who)||'':'',scene,reset:cutScene});cutScene=false;
   if(parts.length>125000)throw Error('段落过多，请分卷导入')
  }
  const src=Reader.clean(text).replace(/[﹁﹂]/g,s=>s==='﹁'?'「':'」');
  let rawLines=src.replace(/([。！？!?][”」』"]?)\s*(?=(?:男|女|男生|女生|男声|女声|男孩|女孩|男人|女人|男主|女主|旁白|他|她)[：:])/gu,'$1\n').split(/\n+/);
  const lines=[];
  let block='',closing='';
  for(let line of rawLines){
   line=line.trim();if(!line)continue;
   if(block&&line.includes(closing)&&!line.startsWith('“')&&!line.startsWith('「')&&!line.startsWith('『')){line=block+line;block='';closing=''}
   else if(block){
    if(block.length<300&&!/^[“「『"]|^第.{1,9}[章回卷节]/.test(line)){block+=line;continue}
    lines.push(block);block='';closing=''
   }
   const o=line.match(/(?:“[^”]*|「[^」]*|『[^』]*|‘[^’]*)$/);
   if(o){block=line;closing=({'“':'”','「':'」','『':'』','‘':'’'})[o[0][0]];continue}
   lines.push(line)
  }
  if(block)lines.push(block);
  const quoteRx=/“([^”]+)”|「([^」]+)」|『([^』]+)』|‘([^’]+)’|"([^"]+)"|^'([^']+)'$/gu;
  for(let j=0;j<lines.length;j++){
   let line=lines[j];
   if(line.length<100&&/^(?:#{1,6}\s*|第\s*[一二三四五六七八九十百千万零〇两\d]+\s*[章节回卷集篇讲]|chapter\s*\d+|序章|尾声)/i.test(line)){
    newScene();put(line,'','讲述');continue
   }
   let lab=line.match(labelRx);
   if(lab&&!verbEnd.test(lab[1])&&!badLabel.test(lab[1])&&(!/[“「『‘"]/.test(lab[3])||/^[“「『‘"][^”」』’"]+[”」』’"]$/.test(lab[3]))){
    const code=lab[2]||'',gender=/^(?:男|男性|男声|男生|男主)/.test(code)?'m':/^(?:女|女性|女声|女生|女主)/.test(code)?'f':'';
    put(lab[3].replace(/^[“「『‘"]|[”」』’"]$/g,''),lab[1],code.split(/[，,·、]/).at(-1),false,code,gender);
    lead='';tail='';continue
   }
   const matches=Array.from(line.matchAll(quoteRx));
   const plain=!matches.length&&line.match(/^(.{1,32}?[：:])\s*(.+)$/);
   if(plain&&infer(plain[1])){put(plain[1],'','讲述');put(plain[2],infer(plain[1]),'',false,plain[1]);lead='';tail='';continue}
   if(!matches.length){
    if(line.length>180){newScene()}
    if(/^[—–-]{1,2}\s*[\u3400-\u9fffA-Za-z]/.test(line)){
     const w=lead||pair[1]||(prev===anonymous[0]?anonymous[1]:anonymous[0]);
     put(line.replace(/^[—–-]+\s*/,''),w,'',!lead,tail);lead='';tail='';continue
    }
    put(line,'','讲述');
    lead=/[：:，,]$/.test(line)?infer(line.replace(/[，,]$/,'')):'';
    tail=lead?line.slice(-22):'';continue
   }
   let p=0;
   for(let k=0;k<matches.length;k++){
    const match=matches[k],next=matches[k+1],stop=match.index+match[0].length;
    const before=line.slice(p,match.index),after=line.slice(stop,next?.index??line.length),say=match.slice(1).find(Boolean);
    const pre=(!k&&lead&&!before.trim()?lead:(k&&/^[^。！？!?]*[。！？!?]\s*$/.test(before)?'':infer(before))),post=(next&&/[：:]\s*$/.test(after)&&!/[。！？!?；;]/.test(after))?'':infer(after,true);
    let w=pre||post;
    if(!w&&/^[\u4e00-\u9fff·]{1,6}[：:]$/.test(before.trim())){
     const name=before.trim().slice(0,-1);
     if(!badLabel.test(name)&&!verbEnd.test(name)&&!ambiguous.test(name))w=name
    }
    if(!w&&!next&&!after.trim()&&lines[j+1]&&!/[“「『"：:]/.test(lines[j+1])&&/^[他她]/.test(lines[j+1]))w=infer(lines[j+1],true);
    if(!w&&before&&!/[，。！：？,:!?]\s*$/.test(before)&&after&&!/[。！？!?]/.test(say))continue;
    if(!w&&before&&/(?:所谓|命名为|被称作|被称为|写着|叫作|名为|叫做|题为|所谓的|这个词|两个字|关于|中的|这句)$/.test(before))continue;
    put(before,'','讲述');
    let inferred=false;
    if(!w){
     inferred=true;
     if(k&&prev&&/^[，,]?(?:又|接着|继续|停顿|顿了顿|补充|说完|接下去)/.test(before))w=prev;
     else w=pair[1]||(prev===anonymous[0]?anonymous[1]:anonymous[0]);
    }
    const context=pre?(before||tail).slice(-20):post?after.slice(0,18):'';
    put(say,w,'',inferred,context);p=stop;lead='';tail=''
   }
   if(p<line.length)put(line.slice(p),'','讲述');
   lead='';tail='';
  }
  if(!parts.length)return Reader.split(text);
  const result={items:[],chapters:[],names,actors,sexes};let count=0,turn=-1,prevScene=-1;
  for(const part of parts){
   if(part.scene!==prevScene){turn=-1;prevScene=part.scene}
   if(part.who)turn++;
   const chunk=/^https?:\/\/\S+$/i.test(part.str)?{items:[{text:part.str.slice(0,66),end:true}],chapters:[]}:Reader.split(part.str);
   if(!result.chapters.length||chunk.items[0].head||count>3500){
    result.chapters.push({at:result.items.length,name:chunk.items[0].head?chunk.chapters[0].name:result.chapters.length?'第 '+(result.chapters.length+1)+' 节':'正文'});count=0
   }
   count+=part.str.length;
   for(const it of chunk.items){result.items.push({...it,index:result.items.length,who:part.who,actor:part.actor,emotion:part.emotion,guess:part.guess,sex:part.sex,scene:part.scene,turn:part.who?turn:-1});if(result.items.length>125000)throw Error('段落过多，请分卷导入')}
  }
  return result
 }
 function plan(data,d){
  const mode=d.mode||'auto',maleVoice=d.male??1,femaleVoice=d.female??2;
  let slots=new Map(),last='',lastSex='',lastTurn=-1,scene=-1,selected=0;
  const known=new Map();
  for(const name of data.names||[]){
   const v=d.cast?.['@'+name],s=v!=null?(v%2?'m':'f'):data.sexes?.get(name);
   if(s)known.set(name,s)
  }
  for(let i=0;i<data.items.length;i++){
   let it=data.items[i];if(!it.who)continue;
   if(it.scene!==scene){scene=it.scene;lastTurn=-1;lastSex='';last='';slots=new Map()}
   if(it.turn!==lastTurn){
    const name=it.who;
    const explicit=known.get(name);
    let sex=explicit||slots.get(name);
    if(!sex){
     if(lastSex)sex=(mode==='auto'&&hint(name))||(lastSex==='m'?'f':'m');
     else{
      const follow=data.items.slice(i+1,i+10).find(t=>t.scene===scene&&t.who&&t.who!==name&&t.turn!==it.turn);
      const other=follow&&known.get(follow.who),weak=follow&&hint(follow.who);
      sex=other?(other==='m'?'f':'m'):mode==='maleFirst'?'m':mode==='femaleFirst'?'f':hint(name)||(weak?(weak==='m'?'f':'m'):(it.actor%2?'m':'f'))
     }
    }
    if(!explicit&&it.guess&&name.startsWith('对白')&&last!==name&&sex===lastSex)sex=lastSex==='m'?'f':'m';
    slots.set(name,sex);lastSex=sex;last=name;lastTurn=it.turn;
    selected=(mode==='auto'&&it.actor%2===(sex==='m'?1:0))?it.actor:(sex==='m'?maleVoice:femaleVoice)
   }
   it.voice=selected
  }
 }
   const prompts=['用普通话，清晰地读出原文。','普通话朗读，请忠实于台词，语气自然，稍作停顿。','口语自然流畅，咬字准确，按原句朗读。','用标准普通话，按原文逐字说，语气轻快。'];
 function attrs(it){

  let edits=current?.direction||{},row=edits.lines?.[it.index]||{},who=it.who||'旁白';
  const actor=row.n??edits.cast?.['@'+who]??(it.who?(it.voice??it.actor):cfg.voice);
  return {n:cfg.ensemble?actor:cfg.voice,emotion:row.mood||it.emotion||'自然',guide:row.take?((row.guide||'')+' '+prompts[row.take-1]).trim().slice(0,99):row.guide||((row.mood||it.emotion)==='开心'&&actor===1?'用标准普通话，按原文逐字说，语气轻快。':''),who,fx:fx[moods.indexOf(row.mood||it.emotion||'自然')]||fx[0]}
 }
 return {read,moods,attrs,plan,takeCount:prompts.length}
})();
'use strict';
const LegacyDrama=(()=>{
 const moods=['自然','讲述','焦急','惊喜','释然','温柔','难过','生气','低语','紧张','开心','坚定','疑惑'];
 const fx=[[1,1],[.97,.98],[1.14,1.08],[1.09,1.12],[.92,.98],[.91,1],[.83,.92],[1.08,.96],[.84,.94],[1.07,1.03],[1.09,1.07],[.96,.95],[.95,1.05]];
 const idea=[['焦急',/快点|快来|急忙|焦急|等等|救命|别走|喊道|急道|快跑|急切|快！/],['惊喜',/惊喜|惊呼|居然|竟然|不敢相信|天哪|真的吗|哇[！啊]/],['释然',/松了|放心了|吓死|还好|幸好|终于|释然/],['难过',/哽咽|流泪|泪水|抽泣|哭|悲伤|委屈|难过|呜呜|伤心/],['生气',/滚[！开]|可恶|愤怒|生气|怒|闭嘴|吼|住口|混蛋|凭什么/],['低语',/压低|低声|小声|耳语|低语|悄声|嘘/],['紧张',/紧张|发抖|怕|颤|恐惧|别过来/],['开心',/高兴|欣喜|开心|哈哈|嘻嘻|大笑|笑道|欢呼|太好了/],['温柔',/安慰|含笑|温柔|轻声|微笑|别担心|别急|没事|柔声/],['坚定',/一定|必须|保证|坚定|坚决|绝不/],['疑惑',/不解|疑惑|[?？]/]];
 function mood(s,def){return idea.find(([,r])=>r.test(s))?.[0]||def}
 function attribute(t,after){
  let a=(after?t.split(/[！？，。；“”]/)[0]:t.split(/[！？，。；“”]/).at(-1)).trim();
  let m=a.match(/^([\u4e00-\u9fff·]{1,5}?)(?:忽然|连忙|急忙|又|低声|小声|轻声|轻轻|轻|高声|大声|转身|微笑着|笑着|笑|温柔地|冷冷地|焦急地|紧张地|哭着|生气地|慢慢|压低声音|愤怒地|柔声|怒|急|缓缓|淡淡地|着急地|悄声|颤声|平静地|不禁|犹豫地)*(?:说|问|回答|回应|反问|笑|道|喊|叫|吼|嘀咕|解释|叹|答|嚷|惊呼)(?:了|道|着|了一声)?[：:，,。]?\s*$/);
  if(!m||/^(?:他|她|我|你|有人|大家|他们|她们|对方|那人|众人)$/.test(m[1]))return '';
  return m[1]
 }
 function read(text){
  const lines=text.split(/\n+/),parts=[],names=[],actors=new Map,used=new Set([0]),order=[2,1,5,3,8,4,11,6,7,9,10],quotes=['对白甲','对白乙'];
  let prev='',lastPair=[],alt=0;
  function speaker(who){
   if(!who||who==='旁白')return 0;
   if(!actors.has(who)){
    let special=/爷爷|爷|大伯|老伯|老人|老邮差|大叔|老先生/.test(who)?5:/奶奶|婆婆|大娘|外婆|阿姨/.test(who)?4:/男孩|弟弟|小男孩/.test(who)?7:/女孩|妹妹|小姑娘/.test(who)?6:/妈妈|姐姐|女士|女|娘|姐|姑娘|小姐|小雨|小雪|小梅|林夏|小红/.test(who)?2:/男|爸爸|父亲|大哥|兄|哥|少爷|先生|船长|小明|小王/.test(who)?1:-1;
    let pool=special<0?order:[special,...order.filter(k=>k%2===special%2),...order];
    let n=pool.find(k=>!used.has(k))??order[actors.size%order.length];
    actors.set(who,n);used.add(n);names.push(who)
   }
   return actors.get(who)
  }
  function put(str,who='',m='',auto=false,context=''){
   str=str.trim();if(!str||!/[0-9A-Za-z\u00c0-\u02af\u3007\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uff10-\uff19]/.test(str))return;
   if(who==='旁白')who='';
   let actor=speaker(who);
   if(who){lastPair=[who,...lastPair.filter(k=>k!==who)].slice(0,2);prev=who}
   let emotion=moods.includes(m)?m:mood(context+' '+str,who?'自然':'讲述');
   parts.push({str,who,actor,emotion,auto});
  }
  for(let raw of lines){
   let line=raw.trim();if(!line)continue;
   if(/^(?:#{1,6}\s*|第.{1,9}[章节回卷集篇讲]|chapter\s*\d+)/i.test(line)){put(line,'','讲述');prev='';lastPair=[];continue}
   const lab=line.match(/^([\u4e00-\u9fff·]{1,6}|[a-zA-Z]{1,12})\s*(?:[（(【\[]([^）)】\]]{1,6})[）)】\]])?\s*[：:]\s*(.+)$/u);
   if(lab&&!/(?:说|道|问|笑|答|喊|叫|吼|叹|嚷)$/.test(lab[1])&&!/^(?:时间|作者|翻译|标题|导语|原文|摘要|正文|简介|注意|说明|提示|例如|来源|小结|日期|结论|备注|链接|网址|https?|注|第.+|问题|答案|原因|地址|地点|内容|电话|例子|序言|前言|书名|出版社)$/i.test(lab[1])){
    put(lab[3].replace(/^[“「『"]|[”」』"]$/g,''),lab[1],lab[2],false,lab[2]);continue
   }
   let p=0;const re=/“([^”]+)”|「([^」]+)」|『([^』]+)』|"([^"]+)"/gu;
   for(let match of line.matchAll(re)){
    let before=line.slice(p,match.index),after=line.slice(match.index+match[0].length),say=match.slice(1).find(Boolean);
    let pre=attribute(before,false),post=attribute(after,true);
    if(!pre&&!post&&before&&!/[，。！：？,:!?]\s*$/.test(before)&&after&&!/[。！？!?]/.test(say))continue;
    put(before,'','讲述');
    let who=pre||post;
    if(!who){who=lastPair.find(k=>k!==prev)||quotes[alt++%2];if(who===prev)who=quotes[alt++%2]}
    put(say,who,'',!pre&&!post,pre?before.slice(-10):post?after.slice(0,10):'');p=match.index+match[0].length
   }
   if(p)put(line.slice(p),'','讲述');else put(line,'','讲述')
  }
  if(!parts.length)return Reader.split(text);
  let result={items:[],chapters:[],names};let count=0;
  for(const part of parts){
   let chunk=/^https?:\/\/\S+$/i.test(part.str)?{items:[{text:part.str.slice(0,66),end:true}],chapters:[]}:Reader.split(part.str);
   if(!result.chapters.length||chunk.items[0].head||count>3500){
    result.chapters.push({at:result.items.length,name:chunk.items[0].head?chunk.chapters[0].name:result.chapters.length?'第 '+(result.chapters.length+1)+' 节':'正文'});count=0
   }
   count+=part.str.length;
   for(const it of chunk.items){result.items.push({...it,index:result.items.length,who:part.who,actor:part.actor,emotion:part.emotion,guess:part.auto});if(result.items.length>125000)throw Error('段落过多，请分卷导入')}
  }
  return result
 }
 function attrs(it){
  let edits=current?.direction||{},row=edits.lines?.[it.index]||{},who=it.who||'旁白';
  const actor=row.n??edits.cast?.['@'+who]??(it.who?it.actor:cfg.voice);
  return {n:cfg.ensemble?actor:cfg.voice,emotion:row.mood||it.emotion||'自然',guide:row.guide||'',who,fx:fx[moods.indexOf(row.mood||it.emotion||'自然')]||fx[0]}
 }
 return {read,moods,attrs}
})();