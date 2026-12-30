'use strict';
const Reader=(()=>{
 const error=s=>{throw Error(s)}, decode=bytes=>{
 if(bytes[0]===255&&bytes[1]===254)return new TextDecoder('utf-16le').decode(bytes);
 if(bytes[0]===254&&bytes[1]===255)return new TextDecoder('utf-16be').decode(bytes);
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{return new TextDecoder('gb18030').decode(bytes)}
 };
 const clean=x=>x.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b-\u001f\u200b\ufeff]/g,'').replace(/[\t\u3000 ]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim();
 function html(t){
 const box=document.createElement('template');
 box.innerHTML=t.replace(/<!doctype[^>]+>/gi,'');
 const d=box.content;
 d.querySelectorAll('script,style,link,iframe,object,template,svg,noscript,form,nav,footer,aside,header[role=banner],img,rt,button,[hidden]').forEach(n=>n.remove());
 const body=d.querySelector('article')||d.querySelector('main')||d;
 body.querySelectorAll('h1,h2,h3').forEach(n=>n.prepend('## '));
 body.querySelectorAll('br,p,h1,h2,h3,h4,li,blockquote,section,div,tr,title').forEach(n=>{n.before('\n');n.after('\n')});
 return clean(body.textContent)
 }
 function unzip(b){let total=0,count=0;return fflate.unzipSync(b,{filter:x=>{
  if(++count>16000)error('压缩包内的文件过多');
  if(!/\.(xml|opf|html?|xhtml|txt|md)$/i.test(x.name)||x.name.includes('..'))return false;
  total+=x.originalSize;if(total>60*1024*1024||x.originalSize>32*1024*1024)error('解压后的文字过大，请拆分文档');
  return true
 }})}
 const xml=t=>new DOMParser().parseFromString(t,'application/xml'),tags=(d,n)=>Array.from(d.getElementsByTagNameNS('*',n));
 function office(b,ext){
 const z=unzip(b),txt=key=>z[key]?decode(z[key]):'', keys=Object.keys(z), parts=(x,p,t)=>tags(xml(x),p).map(el=>{
 let s=t?tags(el,t).map(e=>e.textContent).join(''):el.textContent;return (tags(el,'pStyle')[0]?.getAttribute('w:val')?.match(/Heading[1-3]/i)?'## ':'')+s
 }).join('\n');
 if(ext==='docx')return parts(txt('word/document.xml'),'p','t');
 if(ext==='odt')return Array.from(xml(txt('content.xml')).getElementsByTagName('*')).filter(e=>['h','p'].includes(e.localName)).map(e=>(e.localName==='h'?'## ':'')+e.textContent).join('\n');
 if(ext==='pptx')return keys.filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map((k,i)=>'## 第 '+(i+1)+' 页\n'+parts(txt(k),'p','t')).join('\n');
 const opf=tags(xml(txt('META-INF/container.xml')),'rootfile')[0]?.getAttribute('full-path')||keys.find(k=>k.endsWith('.opf'))||'';
 const d=xml(txt(opf)), index=new Map(tags(d,'item').map(e=>[e.getAttribute('id'),e.getAttribute('href')]));
 let order=tags(d,'itemref').map(e=>index.get(e.getAttribute('idref'))).filter(Boolean).map(h=>decodeURIComponent(new URL(h,'https://book.invalid/'+opf).pathname.substring(1))).filter(k=>z[k]);
 if(!order.length)order=keys.filter(k=>/\.x?html?$/i.test(k)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 return order.map(k=>html(txt(k))).join('\n\n')
 }
 async function pdf(b,progress){
 const lib=await import('./pdf.mjs'); lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.mjs',location.href).href;
 const doc=await lib.getDocument({data:b,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,cMapUrl:new URL('cmaps/',location.href).href,cMapPacked:true}).promise;
 let pages=[],len=0;
 try{for(let i=1;i<=doc.numPages;i++){
 progress('正在读取 PDF 第 '+i+' / '+doc.numPages+' 页');
 const page=await doc.getPage(i),items=(await page.getTextContent()).items;
 let last,s='';for(const a of items){if(typeof a.str!=='string')continue;
 if(last&&!s.endsWith('\n')&&Math.abs(last.transform[5]-a.transform[5])>Math.max(a.height*.55,3))s+='\n';
 else if(last&&/[A-Za-z0-9]$/.test(s)&&/^[A-Za-z0-9]/.test(a.str)&&a.transform[4]>(last.transform[4]+last.width+1))s+=' ';
 s+=a.str+(a.hasEOL?'\n':'');last=a}
 s=clean(s).replace(/(?<=[\u3400-\u9fff，、])\n(?=[\u3400-\u9fff])/g,'').replace(/([a-z])-\n([a-z])/g,'$1$2');
 if(s)pages.push(s);len+=s.length;page.cleanup();if(len>3500000)error('文字过多，请分卷导入');
 }}finally{await doc.destroy()}
 if(!pages.length)error('此 PDF 没有可提取的文字，请先用文字识别工具转成文本');return pages.join('\n\n')
 }
 function rtf(bytes){
 const data=new TextDecoder('windows-1252').decode(bytes), enc=/\\ansicpg936/.test(data)?'gb18030':'windows-1252';
 return data.replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict|object)[\s\S]*?\}\s*\}/g,'').replace(/\\u(-?\d+)\??/g,(_,n)=>String.fromCharCode(+n&65535)).replace(/(?:\\'[0-9a-f]{2})+/gi,s=>new TextDecoder(enc).decode(Uint8Array.from(s.match(/[a-f0-9]{2}/gi),n=>parseInt(n,16)))).replace(/\\(?:par|line)\b/g,'\n').replace(/\\[a-z]+-?\d* ?|[{}]/gi,'')
 }
 async function read(file,progress=()=>{}){
 if(file.size>80*1024*1024)error('文件超过 80 MB，请先拆分');
 let ext=file.name.split('.').pop().toLowerCase(), b=new Uint8Array(await file.arrayBuffer()),s;
 if(ext==='pdf')s=await pdf(b,progress);
 else if(['docx','pptx','odt','epub'].includes(ext))s=office(b,ext);
 else if(ext==='rtf')s=rtf(b);
 else if(['md','markdown','html','htm','xhtml','txt','text','json','xml','fb2','srt','vtt','lrc','log','csv','tsv'].includes(ext)){
 s=decode(b);
 if(/^(html?|xhtml|fb2|xml)$/.test(ext))s=html(s);
 if(/^(markdown|md)$/.test(ext))s=s.replace(/^\x60\x60\x60[^]*?^\x60\x60\x60.*$/gm,'').replace(/!\[.*?\]\(.*?\)/g,'').replace(/\[(.*?)\]\(.*?\)/g,'$1').replace(/^[>*+-]\s+/gm,'').replace(/[*_\x60~]/g,'');
 if(/^(lrc|srt|vtt)$/.test(ext))s=s.replace(/^WEBVTT.*$|^\d+\s*$|^.*-->.*$|\[[\d:.]+\]|<.*?>/gm,'');
 if(/^(tsv|csv)$/.test(ext))s=s.replace(/[,\t]/g,'，');
 }else error('不支持此格式，旧版 Word 请另存为 DOCX');
 s=clean(s);if(!s)error('文件没有可朗读的文字，或已加密');return {title:file.name.replace(/\.[^.]+$/,''),text:s}
 }
 function split(s){
 s=clean(s);if(!s)error('请先输入正文');if(s.length>3500000)error('每本最多 350 万字符，请分卷导入');
 if(/^https?:\/\/\S+$/i.test(s))error('请复制网页正文，或导入另存的 HTML 文件');
 const items=[],chapters=[];let count=0;
 const chapter=name=>{if(chapters.at(-1)?.at===items.length)chapters.pop();chapters.push({at:items.length,name});count=0};
 for(let line of s.split(/\n+/)){
 line=line.trim();if(!line)continue;
 let heading=line.length<90&&/^(?:#{1,6}\s*|第\s*[零〇一二两三四五六七八九十百千万\d]+\s*[章节部回卷集篇讲]|chapter\s+\d+\b|序章|尾声|后记|前言|引言)/i.test(line);
 line=line.replace(/^#{1,6}\s*/,'');if(!line)continue;
 if(heading)chapter(line);else if(!chapters.length)chapter('正文');
 const blocks=line.match(/[^。！？!?；;…]+(?:[。！？!?；;…]+[”’」』）》"]*)?|[。！？!?；;…]+/gu)||[line];
 let part='';
 const add=()=>{let v=part.trim();part='';if(!v||!/[0-9A-Za-z\u00c0-\uffef]/.test(v))return;
 if(count>3500)chapter('第 '+(chapters.length+1)+' 节');
 count+=v.length;items.push({text:v,end:false,head:heading});if(items.length>125000)error('段落过多，请分卷导入')};
 for(let chunk of blocks){
 if(part.length+chunk.length>66)add();
 while(chunk.length>70){let limit=66,pre=chunk.slice(0,limit);
 let cut=Math.max(...['，','、',',','：',':',' '].map(mark=>pre.lastIndexOf(mark)))+1;if(cut<23)cut=limit;
 if(/[\ud800-\udbff]/.test(chunk[cut-1]))cut--;
 part=chunk.slice(0,cut);add();chunk=chunk.slice(cut)}
 part+=chunk;if(part.length>32)add()
 }
 add();if(items.length)items.at(-1).end=true;
 }
 if(!items.length)error('没有找到可朗读的文字');if(chapters.at(-1)?.at>=items.length)chapters.pop();
 return {items,chapters}
 }
 return {read,split,clean,html}
})();