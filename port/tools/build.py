# Packs the exported scenes, art, sounds and scripts into build/www (a self-contained web page)
import json,os,re,shutil
from PIL import Image
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; T=os.path.dirname(P[:-1])+'/'
R=T+'unity/'; B=P+'build/'; out=B+'www'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out+'/a')
# lossless WebP: the same pixels as PNG, about a third smaller to download
def save(im,path): im.save(path,'WEBP',lossless=True,quality=80,method=5)
b=json.load(open(B+'scenes.json'))
# the project was last saved with the English art; point it back to the Korean originals
names={}
for i,f in b['files'].items():
    for k,o in f.items():
        if 'mSprites' in o: names[i]={s['name'] for s in o['mSprites']}
miss=set()
SZ={(i,s['name']):s for i,f in b['files'].items() for o in f.values() if 'mSprites' in o for s in o['mSprites']}
def fit(o):
    z=SZ[(o['mAtlas']['$'].split(':')[0],o['mSpriteName'])]
    if o['mType']==0: o['mWidth'],o['mHeight']=z['width'],z['height']
for sc in b['scenes'].values():
    for o in sc.values():
        n=o.get('mSpriteName')
        if n and n.endswith('_eng'):
            A=names[o['mAtlas']['$'].split(':')[0]]; s=n[:-4]
            c=[x for x in(s,s+'_1',s+'1',s+' (2)') if x in A]
            if c: o['mSpriteName']=c[0]; fit(o)
            else: miss.add(n)
        if n and n.startswith('ready_') and n.endswith(' 1'): o['mSpriteName']=n[:-2]; fit(o)
        if o.get('functionName')=='FlyStart':
            go=sc[o['m_GameObject']['$']]; tr=next(x for c in go['m_Component'] for x in[sc[c['$']]] if x['T']=='Transform')
            g2=sc[sc[tr['m_Children'][0]['$']]['m_GameObject']['$']]
            for c in g2['m_Component']:
                x=sc[c['$']]
                if 'mSpriteName' in x: x['mAtlas']={'$':next(i for i,q in b['paths'].items() if q=='Assets/Atlas/FlightReady.prefab')+':11400000'}; x['mSpriteName']='ready_button_start'
        if 'KEYBOARD_MODE' in o: o['KEYBOARD_MODE']=0   # the scene was saved in the editor's keyboard test mode
        d=o.get('skeletonDataAsset')
        if d:
            p=b['paths'][d['$'].split(':')[0]]
            for e,ko in(('Logo(English)/Logoenglish','Logo/Logo'),('Title(English)/TitleEnglish','Title/Title')):
                if e in p: o['skeletonDataAsset']={'$':next(i for i,q in b['paths'].items() if q=='Assets/Spine/'+ko+' SkeletonData.asset')+':11400000'}
print('no korean:',miss)
# small standalone icons for the menus
for i,f in b['files'].items():
    for k,o in f.items():
        if 'mSprites' in o and b['paths'][i]=='Assets/Atlas/Store.prefab':
            mt=o['material']['$'].split(':')[0]; t=json.dumps(next(iter(b['files'][mt].values()))['m_SavedProperties']['m_TexEnvs']); at=Image.open(R+b['res'][t.split('m_Texture": {"$": "')[1][:32]]['tex']).convert('RGBA')
            for z in o['mSprites']:
                q={'main_ui_coin_icon_1':'coin','main_ui_cash_icon_1':'jewel','main_ui_life_icon_1':'heart'}.get(z['name']) or ('f_'+z['name'] if z['name'] in('alpaca','cat','dog','owl','panda','penguin') else None)
                if q:
                    im=at.crop((z['x'],z['y'],z['x']+z['width'],z['y']+z['height']))
                    if q[0]=='f':
                        # cut the head out of its card background
                        w,h=im.size; im=im.crop((int(w*.2),int(h*.3),int(w*.8),int(h*.68))); im.thumbnail((160,160))
                        from PIL import ImageDraw
                        mk=Image.new('L',im.size,0); ImageDraw.Draw(mk).rounded_rectangle((0,0,im.width-1,im.height-1),26,fill=255); im.putalpha(mk)
                    im.save(out+'/a/ui_%s.png'%q)
for q in('booster','magnet','recovery2'): shutil.copy(R+'Assets/Resources/Texture/Item/EffectItem/item_effect_%s.png'%q,out+'/a/ui_i_%s.png'%q)
fd=P+'node_modules/@fontsource/jua/'; os.makedirs(out+'/font/files'); shutil.copy(fd+'index.css',out+'/font/'); shutil.copy(fd+'LICENSE',out+'/font/')
for q in os.listdir(fd+'files'):
    if q.endswith('.woff2'): shutil.copy(fd+'files/'+q,out+'/font/files/')
for x in b['res'].values():
    if 'audio' in x: x['nm']=os.path.basename(x['audio'])
used={}; KP=dict(b['paths'])
koach=P+'assets/achievement_ko/'   # Korean achievement captions exist only in the shipped Korean APK
for i,x in b['res'].items():
    p=x.get('tex') or x.get('audio')
    if not p: continue
    if '(English)' in p: x.clear(); x['other']=1; continue
    if p not in used:
        n=len(used)
        if 'tex' in x:
            k=koach+os.path.basename(p); im=Image.open(k if '/AchievementMessage/Message/' in p and os.path.exists(k) else R+p); 
            gray='grayScaleToAlpha: 1' in open(R+p+'.meta',errors='replace').read()
            if gray: a=im.convert('L'); im=im.convert('RGB').convert('RGBA'); im.putalpha(a)
            im=im.convert('RGBA'); dst='a/%d.webp'%n; save(im,out+'/'+dst); used[p]=(dst,)+im.size
        else:
            dst='a/%d%s'%(n,os.path.splitext(p)[1].lower()); shutil.copy(R+p,out+'/'+dst); used[p]=(dst,)
    u=used[p]
    if 'tex' in x: x['tex'],x['w'],x['h']=u
    else: x['audio']=u[0]
    x.pop('max',None);x.pop('sprites',None)
KEEP={}
b['paths']=KEEP
json.dump(b,open(out+'/data.json','w'),ensure_ascii=False,separators=(',',':'))
js='\n'.join(open(P+f).read() for f in('runtime/unity.js','runtime/comps.js','game/ufo.js','build/scripts.js','game/patch.js','game/meta.js','game/level.js','game/guide.js','runtime/boot.js'))+'\nboot('+'UFOGame'+').catch(e=>{console.error(e.stack);for(const i of["l","m"]){const l=document.getElementById(i);if(l)l.remove()}const p=document.createElement("p");p.style.cssText="position:fixed;top:40%;left:8%;right:8%;text-align:center;color:#fff;font:16px/1.6 sans-serif";p.textContent=e.code==="NO_WEBGL2"?"이 브라우저에서는 게임 화면을 그릴 수 없어요 (WebGL2 필요). 최신 크롬, 엣지, 사파리, 파이어폭스에서 열어 주세요. 그래도 안 되면 브라우저 설정에서 하드웨어 가속을 켜 주세요.":"게임을 불러오지 못했어요. 새로고침해 보세요. ("+e.message+")";document.body.appendChild(p)});'
open(out+'/game.js','w').write(js); shutil.copy(P+'node_modules/planck/dist/planck.min.js',out)
open(out+'/index.html','w').write('''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>%s</title><style>html,body{margin:0;height:100%%;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}canvas{position:fixed;inset:0;width:100vw;height:100vh;display:block}#l{position:fixed;left:25%%;right:25%%;top:50%%;height:6px;background:#333;border-radius:3px}#b{height:100%%;width:0;background:#4cc3f5;border-radius:3px}#m{position:fixed;left:0;right:0;top:calc(50%% + 18px);text-align:center;color:#b9d6e6;font:15px/1.5 system-ui,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}</style><canvas id="c"></canvas><div id="l"><div id="b"></div></div><div id="m">불러오는 중</div><script src="planck.min.js"></script><script src="game.js"></script></html>'''%'Fly UFO')
print('built',out)
