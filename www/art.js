'use strict';
const shapes={
home:'<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
books:'<path d="M4 4h4v16H4zM8 4h4v16H8zM14 5l4-1 4 15-4 1zM4 8h4M8 16h4"/>',
audio:'<path d="M3 14v-2a9 9 0 0 1 18 0v2M3 13q0-1 1-1h3v8H5q-2 0-2-2zm18 0q0-1-1-1h-3v8h2q2 0 2-2z"/>',
plus:'<path d="M5 12h14M12 5v14"/>',
up:'<path d="M12 15V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5"/>',
doc:'<path d="M14 2H6q-2 0-2 2v16q0 2 2 2h12q2 0 2-2V8zm0 0v6h6M9 12h6m-6 4h4"/>',
paste:'<rect x="8" y="3" width="8" height="4" rx="1.5"/><path d="M8 5H5q-1 0-1 2v13q0 1 2 1h12q2 0 2-2V7q0-2-2-2h-2M9 12h6m-6 4h4"/>',
mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4"/>',
search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
gear:'<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
play:'<path d="M6 5a1.4 1.4 0 0 1 2-1.2l12 7a1.4 1.4 0 0 1 0 2.4l-12 7A1.4 1.4 0 0 1 6 19Z" stroke="none" fill="currentColor"/>',
pause:'<path d="M8 5v14m8-14v14" stroke-width="4.5"/>',
next:'<path d="M5 5v14l11-7Z" fill="currentColor"/><path d="M19 5v14" stroke-width="2.6"/>',
prev:'<path d="M19 5v14L8 12Z" fill="currentColor"/><path d="M5 5v14" stroke-width="2.6"/>',
moon:'<path d="M21 14A9.5 9.5 0 1 1 10 2.7 8 8 0 0 0 21 14Z"/>',
timer:'<circle cx="12" cy="13" r="8"/><path d="M10 2h4m-2 6v5l3 1"/>',
list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>',
back:'<path d="m15 5-7 7 7 7"/>',
more:'<path stroke-width="3.4" d="M5 12h.1m6.9 0h.1m6.9 0h.1"/>',
down:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>',
mark:'<path d="M6 3h12v18l-6-4-6 4Z"/>',
check:'<path d="m4 12 5 5L20 6"/>',
text:'<path d="M3 8V5h14v3m-7-3v15m-3 0h6m2-8h6m-3 0v8"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
wave:'<path d="M3 10v4m4-9v14M12 3v18m5-14v10m4-7v4" stroke-width="2.4"/>',
bin:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
edit:'<path d="m4 16-1 5 5-1L21 7l-4-4Zm10-10 4 4"/>',
book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>'
};
function icon(key,size=22){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+shapes[key]+'</svg>'}
const logo='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="brand" x1="0" y1="0" x2="0.8" y2="1"><stop stop-color="#ff8847"/><stop offset="1" stop-color="#ff4820"/></linearGradient></defs><rect width="100" height="100" rx="26" fill="url(#brand)"/><path d="M20 59V48a30 30 0 0 1 60 0v11" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><g fill="#fff"><rect x="15" y="46" width="15" height="28" rx="7.5"/><rect x="70" y="46" width="15" height="28" rx="7.5"/><path d="M35 43q8 0 13 5v33q-6-5-13-5ZM65 43q-8 0-13 5v33q6-5 13-5Z"/></g></svg>';
const palettes=[['#f7ac76','#fff0c0','#e89260','#b65c46','#763c3a','#492e37'],['#2c5784','#96bcd2','#4877a5','#26557c','#163955','#0e263b'],['#76b2a8','#f7e6ab','#82ad92','#3a827b','#185355','#0c3538'],['#8a739b','#ffc19e','#aa7192','#744769','#4c3554','#2a203d'],['#909fcc','#ffe4cc','#ad9cac','#79687f','#484867','#262944'],['#d8a44a','#fff3bb','#e4a345','#af6936','#80402b','#4f2a29']];
let artID=0;
function landscape(k,banner=false){
const p=palettes[k%palettes.length],id='sky'+(++artID),many=(n,fn)=>Array.from({length:n},(_,i)=>fn(_,i)).join('');
let seed=132+k*8;const f=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const range=(y,h)=>{let s='M-10 430';for(let x=-10;x<=740;x+=8)s+='L'+x+' '+(y+Math.sin(x/48+k)*h*.26+Math.cos(x/27+5)*h*.15-Math.abs(x-356)*h/400+f()*h*.12).toFixed(1);return s+'V430Z'};
const pine=(x,y,h,c)=>'<path fill="'+c+'" transform="translate('+x+' '+y+') scale('+h/100+')" d="M-2 4H2V-9L25-5 13-23 21-21 10-39 17-36 7-56 13-53 4-73 9-69 0-100-9-68-4-72-14-52-8-55-18-35-10-38-22-19-13-21-27-4-2-9Z"/>';
const star=k%6===1||k%6===3;
let svg='<svg class="scene" xmlns="http://www.w3.org/2000/svg" viewBox="'+(banner?'0 0 720 420':'200 0 320 420')+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+p[0]+'"/><stop offset=".57" stop-color="'+p[1]+'"/><stop offset="1" stop-color="'+p[2]+'"/></linearGradient></defs><rect width="720" height="420" fill="url(#'+id+')"/>';
if(star)svg+=many(88,()=>'<circle cx="'+f()*720+'" cy="'+f()*190+'" r="'+(f()*1.6+.2)+'" fill="#fffae0"/>');
svg+='<circle cx="402" cy="134" r="58" fill="#fff8d7" opacity=".96"/><circle cx="402" cy="134" r="72" fill="none" stroke="#fffee2" stroke-width="9" opacity=".12"/>';
svg+=many(22,()=>'<ellipse cx="'+f()*720+'" cy="'+(60+f()*115)+'" rx="'+(f()*98+8)+'" ry="'+(f()*3+1)+'" fill="white" opacity=".21"/>');
svg+='<path fill="'+p[2]+'" opacity=".56" d="'+range(224,108)+'"/><path fill="'+p[2]+'" d="'+range(251,104)+'"/><path fill="'+p[3]+'" d="'+range(281,98)+'"/><rect y="259" width="720" height="170" fill="'+p[1]+'"/><rect y="259" width="720" height="170" fill="'+p[2]+'" opacity=".46"/>';
svg+=many(105,()=>'<path d="M'+(f()*720)+' '+(262+f()*148)+'h'+(8+f()*60)+'" stroke="'+(f()>.55?p[3]:p[1])+'" opacity=".38" stroke-width="'+(f()*2.5+.7)+'"/>');
svg+=many(29,(_,i)=>'<rect x="'+(373+f()*48-14)+'" y="'+(261+i*4)+'" width="'+(f()*46+12)+'" height="2.1" rx="1" fill="#fff8d8" opacity=".81"/>');
svg+='<path d="M0 168Q130 180 293 279H0ZM720 174Q595 177 450 279H720Z" fill="'+p[4]+'"/>';
svg+=many(90,(_,i)=>{let x=f()*245;return pine(i%2?720-x:x,208+x*.29,18+f()*64,p[4])});
if(k%3===0||banner)svg+='<g transform="translate(359 316)"><path fill="'+p[5]+'" d="M-47 0q46 6 90-1l-15 12H-31Z"/><path stroke="'+p[5]+'" stroke-width="2.4" d="M0 2V-87"/><path fill="#fff7da" d="M-3-82Q-22-30-38-7L-3-5ZM3-71Q29-37 33-13L3-7Z"/><path d="M-31 18h60" stroke="'+p[4]+'" stroke-width="3"/></g>';
else svg+='<g fill="'+p[5]+'"><path d="M301 302h96l-19 12h-58Z"/><circle cx="350" cy="279" r="6"/><path d="m348 282-10 21h20l-6-21Z"/><path d="m343 290 44 31" stroke="'+p[5]+'" stroke-width="3"/></g>';
svg+='<path fill="'+p[5]+'" d="M0 230 150 289 269 352 378 397 480 345 720 272V430H0Z"/>'+many(47,(_,i)=>{let x=f()*282;return pine(i%2?720-x:x,267+x*.35,28+f()*128,p[5])});
svg+=many(5,(_,i)=>'<path d="M'+(284+i*19)+' '+(120-i*6+f()*23)+' q5 -1 9 4 q3 -7 10 -8" fill="none" stroke="'+p[5]+'" stroke-width="2.6" stroke-linecap="round"/>');
return svg+'</svg>'
}
function portrait(idx){
 const m=idx%2,c=['#f9d6bc','#badedf','#fed1ca','#cdd1ed','#f0dbae','#9ed4c2'][idx%6],old=idx===4||idx===5,hair=old?'#b4a296':['#442b26','#423a38','#5a3429','#222938'][idx%4],shirt=['#c8503a','#20475b','#aa5433','#4e6690','#646350','#4d544c'][idx%6];
 return '<svg viewBox="0 0 80 80" class="face" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="'+c+'"/><path fill="'+hair+'" d="'+(m?'M20 36Q12 8 42 9Q69 7 58 38Z':'M17 63Q6 21 26 12Q66-7 64 61Z')+'"/><path fill="'+shirt+'" d="M9 80Q13 55 40 54Q67 56 71 80Z"/><g fill="#ffd1aa"><rect x="34" y="43" width="12" height="20" rx="6"/><ellipse cx="40" cy="35" rx="18" ry="22"/><circle cx="22" cy="37" r="4"/><circle cx="58" cy="37" r="4"/></g><path fill="'+hair+'" d="'+(m?'M20 34Q10 11 30 11L24 7Q73 2 58 35L51 22Q44 29 32 28L38 22Z':'M20 41Q11 13 36 10Q64 6 60 41L50 21Q44 29 25 32Z')+'"/><g fill="#443732"><circle cx="33.5" cy="36" r="1.65"/><circle cx="47" cy="36" r="1.65"/></g><path d="M36 45q4 4 8 0" fill="none" stroke="#b55d51" stroke-width="1.6" stroke-linecap="round"/>'+(old?'<g stroke="#72544b" stroke-width="1.4" fill="none"><circle cx="32" cy="37" r="6"/><circle cx="48" cy="37" r="6"/><path d="M38 37h4"/></g>':'')+'</svg>'
}
function artwork(key){
 const k=key%6;if(!k)return landscape(k);
 const p=palettes[k],id='a'+(++artID),rep=(n,func)=>Array.from({length:n},(_,i)=>func(i)).join('');
 let art='<svg class="scene alternate" aria-hidden="true" viewBox="0 0 320 420"><defs><linearGradient id="'+id+'" x2=".25" y2="1"><stop stop-color="'+p[4]+'"/><stop offset=".72" stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient></defs><rect width="320" height="420" fill="url(#'+id+')"/>';
 if(k===1)art+=rep(105,i=>'<circle cx="'+(i*i*37%317)+'" cy="'+(i*73%391)+'" r="'+(.4+(i%6)/3)+'" fill="#fffbdc" opacity=".8"/>')+'<circle cx="161" cy="243" r="80" fill="#ffe7b2"/><circle cx="139" cy="220" r="72" fill="#3c6487"/><ellipse cx="164" cy="247" rx="151" ry="28" stroke="#fff4c7" stroke-width="3" fill="none" transform="rotate(-28 164 247)"/><circle cx="258" cy="167" r="12" fill="#fff2d1"/><path d="M0 367 80 334 180 380 275 330 320 350V420H0" fill="#183552"/><path d="M0 355 73 391 166 382 261 403 320 380V420H0" fill="#10283d"/>';
 if(k===2)art+='<circle cx="185" cy="205" r="71" fill="#fff1bc" opacity=".9"/>'+rep(8,i=>'<g transform="translate('+(i*49-36)+' 435) rotate('+(i*13%22-11)+')" fill="'+p[3+i%3]+'" opacity="'+(i%2?.94:.56)+'">'+rep(6,j=>'<rect width="'+(7+i%6)+'" height="74" y="'+(-j*76)+'" rx="3"/><path d="M4 '+(-j*76+18)+'q52 -14 64 21Q34 37 4 18" transform="translate(0 '+(-j*76)+')" visibility="hidden"/>')+rep(5,j=>'<path transform="translate(0 '+(-j*77)+') scale('+(j%2?1:-1)+' 1)" d="M4 1Q44-42 78-26Q40-23 4 1M3 1Q42-14 61 18Q20 16 3 1"/>')+'</g>');
 if(k===3)art+='<circle fill="#ffcfad" cx="163" cy="200" r="59"/><path d="M0 288 125 222 198 255 320 178V420H0" fill="#664061"/>'+rep(7,i=>'<path d="M'+(i*48-72)+' 420v-'+(62+i*17)+'h48v-'+(i*11+9)+'h35" stroke="#e5a39a" stroke-width="10" fill="none"/>')+'<path d="M190 110l17 15-26-3Z" fill="#fff2d7"/>';
 if(k===4)art+='<circle cx="223" cy="179" r="52" fill="#ffddb9"/>'+rep(20,i=>'<g transform="translate('+(i*22-10)+' '+(202+(i*145%111))+')"><rect width="28" height="220" fill="'+p[3+i%3]+'"/>'+rep(9,j=>'<rect fill="'+(j%3===0?'#eed9b8':'#9385aa')+'" x="'+(4+j%2*11)+'" y="'+(8+j*13)+'" width="6" height="7"/>')+'</g>')+'<path d="M84 309 125 138 158 308M100 244h44m-56 32h66M125 197v-78m-28 77h56" fill="none" stroke="#30263e" stroke-width="6"/><circle cx="125" cy="119" r="5" fill="#ff8b7a"/><path d="M0 355Q141 308 320 368V420H0Z" fill="#242036"/>';
 if(k===5)art+='<path d="M-22 219Q70 67 332 200M129 97Q159 169 281 253" fill="none" stroke="#534429" stroke-width="10"/>'+rep(7,i=>'<g transform="translate('+(32+(i*99%263))+' '+(180+(i*119%220))+')"><circle r="'+(40+i%4*5)+'" fill="'+(i%2?'#dd5d1b':'#ffa630')+'"/><path d="M0-44Q12-97 68-66Q38-39 0-44M0-46Q-8-78-50-73Q-43-46 0-46" fill="#28553d"/><path d="M-26-13q4-10 12-11" stroke="#fff4c5" stroke-width="7" stroke-linecap="round" fill="none"/></g>');
 return art+'</svg>'
}