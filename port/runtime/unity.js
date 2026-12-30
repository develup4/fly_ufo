// Mini Unity-4 runtime: just enough of the engine to run these two games' original scenes and scripts.
'use strict';
const D2R=Math.PI/180,R2D=180/Math.PI;
// ---------- math
class Vector3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 Normalize(){const l=Math.hypot(this.x,this.y,this.z);if(l>1e-5){this.x/=l;this.y/=l;this.z/=l}else this.x=this.y=this.z=0}
 get magnitude(){return Math.hypot(this.x,this.y,this.z)}
 static get zero(){return new Vector3()} static get one(){return new Vector3(1,1,1)} static get up(){return new Vector3(0,1,0)} static get right(){return new Vector3(1,0,0)} static get forward(){return new Vector3(0,0,1)}
 static Distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)}}
class Vector2 extends Vector3{constructor(x=0,y=0){super(x,y,0)}
 static get zero(){return new Vector3()} static get up(){return new Vector3(0,1,0)} static get right(){return new Vector3(1,0,0)}
 static Distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)} static Dot(a,b){return a.x*b.x+a.y*b.y}}
class Color{constructor(r=0,g=0,b=0,a=1){this.r=r;this.g=g;this.b=b;this.a=a}}
class Quaternion{constructor(x=0,y=0,z=0,w=1){this.x=x;this.y=y;this.z=z;this.w=w}
 static get identity(){return new Quaternion()}
 static AngleAxis(d,v){const l=Math.hypot(v.x,v.y,v.z)||1,h=d*D2R/2,s=Math.sin(h)/l;return new Quaternion(v.x*s,v.y*s,v.z*s,Math.cos(h))}
 static Euler(x,y,z){return qmul(qmul(Quaternion.AngleAxis(y,{x:0,y:1,z:0}),Quaternion.AngleAxis(x,{x:1,y:0,z:0})),Quaternion.AngleAxis(z,{x:0,y:0,z:1}))}
 static Slerp(a,b,t){t=Math.min(1,Math.max(0,t));let d=a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w,s=1;if(d<0){d=-d;s=-1}let p,q;
  if(d>0.9995){p=1-t;q=t*s}else{const o=Math.acos(d),so=Math.sin(o);p=Math.sin((1-t)*o)/so;q=Math.sin(t*o)/so*s}
  const r=new Quaternion(a.x*p+b.x*q,a.y*p+b.y*q,a.z*p+b.z*q,a.w*p+b.w*q),l=Math.hypot(r.x,r.y,r.z,r.w)||1;r.x/=l;r.y/=l;r.z/=l;r.w/=l;return r}
 static LookRotation(v){const l=Math.hypot(v.x,v.y,v.z);if(l<1e-6)return new Quaternion();return Quaternion.Euler(-Math.asin(v.y/l)*R2D,Math.atan2(v.x,v.z)*R2D,0)}}
function qmul(a,b){return new Quaternion(a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,a.w*b.y+a.y*b.w+a.z*b.x-a.x*b.z,a.w*b.z+a.z*b.w+a.x*b.y-a.y*b.x,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z)}
function qrot(q,v){const x=q.x,y=q.y,z=q.z,w=q.w,tx=2*(y*v.z-z*v.y),ty=2*(z*v.x-x*v.z),tz=2*(x*v.y-y*v.x);return new Vector3(v.x+w*tx+y*tz-z*ty,v.y+w*ty+z*tx-x*tz,v.z+w*tz+x*ty-y*tx)}
const qinv=q=>new Quaternion(-q.x,-q.y,-q.z,q.w);
const $cp=v=>v==null?v:Object.assign(Object.create(Object.getPrototypeOf(v)),v), $v2=v=>new Vector3(v.x,v.y,0);
const $add=(a,b)=>typeof a!=='object'?a+b:new Vector3(a.x+b.x,a.y+b.y,a.z+b.z), $sub=(a,b)=>typeof a!=='object'?a-b:new Vector3(a.x-b.x,a.y-b.y,a.z-b.z);
const $mul=(a,b)=>{if(typeof a!=='object'){if(typeof b!=='object')return a*b;return new Vector3(a*b.x,a*b.y,a*b.z)}if(a instanceof Quaternion)return b instanceof Quaternion?qmul(a,b):qrot(a,b);return new Vector3(a.x*b,a.y*b,a.z*b)};
const $div=(a,b)=>typeof a!=='object'?a/b:new Vector3(a.x/b,a.y/b,a.z/b);
const $nul=x=>x==null||x._dead===true, $eq=(a,b)=>a===b||(!!a&&!!b&&a.x!==undefined&&a.x===b.x&&a.y===b.y&&a.z===b.z)||($nul(a)&&$nul(b));
const $arr=(n,f)=>Array.from({length:n},f), $it=l=>l.slice();
class List extends Array{get Count(){return this.length}Add(x){this.push(x)}Remove(x){const i=this.indexOf(x);if(i>=0)this.splice(i,1)}static get[Symbol.species](){return Array}}
Object.defineProperty(Array.prototype,'Length',{get(){return this.length}});Object.defineProperty(String.prototype,'Length',{get(){return this.length}});
String.prototype.Equals=function(o){return String(this)===o};Number.prototype.ToString=function(){return String(this)};
const Mathf={Abs:Math.abs,Acos:x=>Math.acos(Math.min(1,Math.max(-1,x))),Atan:Math.atan,Cos:Math.cos,Sin:Math.sin,Pow:Math.pow,Rad2Deg:R2D,Infinity};
const Random={Range(a,b){const v=a+Math.random()*(b-a);return Number.isInteger(a)&&Number.isInteger(b)?Math.floor(v):v}};
class SysRandom{constructor(){}Next(a,b){return b<=a?a:Math.floor(a+Math.random()*(b-a))}}
const Time={deltaTime:1/60,time:0,timeScale:1};
const DateTime={Now:{get Ticks(){return Math.round(Time.time*1e7)}}};
const Debug={Log(){}}, Space={World:1,Self:0}, TouchPhase={Began:0,Moved:1,Stationary:2,Ended:3,Canceled:3}, KeyCode={RightArrow:'ArrowRight',LeftArrow:'ArrowLeft',Space:' '};
const Classes={}; const $reg=(n,c)=>{Classes[n]=c};
// ---------- objects
let B,A={},game; // bundle, assets
const world={gos:[],byName:new Map(),updaters:new Set(),starts:[],kill:new Set(),cams:[],rend:new Set(),cols:new Set(),bodies:new Set(),spring:new Set(),anims:new Set()};
class Component{
 get transform(){return this.gameObject.transform} get name(){return this.gameObject.name} get tag(){return this.gameObject.tag}
 GetComponent(t){return this.gameObject.GetComponent(t)} GetComponentInChildren(t){return this.gameObject.GetComponentInChildren(t)} GetComponentsInChildren(t){return this.gameObject.GetComponentsInChildren(t)}
 get renderer(){return this.gameObject.renderer} get audio(){return this.gameObject.audio} get rigidbody2D(){return this.gameObject.rigidbody2D} get rigidbody(){return this.gameObject.GetComponent('Rigidbody')} get animation(){return this.gameObject.GetComponent('Animation')} get particleSystem(){return this.gameObject.GetComponent('ParticleSystem')} get collider(){return this.gameObject.GetComponent('BoxCollider')}
 Instantiate(o,p,r){return Instantiate(o,p,r)} Destroy(o){Destroy(o)} SendMessage(m,a){this.gameObject.SendMessage(m,a)}
 get enabled(){return this._en!==false} set enabled(v){if(this._en===v)return;this._en=v;if(this.onEnabled&&this.gameObject.activeInHierarchy)this.onEnabled(v)}
 $init(d,R){}}
class MonoBehaviour extends Component{$init(d,R){for(const k in d){if(k==='T'||k.startsWith('m_')&&(k in SYS)||!(k in this))continue;let v=R(d[k]);if(typeof this[k]==='boolean')v=!!v;this[k]=v==null&&typeof this[k]!=='object'?this[k]:v}}}
const SYS={m_GameObject:1,m_Enabled:1,m_Script:1,m_Name:1};
class Transform extends Component{
 constructor(){super();this.lp=new Vector3();this.lr=new Quaternion();this.ls=new Vector3(1,1,1);this.parent=null;this.children=[];this.m=new Float64Array(12);this.dirty=true;this.ver=0}
 mark(){if(this.dirty)return;this.dirty=true;for(const c of this.children)c.mark()}
 mat(){if(this.dirty){const q=this.lr,s=this.ls,p=this.lp,x=q.x,y=q.y,z=q.z,w=q.w,m=this.m;
   const a=(1-2*(y*y+z*z))*s.x,b=2*(x*y-z*w)*s.y,c=2*(x*z+y*w)*s.z,d=2*(x*y+z*w)*s.x,e=(1-2*(x*x+z*z))*s.y,f=2*(y*z-x*w)*s.z,g=2*(x*z-y*w)*s.x,h=2*(y*z+x*w)*s.y,i=(1-2*(x*x+y*y))*s.z;
   if(this.parent){const n=this.parent.mat();
    m[0]=n[0]*a+n[1]*d+n[2]*g;m[1]=n[0]*b+n[1]*e+n[2]*h;m[2]=n[0]*c+n[1]*f+n[2]*i;m[3]=n[0]*p.x+n[1]*p.y+n[2]*p.z+n[3];
    m[4]=n[4]*a+n[5]*d+n[6]*g;m[5]=n[4]*b+n[5]*e+n[6]*h;m[6]=n[4]*c+n[5]*f+n[6]*i;m[7]=n[4]*p.x+n[5]*p.y+n[6]*p.z+n[7];
    m[8]=n[8]*a+n[9]*d+n[10]*g;m[9]=n[8]*b+n[9]*e+n[10]*h;m[10]=n[8]*c+n[9]*f+n[10]*i;m[11]=n[8]*p.x+n[9]*p.y+n[10]*p.z+n[11];
   }else{m[0]=a;m[1]=b;m[2]=c;m[3]=p.x;m[4]=d;m[5]=e;m[6]=f;m[7]=p.y;m[8]=g;m[9]=h;m[10]=i;m[11]=p.z}
   this.dirty=false;this.ver++}return this.m}
 get position(){const m=this.mat();return new Vector3(m[3],m[7],m[11])}
 set position(v){let p=v;if(this.parent){const n=this.parent.mat(),x=v.x-n[3],y=v.y-n[7],z=v.z-n[11];const det=n[0]*(n[5]*n[10]-n[6]*n[9])-n[1]*(n[4]*n[10]-n[6]*n[8])+n[2]*(n[4]*n[9]-n[5]*n[8]);
   if(Math.abs(det)<1e-30)return;const k=1/det;p={x:((n[5]*n[10]-n[6]*n[9])*x+(n[2]*n[9]-n[1]*n[10])*y+(n[1]*n[6]-n[2]*n[5])*z)*k,y:((n[6]*n[8]-n[4]*n[10])*x+(n[0]*n[10]-n[2]*n[8])*y+(n[2]*n[4]-n[0]*n[6])*z)*k,z:((n[4]*n[9]-n[5]*n[8])*x+(n[1]*n[8]-n[0]*n[9])*y+(n[0]*n[5]-n[1]*n[4])*z)*k}}
  this.lp.x=p.x;this.lp.y=p.y;this.lp.z=p.z;this.mark()}
 get localPosition(){return $cp(this.lp)} set localPosition(v){this.lp=new Vector3(v.x,v.y,v.z);this.mark()}
 get localScale(){return $cp(this.ls)} set localScale(v){this.ls=new Vector3(v.x,v.y,v.z);this.mark()}
 get rotation(){return this.parent?qmul(this.parent.rotation,this.lr):$cp(this.lr)} set rotation(q){this.lr=this.parent?qmul(qinv(this.parent.rotation),q):$cp(q);this.mark()}
 get eulerAngles(){const q=this.rotation;let z=2*Math.atan2(q.z,q.w)*R2D;z=(z%360+360)%360;return new Vector3(0,0,z)} set eulerAngles(v){this.rotation=Quaternion.Euler(v.x,v.y,v.z)}
 Rotate(a,b){const q=b===undefined?Quaternion.Euler(a.x,a.y,a.z):Quaternion.AngleAxis(b,a);this.lr=qmul(this.lr,q);this.mark()}
 Translate(x,y,z,s){let v;if(typeof x==='object')v=qrot(this.rotation,x);else v=s===Space.World?new Vector3(x,y,z):qrot(this.rotation,{x,y,z});this.position=$add(this.position,v)}
 GetChild(i){return this.children[i]} FindChild(n){return this.children.find(c=>c.gameObject.name===n)||null}
}
class GameObject{
 constructor(name){this.name=name;this.tag='Untagged';this.layer=0;this.comps=[];this.activeSelf=true;this.activeInHierarchy=false;this.map={}}
 get gameObject(){return this}
 GetComponent(t){return this.map[t]||null}
 GetComponentInChildren(t){if(this.map[t])return this.map[t];for(const c of this.transform.children)if(c.gameObject.activeSelf){const r=c.gameObject.GetComponentInChildren(t);if(r)return r}return null}
 GetComponentsInChildren(t,o=[]){for(const c of this.comps)if(c._t===t)o.push(c);for(const c of this.transform.children)if(c.gameObject.activeSelf)c.gameObject.GetComponentsInChildren(t,o);return o}
 get renderer(){return this.map.MeshRenderer||this.map.SpriteRenderer||null} get audio(){return this.map.AudioSource||null} get rigidbody2D(){return this.map.Rigidbody2D||null} get animation(){return this.map.Animation||null}
 SendMessage(m,a){for(const c of this.comps)if(typeof c[m]==='function')c[m](a)}
 SetActive(v){if(this.activeSelf===v)return;this.activeSelf=v;const p=this.transform.parent;if(!p||p.gameObject.activeInHierarchy)setAct(this,v)}
 static Find(n){const l=world.byName.get(n);if(l)for(const g of l)if(g.activeInHierarchy&&!g._dead)return g;return null}
 static Destroy(o){Destroy(o)}
}
function safe(c,m,a){try{c[m](a)}catch(e){logErr(c,m,e)}}
const errs=new Map();function logErr(c,m,e){const k=(c._t||'')+'.'+m+': '+e.message;if(!errs.has(k)){errs.set(k,1);console.error('[script] '+k,e.stack)}else errs.set(k,errs.get(k)+1)}
function setAct(gs,v){const l=[];for(const g of Array.isArray(gs)?gs:[gs])(function w(g){if(!g.activeSelf&&v)return;if(g.activeInHierarchy!==v){g.activeInHierarchy=v;l.push(g)}for(const c of g.transform.children)w(c.gameObject)})(g);
 for(const g of l)for(const c of g.comps){
  if(v){if(!c._awake){c._awake=true;if(c.Awake)safe(c,'Awake')}if(c.onActive)c.onActive(true);if(c._en!==false&&c.OnEnable)safe(c,'OnEnable');if(!c._started&&c.Start){world.starts.push(c)}if(c.Update||c.FixedUpdate)world.updaters.add(c)}
  else{world.updaters.delete(c);if(c.onActive)c.onActive(false);if(c.OnDisable)safe(c,'OnDisable')}}}
function Destroy(o){if($nul(o))return;world.kill.add(o.gameObject||o)}
function killNow(){for(const g of world.kill){if(g._dead)continue;if(g.activeInHierarchy)setAct(g,false);const p=g.transform.parent;if(p){const i=p.children.indexOf(g.transform);if(i>=0)p.children.splice(i,1)}
  (function w(g){g._dead=true;for(const c of g.comps)c._dead=true;const l=world.byName.get(g.name);if(l)l.delete(g);for(const c of g.transform.children)w(c.gameObject)})(g)}world.kill.clear()}
// ---------- asset references
class PrefabRef{constructor(g,id){this.g=g;this.id=id}get gameObject(){const f=B.files[this.g],o=f[this.id];return new PrefabRef(this.g,o.T==='GameObject'?this.id:o.m_GameObject.$)}}
const acache=new Map();
const csOf=o=>o.T==='MonoBehaviour'?((B.res[(o.m_Script||{$:''}).$.split(':')[0]]||{}).cs||'?'):o.T;
function asset(ref){if(acache.has(ref))return acache.get(ref);const[g,id]=ref.split(':');let r=null;const f=B.files[g],x=B.res[g];
 if(x){if(x.tex)r=id==='21300000'||x.mode?new Sprite(x):getTex(x);else if(x.audio)r=getClip(x);else if(x.text!==undefined)r=x;}
 else if(f){const o=f[id];if(o){const c=csOf(o);if(c==='Material')r=new Material(o);else if(c==='SkeletonDataAsset')r=skelAsset(o,ref);else if(c==='UIAtlas')r=uiAtlas(o);else if(c==='AnimationClip')r=o;else if(c==='tk2dSpriteCollectionData'||c==='tk2dFontData'||c==='tk2dSpriteAnimation')r=o;else r=new PrefabRef(g,id)}}
 else if(g.startsWith('0000')){r={builtin:id}}
 acache.set(ref,r);return r}
class Sprite{constructor(x){x.clamp=true;this.tex=getTex(x);this.w=x.w/(x.ppu||100);this.h=x.h/(x.ppu||100);const p=x.align===9?x.pivot:null;const al=[[.5,.5],[0,1],[.5,1],[1,1],[0,.5],[1,.5],[0,0],[.5,0],[1,0]][x.align||0]||[.5,.5];this.px=p?p.x:al[0];this.py=p?p.y:al[1]}}
class Material{constructor(o){this.color=new Color(1,1,1,1);this.off=new Vector3();this.scale=new Vector3(1,1,1);this.tex=null;this.add=false;this.o=o;const s=o.m_SavedProperties;
  const pr=l=>(Array.isArray(l)?l:Object.values(l||{})).map(e=>Array.isArray(e)?[e[0].name||e[0],e[1]]:[e.first.name,e.second]);
  const te=s.m_TexEnvs;for(const[k,v]of (Array.isArray(te)?pr(te):[te.data?[te.data.first.name,te.data.second]:Object.entries(te)[0]].filter(Boolean)))if(k==='_MainTex'&&v.m_Texture){const a=B.res[v.m_Texture.$.split(':')[0]];if(a)this.texres=a;this.off=new Vector3(v.m_Offset.x,v.m_Offset.y);this.scale=new Vector3(v.m_Scale.x,v.m_Scale.y)}
  this.tint=null;if(Array.isArray(s.m_Colors))for(const[k,v]of pr(s.m_Colors)){if(k==='_Color')this.color=new Color(v.r,v.g,v.b,v.a);if(k==='_TintColor')this.tint=v}
  const sh=o.m_Shader?o.m_Shader.$:'',rs=B.res[sh.split(':')[0]];this.alpha8=!!(rs&&/Alpha8/.test(rs.shader));this.add=this.alpha8||sh.endsWith(':10720');if(this.texres)this.tex=getTex(this.texres,this.alpha8)}
 clone(){const m=Object.assign(Object.create(Material.prototype),this);m.color=$cp(this.color);m.off=$cp(this.off);return m}
 SetColor(_,c){this.color=$cp(c)}GetColor(){return $cp(this.color)}SetTextureOffset(_,v){this.off=$cp(v)}GetTextureOffset(){return $cp(this.off)}}
// ---------- instantiate serialized objects
function build(objs,roots,g){const m={};const go=[];
 const want=roots?(()=>{const s=[];(function w(t){s.push(t);for(const c of objs[t].m_Children)w(c.$)})(roots);return s})():Object.keys(objs).filter(k=>objs[k].T==='Transform');
 for(const t of want){const T=objs[t],gd=objs[T.m_GameObject.$],G=new GameObject(gd.m_Name==null?'':String(gd.m_Name));G.tag=gd.m_TagString||'Untagged';G.layer=gd.m_Layer;G.activeSelf=!!gd.m_IsActive;m[T.m_GameObject.$]=G;go.push([G,gd]);
  let l=world.byName.get(G.name);if(!l)world.byName.set(G.name,l=new Set());l.add(G);
  for(const c of gd.m_Component){const o=objs[c.$];if(!o)continue;let n=csOf(o);if(n==='Renderer')n='MeshRenderer';let K=n==='Transform'?Transform:Classes[n];if(!K)continue;const C=new K();C._t=n;C.gameObject=G;C._d=o;if(o.m_Enabled!==undefined)C._en=!!o.m_Enabled;m[c.$]=C;G.comps.push(C);if(!G.map[n])G.map[n]=C;if(n==='Transform')G.transform=C}}
 const R=v=>{if(v===null||v===undefined)return null;if(Array.isArray(v))return v.map(R);if(typeof v==='object'){if(v.$!==undefined)return v.$.includes(':')?asset(v.$):(m[v.$]||(g?new PrefabRef(g,v.$):null));if('r'in v)return new Color(v.r,v.g,v.b,v.a);if('w'in v)return new Quaternion(v.x,v.y,v.z,v.w);if('x'in v&&!('width'in v))return new Vector3(v.x,v.y,v.z||0);return v}return v};
 for(const t of want){const T=objs[t],C=m[t],p=T.m_LocalPosition,r=T.m_LocalRotation,s=T.m_LocalScale;C.lp=new Vector3(p.x,p.y,p.z);C.lr=new Quaternion(r.x,r.y,r.z,r.w);C.ls=new Vector3(s.x,s.y,s.z);C.children=T.m_Children.map(c=>m[c.$]);for(const c of C.children)c.parent=C}
 for(const[G]of go)for(const C of G.comps)if(C._t!=="Transform")C.$init(C._d,R);
 return{m,go,rootsT:want.filter(t=>!m[t].parent).map(t=>m[t])}}
function Instantiate(p,pos,rot){const f=B.files[p.g],o=f[p.id],gid=o.T==='GameObject'?p.id:o.m_GameObject.$;const tid=f[gid].m_Component.find(c=>f[c.$]&&f[c.$].T==='Transform').$;
 const r=build(f,tid,p.g),t=r.m[tid];if(pos)t.lp=new Vector3(pos.x,pos.y,pos.z);if(rot)t.lr=$cp(rot);t.mark();if(t.gameObject.activeSelf)setAct(t.gameObject,true);return r.m[p.id]}
let nextScene=null;
const Application={LoadLevel(n){nextScene=n},Quit(){try{Native.quit()}catch(e){nextScene=game.first}}};
function loadScene(n){for(const l of world.byName.values())for(const g of l)if(g.activeInHierarchy)for(const c of g.comps){if(c.onActive)try{c.onActive(false)}catch(e){}g._dead=c._dead=true}
 for(const k of['updaters','rend','cols','bodies','anims','kill'])world[k].clear();world.byName.clear();world.starts=[];world.cams=[];Time.timeScale=1;physReset();fixAcc=0;Input.touches.length=0;live.clear();
 game.scene=n;const r=build(B.scenes[n],null,null);if(game.onBuild)game.onBuild(n,r);setAct(r.rootsT.filter(t=>t.gameObject.activeSelf).map(t=>t.gameObject),true);runStarts();if(game.onLoad)game.onLoad(n)}
function runStarts(){while(world.starts.length){const s=world.starts;world.starts=[];for(const c of s)if(!c._started&&!c._dead&&c._en!==false){if(!c.gameObject.activeInHierarchy)continue;c._started=true;safe(c,'Start')}}}
// ---------- input (Unity pixel space, origin bottom-left)
const Screen={width:720,height:1280}; const live=new Map(); let fresh=[],lastTap={t:-9,x:0,y:0,n:0}, slot=0;
const Input={touches:[],keys:new Set(),down:new Set(),get touchCount(){return this.touches.length},GetTouch(i){return this.touches[i]},GetKey(k){return this.keys.has(k)},GetKeyDown(k){return this.down.has(k)}};
function touchEv(type,id,cx,cy){const p=game.toUnity(cx,cy);
 if(type===0){const n=performance.now()/1000,dbl=n-lastTap.t<0.32&&Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<Screen.height*0.12;lastTap={t:n,x:p.x,y:p.y,n:dbl?lastTap.n+1:1};
  live.set(id,{fingerId:id,position:p,start:p,phase:0,tapCount:lastTap.n,q:[0]});}
 else{const t=live.get(id);if(!t)return;const mv=Math.hypot(p.x-t.start.x,p.y-t.start.y);if(mv>Screen.height*0.022)t.far=true;t.position=t.far?p:t.start;if(type===1){if(t.q[t.q.length-1]!==1&&t.far)t.q.push(1)}else t.q.push(3)}}
function pumpInput(){Input.touches=[];for(const[id,t]of live){const k=t.q.length?t.q.shift():2;t.phase=k;Input.touches.push(t);if(k===3)live.delete(id)}}
// ---------- main loop: logic runs at a fixed 60 Hz (as on the original device) whatever the display rate
let last=0,acc=0,fixAcc=0;const DT=1/60;
function tick(){pumpInput();Time.deltaTime=DT*Time.timeScale;Time.time+=Time.deltaTime;uiInput();runStarts();
 if(Time.timeScale>0){fixAcc+=DT;while(fixAcc>=0.02){fixAcc-=0.02;for(const c of [...world.updaters])if(c.FixedUpdate&&c._en!==false&&c.gameObject.activeInHierarchy&&c._started!==false)safe(c,'FixedUpdate')}runStarts()}
 for(const c of [...world.updaters])if(c.Update&&c._en!==false&&c.gameObject.activeInHierarchy)safe(c,'Update');
 if(Time.timeScale>0){physStep(DT);for(const a of world.anims)a.step(Time.deltaTime)}
 killNow();runStarts();Input.down.clear();if(game.tick)game.tick();
 if(nextScene){const n=nextScene;nextScene=null;loadScene(n)}}
function frame(t){requestAnimationFrame(frame);if(paused)return;let d=(t-last)/1000;last=t;if(d>0.1)d=0.1;acc+=d;let n=0;while(acc>=DT-0.0012&&n<6){acc-=DT;tick();n++}if(n)render()}
let paused=false;
// ---------- audio
const AC=new(window.AudioContext||window.webkitAudioContext)();const MASTER=AC.createGain();MASTER.connect(AC.destination);
class Clip{constructor(x){this.x=x;this.buf=null}get length(){return this.buf?this.buf.duration:1}}
const clips=new Map();function getClip(x){let c=clips.get(x.audio);if(!c)clips.set(x.audio,c=new Clip(x));return c}
class AudioSource extends Component{$init(d,R){this.clip=R(d.m_audioClip);this.loop=!!d.Loop;this.volume=d.m_Volume;this.pow=d.m_PlayOnAwake;this.mute=d.Mute;this.node=null;this.end=0}
 onActive(v){if(v){if(this.pow&&this._en!==false)this.Play()}else this.Stop()}
 get isPlaying(){return!!this.node}
 Play(){this.Stop();if(!this.clip||!this.clip.buf||this.mute||!this.gameObject.activeInHierarchy)return;const n=AC.createBufferSource(),g=AC.createGain();n.buffer=this.clip.buf;n.loop=this.loop;g.gain.value=this.volume;n.connect(g);g.connect(MASTER);n.onended=()=>{if(this.node===n)this.node=null};n.start();this.node=n}
 Stop(){if(this.node){const n=this.node;this.node=null;try{n.stop()}catch(e){}}}}
function playClip(c,v=1){if(c&&c.buf){const n=AC.createBufferSource(),g=AC.createGain();n.buffer=c.buf;g.gain.value=v;n.connect(g);g.connect(MASTER);n.start()}}
$reg('AudioSource',AudioSource);
// ---------- textures + WebGL quad batcher
let gl,cv,prog,vbo,ibo,uTex;const MAXQ=4096,vb=new ArrayBuffer(MAXQ*4*20),vf=new Float32Array(vb),vu=new Uint32Array(vb);let nq=0,curT=null,drawCalls=0;
const texs=new Map();
class Tex{constructor(x,white){this.x=x;this.white=white;this.w=x.w;this.h=x.h;this.id=null}
 bind(){if(!this.id){const im=A.img.get(this.x.tex);let s=im;if(this.white){s=document.createElement('canvas');s.width=im.width;s.height=im.height;const c=s.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,s.width,s.height)}
   this.id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);
   gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,this.x.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const w=this.x.wrap===1||this.x.clamp?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w)}
  else gl.bindTexture(gl.TEXTURE_2D,this.id)}}
function getTex(x,white=false){const k=x.tex+(white?'#':'');let t=texs.get(k);if(!t)texs.set(k,t=new Tex(x,white));return t}
const WHITE={x:{},w:1,h:1,id:null,bind(){if(!this.id){this.id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.id);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)}else gl.bindTexture(gl.TEXTURE_2D,this.id)}};
function initGL(c){cv=c;gl=c.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)throw Object.assign(Error('WebGL2 is not available'),{code:'NO_WEBGL2'});const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 p;in vec2 t;in vec4 c;out vec2 vt;out vec4 vc;void main(){gl_Position=vec4(p,0.,1.);vt=t;vc=c;}`));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision mediump float;in highp vec2 vt;in vec4 vc;uniform sampler2D s;out vec4 o;void main(){o=texture(s,vt)*vc;}`));
 ['p','t','c'].forEach((n,i)=>gl.bindAttribLocation(prog,i,n));gl.linkProgram(prog);gl.useProgram(prog);
 vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,vb.byteLength,gl.DYNAMIC_DRAW);const ix=new Uint16Array(MAXQ*6);for(let i=0;i<MAXQ;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,8);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,16);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST)}
function flush(){if(!nq)return;gl.bufferSubData(gl.ARRAY_BUFFER,0,vf,0,nq*20);gl.drawElements(gl.TRIANGLES,nq*6,gl.UNSIGNED_SHORT,0);nq=0;drawCalls++}
const b8=v=>v<=0?0:v>=1?255:(v*255+.5)|0;
const pack=(r,g,b,a,add)=>{a=a<0?0:a>1?1:a;return(b8(r*a)|b8(g*a)<<8|b8(b*a)<<16|(add?0:b8(a))<<24)>>>0};
let V=new Float64Array(8); // view-projection: clip.x = V0*x+V1*y+V2*z+V3 ; clip.y = V4..V7
// corners order: BL, BR, TL, TR
function quad(tex,x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3,u0,v0,u1,v1,u2,v2,u3,v3,c){if(tex!==curT){flush();tex.bind();curT=tex}else if(nq===MAXQ)flush();let o=nq*20;nq++;
 vf[o]=V[0]*x0+V[1]*y0+V[2]*z0+V[3];vf[o+1]=V[4]*x0+V[5]*y0+V[6]*z0+V[7];vf[o+2]=u0;vf[o+3]=v0;vu[o+4]=c;o+=5;
 vf[o]=V[0]*x1+V[1]*y1+V[2]*z1+V[3];vf[o+1]=V[4]*x1+V[5]*y1+V[6]*z1+V[7];vf[o+2]=u1;vf[o+3]=v1;vu[o+4]=c;o+=5;
 vf[o]=V[0]*x2+V[1]*y2+V[2]*z2+V[3];vf[o+1]=V[4]*x2+V[5]*y2+V[6]*z2+V[7];vf[o+2]=u2;vf[o+3]=v2;vu[o+4]=c;o+=5;
 vf[o]=V[0]*x3+V[1]*y3+V[2]*z3+V[3];vf[o+1]=V[4]*x3+V[5]*y3+V[6]*z3+V[7];vf[o+2]=u3;vf[o+3]=v3;vu[o+4]=c}
function lquad(tex,m,x0,y0,x1,y1,x2,y2,x3,y3,u0,v0,u1,v1,u2,v2,u3,v3,c,z=0){const X=m[3]+m[2]*z,Y=m[7]+m[6]*z,Z=m[11]+m[10]*z;
 quad(tex,m[0]*x0+m[1]*y0+X,m[4]*x0+m[5]*y0+Y,m[8]*x0+m[9]*y0+Z,m[0]*x1+m[1]*y1+X,m[4]*x1+m[5]*y1+Y,m[8]*x1+m[9]*y1+Z,m[0]*x2+m[1]*y2+X,m[4]*x2+m[5]*y2+Y,m[8]*x2+m[9]*y2+Z,m[0]*x3+m[1]*y3+X,m[4]*x3+m[5]*y3+Y,m[8]*x3+m[9]*y3+Z,u0,v0,u1,v1,u2,v2,u3,v3,c)}
const lrect=(tex,m,l,b,r,t,u0,v0,u1,v1,c)=>lquad(tex,m,l,b,r,b,l,t,r,t,u0,v0,u1,v0,u0,v1,u1,v1,c);
// ---------- cameras & renderers
class Camera extends Component{$init(d){this.d=d;this.size=d['orthographic size'];this.depth=d.m_Depth;this.mask=d.m_CullingMask.m_Bits;this.bg=d.m_BackGroundColor;this.clear=d.m_ClearFlags;this.cx=0;this.cy=0;this.near=d['near clip plane'];this.far=d['far clip plane']}
 onActive(v){if(v)world.cams.push(this);else world.cams=world.cams.filter(c=>c!==this);world.cams.sort((a,b)=>a.depth-b.depth)}
 // basis: right, up, forward, plus half extents
 view(){const t=this.transform,q=t.rotation,p=t.position,r=qrot(q,{x:1,y:0,z:0}),u=qrot(q,{x:0,y:1,z:0}),f=qrot(q,{x:0,y:0,z:1});const e=game.extents(this);return{p,r,u,f,hw:e.hw,hh:e.hh,ox:e.ox||0,oy:e.oy||0}}
 ScreenToWorldPoint(s){const v=this.view(),a=(s.x/Screen.width*2-1)*v.hw+v.ox,b=(s.y/Screen.height*2-1)*v.hh+v.oy,z=s.z||0;return new Vector3(v.p.x+v.r.x*a+v.u.x*b+v.f.x*z,v.p.y+v.r.y*a+v.u.y*b+v.f.y*z,v.p.z+v.r.z*a+v.u.z*b+v.f.z*z)}
 ScreenPointToRay(s){const v=this.view();return{origin:this.ScreenToWorldPoint({x:s.x,y:s.y,z:this.near}),direction:v.f}}
 static get main(){return world.cams.find(c=>c.tag==='MainCamera')||world.cams[0]} static get mainCamera(){return Camera.main}}
$reg('Camera',Camera);
class Rend extends Component{onActive(v){if(v)world.rend.add(this);else world.rend.delete(this)}get q(){return this.Q||0}order=0}
class MeshRenderer extends Rend{$init(d,R){this.mats=(d.m_Materials||[]).map(R);const m=this.mats[0];this._m=m instanceof Material?m.clone():null;this.order=d.m_SortingOrder||0}
 get material(){return this._m} set material(v){this._m=v.clone()}
 onActive(v){super.onActive(v);if(v&&!this.src){const M=this.gameObject.map;this.src=M.SkeletonAnimation||M.tk2dSprite||M.tk2dSlicedSprite||M.tk2dTextMesh||M.tk2dStaticSpriteBatcher||null;const mf=M.MeshFilter;this.mesh=mf&&mf.mesh;if(!this.src)this.big=true}}
 get q(){return this.src&&this.src.top?1:this.Q||0}
 draw(){if(this.src){this.src.draw();return}const a=this._m;if(!a||!this.mesh||!a.tex)return;const m=this.transform.mat(),c=pack(a.color.r,a.color.g,a.color.b,a.color.a,a.add),o=a.off,s=a.scale;
  if(this.mesh==='10210'){const e=this.ext||0,f=1+e,g=this.ext?.06:0;lrect(a.tex,m,-.5-g,-.5-g,.5+g,.5+e,o.x-g*s.x,o.y-g*s.y,o.x+s.x*(1+g),o.y+s.y*f,c)}
  else if(this.mesh==='10209'){const P=(x,z)=>[m[0]*x+m[2]*z+m[3],m[4]*x+m[6]*z+m[7],m[8]*x+m[10]*z+m[11]];const p=[P(5,5),P(-5,5),P(5,-5),P(-5,-5)];quad(a.tex,...p[0],...p[1],...p[2],...p[3],o.x,o.y,o.x+s.x,o.y,o.x,o.y+s.y,o.x+s.x,o.y+s.y,c)}}}
$reg('MeshRenderer',MeshRenderer);
$reg('MeshFilter',class extends Component{$init(d,R){const m=R(d.m_Mesh);this.mesh=m&&m.builtin}});
class SpriteRenderer extends Rend{$init(d,R){this.sprite=R(d.m_Sprite);const c=d.m_Color;this._c=new Color(c.r,c.g,c.b,c.a);this.order=d.m_SortingOrder||0;this.fade=1}
 get color(){return $cp(this._c)} set color(c){this._c=$cp(c)}
 draw(){const s=this.sprite;if(!s||!s.tex)return;const c=this._c;if(c.a<=0)return;const g=this.ext?.06:0,l=-s.px*s.w,b=-s.py*s.h;lrect(s.tex,this.transform.mat(),l-g*s.w,b-g*s.h,l+s.w*(1+g),b+s.h*(1+(this.ext||0)),0,0,1,1,pack(c.r,c.g,c.b,c.a*this.fade))}}
$reg('SpriteRenderer',SpriteRenderer);
function render(){const W=cv.width,H=cv.height;gl.viewport(0,0,W,H);gl.clearColor(...(game.clear||[0,0,0]),1);gl.clear(gl.COLOR_BUFFER_BIT);drawCalls=0;const L=[];
 for(const cam of world.cams){if(cam._en===false)continue;const v=cam.view(),{p,r,u,f,hw,hh,ox,oy}=v;if(cam.clear<=2){gl.clearColor(cam.bg.r,cam.bg.g,cam.bg.b,1);gl.clear(gl.COLOR_BUFFER_BIT)}
  V[0]=r.x/hw;V[1]=r.y/hw;V[2]=r.z/hw;V[3]=-(p.x*r.x+p.y*r.y+p.z*r.z+ox)/hw;V[4]=u.x/hh;V[5]=u.y/hh;V[6]=u.z/hh;V[7]=-(p.x*u.x+p.y*u.y+p.z*u.z+oy)/hh;view=v;
  L.length=0;let i=0;for(const o of world.rend){if(o._en===false||!(cam.mask>>>o.gameObject.layer&1)||o.hide)continue;const m=o.transform.mat(),d=(m[3]-p.x)*f.x+(m[7]-p.y)*f.y+(m[11]-p.z)*f.z;if((d<cam.near-1e-3&&!(o.src&&o.src.top&&d>-50))||d>cam.far+1e-3)continue;
   const cxx=((m[3]-p.x)*r.x+(m[7]-p.y)*r.y+(m[11]-p.z)*r.z-ox)/hw,cyy=((m[3]-p.x)*u.x+(m[7]-p.y)*u.y+(m[11]-p.z)*u.z-oy)/hh;if(!o.big&&(cxx>2.2||cxx<-2.2||cyy>2.2||cyy<-2.2))continue;
   o._k=o.q*1e6+o.order*1e4-(o.bias?d+o.bias:d);o._i=i++;L.push(o)}
  L.sort((a,b)=>a._k-b._k||a._i-b._i);for(const o of L)o.draw();flush();curT=null}
 if(game.overlay)game.overlay()}
let view=null;
// ---------- physics
const pl=window.planck;let pw,cc=0;
function physReset(){pw=new pl.World({gravity:{x:0,y:-9.81}})}
class Rigidbody2D extends Component{$init(d){this.d=d;this.gravityScale=d.m_GravityScale;this.v=new Vector3();this.w=0;this.F=[0,0,0];this.b=null}
 onActive(v){if(v)world.bodies.add(this);else{world.bodies.delete(this);if(this.b){pw.destroyBody(this.b);this.b=null}}}
 ensure(){if(this.b)return;const t=this.transform,p=t.position,b=this.b=pw.createBody({type:'dynamic',position:{x:p.x,y:p.y},angle:t.eulerAngles.z*D2R,linearDamping:this.d.m_LinearDrag,angularDamping:this.d.m_AngularDrag,gravityScale:this.gravityScale,fixedRotation:!!this.d.m_FixedAngle,allowSleep:false});
  let n=0;for(const c of this.gameObject.comps)if(c instanceof Collider2D&&!c.trig){b.createFixture(c.shape(),{density:1,friction:.4,restitution:0});n++}
  if(n){const M={mass:0,center:{x:0,y:0},I:0};b.getMassData(M);const k=this.d.m_Mass/M.mass;b.setMassData({mass:this.d.m_Mass,center:M.center,I:M.I*k})}b.setLinearVelocity({x:this.v.x,y:this.v.y})}
 get velocity(){return $cp(this.v)} set velocity(v){this.v=new Vector3(v.x,v.y);if(this.b)this.b.setLinearVelocity({x:v.x,y:v.y})}
 // scripts push forces once per 60 Hz frame while Unity integrated them over 0.02 s steps
 AddForce(f){const k=0.02/DT;this.F[0]+=f.x*k;this.F[1]+=f.y*k} AddForceAtPosition(f,p){const k=0.02/DT,c=this.b?this.b.getWorldCenter():this.transform.position;this.F[0]+=f.x*k;this.F[1]+=f.y*k;this.F[2]+=((p.x-c.x)*f.y-(p.y-c.y)*f.x)*k}}
$reg('Rigidbody2D',Rigidbody2D);
class Collider2D extends Component{$init(d){this.d=d;this.trig=!!d.m_IsTrigger;this.sv=-1;this.fx=null}
 onActive(v){if(v){if(this._en!==false)world.cols.add(this)}else this.off()} onEnabled(v){if(v)world.cols.add(this);else this.off()} off(){world.cols.delete(this);this.over=null;if(this.sb){pw.destroyBody(this.sb);this.sb=null}}
 wshape(){const t=this.transform;t.mat();if(this.sv===t.ver&&this._rr===this.d.r)return this.ws;this.sv=t.ver;this._rr=this.d.r;return this.ws=this.calc(t.m)}}
class BoxCollider2D extends Collider2D{
 calc(m){const s=this.d.m_Size,c=this.d.m_Center,hx=s.x/2,hy=s.y/2,P=[[-hx,-hy],[hx,-hy],[hx,hy],[-hx,hy]].map(([x,y])=>[m[0]*(x+c.x)+m[1]*(y+c.y)+m[3],m[4]*(x+c.x)+m[5]*(y+c.y)+m[7]]);const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);return{P,l:Math.min(...xs),r:Math.max(...xs),b:Math.min(...ys),t:Math.max(...ys)}}
 shape(){const s=this.d.m_Size,c=this.d.m_Center,k=this.transform.ls;return new pl.Box(s.x*Math.abs(k.x)/2,s.y*Math.abs(k.y)/2,{x:c.x*k.x,y:c.y*k.y},0)}}
class CircleCollider2D extends Collider2D{$init(d){super.$init(Object.assign({},d,{r:d.m_Radius}))}get radius(){return this.d.r}set radius(v){this.d.r=v}
 calc(m){const c=this.d.m_Center,x=m[0]*c.x+m[1]*c.y+m[3],y=m[4]*c.x+m[5]*c.y+m[7],r=this.d.r*Math.max(Math.hypot(m[0],m[4]),Math.hypot(m[1],m[5]));return{c:[x,y],R:r,l:x-r,r:x+r,b:y-r,t:y+r}}}
$reg('BoxCollider2D',BoxCollider2D);$reg('CircleCollider2D',CircleCollider2D);
function hit(a,b){if(a.l>b.r||a.r<b.l||a.b>b.t||a.t<b.b)return false;if(a.c&&b.c)return Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1])<=a.R+b.R;if(a.c)return cb(a,b);if(b.c)return cb(b,a);return!sep(a.P,b.P)&&!sep(b.P,a.P)}
function sep(P,Q){for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)&3],nx=q[1]-p[1],ny=p[0]-q[0];let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const v of P){const t=v[0]*nx+v[1]*ny;a=Math.min(a,t);b=Math.max(b,t)}for(const v of Q){const t=v[0]*nx+v[1]*ny;c=Math.min(c,t);d=Math.max(d,t)}if(b<c||d<a)return true}return false}
function cb(c,b){const P=b.P,[x,y]=c.c;let inside=true,best=1e18,sg=0;for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)&3],ex=q[0]-p[0],ey=q[1]-p[1],cr=ex*(y-p[1])-ey*(x-p[0]);if(sg&&cr*sg<0)inside=false;if(!sg)sg=Math.sign(cr);const t=Math.max(0,Math.min(1,((x-p[0])*ex+(y-p[1])*ey)/(ex*ex+ey*ey||1)));best=Math.min(best,Math.hypot(p[0]+ex*t-x,p[1]+ey*t-y))}return inside||best<=c.R}
function physStep(dt){
 for(const c of world.cols)if(!c.trig&&!c.sb&&!c.gameObject.map.Rigidbody2D){const p=c.transform.position;c.sb=pw.createBody({type:'static',position:{x:p.x,y:p.y}});c.sb.createFixture(c.shape(),{friction:.4})}
 for(const r of world.bodies){r.ensure();const p=r.transform.position,a=r.transform.eulerAngles.z*D2R,q=r.b.getPosition();if(Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>1e-6||Math.abs(Math.atan2(Math.sin(a-r.b.getAngle()),Math.cos(a-r.b.getAngle())))>1e-6)r.b.setTransform({x:p.x,y:p.y},a);
  r.b.setGravityScale(r.gravityScale);r.b.applyForceToCenter({x:r.F[0],y:r.F[1]},true);r.b.applyTorque(r.F[2],true);r.F=[0,0,0]}
 pw.step(dt,8,3);
 for(const r of world.bodies){const p=r.b.getPosition(),t=r.transform,v=r.b.getLinearVelocity(),z=t.position.z;r.v=new Vector3(v.x,v.y);t.position=new Vector3(p.x,p.y,z);t.rotation=Quaternion.AngleAxis(r.b.getAngle()*R2D,{x:0,y:0,z:1})}
 // trigger enter events
 const mov=[];for(const c of world.cols)if(c.gameObject.map.Rigidbody2D)mov.push(c);const ev=[];
 for(const a of mov){const A=a.wshape(),old=a.over||new Set(),now=new Set();for(const b of world.cols){if(b.gameObject===a.gameObject||!(a.trig||b.trig))continue;if(b.gameObject.map.Rigidbody2D&&mov.indexOf(b)<mov.indexOf(a))continue;if(hit(A,b.wshape())){now.add(b);if(!old.has(b))ev.push([a,b])}}a.over=now}
 for(const[a,b]of ev){if(a._dead||b._dead)continue;trig(a.gameObject,b);trig(b.gameObject,a)}}
function trig(g,col){for(const c of g.comps)if(c.OnTriggerEnter2D)safe(c,'OnTriggerEnter2D',col)}
