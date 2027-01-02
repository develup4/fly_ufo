// 로비에서 첫 비행, 일시정지, 추락까지. 사용: node test/play.mjs
import { ev, run, key, hide, text, saved, ok, done } from './headless.mjs';
run(13); ok('로비가 열린다', ev('game.scene') === 'Store');
key('Enter'); run(.5); ok('Enter로 비행 준비', ev('game.scene') === 'FlightReady');
key('Enter'); run(.5); ok('Enter로 출발', ev('game.scene') === 'InGame');
const t = ev('Time.time'); run(1); ok('첫 비행 전에 조종법이 나오고 게임은 기다린다', text('pop').includes('첫 비행') && ev('Time.time') === t);
key('Enter'); run(5); ok('닫으면 출발한다', ev('Time.timeScale') === 1 && ev("GameObject.Find('UFO').transform.position.y") > 5 && JSON.parse(saved.flyufo_save).help === 1);
hide(true); ok('화면을 벗어나면 일시정지', ev('Time.timeScale') === 0 && text('pop').includes('일시정지'));
hide(false); run(1); ok('돌아와도 누를 때까지 기다린다', ev('Time.timeScale') === 0); key('Enter'); ok('계속하기', ev('Time.timeScale') === 1);
ev("GameObject.Find('UFO').map.UFO_Attribute.currentHP=.01;0");
for (let i = 0; i < 30 && ev('game.scene') === 'InGame'; i++) run(2);
ok('연료가 떨어지면 결과가 나온다', ev('game.scene') === 'Score'); ok('기록이 남는다', JSON.parse(saved.flyufo_save).runs.length === 1);
key('Enter'); run(.5); ok('Enter로 로비', ev('game.scene') === 'Store'); ev("nextScene='FlightReady'"); run(.3); key('Enter'); run(.5); ok('두 번째 비행에는 조종법이 안 나온다', ev('game.scene') === 'InGame' && !text('pop')); done();
