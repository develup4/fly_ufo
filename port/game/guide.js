// 웹 버전에서 더한 것: 첫 비행 전 조작법, 화면을 벗어나면 자동 일시정지, PC 키보드로 메뉴 넘기기. 규칙과 난이도는 그대로다.
const coarse=()=>!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches);
function popHelp(title='조종법',act='닫기',close){const t=coarse(),L=t?'LEFT 버튼':'← 키',R=t?'RIGHT 버튼':'→ 키';
 popup(title,`<div class="row"><span class="g">둘 다 누르기<small>${t?'두 버튼을':'← → 키를'} 함께 누르고 있으면 위로 올라가요</small></span></div><div class="row"><span class="g">한쪽만 누르기<small>${L}만 누르면 왼쪽, ${R}만 누르면 오른쪽으로 기울어요</small></span></div><div class="row"><span class="g">두 번 빠르게 누르기<small>그쪽으로 재빨리 미끄러져요 (드리프트)</small></span></div><div class="row"><span class="g">연료<small>왼쪽 막대예요. 계속 줄고 부딪히면 크게 줄어요. 연료통을 먹으면 차요</small></span></div>`,[[act]],{close})}
{const G=UFOGame,ol=G.onLoad,po=popOption;
 G.onLoad=function(n){ol.call(this,n);if(n==='InGame'&&!meta.s.help){Time.timeScale=0;popHelp('첫 비행이에요!','출발',()=>{if(game.scene==='InGame'){Time.timeScale=1;live.clear()}meta.s.help=1;meta.save()})}};
 popOption=function(){po();const box=P$.querySelector('.in');if(!box)return;const r=$('<div class="row"><span class="g">조종법<small>엔진 다루는 법을 다시 봐요</small></span><button class="btn b">보기</button></div>');r.querySelector('button').onclick=()=>popHelp();box.insertBefore(r,box.children[1])};
 // 전화가 오거나 다른 앱에 다녀오면 비행이 멈춘 채 기다린다 (전에는 돌아오자마자 떨어지고 있었다)
 G.onHide=function(){if(this.scene!=='InGame'||!P$||P$.firstChild||!level||level.ufo.map.UFO.GetIsGameOver())return;const p=all('PauseButton').find(g=>g.map.PauseButton);if(p&&!p.map.PauseButton.isPaused)p.map.PauseButton.OnPauseButtonClick()};
 // Esc: 뒤로, 일시정지. Enter: 창의 마지막 버튼, 비행 준비, 출발
 addEventListener('keydown',e=>{if(!game||e.repeat||(e.target&&e.target.tagName==='INPUT'))return;
  if(e.code==='Escape'){e.preventDefault();game.back()}
  else if(e.code==='Enter'){const b=P$&&P$.querySelectorAll('.acts button');if(b&&b.length){e.preventDefault();b[b.length-1].onclick()}else if(game.scene==='Store'){e.preventDefault();nextScene='FlightReady'}else if(game.scene==='FlightReady'){const f=GameObject.Find('FlightStart');if(f){e.preventDefault();f.SendMessage('FlyStart')}}else if(game.scene==='Score'){e.preventDefault();nextScene='Store'}}})}
