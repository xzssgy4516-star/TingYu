const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=['reader','drama','audio','ui'].map(s=>fs.readFileSync(__dirname+'/../www/'+s+'.js','utf8')).join('\n').replace('return {play,stop,encode,','return {options,play,stop,encode,')+'\nthis.cfg={...defaults,voice:3,engine:"studio",partner:3,mix:.75};Object.assign(this,{Drama,Speech,Reader,LegacyDrama,loadBook})';
const save=new Map(),c={TextDecoder,TextEncoder,window:{TINGYU_STUDIO:true,TINGYU_NATIVE:true},get:(k,v)=>save.get(k)??v,set:(k,v)=>save.set(k,v)};
vm.runInNewContext(src,c);
let count=0;
async function check(text,expect,dir={},sample=false){
 let bytes=sample?fs.readFileSync(__dirname+'/红楼梦.txt'):Buffer.from(text);
 const book=await c.Reader.read({name:'红楼梦.txt',size:bytes.length,arrayBuffer:async()=>bytes});
 c.current={...book,marks:[],pos:0,id:'t'+count,direction:dir};
 const data=c.loadBook(c.current);
 let sound=Array.from(data.items,i=>({...c.Speech.options(i),name:i.who||'旁白'}));
 let speech=sound.filter(i=>i.name!=='旁白'),seq=speech.map(x=>x.n%2?'m':'f').join('');
 if(sample||seq!==expect)console.log(sound.map(i=>[i.name,i.n,i.id,i.emotion,i.text].join(' ')).join('\n'));
 assert.equal(seq,expect,text);
 assert.ok(sound.filter(x=>x.name==='旁白').every(i=>i.n===3));
 assert.ok(speech.every(i=>!i.mix));
 c.cfg.engine='local';
 let alt=Array.from(data.items.filter(x=>x.who),i=>c.Speech.options(i).id[1]).join('');
 assert.equal(alt,expect);
 c.cfg.engine='studio';
 if(sample){
  assert.equal(speech.map(i=>i.name).join('/'),'宝玉/黛玉/宝玉/黛玉');

 }
 count++;
 return speech
}
(async()=>{
 await check('real TXT','mfmf',{},true);
 await check('他对她说：“你去哪里？”她轻声回答：“去山上。”','mf');
 await check('“别去了。”她说。“我必须去。”他答道。','fm');
 await check('她说：\n“回家。”\n他问：\n“现在？”','fm');
 await check('她说，\n「回家。」\n他说：\n「等我。」','fm');
 await check('小明说：“嗨。”小红回答：“早上好。”','mf');
 await check('“在吗？”\n“我在。”\n“能出来一下吗？”','mfm',{mode:'maleFirst'});
 await check('“在吗？”\n“我在。”\n“能出来一下吗？”','fmf',{mode:'femaleFirst'});
 await check('“是我。”\n她答道。\n“好！”\n他说。','fm');
 await check('哥哥：不。\n弟弟：我也不去。','mm');
 await check('姐姐：好呀！\n妹妹：太好了。','ff');
 await check('江辰（男，低语）：别说话。\n何安（女，惊喜）：你来了！\n江辰：是我。','mfm');
 await check('她问：“去吗？”他摇了摇头，说道：“不去。”','fm',{mode:'maleFirst'});
 await check('男生说：“我先走。”\n女生说：“等等。”\n“怎么了？”\n“这个还你。”','mfmf');
 await check('“一。” “二。” “三。”','mfm',{mode:'maleFirst',male:5,female:0});
 await check('甲：一起走。\n乙：好。','mf',{cast:{'@甲':1,'@乙':2}});
 await check('他说：“今天忙吗？”她答道：“还好。”','ff',{lines:{1:{n:2}}});
 await check('王夫人摸挲著宝玉的脖项说道：“前儿的丸药都吃完了？”宝玉答道：“还有一丸。”','fm');
 await check('他说：“你还好吗？”\n“我还好。”\n她笑着说：“走吧。”','mff');
 await check('她答道：“我没有。我真的没有。”\n他低声说：“好。”','fm');
 await check('小雨看着小明，轻声问道：“你听清了吗？”小明点点头：“嗯。”','fm');
 await check('他把“勇敢”两个字写在纸上。','');
 await check('他说：我在门口。\n她说：我来了。','mf');
 await check('第一章 出发\n“见一面吧。”\n“好啊。”\n第二章 寻找\n“回来！”\n“怎么了？”','mfmf',{mode:'maleFirst'});
 await check('男人望着女孩说：“请问你是谁？”女孩望着男人说：“我叫阿星。”','mf');
 await check('顾川望着她，低声问道：“疼不疼？”她说：“没事。”顾川说：“那就好。”','mfm');
 await check('女：你在吗？男：我马上到。女：好。','fmf');
 await check('男孩：你好！ 女孩：好久不见。','mf');
 await check('他沉默片刻：“我不回去。”她抬起头：“那我也不去。”','mf');
 await check('她问他：“要不要一起？”他问她：“去哪儿？”','fm');
 await check('“我想，”她说，“你误会我了。”他说：“没关系。”','ffm');
 await check('“我来。”他答道。她接着说：“你休息一下吧。”','mf');
 await check('她温柔地问：“你真不来了？”他说：“我会去的。”','fm');
 await check('男方：好久不见！\n女方：最近还好吗？','mf');
 await check('女声：“你在这？”男声：“是我。”','fm');
 await check('她问：“怎么回事？”他说：“你听我说。”她低声说：“你说吧。”','fmf');
 console.log('PASS',count,'Windows + mobile')
})().catch(e=>{console.error(e);process.exitCode=1})