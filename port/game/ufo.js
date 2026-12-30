'use strict';
// Fly UFO: portrait 720x1280 game shown on taller phones
let K=1,safeTop=0.62;
const UFOGame={first:'Logo',
 resize(W,H){this.W=W;this.H=H;K=Math.max(1,(9/16)/(W/H))},
 toUnity(x,y){return new Vector3(x/innerWidth*720,(1-y/innerHeight)*1280)},
 extents(c){const s=c.size;const a=this.W/this.H;if(a<9/16){const hw=s*9/16,hh=hw/a;return{hw,hh,oy:this.scene==='InGame'?hh-s:0}}return{hw:s*a,hh:s}},
 onBuild(n){const F=x=>{const l=world.byName.get(x);return l?[...l]:[]};const extra=12.8*(K-1),shift=Math.max(0,extra-safeTop);
  for(const l of world.byName.values())for(const g of l){const s=g.map.UISprite;if(n!=='InGame'&&s&&s.w>=700&&s.h>=1200){g.transform.ls=new Vector3(K,K,1);g.transform.mark()}
   if(g.name==='Exit'&&(n==='FlightReady'||n==='Store_'))g.comps.push({OnClick(){nextScene='Store'}});
   if(n==='FlightReady'||n==='Store_'){if(g.map.SkeletonAnimation&&g.map.MeshRenderer)g.map.MeshRenderer.Q=1;if(g.name==='Launcher_Bottom')g.map.SpriteRenderer.Q=1}}
  if(n==='InGame'){for(const x of['BigLayer','SmallLayer'])F(x)[0].map.MeshRenderer.ext=K-1+.02;for(const x of['ColorLayer','AlphaLayer','FadeLayer'])F(x)[0].map.SpriteRenderer.ext=K-1+.02;
   for(const x of['ScoreBoard','MoneyBoard','FeverBoard','FlightBoard','AchievementMessage'])for(const g of F(x)){const t=g.transform;t.lp.y+=shift;t.mark()}
   for(const g of F('PauseButton'))if(g.map.UIImageButton){g.transform.lp.y+=shift*100;g.transform.mark()}
   F('HP_glow')[0].map.MeshRenderer.Q=2;
   const save=+localStorage.getItem('ufo')||0;Classes.CharacterSelectManager.g_UFONumber=save}
  if(n==='FlightReady')Classes.CharacterSelectManager.g_UFONumber=+localStorage.getItem('ufo')||0},
 onLoad(n){if(n==='Score')showResult();const M=world.byName.get('CharacterSelectManager');if(M&&n==='Store_'){const c=[...M][0].map.CharacterSelectManager,v=+localStorage.getItem('ufo')||0;c.m_nCharacterIndex=v/6|0;c.m_nBodyIndex=v%6;Classes.CharacterSelectManager.g_UFONumber=v;c.CHARACTER.GetComponent('SkeletonAnimation').skeletonDataAsset=c.ARRAY_SKELETON[v]}
  },
 tick(){if(this.scene==='Store_')localStorage.setItem('ufo',Classes.CharacterSelectManager.g_UFONumber)},
 overlay(){if(K<=1||(this.scene!=='Logo'&&this.scene!=='Title'))return;const an=GameObject.Find(this.scene+'Animation'),q=an&&an.map.SkeletonAnimation.S[0].c[3],F=c=>c.map(x=>x*q);const h=Math.round((this.H-this.W*16/9)/2),t=this.scene==='Title'?[.02,.07,.17]:[1,1,1],b=this.scene==='Title'?[.063,.318,.133]:[1,1,1];gl.enable(gl.SCISSOR_TEST);gl.scissor(0,this.H-h,this.W,h+1);gl.clearColor(...F(t),1);gl.clear(gl.COLOR_BUFFER_BIT);gl.scissor(0,0,this.W,h);gl.clearColor(...F(b),1);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST)},
 back(){if(this.scene==='InGame'){const p=GameObject.Find('PauseButton');nextScene='Store'}else if(this.scene==='Store'||this.scene==='Logo'||this.scene==='Title')return true;else nextScene='Store';return false}};
window.onBack=()=>game.back();

// The result screen had empty value slots; fill them from the finished run with the atlas' own digits.
let lastRun={score:0,money:0,km:0,ach:0};
function digits(parent,v,x,y,k){const src=parent.map.UISprite,s=String(v);let cx=x;for(const ch of s){if(ch===','){cx+=9*k;continue}const g=new GameObject('digit'),t=new Transform(),u=new Classes.UISprite();for(const c of[t,u]){c.gameObject=g;g.comps.push(c)}t._t='Transform';u._t='UISprite';g.transform=t;g.map.UISprite=u;g.map.Transform=t;g.layer=parent.layer;t.parent=parent.transform;parent.transform.children.push(t);
  Object.assign(u,{at:src.at,spriteName:'ingame_ui_score_'+ch,c:[1,1,1,1],dep:30,piv:4,type:0,w:1,h:1,fill:1,mul:1});const z=src.at.S[u.spriteName];if(!z)continue;u.w=z.w*k;u.h=z.h*k;t.lp=new Vector3(cx+u.w/2,y,-1);cx+=u.w+2*k;setAct(g,true)}return cx-x}
function showResult(){const p=GameObject.Find('MainPanel'),a=GameObject.Find('Achievement'),mid=(v,y,k,g=p,ox=0)=>{const s=String(v),w=s.length*26*k;digits(g,v,ox-w/2,y,k)};mid(lastRun.score,118,1.9);digits(p,lastRun.money,115,-130,1);digits(p,lastRun.exp||0,115,-224,1);mid(lastRun.ach,0,1.8,a,130)}
