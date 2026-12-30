'use strict';
// ---------- Spine (old JSON format: region attachments, slot/bone timelines)
function parseAtlas(txt){const R={};let page=null,cur=null,sz=[1,1];for(const ln of txt.split(/\r?\n/)){if(!ln.trim()){page=null;continue}if(!page){page=ln.trim();continue}const i=ln.indexOf(':');if(i<0||!/^\s|^(size|format|filter|repeat)/.test(ln)&&i<0){cur={name:ln.trim()};R[cur.name]=cur;continue}
  const k=ln.slice(0,i).trim(),v=ln.slice(i+1).trim();if(/^(size|format|filter|repeat)$/.test(k)&&!ln.startsWith(' ')){if(k==='size')sz=v.split(',').map(Number);continue}if(cur){if(k==='rotate')cur.rot=v==='true';else cur[k]=v.split(',').map(Number)}}
 for(const r of Object.values(R)){r.pw=sz[0];r.ph=sz[1]}return R}
function skelAsset(o,ref){const J=JSON.parse(asset(o.skeletonJSON.$).text),sc=o.scale||1;let look,tex;
 if(o.pack){const x=B.res[o.pack];tex=getTex(x);look=n=>{const r=x.pack[n];if(!r)return null;const[a,b,w,h]=r,u0=a/x.w,u1=(a+w)/x.w,v1=1-b/x.h,v0=1-(b+h)/x.h;return{tex,uv:[u0,v0,u1,v0,u0,v1,u1,v1],ox:0,oy:0,w,h,gw:w,gh:h}}}
 else if(o.atlasAsset){const aa=B.files[o.atlasAsset.$.split(':')[0]][o.atlasAsset.$.split(':')[1]],at=parseAtlas(asset(aa.atlasFile.$).text);tex=asset(aa.materials[0].$).tex;
  look=n=>{const r=at[n];if(!r)return null;const pw=r.pw>1?r.pw:tex.w,ph=r.ph>1?r.ph:tex.h,[x,y]=r.xy,[w,h]=r.size,o=r.offset||[0,0],g=r.orig||[w,h];const u0=x/pw,v1=1-y/ph;let uv;
   if(r.rot){const u1=(x+h)/pw,v0=1-(y+w)/ph;uv=[u1,v0,u1,v1,u0,v0,u0,v1]}else{const u1=(x+w)/pw,v0=1-(y+h)/ph;uv=[u0,v0,u1,v0,u0,v1,u1,v1]}return{tex,uv,ox:o[0],oy:o[1],w,h,gw:g[0],gh:g[1]}}
 }else{const sc=getData(o.spriteCollection.$);tex=getTex(B.res[sc.textures[0].$.split(':')[0]]);look=n=>{const d=sc.spriteDefinitions.find(d=>d.name===n);if(!d)return null;const U=d.untrimmedBoundsData,p=d.positions,t=d.texelSize.x;return{tex,uv:d.uvs.flatMap(u=>[u.x,u.y]),ox:(p[0].x-(U[0].x-U[1].x/2))/t,oy:(p[0].y-(U[0].y-U[1].y/2))/t,w:(p[3].x-p[0].x)/t,h:(p[3].y-p[0].y)/t,gw:U[1].x/t,gh:U[1].y/t}}}
 const bones=J.bones.map(b=>({name:b.name,p:b.parent?J.bones.findIndex(x=>x.name===b.parent):-1,x:(b.x||0)*sc,y:(b.y||0)*sc,r:b.rotation||0,sx:b.scaleX===undefined?1:b.scaleX,sy:b.scaleY===undefined?1:b.scaleY}));
 const bi=n=>bones.findIndex(b=>b.name===n),col=h=>h?[0,2,4,6].map(i=>parseInt(h.substr(i,2)||'ff',16)/255):[1,1,1,1];
 const slots=J.slots.map(s=>({name:s.name,b:bi(s.bone),c:col(s.color),a:s.attachment||null}));const att={},mk=(sn,an,a)=>{const r=look(a.name||an);if(!r)return null;const W=(a.width||32)*sc,H=(a.height||32)*sc,sx=(a.scaleX===undefined?1:a.scaleX),sy=(a.scaleY===undefined?1:a.scaleY),kx=W/r.gw*sx,ky=H/r.gh*sy;
  const lx=-W/2*sx+r.ox*kx,ly=-H/2*sy+r.oy*ky,hx=lx+r.w*kx,hy=ly+r.h*ky,t=(a.rotation||0)*D2R,c=Math.cos(t),s=Math.sin(t),X=(a.x||0)*sc,Y=(a.y||0)*sc,P=(x,y)=>[x*c-y*s+X,x*s+y*c+Y];return{tex:r.tex,uv:r.uv,o:[...P(lx,ly),...P(hx,ly),...P(lx,hy),...P(hx,hy)]}};
 const sk=(J.skins||{}).default||{};for(const sn in sk){const i=slots.findIndex(s=>s.name===sn);att[i]={};for(const an in sk[sn])att[i][an]=mk(sn,an,sk[sn][an])}
 const anims={};for(const n in J.animations){const a=J.animations[n],T=[];let dur=0;const crv=f=>f.curve===undefined?0:f.curve;
  for(const bn in a.bones||{})for(const k in a.bones[bn]){const F=a.bones[bn][k];T.push({k,i:bi(bn),F:F.map(f=>({t:f.time||0,c:crv(f),v:k==='rotate'?[f.angle||0]:k==='scale'?[f.x===undefined?1:f.x,f.y===undefined?1:f.y]:[(f.x||0)*sc,(f.y||0)*sc]}))})}
  for(const s in a.slots||{})for(const k in a.slots[s]){const F=a.slots[s][k];T.push({k,i:slots.findIndex(x=>x.name===s),F:F.map(f=>({t:f.time||0,c:crv(f),v:k==='color'?col(f.color):f.name}))})}
  for(const t of T)dur=Math.max(dur,t.F[t.F.length-1].t);anims[n]={Name:n,T,Duration:dur}}
 return{bones,slots,att,anims,ref}}
const getData=r=>{const[g,i]=r.split(':');return B.files[g][i]};
function bez(c,t){if(!Array.isArray(c))return c==='stepped'?0:t;const[a,b,d,e]=c;let lo=0,hi=1,s=t;for(let i=0;i<12;i++){s=(lo+hi)/2;const q=1-s,x=3*q*q*s*a+3*q*s*s*d+s*s*s;if(x<t)lo=s;else hi=s}const q=1-s;return 3*q*q*s*b+3*q*s*s*e+s*s*s}
class SkeletonAnimation extends Component{
 $init(d,R){this.sd=R(d.skeletonDataAsset);this.loop=!!d.loop;this.timeScale=d.timeScale===undefined?1:d.timeScale;this.old='useAnimationName'in d;this._n=this.old?d.animationName:d._animationName;this.cur=null;this.time=0;const me=this;
  this.state={get Time(){return me.cur&&me.time>=0?me.time:0},set Time(v){me.time=v},get Animation(){return me.cur||{Duration:Infinity,Name:null}}};this.skeleton={data:{FindAnimation:n=>me.sd.anims[n]}};this.reset()}
 reset(){const s=this.sd;if(!s)return;this.B=s.bones.map(b=>({x:b.x,y:b.y,r:b.r,sx:b.sx,sy:b.sy,W:[1,0,0,1,0,0],wr:0,wx:1,wy:1}));this.S=s.slots.map((q,i)=>({c:[...q.c],a:q.a&&s.att[i]?s.att[i][q.a]||null:null}))}
 set skeletonDataAsset(v){if(v===this.sd)return;this.sd=v;this.reset();const n=this._n;this.cur=n?v.anims[n]||null:null;this.time=0} get skeletonDataAsset(){return this.sd}
 get animationName(){return this.cur?this.cur.Name:this._n} set animationName(n){if(this._n===n)return;this._n=n;const a=n&&this.sd.anims[n];if(a){this.cur=a;this.time=0}else if(!n)this.cur=null}
 onActive(v){if(v){if(!this.cur&&this._n)this.cur=this.sd.anims[this._n]||null}}
 Update(){if(!this.sd)return;if(!this.cur&&this._n)this.cur=this.sd.anims[this._n]||null;this.time+=Time.deltaTime*this.timeScale;this.dirty=true}
 pose(){this.dirty=false;const a=this.cur,s=this.sd;if(a){let t=this.time;if(this.loop&&a.Duration>0)t%=a.Duration;
   for(const T of a.T){const F=T.F;if(t<F[0].t)continue;let i=F.length-1;while(F[i].t>t)i--;const f=F[i],g=F[i+1];
    if(T.k==='attachment'){this.S[T.i].a=f.v?((s.att[T.i]||{})[f.v]||null):null;continue}
    let v=f.v;if(g){const p=bez(f.c,(t-f.t)/(g.t-f.t));if(T.k==='rotate'){let d=g.v[0]-f.v[0];d=((d+180)%360+360)%360-180;v=[f.v[0]+d*p]}else v=f.v.map((x,j)=>x+(g.v[j]-x)*p)}
    if(T.k==='color'){this.S[T.i].c=v;continue}const b=this.B[T.i],d=s.bones[T.i];if(T.k==='rotate')b.r=d.r+v[0];else if(T.k==='translate'){b.x=d.x+v[0];b.y=d.y+v[1]}else if(T.k==='scale'){b.sx=d.sx*v[0]+(d.sx===1?0:0);b.sy=d.sy*v[1]}}}
  for(let i=0;i<this.B.length;i++){const b=this.B[i],p=s.bones[i].p;let x=b.x,y=b.y;b.wr=b.r;b.wx=b.sx;b.wy=b.sy;if(p>=0){const q=this.B[p],W=q.W;x=b.x*W[0]+b.y*W[1]+W[4];y=b.x*W[2]+b.y*W[3]+W[5];b.wr+=q.wr;b.wx*=q.wx;b.wy*=q.wy}const c=Math.cos(b.wr*D2R),n=Math.sin(b.wr*D2R);b.W=[c*b.wx,-n*b.wy,n*b.wx,c*b.wy,x,y]}}
 draw(){if(!this.sd)return;if(this.dirty!==false)this.pose();const m=this.transform.mat(),s=this.sd,K=this.tint;for(let i=0;i<this.S.length;i++){const q=this.S[i],a=q.a;if(!a||q.c[3]<=0)continue;const W=this.B[s.slots[i].b].W,o=a.o,u=a.uv,X=j=>o[j]*W[0]+o[j+1]*W[1]+W[4],Y=j=>o[j]*W[2]+o[j+1]*W[3]+W[5];
   lquad(a.tex,m,X(0),Y(0),X(2),Y(2),X(4),Y(4),X(6),Y(6),...u,K?pack(q.c[0]*K[0],q.c[1]*K[1],q.c[2]*K[2],q.c[3]):pack(q.c[0],q.c[1],q.c[2],q.c[3]))}}}
$reg('SkeletonAnimation',SkeletonAnimation);
// ---------- NGUI
function uiAtlas(o){const S={},l=(o.mSprites&&o.mSprites.length)?o.mSprites:o.sprites,tex=asset(o.material.$).tex;for(const s of l){const r=s.outer||s,n=s.inner;S[s.name]={x:r.x,y:r.y,w:r.width,h:r.height,b:n?[n.x-r.x,r.y+r.height-n.y-n.height,r.x+r.width-n.x-n.width,n.y-r.y]:[s.borderLeft,s.borderBottom,s.borderRight,s.borderTop],p:n?[0,0,0,0]:[s.paddingLeft,s.paddingBottom,s.paddingRight,s.paddingTop]}}return{S,tex,v2:!o.mSprites}}
class UISprite extends Rend{$init(d,R){this.at=R(d.mAtlas);this.spriteName=d.mSpriteName;const c=d.mColor;this.c=[c.r,c.g,c.b,c.a];this.dep=d.mDepth;this.piv=d.mPivot;this.v2=d.mWidth===undefined;this.w=d.mWidth;this.h=d.mHeight;this.type=d.mType;this.fill=1;this.mul=1}
 get alpha(){return this.c[3]}set alpha(v){this.c[3]=v} 
 get q(){return 0.5+this.dep*0.001}
 MakePixelPerfect(){if(this.v2)return;const s=this.at.S[this.spriteName];if(s&&this.type!==1&&this.type!==3){this.w=s.w+s.p[0]+s.p[2];this.h=s.h+s.p[1]+s.p[3]}}
 rect(){const w=this.v2?1:this.w,h=this.v2?1:this.h,px=[0,.5,1][this.piv%3],py=[1,.5,0][this.piv/3|0];return[-px*w,-py*h,(1-px)*w,(1-py)*h]}
 draw(){if(!this.at)return;const ov=B.ov&&B.ov[this.spriteName];if(ov){if(this.c[3]<=0)return;const[l,b,r,t]=this.rect(),k=this.mul,X=getTex(B.res[ov]);lrect(X,this.transform.mat(),l,b,r,t,0,0,1,1,pack(this.c[0]*k,this.c[1]*k,this.c[2]*k,this.c[3]));return}const s=this.at.S[this.spriteName];if(!s||this.c[3]<=0)return;const T=this.at.tex,m=this.transform.mat(),k=this.mul,c=pack(this.c[0]*k,this.c[1]*k,this.c[2]*k,this.c[3]);let[l,b,r,t]=this.rect();const W=T.w,H=T.h;
  if(!this.v2){const sw=s.w+s.p[0]+s.p[2],sh=s.h+s.p[1]+s.p[3],w=r-l,h=t-b;l+=s.p[0]/sw*w;r-=s.p[2]/sw*w;b+=s.p[1]/sh*h;t-=s.p[3]/sh*h}
  const u0=s.x/W,u1=(s.x+s.w)/W,v0=1-(s.y+s.h)/H,v1=1-s.y/H;
  if(this.type===1&&(s.b[0]||s.b[1]||s.b[2]||s.b[3])){const X=[l,l+s.b[0],r-s.b[2],r],Y=[b,b+s.b[1],t-s.b[3],t],U=[u0,u0+s.b[0]/W,u1-s.b[2]/W,u1],Q=[v0,v0+s.b[1]/H,v1-s.b[3]/H,v1];for(let i=0;i<3;i++)for(let j=0;j<3;j++)lrect(T,m,X[i],Y[j],X[i+1],Y[j+1],U[i],Q[j],U[i+1],Q[j+1],c);return}
  const f=this.fill;if(f<=0)return;lrect(T,m,l,b,r,b+(t-b)*f,u0,v0,u1,v0+(v1-v0)*f,c)}}
$reg('UISprite',UISprite);
class UISlider extends Component{$init(d,R){this.fg=R(d.mFG);this.bg=R(d.mBG);this.value=d.mValue}get value(){return this._v}set value(v){this._v=Math.max(0,Math.min(1,v));if(this.fg)this.fg.fill=this._v}set alpha(v){if(this.fg)this.fg.alpha=v;if(this.bg)this.bg.alpha=v}get alpha(){return this.fg.alpha}}
$reg('UISlider',UISlider);
class BoxCollider extends Component{$init(d){this.s=d.m_Size;this.c=d.m_Center}onActive(v){if(v)ui.add(this);else ui.delete(this)}}
const ui=new Set();$reg('BoxCollider',BoxCollider);
$reg('Rigidbody',class extends Component{$init(d){this.m=d.m_Mass;this.dr=d.m_Drag;this.kin=d.m_IsKinematic;this.v=[0,0,0]}AddForce(x,y,z){this.v[0]+=x*0.02/this.m;this.v[1]+=y*.02/this.m;this.v[2]+=z*.02/this.m}
 Update(){if(this.kin)return;const v=this.v;if(Math.abs(v[0])+Math.abs(v[2])<.5){v[0]=v[2]=0;return}const p=this.transform.position;p.x+=v[0]*DT;p.z+=v[2]*DT;this.transform.position=p;const k=1/(1+this.dr*DT);v[0]*=k;v[2]*=k}});
$reg('UIButton',class extends Component{$init(d,R){this.t=R(d.tweenTarget);this.p=d.pressed}OnPress(v){const s=this.t&&this.t.GetComponent('UISprite');if(s)s.mul=v?this.p.r:1}});
$reg('UIImageButton',class extends Component{$init(d,R){this.t=R(d.target);this.n=d.normalSprite;this.pr=d.pressedSprite}OnPress(v){if(!this.t)return;this.t.spriteName=v?this.pr:this.n;this.t.MakePixelPerfect();if(this.t.v2)this.t.mul=v?.75:1}});
$reg('UIButtonMessage',class extends Component{$init(d,R){this.g=R(d.target);this.f=d.functionName;this.tr=d.trigger}s(){if(this.f)(this.g||this.gameObject).SendMessage(this.f)}OnClick(){if(this.tr===0)this.s()}OnPress(v){if(this.tr===(v?3:4))this.s()}});
$reg('UIPlaySound',class extends Component{$init(d,R){this.c=R(d.audioClip);this.tr=d.trigger;this.v=d.volume}OnClick(){if(this.tr===0)playClip(this.c,this.v)}OnPress(v){if(this.tr===(v?3:4))playClip(this.c,this.v)}});
let press=null;
function pick(x,y){let best=null,bk=-1e9;for(const c of ui){if(c._en===false||!c.gameObject.activeInHierarchy)continue;const g=c.gameObject;if(!g.comps.some(k=>k.OnPress||k.OnClick||k._t==='tk2dUIItem'))continue;const cam=world.cams.filter(k=>k.mask>>>g.layer&1).pop();if(!cam)continue;const v=cam.view(),m=c.transform.mat();
  const P=(X,Y)=>{X=X*c.s.x+c.c.x;Y=Y*c.s.y+c.c.y;const w=[m[0]*X+m[1]*Y+m[3]-v.p.x,m[4]*X+m[5]*Y+m[7]-v.p.y,m[8]*X+m[9]*Y+m[11]-v.p.z];return[(w[0]*v.r.x+w[1]*v.r.y+w[2]*v.r.z-v.ox)/v.hw,(w[0]*v.u.x+w[1]*v.u.y+w[2]*v.u.z-v.oy)/v.hh]};
  const a=P(-.5,-.5),b=P(.5,.5),nx=x/Screen.width*2-1,ny=y/Screen.height*2-1,pad=.02;if(nx<Math.min(a[0],b[0])-pad||nx>Math.max(a[0],b[0])+pad||ny<Math.min(a[1],b[1])-pad||ny>Math.max(a[1],b[1])+pad)continue;const s=g.GetComponentInChildren('UISprite'),k=s?s.dep:0;if(k>bk){bk=k;best=g}}return best}
function uiInput(){for(const t of Input.touches){if(t.phase===0){const g=pick(t.position.x,t.position.y);if(g){t.ui=true;press={g,id:t.fingerId};g.SendMessage('OnPress',true)}}else if(t.phase===3&&press&&press.id===t.fingerId){const g=press.g;press=null;if(!g._dead){g.SendMessage('OnPress',false);if(pick(t.position.x,t.position.y)===g)g.SendMessage('OnClick')}}}if(press&&!live.has(press.id)&&!Input.touches.some(t=>t.fingerId===press.id))press=null}
// ---------- legacy Animation clips on UISprite alpha, and the achievement toast Animator
function curve(K,t){const k=K.m_Curve;if(!k.length)return 0;if(t<=k[0].time)return k[0].value;const n=k.length-1;if(t>=k[n].time)return k[n].value;let i=0;while(k[i+1].time<t)i++;const a=k[i],b=k[i+1],d=b.time-a.time,u=(t-a.time)/d;if(a.outSlope==null||b.inSlope==null)return a.value;const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a.value+(u3-2*u2+u)*d*a.outSlope+(-2*u3+3*u2)*b.value+(u3-u2)*d*b.inSlope}
$reg('Animation',class extends Component{$init(d,R){this.cl={};for(const r of d.m_Animations){const c=R(r);if(c)this.cl[c.m_Name]=c}this.def=R(d.m_Animation);this.auto=d.m_PlayAutomatically}
 onActive(v){if(v){world.anims.add(this);if(this.auto&&this.def&&!this.c)this.Play(this.def.m_Name)}else world.anims.delete(this)}
 Play(n){this.c=this.cl[n];this.t=0;this.step(0)}Stop(){this.c=null}IsPlaying(n){return!!this.c&&this.c.m_Name===n}
 step(dt){const c=this.c;if(!c)return;this.t+=dt;let len=0;for(const f of c.m_FloatCurves)len=Math.max(len,f.curve.m_Curve[f.curve.m_Curve.length-1].time);const t=c.m_WrapMode===2?this.t%len:this.t;
  for(const f of c.m_FloatCurves){let T=this.transform;for(const p of(f.path||'').split('/').filter(Boolean))T=T&&T.FindChild(p);const s=T&&T.gameObject.GetComponent('UISprite');if(s&&f.attribute==='mColor.a')s.c[3]=curve(f.curve,t)}
  if(c.m_WrapMode!==2&&this.t>len)this.c=null}});
$reg('Animator',class extends Component{Update(){const s=this.gameObject.map.SpriteRenderer;if(!s)return;if(s._en===false){this.t=0;s.fade=1;return}this.t=(this.t||0)+Time.deltaTime;s.fade=Math.min(1,this.t/.3,Math.max(0,(2.1-this.t)/.3))}});
// ---------- Shuriken particles
const mm=(c,t,r)=>{switch(c.minMaxState){case 0:return c.scalar;case 1:return c.scalar*curve(c.maxCurve,t);default:{const a=curve(c.minCurve,t),b=curve(c.maxCurve,t);return c.scalar*(a+(b-a)*r)}}};
const rgba=v=>[(v&255)/255,(v>>>8&255)/255,(v>>>16&255)/255,(v>>>24&255)/255];
function grad(g,t){const T=t*65535,o=[1,1,1,1];const f=(n,pre,idx)=>{let i=0;while(i<n-1&&g[pre+(i+1)]<T)i++;const a=rgba(g['key'+i].rgba),j=Math.min(i+1,n-1),b=rgba(g['key'+j].rgba),ta=g[pre+i],tb=g[pre+j],u=tb>ta?Math.max(0,Math.min(1,(T-ta)/(tb-ta))):0;for(const k of idx)o[k]=a[k]+(b[k]-a[k])*u};f(g.m_NumColorKeys,'ctime',[0,1,2]);f(g.m_NumAlphaKeys,'atime',[3]);return o}
const mg=(g,t,r)=>{switch(g.minMaxState){case 0:return rgba(g.maxColor.rgba);case 1:return grad(g.maxGradient,t);case 2:{const a=rgba(g.minColor.rgba),b=rgba(g.maxColor.rgba);return a.map((x,i)=>x+(b[i]-x)*r)}default:{const a=grad(g.minGradient,t),b=grad(g.maxGradient,t);return a.map((x,i)=>x+(b[i]-x)*r)}}};
class ParticleSystem extends Component{$init(d){this.d=d;this.P=[];this.t=-1;this.on=false;this.duration=d.lengthInSec;this.acc=0}
 onActive(v){if(v){if(this.d.playOnAwake)this.start()}else{this.P=[];this.on=false}}
 start(){if(this.on)return;this.on=true;this.t=-this.d.startDelay;this.b=0;this.acc=0}
 Play(){for(const p of this.gameObject.GetComponentsInChildren('ParticleSystem'))p.start()}
 IsAlive(){return this.gameObject.GetComponentsInChildren('ParticleSystem').some(p=>p.on||p.P.length)}
 emit(){const d=this.d,I=d.InitialModule,u=Math.max(0,this.t/d.lengthInSec%1),r=Math.random;if(this.P.length>=Math.min(300,I.maxNumParticles))return;let dir=new Vector3(0,0,1),pos=new Vector3();const S=d.ShapeModule;
  if(S.enabled){const a=r()*6.2832;if(S.type<=3){const z=S.type>=2?r():r()*2-1,q=Math.sqrt(1-z*z);dir=new Vector3(q*Math.cos(a),q*Math.sin(a),z);const R=S.type%2?S.radius:S.radius*Math.cbrt(r());pos=$mul(dir,R)}else if(S.type===4){const q=Math.sqrt(r()),an=S.angle*D2R*q;pos=new Vector3(Math.cos(a)*q*S.radius,Math.sin(a)*q*S.radius,0);dir=new Vector3(Math.cos(a)*Math.sin(an),Math.sin(a)*Math.sin(an),Math.cos(an))}else pos=new Vector3((r()-.5)*S.boxX,(r()-.5)*S.boxY,(r()-.5)*S.boxZ)}
  const T=this.transform,q=T.rotation,loc=d.moveWithTransform,sp=mm(I.startSpeed,u,r()),c=mg(I.startColor,u,r());let v=$mul(dir,sp);if(!loc){v=qrot(q,v);pos=$add(qrot(q,pos),T.position);if(I.inheritVelocity&&this.lv)v=$add(v,$mul(this.lv,I.inheritVelocity))}
  this.P.push({p:pos,v,L:Math.max(.02,mm(I.startLifetime,u,r())),a:0,s:mm(I.startSize,u,r()),rot:mm(I.startRotation,u,r()),c,r:[r(),r(),r(),r()],row:Math.floor(r()*64)})}
 Update(){const dt=Time.deltaTime*this.d.speed,d=this.d,pp=this.transform.position;if(this.lp&&dt>0)this.lv=$div($sub(pp,this.lp),dt);this.lp=pp;
  if(this.on){this.t+=dt;if(this.t>=0){const E=d.EmissionModule;if(E.enabled){this.acc+=mm(E.rate,this.t/d.lengthInSec%1,0)*dt;while(this.acc>=1){this.acc--;this.emit()}while(this.b<E.m_BurstCount&&this.t>=E['time'+this.b]){for(let i=0;i<E['cnt'+this.b];i++)this.emit();this.b++}}
    if(this.t>=d.lengthInSec){if(d.looping){this.t-=d.lengthInSec;this.b=0}else this.on=false}}}
  const I=d.InitialModule,V=d.VelocityModule,F=d.ForceModule,C=d.ClampVelocityModule,Ro=d.RotationModule;let n=0;
  for(const p of this.P){p.a+=dt;if(p.a>=p.L)continue;this.P[n++]=p;const u=p.a/p.L;if(I.gravityModifier)p.v.y-=9.81*I.gravityModifier*dt;if(F.enabled){let f=new Vector3(mm(F.x,u,p.r[0]),mm(F.y,u,p.r[1]),mm(F.z,u,p.r[2]));if(!F.inWorldSpace&&!d.moveWithTransform)f=qrot(this.transform.rotation,f);p.v=$add(p.v,$mul(f,dt))}
   if(C.enabled&&!C.separateAxis){const m=mm(C.magnitude,u,p.r[3]),l=p.v.magnitude;if(l>m)p.v=$mul(p.v,(l+(m-l)*C.dampen)/l)}let v=p.v;if(V.enabled){let w=new Vector3(mm(V.x,u,p.r[0]),mm(V.y,u,p.r[1]),mm(V.z,u,p.r[2]));if(!V.inWorldSpace&&!d.moveWithTransform)w=qrot(this.transform.rotation,w);v=$add(v,w)}p.p=$add(p.p,$mul(v,dt));p.tv=v;if(Ro.enabled)p.rot+=mm(Ro.curve,u,p.r[2])*dt}this.P.length=n}}
$reg('ParticleSystem',ParticleSystem);
class ParticleSystemRenderer extends Rend{$init(d,R){this.d=d;this.m=R(d.m_Materials[0]);this.big=true;this.bias=-(d.m_SortingFudge||0)*0}
 draw(){const ps=this.gameObject.map.ParticleSystem;if(!ps||!ps.P.length||!this.m||!this.m.tex)return;const d=ps.d,S=d.SizeModule,K=d.ColorModule,U=d.UVModule,loc=d.moveWithTransform,q=loc&&this.transform.rotation,o=this.transform.position,T=this.m.tint?Object.values(this.m.tint).map(x=>x*2):[1,1,1,1],R=view.r,Up=view.u,st=this.d.m_RenderMode===1;
  for(const p of ps.P){const u=p.a/p.L;let s=p.s*(S.enabled?mm(S.curve,u,p.r[0]):1)/2;if(s<=0)continue;const c=K.enabled?mg(K.gradient,u,p.r[1]):[1,1,1,1];const cc=pack(Math.min(1,c[0]*p.c[0]*T[0]),Math.min(1,c[1]*p.c[1]*T[1]),Math.min(1,c[2]*p.c[2]*T[2]),c[3]*p.c[3]*T[3],this.m.add);
   let P=p.p;if(loc)P=$add(qrot(q,P),o);let u0=0,u1=1,v0=0,v1=1;if(U.enabled){const f=mm(U.frameOverTime,(u*U.cycles)%1,p.r[2]);let X,Y;if(U.animationType===1){X=Math.min(U.tilesX-1,Math.floor(f*U.tilesX));Y=U.randomRow?p.row%U.tilesY:U.rowIndex}else{const i=Math.min(U.tilesX*U.tilesY-1,Math.max(0,Math.floor(f*U.tilesX*U.tilesY*.9999)));X=i%U.tilesX;Y=i/U.tilesX|0}u0=X/U.tilesX;u1=(X+1)/U.tilesX;v1=1-Y/U.tilesY;v0=1-(Y+1)/U.tilesY}
   let ax,ay,bx,by,ox=0,oy=0;if(st){let v=p.tv||p.v;if(loc)v=qrot(q,v);let vx=v.x*R.x+v.y*R.y+v.z*R.z,vy=v.x*Up.x+v.y*Up.y+v.z*Up.z;const l=Math.hypot(vx,vy)||1;vx/=l;vy/=l;const len=s*Math.max(.1,this.d.m_LengthScale)+l*this.d.m_VelocityScale/2;ax=vx*len;ay=vy*len;bx=-vy*s;by=vx*s;ox=-ax;oy=-ay}
   else{const C=Math.cos(p.rot),N=Math.sin(p.rot);ax=C*s;ay=-N*s;bx=N*s;by=C*s}
   const W=(x,y)=>[P.x+R.x*x+Up.x*y,P.y+R.y*x+Up.y*y,P.z+R.z*x+Up.z*y];quad(this.m.tex,...W(ox-ax-bx,oy-ay-by),...W(ox+ax-bx,oy+ay-by),...W(ox-ax+bx,oy-ay+by),...W(ox+ax+bx,oy+ay+by),u0,v0,u1,v0,u0,v1,u1,v1,cc)}}}
$reg('ParticleSystemRenderer',ParticleSystemRenderer);
$reg('CFX_AutoDestructShuriken',class extends Component{$init(d){this.OnlyDeactivate=!!d.OnlyDeactivate}OnEnable(){this.w=0;this.e=0;this.pl=false}PlayEffect(){this.pl=true;this.gameObject.map.ParticleSystem.Play()}
 Update(){const p=this.gameObject.map.ParticleSystem;if(this.pl){this.e+=Time.deltaTime;if(this.e>p.duration)Destroy(this.gameObject)}this.w+=Time.deltaTime;if(this.w>=.5){this.w=0;if(!p.IsAlive()){if(this.OnlyDeactivate)this.gameObject.SetActive(false);else Destroy(this.gameObject)}}}});
// ---------- 2D Toolkit
class Tk2d extends Component{onActive(){}get top(){return this.isTop===undefined?this.isTop=!!(this.transform.parent&&world.cams.some(c=>c.transform===rootOf(this.transform))):this.isTop}}
const rootOf=t=>{while(t.parent)t=t.parent;return t};
const tkTex=o=>getTex(B.res[o.textures[0].$.split(':')[0]]);
class tk2dSprite extends Tk2d{$init(d){this.d=d;this.col=d.collection&&getData(d.collection.$);this.spriteId=d._spriteId;this.c=d._color;this.s=d._scale}
 draw(){if(!this.col)return;const f=this.col.spriteDefinitions[this.spriteId],p=f.positions,u=f.uvs,s=this.s,c=this.c;if(p.length!==4){return}lquad(tkTex(this.col),this.transform.mat(),p[0].x*s.x,p[0].y*s.y,p[1].x*s.x,p[1].y*s.y,p[2].x*s.x,p[2].y*s.y,p[3].x*s.x,p[3].y*s.y,u[0].x,u[0].y,u[1].x,u[1].y,u[2].x,u[2].y,u[3].x,u[3].y,pack(c.r,c.g,c.b,c.a))}}
$reg('tk2dSprite',tk2dSprite);
class tk2dSlicedSprite extends tk2dSprite{draw(){const d=this.d,f=this.col.spriteDefinitions[this.spriteId],u=f.uvs,k=f.texelSize.x,w=d._dimensions.x*k,h=d._dimensions.y*k,sw=f.untrimmedBoundsData[1].x,sh=f.untrimmedBoundsData[1].y,l=d.borderLeft*sw,r=d.borderRight*sw,b=d.borderBottom*sh,t=d.borderTop*sh,X=[-w/2,-w/2+l,w/2-r,w/2],Y=[-h/2,-h/2+b,h/2-t,h/2],U=[0,d.borderLeft,1-d.borderRight,1],Q=[0,d.borderBottom,1-d.borderTop,1],T=tkTex(this.col),m=this.transform.mat(),c=pack(1,1,1,1);
  const uv=(a,e)=>[u[0].x*(1-a)*(1-e)+u[1].x*a*(1-e)+u[2].x*(1-a)*e+u[3].x*a*e,u[0].y*(1-a)*(1-e)+u[1].y*a*(1-e)+u[2].y*(1-a)*e+u[3].y*a*e];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)lquad(T,m,X[i],Y[j],X[i+1],Y[j],X[i],Y[j+1],X[i+1],Y[j+1],...uv(U[i],Q[j]),...uv(U[i+1],Q[j]),...uv(U[i],Q[j+1]),...uv(U[i+1],Q[j+1]),c)}}
$reg('tk2dSlicedSprite',tk2dSlicedSprite);
const txtCache=new Map();
class tk2dTextMesh extends Tk2d{$init(d){this.f=getData((d.data.font||d._font).$);this.text=String(d.data.text||'').trim();this.an=d.data.anchor}Commit(){}
 draw(){const F=this.f,s=this.text;if(!s)return;
  if(/[^\x00-\x7e]/.test(s)){let e=txtCache.get(s);if(!e){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(s,128,34);A.img.set('txt:'+s,c);e=getTex({tex:'txt:'+s,w:256,h:64,wrap:1});txtCache.set(s,e)}const h=F.lineHeight*1.15;lrect(e,this.transform.mat(),-h*2,-h/2,h*2,h/2,0,0,1,1,pack(1,1,1,1));return}
  const tex=asset(F.material.$).tex,C=[...s].map(c=>F.chars[c.charCodeAt(0)]).filter(Boolean);let w=0;for(const c of C)w+=c.advance;let x=-w/2,y=-F.lineHeight/2;for(const c of C){const a=c.uv0,b=c.uv1;if(c.p0.x!==c.p1.x){const X0=x+c.p0.x,X1=x+c.p1.x,Y0=y+c.p0.y,Y1=y+c.p1.y;if(c.flipped)lquad(tex,this.transform.mat(),X0,Y1,X1,Y1,X0,Y0,X1,Y0,b.x,a.y,b.x,b.y,a.x,a.y,a.x,b.y,pack(1,1,1,1));else lquad(tex,this.transform.mat(),X0,Y0,X1,Y0,X0,Y1,X1,Y1,a.x,a.y,b.x,a.y,a.x,b.y,b.x,b.y,pack(1,1,1,1))}x+=c.advance}}}
$reg('tk2dTextMesh',tk2dTextMesh);
$reg('tk2dStaticSpriteBatcher',class extends Tk2d{$init(d){this.l=d.batchedSprites.filter(b=>b.type===1).map(b=>{const c=getData(b.spriteCollection.$),e=b.relativeMatrix;return{t:tkTex(c),f:c.spriteDefinitions[b.spriteId],m:[e.e00,e.e01,e.e02,e.e03,e.e10,e.e11,e.e12,e.e13,e.e20,e.e21,e.e22,e.e23]}}).sort((a,b)=>a.t.x.tex<b.t.x.tex?-1:1)}
 onActive(v){if(v){const r=this.gameObject.map.MeshRenderer;if(r)r.big=true}}draw(){const M=this.transform.mat();for(const s of this.l){const p=s.f.positions,u=s.f.uvs,m=[...s.m];m[3]+=M[3];m[7]+=M[7];m[11]+=M[11];lquad(s.t,m,p[0].x,p[0].y,p[1].x,p[1].y,p[2].x,p[2].y,p[3].x,p[3].y,u[0].x,u[0].y,u[1].x,u[1].y,u[2].x,u[2].y,u[3].x,u[3].y,0xffffffff)}}});
$reg('tk2dSpriteAnimator',class extends Component{$init(d){this.c=getData(d.library.$).clips[d.defaultClipId||0];this.t=0}Update(){this.t+=Time.deltaTime;const s=this.gameObject.map.tk2dSprite,F=this.c.frames,i=Math.floor(this.t*(this.c.fps||30))%F.length;if(s){s.col=getData(F[i].spriteCollection.$);s.spriteId=F[i].spriteId}}});
$reg('tk2dCamera',class extends Component{$init(d){this.ZoomFactor=d.zoomFactor}});
$reg('tk2dUIItem',class extends Component{$init(d,R){this.t=R(d.sendMessageTarget);this.dn=d.SendMessageOnDownMethodName}OnPress(v){const g=this.gameObject;if(!g.bs)g.bs=this.transform.localScale;this.transform.localScale=v?$mul(g.bs,.95):g.bs;if(v&&this.t&&this.dn)this.t.SendMessage(this.dn);if(!v){const s=g.map.tk2dUISoundItem;if(s)playClip(s.c)}}});
$reg('tk2dUISoundItem',class extends Component{$init(d,R){this.c=R(d.clickButtonSound)}});
$reg('LineRenderer',class extends Rend{$init(d){this.p=[new Vector3(),new Vector3()];this.w=1;this.big=true}SetPosition(i,v){this.p[i]=$cp(v)}SetWidth(a){this.w=a}
 draw(){const[a,b]=this.p,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<1)return;const nx=-dz/l*this.w,nz=dx/l*this.w;quad(WHITE,a.x+nx,1,a.z+nz,a.x-nx,1,a.z-nz,b.x+nx,1,b.z+nz,b.x-nx,1,b.z-nz,0,0,1,0,0,1,1,1,pack(.45,1,.55,.8))}});
$reg('MeshCollider',class extends Component{});
