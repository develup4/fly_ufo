'use strict';
async function boot(g){game=g;const cvs=document.getElementById('c'),bar=document.getElementById('b');initGL(cvs);
 const fit=()=>{const r=Math.min(window.devicePixelRatio||1,3);cvs.width=Math.round(innerWidth*r);cvs.height=Math.round(innerHeight*r);g.resize(cvs.width,cvs.height)};fit();addEventListener('resize',fit);
 B=await(await fetch('data.json')).json();A.img=new Map();const im=Object.values(B.res).filter(x=>x.tex),au=Object.values(B.res).filter(x=>x.audio);let n=0;const N=im.length+au.length,msg=document.getElementById('m'),up=()=>{const p=Math.round(++n/N*100);bar.style.width=p+'%';if(msg)msg.textContent='불러오는 중 '+p+'%'};
 const seen=new Set();await Promise.all(im.map(x=>{if(seen.has(x.tex)){up();return}seen.add(x.tex);return new Promise((ok,no)=>{const go=k=>{const i=new Image();i.onload=()=>{A.img.set(x.tex,i);up();ok()};i.onerror=()=>k<2?setTimeout(go,600*(k+1),k+1):no(Error('그림 '+x.tex));i.src=x.tex};go(0)})}));
 await Promise.all(au.map(async x=>{try{const b=await(await fetch(x.audio)).arrayBuffer();getClip(x).buf=await AC.decodeAudioData(b)}catch(e){console.error('audio',x.audio,e.message)}up()}));
 const ev=(t,e)=>{e.preventDefault();if(AC.state!=='running')AC.resume();for(const c of e.changedTouches)touchEv(t,c.identifier,c.clientX,c.clientY)};const o={passive:false};
 cvs.addEventListener('touchstart',e=>ev(0,e),o);cvs.addEventListener('touchmove',e=>ev(1,e),o);cvs.addEventListener('touchend',e=>ev(3,e),o);cvs.addEventListener('touchcancel',e=>ev(3,e),o);
 let md=false;cvs.addEventListener('mousedown',e=>{md=true;AC.resume();touchEv(0,'m',e.clientX,e.clientY)});addEventListener('mousemove',e=>{if(md)touchEv(1,'m',e.clientX,e.clientY)});addEventListener('mouseup',e=>{if(md){md=false;touchEv(3,'m',e.clientX,e.clientY)}});
 const vis=()=>{if(document.hidden&&g.onHide)g.onHide();paused=document.hidden;live.clear();if(paused)AC.suspend();else{AC.resume();last=performance.now()}};document.addEventListener('visibilitychange',vis);
  // PC: ← → (또는 A, D) 키를 화면 왼쪽/오른쪽 터치로 바꿔 엔진을 켠다. 둘 다 누르면 양쪽 엔진, 두 번 빠르게 누르면 드리프트
 const keyT=new Set(),kx={ArrowLeft:.25,ArrowRight:.75,KeyA:.25,KeyD:.75};let scene=g.first;const ls=loadScene;loadScene=n=>{scene=n;keyT.clear();ls(n)};
 addEventListener('keydown',e=>{const f=kx[e.code];if(f===undefined||e.repeat||scene!=='InGame')return;e.preventDefault();if(AC.state!=='running')AC.resume();const id='k'+f;if(keyT.has(id))return;keyT.add(id);touchEv(0,id,innerWidth*f,innerHeight*.6)});
 addEventListener('keyup',e=>{const f=kx[e.code];if(f===undefined)return;const id='k'+f;if(keyT.delete(id))touchEv(3,id,innerWidth*f,innerHeight*.6)});
 addEventListener('blur',()=>{for(const id of keyT)touchEv(3,id,innerWidth*(id==='k0.25'?.25:.75),innerHeight*.6);keyT.clear()});
 document.getElementById('l').remove();if(msg)msg.remove();physReset();loadScene(g.first);window.READY=true;last=performance.now();requestAnimationFrame(frame)}
