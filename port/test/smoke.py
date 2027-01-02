# items, hearts, pause, revive, saving
ev(open(P+'test/bot.js').read()+';0')
def ok(n,c): print('OK ' if c else 'FAIL',n)
ev("localStorage.clear();meta=new Meta();Object.assign(meta.s,{coin:9000,help:1});meta.s.equip={boost:1,magnet:1,shield:1,revive:1};nextScene='FlightReady';0"); run(.3)
h=ev("meta.s.heart"); ev("GameObject.Find('FlightStart').SendMessage('FlyStart')"); run(.2)
ok('heart/coins spent',ev("meta.s.heart")==h-1 and ev("meta.s.coin")==9000-3900 and ev("game.scene")=='InGame')
run(5.2); ok('boost+magnet on',ev("GameObject.Find('UFO').map.UFO.m_bBoosterMode && GameObject.Find('MagnetCollider').map.CircleCollider2D._en!==false"))
print('y after boost',ev("GameObject.Find('UFO').transform.position.y")); run(6)
ev("window.U=GameObject.Find('UFO');U.map.UFO_Attribute.currentHP=250;U.map.UFO.m_bIgnoreObjectMode=false;U.map.UFO.CollideObject(false,false);0"); ok('shield',ev("U.map.UFO_Attribute.currentHP===250&&meta.run.shield")==1)
ev("U.map.UFO_Attribute.currentHP=0.01;live.clear();0"); run(.3); ok('revive',ev("!U.map.UFO.m_bGameOver&&U.map.UFO_Attribute.currentHP>100"))
ev("onBack();0"); time.sleep(.2); shot('w1'); t=ev("Time.timeScale"); pg.click('text=계속하기'); ok('pause',t==0 and ev("Time.timeScale")==1)
ev("U.map.UFO_Attribute.currentHP=0.01;0"); run(.2); ok('over',ev("U.map.UFO.m_bGameOver")); run(9); time.sleep(.3); print(ev("game.scene")); shot('w2')
print(ev("JSON.stringify(lastRun)"))
ev("meta.s.week='2026-12-21';meta.s.day='x';meta.daily();meta.save();meta=new Meta();0"); print(ev("JSON.stringify([meta.s.mail,meta.s.wbest,meta.s.runs.length])")); ok('persist',ev("meta.s.runs.length")==1)
ev("meta.s.heart=0;meta.s.heartT=Date.now()-610000;0"); ok('regen',ev("meta.hearts()")==2)
ev("meta.s.heart=0;meta.s.heartT=Date.now();nextScene='FlightReady';0"); run(.3); ev("GameObject.Find('FlightStart').SendMessage('FlyStart')"); run(.2); time.sleep(.2); shot('w3'); ok('no heart blocks',ev("game.scene")=='FlightReady')
ev("closePop();meta.s.heart=5;nextScene='InGame';0"); run(5.5)
ev("""window.fly=(n0)=>{for(let i=0;i<n0;i++){U=GameObject.Find('UFO');U.map.UFO_Attribute.currentHP=300;if(i%5===0)window.nn=BOT.plan();BOT.put(nn);tick()}render()};0""")
c=0
for i in range(200):
    ev("fly(20)")
    if ev("hud.a.style.display")=='block' and ev("level.hint.y-U.transform.position.y")<8: time.sleep(1.2); shot('w%d'%(4+c)); c+=1; ev("fly(120)")
    if c==3: break
