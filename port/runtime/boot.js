'use strict';
async function boot(g){game=g;const cvs=document.getElementById('c'),bar=document.getElementById('b');initGL(cvs);
 const fit=()=>{const r=Math.min(window.devicePixelRatio||1,3);cvs.width=Math.round(innerWidth*r);cvs.height=Math.round(innerHeight*r);g.resize(cvs.width,cvs.height)};fit();addEventListener('resize',fit);
 B=await(await fetch('data.json')).json();A.img=new Map();const im=Object.values(B.res).filter(x=>x.tex),au=Object.values(B.res).filter(x=>x.audio);let n=0;const N=im.length+au.length,up=()=>{bar.style.width=(++n/N*100)+'%'};
 const seen=new Set();await Promise.all(im.map(x=>{if(seen.has(x.tex)){up();return}seen.add(x.tex);return new Promise(ok=>{const i=new Image();i.onload=()=>{A.img.set(x.tex,i);up();ok()};i.onerror=()=>{console.error('img',x.tex);ok()};i.src=x.tex})}));
 await Promise.all(au.map(async x=>{try{const b=await(await fetch(x.audio)).arrayBuffer();getClip(x).buf=await AC.decodeAudioData(b)}catch(e){console.error('audio',x.audio,e.message)}up()}));
 const ev=(t,e)=>{e.preventDefault();if(AC.state!=='running')AC.resume();for(const c of e.changedTouches)touchEv(t,c.identifier,c.clientX,c.clientY)};const o={passive:false};
 cvs.addEventListener('touchstart',e=>ev(0,e),o);cvs.addEventListener('touchmove',e=>ev(1,e),o);cvs.addEventListener('touchend',e=>ev(3,e),o);cvs.addEventListener('touchcancel',e=>ev(3,e),o);
 let md=false;cvs.addEventListener('mousedown',e=>{md=true;AC.resume();touchEv(0,'m',e.clientX,e.clientY)});addEventListener('mousemove',e=>{if(md)touchEv(1,'m',e.clientX,e.clientY)});addEventListener('mouseup',e=>{if(md){md=false;touchEv(3,'m',e.clientX,e.clientY)}});
 const vis=()=>{paused=document.hidden;live.clear();if(paused)AC.suspend();else{AC.resume();last=performance.now()}};document.addEventListener('visibilitychange',vis);
 document.getElementById('l').remove();physReset();loadScene(g.first);window.READY=true;last=performance.now();requestAnimationFrame(frame)}
