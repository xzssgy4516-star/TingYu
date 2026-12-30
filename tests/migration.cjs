const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=['reader','drama','audio','ui'].map(s=>fs.readFileSync(__dirname+'/../www/'+s+'.js','utf8')).join('\n')+'\nthis.cfg={...defaults,voice:3,engine:"studio"};Object.assign(this,{Drama,Reader,LegacyDrama,loadBook})';
const saved=new Map(),c={TextDecoder,TextEncoder,window:{TINGYU_STUDIO:true,TINGYU_NATIVE:true},get:(k,v)=>saved.get(k)??v,set:(k,v)=>saved.set(k,JSON.parse(JSON.stringify(v)))};
vm.runInNewContext(src,c);
(async()=>{
 let raw=fs.readFileSync(__dirname+'/红楼梦.txt','utf8');
 for(let enc of ['gbk','utf16le']){
  let bytes=Buffer.from(require('./encodings.json')[enc],'base64');
  let {text}=await c.Reader.read({name:'test.txt',size:bytes.length,arrayBuffer:async()=>bytes});
  assert.equal(text,raw);console.log(enc,'PASS')
 }
 for(let [id,text] of [raw,'第一章 窗台\n他说：“你好。”她说：“你也好。”\n他问：“你回来了？”她答道：“嗯。”\n第二章 相遇\n“还记得吗？”他问。'].entries()){
  let old=c.LegacyDrama.read(text), pos=old.items.findIndex(x=>x.text.includes(id?'你回来了':'什么书'));
  assert.ok(pos>0);
  let book=c.current={id:'b'+id,text,pos,marks:[pos],direction:{cast:{},lines:{[pos]:{mood:'惊喜'}}}};
  let data=c.loadBook(book);
  assert.equal(data.items[book.pos].text,old.items[pos].text);
  assert.equal(c.Drama.attrs(data.items[book.pos]).emotion,'惊喜');assert.equal(book.marks[0],book.pos);
  assert.equal(saved.get('parser21.'+book.id),true);
  console.log('position, mood, bookmark',id,book.pos,'PASS')
 }
})().catch(e=>{console.error(e);process.exitCode=1})