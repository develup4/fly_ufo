# Exports Unity 4.x editor scenes/prefabs/assets (binary or YAML) to one JSON bundle
import os,re,sys,json,yaml,subprocess
import UnityPy
from UnityPy.helpers import TypeTreeHelper as _T
_T.read_typetree_boost=None
from collections import Counter
import gc; gc.disable(); KEEP=[]
root,out=sys.argv[1],sys.argv[2]
scenes=sys.argv[3:]
guid2path={}
for d,_,fs in os.walk(root+'/Assets'):
    for f in fs:
        if f.endswith('.meta'):
            p=os.path.join(d,f)
            m=re.search(r'guid: ([0-9a-f]{32})',open(p,errors='replace').read())
            if m: guid2path[m.group(1)]=p[:-5]
# names of NGUI / 2D Toolkit / Cartoon FX scripts and shaders; the packages themselves are not in this repo
THIRD=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'third_party.json')))
def swap(b): return ''.join('%x%x'%(x&15,x>>4) for x in b)
DROP={'m_ObjectHideFlags','m_PrefabParentObject','m_PrefabInternal','m_EditorHideFlags','m_EditorClassIdentifier','m_CastShadows','m_ReceiveShadows','m_LightmapIndex','m_LightmapTilingOffset','m_SubsetIndices','m_StaticBatchRoot','m_UseLightProbes','m_LightProbeAnchor','m_ScaleInLightmap','m_Icon','m_NavMeshLayer','m_StaticEditorFlags','m_TagString_','serializedVersion','rolloffCustomCurve','panLevelCustomCurve','spreadCustomCurve','m_LocalEulerAnglesHint'}
SKIP={'PrefabInstance','Prefab','OcclusionCullingSettings','RenderSettings','HaloManager','LightmapSettings','NavMeshSettings','FlareLayer','GUILayer','SceneSettings','GameManager','AudioListener'}
def conv(v,ext):
    if isinstance(v,dict):
        if 'm_FileID' in v and 'm_PathID' in v and len(v)==2:
            if v['m_PathID']==0: return None
            if v['m_FileID']==0: return {'$':str(v['m_PathID'])}
            return {'$':ext[v['m_FileID']-1]+':'+str(v['m_PathID'])}
        if 'fileID' in v and len(v)<=3:
            if not v['fileID']: return None
            if 'guid' in v: return {'$':str(v['guid'])+':'+str(v['fileID'])}
            return {'$':str(v['fileID'])}
        return {k:conv(x,ext) for k,x in v.items() if k not in DROP}
    if isinstance(v,(list,tuple)): return [conv(x,ext) for x in v]
    if isinstance(v,float): return float('%.7g'%v) if v==v and abs(v)!=float('inf') else None
    if isinstance(v,(bytes,bytearray,memoryview)): return None
    return v
class L(yaml.CSafeLoader):pass
# guid must stay strings; Unity floats such as ".5" must parse
L.yaml_implicit_resolvers={k:[r for r in v if r[0] in('tag:yaml.org,2002:null',)] for k,v in yaml.CSafeLoader.yaml_implicit_resolvers.items()}
num=re.compile(r'^-?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$')
L.add_implicit_resolver('!num',num,list('-.0123456789'))
def cnum(l,n):
    s=n.value
    if len(s)>=20: return s
    if re.match(r'^0\d',s): return s
    return int(s) if re.match(r'^-?\d+$',s) else float(s)
L.add_constructor('!num',cnum)
def load(p):
    head=open(p,'rb').read(5)
    objs={}
    if head==b'%YAML':
        for m in re.finditer(r'--- !u!(\d+) &(\d+)[^\n]*\n(.*?)(?=\n--- |\Z)',open(p,encoding='utf-8',errors='replace').read(),re.S):
            d=yaml.load(re.sub(r'(?m)^(\s+)data:\s*$',r'\1-',m.group(3)) if m.group(1)=='21' else m.group(3),L); 
            t=list(d)[0]
            if t in SKIP: continue
            v=d[t] or {}
            if t=='GameObject': v['m_Component']=[list(c.values())[0] for c in v['m_Component']]
            objs[m.group(2)]=dict(conv(v,None),T=t)
    else:
        env=UnityPy.load(p); KEEP.append(env); f=list(env.files.values())[0]
        ext=[swap(e.guid) for e in f.externals]
        for i,o in f.objects.items():
            t=o.type.name
            if t in SKIP: continue
            v=o.read_typetree()
            if t=='GameObject': v['m_Component']=[c[1] if isinstance(c,(tuple,list)) else c for c in v['m_Component']]
            objs[str(i)]=dict(conv(v,ext),T=t)
    return objs
files={};todo=[];missing=set();res={}
def refs(v):
    if isinstance(v,dict):
        if '$' in v:
            if ':' in v['$']: need(v['$'].split(':')[0])
        else:
            for x in v.values(): refs(x)
    elif isinstance(v,list):
        for x in v: refs(x)
def need(g):
    if g in files or g in res or g in missing: return
    if g not in guid2path:
        if g in THIRD: res[g]=dict(THIRD[g])
        else: missing.add(g)
        return
    p=guid2path[g]; e=p.rsplit('.',1)[-1].lower(); rel=os.path.relpath(p,root)
    if e in('prefab','asset','mat','anim','controller'): files[g]=None; todo.append(g)
    elif e=='cs': res[g]={'cs':os.path.basename(p)[:-3]}
    elif e in('png','jpg','psd','tga','tif'):
        mt=yaml.load(open(p+'.meta',errors='replace').read(),L); ti=mt['TextureImporter']
        res[g]={'tex':rel,'mode':ti.get('spriteMode'),'pivot':ti.get('spritePivot'),'align':ti.get('alignment'),'ppu':ti.get('spritePixelsToUnits'),'max':ti.get('maxTextureSize'),'wrap':ti['textureSettings'].get('wrapMode'),'npot':ti.get('nPOTScale'),'sprites':(ti.get('spriteSheet') or {}).get('sprites')}
    elif e in('txt','json'): res[g]={'text':open(p,encoding='utf-8-sig',errors='replace').read(),'path':rel}
    elif e in('ogg','mp3','wav'): res[g]={'audio':rel}
    elif e=='shader':
        res[g]={'shader':(re.search(r'Shader\s*"([^"]+)"',open(p,errors='replace').read()) or [0,'?'])[1]}
    else: res[g]={'other':rel}
scn={}
for s in scenes:
    n=os.path.basename(s)[:-6]; scn[n]=load(root+'/'+s); refs(scn[n]); print(n,len(scn[n]),flush=True)
for a in os.environ.get('EXTRA','').split('|'):
    if a: need(next(g for g,p in guid2path.items() if p==root+'/'+a))
while todo:
    g=todo.pop(); files[g]=load(guid2path[g])
    if guid2path[g].endswith('Spine/Title/Title Material.mat'):
        tg=next(k for k,p in guid2path.items() if p.endswith('Spine/Title/titledisplay.png'))
        for o in files[g].values(): o['m_SavedProperties']['m_TexEnvs'][0][1]['m_Texture']={'$':tg+':2800000'}
    refs(files[g])
bundle={'scenes':scn,'files':files,'res':res,'paths':{g:os.path.relpath(guid2path[g],root) for g in files}}
json.dump(bundle,open(out,'w'),ensure_ascii=False)
print('files',len(files),'res',len(res),'missing',missing,os.path.getsize(out)//1024,'KB')
c=Counter()
for n,o in list(scn.items())+[('files',{k+i:v for k,f in files.items() for i,v in f.items()})]:
    c=Counter()
    for v in o.values():
        t=v['T']
        if t=='MonoBehaviour': t='*'+(res.get(((v.get('m_Script') or {}).get('$') or '').split(':')[0],{}).get('cs') or 'none')
        c[t]+=1
    print(n,dict(c))
