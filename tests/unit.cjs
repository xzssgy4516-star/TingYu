const fs=require('fs'),vm=require('vm'),assert=require('assert');
let src=['reader','drama','ui'].map(s=>fs.readFileSync(__dirname+'/../www/'+s+'.js','utf8')).join('\n')+'\nthis.r=Drama.read;this.episode=episode';
const ctx={};vm.runInNewContext(src,ctx);
let d=ctx.r(ctx.episode);
for(let raw of [ctx.episode,'第一章 雷声\n小雨焦急地喊道：“爷爷，等等！”\n爷爷笑道：“你怎么来了？”\n“我不放心。”小雨说。\n第二章 回去\n“咱们回家吧。”爷爷说。','他把“勇敢”两个字写在纸上。','小明：走吧。\n小红（难过）：我先回去了。\n小明：等一等！','科学家研究了一个普通的问题。\n答案：很复杂。']){
 let v=ctx.r(raw); console.log(v.items.map(i=>[i.who,i.actor,i.emotion,i.text].join('/')).join('|'),v.chapters.length)
}
assert.deepEqual([...d.items.map(i=>i.actor)],[0,2,1,5,2,5]);assert.equal(d.items[4].emotion,'释然');
let p=ctx.r('小雨说：“爷爷！”爷爷笑道：“我在呢。”');assert.deepEqual([...p.items.filter(it=>it.who).map(it=>it.who)],['小雨','爷爷']);
assert.equal(ctx.r('“第一句。”\n“第二句。”\n“第三句。”').items[2].actor,2);
console.log('OK')