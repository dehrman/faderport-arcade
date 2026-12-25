'use strict';
/* Pictures of the FaderPort control each how-to-play step talks about. One entry per step, in order; '' means no control.
   F = fader, S = Select, M, O = solo (the S button): strip numbers, then for faders u up, d down, b both, a moves by itself, h hold, x hands off;
   for buttons a colour r g b y. A ? at the end marks an example, when it could be any strip. KB / KS = big / small knob: l r b, p = push it in. P Play, L Loop, FF, N5 = five Channel lights, D:text = a little screen. */
const CTL={


tremor:['F1-8b','F4u?','S3r? F3h?'],pong:['F1b','F8a','D:7'],bricks:['F4u?','F3,4b?','S3r? F3h?','F6u?','S1-8g M1-8 O1-8'],hero:['S4g?','F5u?','F1-8a'],lander:['F1u KBb','F8a','S3g'],missile:['F1-8b','S4b?','M1-8'],
blocks:['KBb S1-8b','KSb KSp','KBp F1-8a'],invade:['KBb','KBp','F1-8a'],pinball:['F8d P','S1-4b S5-8r','O1-8'],sketch:['KSb KBb','','F1-8d'],maze:['KSb KBb','F1-7b',''],tube:['KBb','KBp F3d?','KSr KSp'],
walls:['KSb KBb','KSb KBb','F5-8a'],rocks:['KBb F1u','KBp','L'],night:['F1u KBb','F2-8a',''],snake:['KBb','S3r? F3a?','']};
function control(spec){const m=/^(KB|KS|FF|D:|[FSMOPLN])(.*)$/.exec(spec),k=m[1],q=m[2].replace('?',''),eg=spec.endsWith('?'),T=(s,x,y,z,c)=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}">${s}</text>`,
  nums=new Set((/^[\d,-]+/.exec(q)?.[0]||'').split(',').filter(Boolean).flatMap(p=>{const[a,b=a]=p.split('-').map(Number);return Array.from({length:b-a+1},(_,i)=>a+i)})),mode=q.replace(/^[\d,-]+/,'')||'',list=[...nums],
  which=nums.size===8?'':eg?`${nums.size>1?'s':''} like ${list.join(' and ')}`:list.length>2?` ${list[0]} to ${list.at(-1)}`:' '+list.join(' and '),pl=nums.size>1&&!eg?'s':'',many=nums.size>1,arrow=(d,c='#ffd23a')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  let W=236,H=112,b='',cap='';
  if(k==='F'){const tr={u:'up',d:'down',b:'both',a:'both',h:'hold',x:'off'}[mode];cap=`${eg&&!many?'A fader':'Fader'}${pl}${which}`+{a:', moving by '+(many?'themselves':'itself'),h:', hold still',x:', hands off',u:', push up',d:', pull down',b:''}[mode];if(nums.size===8)cap='All faders'+{a:', moving by themselves',x:', hands off',u:', push up',d:', pull down',b:''}[mode];
    for(let i=1;i<9;i++){const x=i*28-8,on=nums.has(i);b+=`<rect x="${x-2}" y="10" width="4" height="92" rx="2" fill="#050506"/><g class="${on?'mv '+tr:''}" style="--d:${mode==='a'||nums.size===8&&mode==='b'?-i*.22:0}s"><rect x="${x-10}" y="44" width="20" height="25" rx="4" fill="${on?mode==='x'?'#ff5a4a':'#ffd23a':'#6d727c'}"/><rect x="${x-10}" y="55" width="20" height="3" fill="#17181c"/></g>`}
    if(mode==='x')b+=arrow(`M${list[0]*28-24} 94L${list.at(-1)*28+8} 18`,'#ff5a4a')}
  else if('SMO'.includes(k)&&k.length===1){const c={r:'#ff4a3a',g:'#3fe07a',b:'#4aa8ff',y:'#ffd23a'}[mode]||{M:'#ff5c4a',O:'#ffd04a'}[k],nm={S:'Select button',M:'M button',O:'S button'}[k];H=56;cap=(nums.size===8?'All ':'')+(eg&&!many?({S:'A ',M:'An ',O:'An '})[k]:'')+nm+pl+which;
    for(let i=1;i<9;i++){const x=i*28-8,on=nums.has(i);b+=`<g class="${on?'lit':''}"><rect x="${x-12}" y="14" width="24" height="${k==='S'?18:24}" rx="4" fill="${on?c:'#3b3e47'}"/>${k==='S'?'':T(k==='O'?'S':'M',x,26,14,on?'#111':'#8d8f99')}</g>`}}
  else if(k==='KB'||k==='KS'){const r=k==='KB'?34:22;W=130;cap=(k==='KB'?'Big knob':'Small knob')+{l:', turn left',r:', turn right',b:'',p:', push it in'}[q];
    b=`<circle cx="65" cy="58" r="${r}" fill="#284268" stroke="#5c82b4" stroke-width="4"/><g class="turn ${q}" style="transform-origin:65px 58px"><path d="M65 ${58-r*.4}V${58-r*.82}" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;const R=r+13,x=R*.77,y=R*.64;
    if(q==='p')b=`<g class="press">${b}</g>`+arrow(`M10 58H${65-r-9}M${65-r-19} 49L${65-r-9} 58L${65-r-19} 67M120 58H${65+r+9}M${65+r+19} 49L${65+r+9} 58L${65+r+19} 67`);else if(q!=='l')b+=arrow(`M65 ${58-R}A${R} ${R} 0 0 1 ${65+x} ${58-y}M${65+x-10} ${58-y-2}L${65+x} ${58-y}L${65+x+1} ${58-y-11}`);if(q!=='r'&&q!=='p')b+=arrow(`M65 ${58-R}A${R} ${R} 0 0 0 ${65-x} ${58-y}M${65-x+10} ${58-y-2}L${65-x} ${58-y}L${65-x-1} ${58-y-11}`)}
  else if(k==='P'){W=110;cap='Play';b='<g class="press"><circle cx="55" cy="56" r="38" fill="#3ceb96"/><path d="M44 36V76L76 56Z" fill="#0b1a14"/></g>'}
  else if(k==='L'||k==='FF'){W=100;cap=k==='L'?'Loop':'Fast Forward';b=`<g class="press"><circle cx="50" cy="56" r="28" fill="${k==='L'?'#4a8cff':'#3ceb96'}"/>${k==='L'?'<path d="M38 60a12 9 0 1 1 6 5M44 58v8h-8" fill="none" stroke="#0b1020" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M36 44V68L50 56ZM50 44V68L64 56Z" fill="#0b1a14"/>'}</g>`}
  else if(k==='N'){W=180;H=76;cap='The lights under the big knob';for(let i=0;i<8;i++)b+=`<rect x="${8+i%4*42}" y="${10+int(i/4)*30}" width="38" height="22" rx="4" fill="${i<+q?'#ffb04a':'#3b3e47'}"/>`}
  else{W=110;H=100;cap='Little screen';b=`<rect x="8" y="8" width="94" height="84" rx="8" fill="#0b0a12"/><rect x="13" y="13" width="84" height="74" rx="4" fill="#2a1f48"/>`+T(q,55,50,q.length>3?22:38,'#f0f2ff')}
  return`<figure><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${b}</svg><figcaption>${cap}</figcaption></figure>`}
