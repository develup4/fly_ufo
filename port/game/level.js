// ===== Level design layer: gates, risk/reward, difficulty curve, combo. Sits on top of the original scripts and pattern layouts. =====
const LV={mapHalf:11.3,
 kinds:{cloud:{id:'1505936493',w:2.4},balloon:{id:'1367255114',w:1.5},planet:{id:'1029670712',w:1.7},ruinL:{id:'620456654',w:3.8},ruinR:{id:'1706813203',w:3.8},hole:{id:'1795734536',w:3.4}},
 items:{fuel:'171262554',bigfuel:'53715746',gold:'7901815',silver:'22459806',star:'115117810'},
 // tuning table, kept together so the balance is easy to change
 T:{firstGate:85,fullAt:2600,gapEasy:6.4,gapHard:3.9,stepEasy:21,stepHard:14.5,drain0:1.6,drain1:4.4,dmg0:42,dmg1:64,speedUp:3.2,campTime:5.5,campWidth:2.6,moveEasy:44,moveHard:20}};
function cloneScene(tid,x,y,extra){const r=build(B.scenes.InGame,tid,null),t=r.m[tid];t.parent=null;t.lp=new Vector3(x,y,0);t.mark();const g=t.gameObject;g.activeSelf=true;const D=new Classes.LevelClone();D._t='LevelClone';D.gameObject=g;D.bx=x;if(extra)Object.assign(D,extra);g.comps.push(D);g.map.LevelClone=D;setAct(g,true);return g}
$reg('LevelClone',class extends Component{Update(){const u=level.ufo;if(!u)return;const p=this.transform.position;if(u.transform.position.y>-500&&u.transform.position.y-p.y>13){Destroy(this.gameObject);return}
 const o=this.gameObject.map.Obstacle;if(this.amp&&!(o&&(o.getIsCrash()||o.getPolymorphObstacle()))&&p.z>-5){this.ph+=Time.deltaTime*this.w;p.x=this.bx+Math.sin(this.ph)*this.amp;this.transform.position=p}}});
GameObject.all=n=>{const o=[];for(const c of world.cols){const g=c.gameObject;if(g.map[n]&&!g._dead)o.push(g)}return o};
let level=null;
class Level{
 constructor(){this.ufo=GameObject.Find('UFO');this.mc=GameObject.Find('GameManager').map.MapControlManager;this.res=GameObject.Find('Result').map.Result;const T=LV.T;this.next=T.firstGate;this.free=null;this.freeN=0;this.gx=0;this.n=0;this.lane=0;this.laneT=0;this.combo=0;this.best=0;this.near=new Map();this.moved=new Map();this.pass=[];this.scoreY=0;this.nearN=0;this.section=-1;this.hint=null;this.inv=0;
  this.mul=meta?meta.scoreMul():1;this.baseMax=this.ufo.map.UFO_Attribute.maxMoveSpeed;
  // the original inspector values had these two swapped, so "middle" difficulty never happened in space
  if(this.mc.spaceMiddlePosition>this.mc.spaceDifficultPosition){const t=this.mc.spaceMiddlePosition;this.mc.spaceMiddlePosition=this.mc.spaceDifficultPosition;this.mc.spaceDifficultPosition=t}}
 get y(){return this.ufo.transform.position.y}
 diff(y){return Math.max(0,Math.min(1,y/LV.T.fullAt))}
 // four-beat rhythm: build, build, peak, rest
 beat(y){return Math.floor(y/96)%4}
 heat(y){const b=this.beat(y);return Math.max(0,Math.min(1,this.diff(y)+(b===2?.15:b===3?-.2:0)))}
 lerp(a,b,t){return a+(b-a)*t}
 blockers(y,h){const o=[];for(const c of world.cols){const g=c.gameObject;if(g.map.LevelClone||!(g.tag==='Obstacle'||g.map.FixedObstacleBlackHall2))continue;const w=c.wshape();if(w.t>y-h&&w.b<y+h)o.push(w)}return o}
 update(){const mode=this.mc.getGameMode();if(this.ufo.map.UFO.GetIsGameOver())return;const y=this.y,dt=Time.deltaTime,T=LV.T,at=this.ufo.map.UFO_Attribute,U=this.ufo.map.UFO;
  if(mode>1||y<-500||U.GetStartingPointDirecting())return;
  const d=this.diff(y);
  at.maxMoveSpeed=this.baseMax+T.speedUp*d;at.mileage=100-this.lerp(T.drain0,T.drain1,d);Classes.UFO.DEFAULT_DAMAGE=this.lerp(T.dmg0,T.dmg1,d);this.mc.movingObstacleInterval=this.lerp(T.moveEasy,T.moveHard,d);
  while(this.next<y+27)this.gate();
  this.camp(dt);this.scatter(y);this.nearMiss();
  if(y>this.scoreY+10){const k=Math.floor((y-this.scoreY)/10);this.scoreY+=k*10;this.add(k*20*(1+this.combo*.1))}
  const s=Math.floor(y/96);if(s!==this.section){this.section=s;if(s>0)hud.banner(this.beat(y)===3?'휴식 구간 · 연료를 챙기세요':this.beat(y)===2?'⚠ 난기류 구간':(s%4===0?'구간 '+(s/4+1):''))}
  while(this.pass.length&&this.pass[0].y<y-1.5){const g=this.pass.shift();if(!g.hit){this.bump(1);this.heal(5);this.add(150*(1+this.combo*.1));if(g.risk&&Math.abs(this.ufo.transform.position.x-g.risk)<2){this.bump(1);this.say('좁은 길 돌파! +300','#ffd84a');this.add(300);this.heal(12)}}}
  const g=this.pass.find(g=>g.y>y+2);this.hint=g||null}
 add(v){this.res.score+=Math.round(v*this.mul);this.res.renewScore()}
 heal(v){const a=this.ufo.map.UFO_Attribute;a.currentHP=Math.min(a.MaxHP,a.currentHP+v)}
 bump(n){this.combo=Math.min(50,this.combo+n);this.best=Math.max(this.best,this.combo);hud.combo(this.combo)}
 say(t,c){const p=this.ufo.transform.position;hud.float(t,p.x,p.y+1.6,c)}
 onHit(){for(const g of this.pass)if(Math.abs(g.y-this.y)<4)g.hit=true;if(this.combo>=5)this.say('콤보 끊김','#ff8a7a');this.combo=0;hud.combo(0);this.near.clear();this.hitT=Time.time}
 // ---- obstacle gates: always leave a reachable way through, never a free lane along the wall
 gate(){const T=LV.T,h=this.heat(this.next),b=this.beat(this.next),space=this.next>this.mc.spaceStageChangePosition+15;let y=this.next;const step=this.lerp(T.stepEasy,T.stepHard,h)*(b===3?1.5:1);
  const gap=this.lerp(T.gapEasy,T.gapHard,h),reach=gap*.4+step*.13;let gx=0,ok=false;
  // `free` is the strip a player could fly dead straight through the last gates; the third gate always closes it

  for(let k=0;k<7&&!ok;k++){const B0=this.blockers(y,3.4);const dir=Math.random()<.5?-1:1;
   for(let j=0;j<12&&!ok;j++){const m=(.35+.65*Math.random())*reach*(j%2?-dir:dir)*(j>7?.5:1);gx=Math.max(-8.4,Math.min(8.4,this.gx+m));if(Math.abs(gx-this.gx)<Math.min(2,reach*.4)&&j<8)continue;if(this.free&&this.freeN>=2&&k<5){const w=gap/2-.6;if(gx-w<this.free[1]&&gx+w>this.free[0])continue}ok=!B0.some(o=>o.r>gx-gap/2-.2&&o.l<gx+gap/2+.2)}
   if(!ok)y+=2}
  if(!ok){this.next=y+step*.5;return}
  {const w=gap/2-.6,f=this.free,lo=f?Math.max(f[0],gx-w):gx-w,hi=f?Math.min(f[1],gx+w):gx+w;if(f&&lo<hi){this.free=[lo,hi];this.freeN++}else{this.free=[gx-w,gx+w];this.freeN=1}}
  const L=[[-LV.mapHalf,gx-gap/2],[gx+gap/2,LV.mapHalf]];let risk=null;this.n++;
  const type=b===3?'rest':this.pickType(h,space);
  // a second, tighter opening on the long side pays much better than the safe one
  if(type!=='rest'&&this.n>2&&Math.random()<.45){const side=gx>0?0:1,S=L[side],len=S[1]-S[0],rg=2.7;if(len>9){const c=S[0]+3+Math.random()*(len-6.5);if(!this.blockers(y,3).some(o=>o.r>c-rg/2&&o.l<c+rg/2)&&Math.abs(c)<9.3){risk=c;L.splice(side,1,[S[0],c-rg/2],[c+rg/2,S[1]])}}}
  if(type==='rest'){cloneScene(LV.items[Math.random()<.35+h*.4?'bigfuel':'fuel'],gx,y);for(let i=1;i<4;i++)cloneScene(LV.items.silver,gx,y+i*1.3);for(const s of L){const c=(s[0]+s[1])/2;if(s[1]-s[0]>6)this.fill([c-2.4,c+2.4],y,space?'planet':'cloud')}}
  else if(type==='wall'){for(const s of L)this.fill(s,y,space?'planet':'cloud')}
  else if(type==='slide'){const amp=this.lerp(.7,1.5,h),ph=Math.random()*6.28,w=this.lerp(.9,1.5,h);for(const s of L){this.fill([s[0]-(s[0]<-10?amp:0),s[1]+(s[1]>10?amp:0)],y,space?'planet':'cloud',{amp,ph,w})}}
  else if(type==='slope'){const k=(gx>0?1:-1)*.32;for(const s of L)this.fill(s,y,space?'planet':'cloud',null,x=>(x-gx)*k*(gx>0?1:1)>3?3:Math.max(-3,(x-gx)*k))}
  else if(type==='balloon'){for(const s of L)this.fill(s,y,'balloon')}
  else if(type==='hole'){for(const s of L){this.fill(s,y,'planet')}const c=gx+(gx>0?-1:1)*(gap/2+2.6);if(!risk||Math.abs(risk-c)>3)cloneScene(LV.kinds.hole.id,Math.max(-9,Math.min(9,c)),y+5)}
  if(risk!==null){cloneScene(LV.items.gold,risk,y);cloneScene(LV.items.gold,risk,y+1.5);if(Math.random()<.4)cloneScene(LV.items.fuel,risk,y+3)}
  else if(this.n%4===0)cloneScene(LV.items.star,gx,y);
  this.pass.push({y,x:gx,gap,risk});this.gx=gx;this.next=y+step+(type==='slope'?2:0)}
 pickType(h,space){const r=Math.random();if(this.n<3)return'wall';if(space)return r<.34?'wall':r<.34+.26*(.4+h)?'slide':r<.78?'slope':'hole';return r<.36?'wall':r<.36+.3*(.3+h)?'slide':r<.82?'slope':'balloon'}
 fill([a,b],y,kind,mv,off){const K=LV.kinds[kind],len=b-a;if(len<K.w*.55)return;const n=Math.max(1,Math.ceil((len-K.w)/(K.w+.55))+1),s=n>1?(len-K.w)/(n-1):0;const B0=this.blockers(y,2.2);for(let i=0;i<n;i++){const x=n>1?a+K.w/2+s*i:(Math.abs(a)>10?b-K.w/2:Math.abs(b)>10?a+K.w/2:(a+b)/2),yy=y+(off?off(x):0);if(!mv&&B0.some(o=>o.r>x-K.w*.4&&o.l<x+K.w*.4&&o.t>yy-1&&o.b<yy+1))continue;cloneScene(K.id,x,yy,mv?Object.assign({},mv):null)}}
 // ---- power-ups never wait on the lane the player is already in: going for one is a choice
 scatter(y){for(const c of ['GiantItem','BoosterItem'])for(const g of GameObject.all(c)){const p=g.transform.position;if(p.y<y+17||p.y>y+30||this.moved.get(g)===p.y)continue;this.moved.set(g,p.y);const ux=this.ufo.transform.position.x;if(Math.abs(p.x-ux)>3.2)continue;const B0=this.blockers(p.y,2),side=ux>0?-1:1;for(const s of[side,side,-side])for(const d of[5.5,4.5,6.5]){const x=ux+s*d;if(Math.abs(x)>9||B0.some(o=>o.r>x-1.2&&o.l<x+1.2))continue;p.x=x;g.transform.position=p;return}}}
 // stars are worth more while the combo lives, so clean flying beats soaking up the middle lane
 starMul(){return .5+this.combo*.06}
 // ---- sitting in one lane gets you targeted
 camp(dt){const x=this.ufo.transform.position.x,T=LV.T;if(Math.abs(x-this.lane)>T.campWidth){this.lane=x;this.laneT=0}else this.laneT+=dt;if(this.laneT>T.campTime&&this.y>140){this.laneT=0;this.mc.makeAimed(x)}}
 // ---- near misses feed the combo
 nearMiss(){const U=this.ufo.map.UFO;if(U.m_bIgnoreObjectMode||this.ufo.map.UFO_Animation.getAnimationState()!==0)return;const p=this.ufo.transform.position,l=p.x-.5,r=p.x+.5,b=p.y-.67,t=p.y+.67;
  for(const c of world.cols){const g=c.gameObject;if(g.tag!=='Obstacle')continue;const m=c.transform.m;if(Math.abs(m[7]-p.y)>4||m[11]<-5)continue;const o=c.wshape(),dx=Math.max(0,o.l-r,l-o.r),dy=Math.max(0,o.b-t,b-o.t),dd=Math.hypot(dx,dy),q=this.near.get(g);if(q===-1)continue;if(dd<.6)this.near.set(g,Math.min(q===undefined?9:q,dd));if(q!==undefined&&o.t<b){this.near.set(g,-1);this.nearN++;this.bump(1);const v=Math.round(100*(1+this.combo*.1));this.add(v);this.say('아슬아슬! +'+Math.round(v*this.mul),'#8ff6ff')}}}
}
{const M=Classes.MapControlManager.prototype;
 M.makeAimed=function(x){const m=this.getGameMode();if(m>1)return;const w=Instantiate(this.warningObject,new Vector3(x,this.transform.position.y+6.2,0),Quaternion.identity).map.WarningObstacle;w.setObstacleIndex(2);w.setObstacleLeftRight(1);w.setXYDistance(x-this.transform.position.x,6.2);w.aim=true};
 // rows that covered the full width used to force a hit: open one gap in them
 const so=M.setObstacleOriginalPosition;M.setObstacleOriginalPosition=function(arr){if(arr.length){const root=(t=>{while(t.parent)t=t.parent;return t})(arr[0].transform);const back=[];(function w(t){for(const c of t.children){if(c.gameObject._holed){c.gameObject._holed=false;c.gameObject.SetActive(true);const o=c.gameObject.map.Obstacle;if(o)back.push(o)}w(c)}})(root);arr=[...arr,...back]}
  so.call(this,arr);const rows={};for(const o of arr)(rows[Math.round(o.transform.position.y*2)]=rows[Math.round(o.transform.position.y*2)]||[]).push(o);for(const k in rows)if(rows[k].length>=7){const l=rows[k].sort((a,b)=>a.transform.position.x-b.transform.position.x),i=1+Math.floor(Math.random()*(l.length-2));for(const q of l.length>=9?[l[i],l[Math.max(1,Math.min(l.length-2,i+(i>l.length/2?-1:1)))]]:[l[i]])if(q.gameObject.activeSelf){q.gameObject._holed=true;q.gameObject.SetActive(false)}}};
 const up=M.Update;M.Update=function(){up.call(this);if(!level||level.mc!==this)level=new Level();level.update()};
 const U=Classes.UFO.prototype,co=U.CollideObject;U.CollideObject=function(a,b){if(this.m_bIgnoreObjectMode||(meta&&meta.block(this)))return;const at=this.gameObject.map.UFO_Attribute;if(level){level.hits=(level.hits||0)+1;level.onHit()}co.call(this,a,b)};
 // black holes: OnTriggerEnter fires only once, so the pull in the README never worked. Apply it while inside the field.
 const H=Classes.FixedObstacleBlackHall2.prototype,hu=H.Update;H.Update=function(){hu.call(this);const u=level&&level.ufo;if(!u||u.map.UFO.GetIsGameOver()||u.map.UFO.GetIsBoosterMode()||level.mc.getGameMode()>1)return;const p=this.transform.position,q=u.transform.position,dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<5.5&&d>.3){const f=(1-d/5.5)*95;u.rigidbody2D.AddForce(new Vector3(dx/d*f,dy/d*f*.35))}};
 const AI=Classes.AcquireItem.prototype,ao=AI.OnTriggerEnter2D;AI.OnTriggerEnter2D=function(c){const s=this.score;if(level&&s>0)this.score=Math.round(s*level.starMul());ao.call(this,c);this.score=s};
 const go=U.GameOver;U.GameOver=function(){if(meta&&meta.revive(this))return;for(const l of world.byName.values())for(const g of l)if(g.map.LevelClone)Destroy(g);go.call(this)}}
