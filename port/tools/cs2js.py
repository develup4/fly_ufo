# Small C#->JS transpiler for the Unity scripts in these two projects
import sys,re,os,glob
import tree_sitter_c_sharp as T
from tree_sitter import Language,Parser
P=Parser(Language(T.language()))
VEC={'Vector2','Vector3','Color','Quaternion'}
NUM={'int','float','long','double'}
INH={'transform','gameObject','renderer','audio','rigidbody','rigidbody2D','collider','animation','particleSystem','enabled','name','tag','GetComponent','GetComponentInChildren','GetComponentsInChildren','Instantiate','Destroy','StartCoroutine','SendMessage'}
MEM={'position':'Vector3','localPosition':'Vector3','localScale':'Vector3','eulerAngles':'Vector3','velocity':'Vector2','point':'Vector3','deltaTime':'float','time':'float','rotation':'Quaternion','Length':'int','Count':'int','x':'float','y':'float','z':'float','r':'float','g':'float','b':'float','a':'float','up':'Vector2','right':'Vector2','forward':'Vector3','currentHP':'float','MaxHP':'float','maxMoveSpeed':'float','score':'int','money':'int','width':'int','height':'int','Ticks':'long','Rad2Deg':'float','radius':'float','ZoomFactor':'float','m_health':'int','m_meleePower':'int','m_rangePower':'int','m_armor':'int','touchCount':'int','tapCount':'int','childCount':'int','Duration':'float','Time':'float','color':'Color','spriteName':'string','length':'float','text':'string'}
RET={'Abs':'float','Acos':'float','Atan':'float','Cos':'float','Sin':'float','Distance':'float','Dot':'float','Pow':'float','Range':'int','Next':'int','ScreenToWorldPoint':'Vector3','meleeDamageRevise':'float','rangeDamageRevise':'float','ToString':'string'}
class K:pass
def t(n): return n.text.decode()
class C:
    def __init__(s,src): s.src=src
    def run(s,node):
        out=[]
        for c in node.named_children:
            if c.type in('class_declaration',): out.append(s.cls(c))
        return '\n'.join(out)
    def tyname(s,n):
        x=t(n); return x.split('.')[-1]
    def dflt(s,ty):
        if ty in NUM: return '0'
        if ty=='bool': return 'false'
        if ty=='Vector2' or ty=='Vector3': return 'new Vector3(0,0,0)'
        if ty=='Color': return 'new Color(0,0,0,0)'
        if ty=='Quaternion': return 'new Quaternion(0,0,0,1)'
        return 'null'
    def cls(s,n):
        name=t(n.child_by_field_name('name')); s.cur=name; s.fields={}; s.methods=set(); s.structs=set(); s.scopes=[{}]
        body=n.child_by_field_name('body'); base='MonoBehaviour'
        for m in body.named_children:
            if m.type=='field_declaration':
                mods=[t(x) for x in m.children if x.type=='modifier']; vd=[x for x in m.named_children if x.type=='variable_declaration'][0]
                ty=s.tyname(vd.child_by_field_name('type'))
                for d in vd.named_children:
                    if d.type=='variable_declarator': s.fields[t(d.child_by_field_name('name'))]=(ty,'const' in mods or 'static' in mods)
            elif m.type=='method_declaration': s.methods.add(t(m.child_by_field_name('name'))); RET.setdefault(t(m.child_by_field_name('name')),s.tyname(m.child_by_field_name('returns')))
            elif m.type=='struct_declaration': s.structs.add(t(m.child_by_field_name('name')))
        out=[]; pre=[]
        for m in body.named_children:
            if m.type=='field_declaration':
                vd=[x for x in m.named_children if x.type=='variable_declaration'][0]; ty=s.tyname(vd.child_by_field_name('type'))
                for d in vd.named_children:
                    if d.type!='variable_declarator': continue
                    nm=t(d.child_by_field_name('name')); st=s.fields[nm][1]
                    init=[x for x in d.named_children[1:] if x.type!='bracketed_argument_list']
                    out.append('  '+('static ' if st else '')+nm+'='+(s.e(init[-1],ty) if init else s.dflt(ty))+';')
            elif m.type=='method_declaration':
                nm=t(m.child_by_field_name('name')); ps=[]
                s.scopes=[{}]
                for p in m.child_by_field_name('parameters').named_children:
                    pn=t(p.child_by_field_name('name')); s.scopes[0][pn]=s.tyname(p.child_by_field_name('type')); ps.append(pn)
                b=m.child_by_field_name('body')
                s.ret=s.tyname(m.child_by_field_name('returns'))
                out.append('  '+nm+'('+','.join(ps)+')'+s.st(b))
            elif m.type=='struct_declaration': pre.append('class '+t(m.child_by_field_name('name'))+'{}')
        return '\n'.join(pre)+'\nclass '+name+' extends '+base+'{\n'+'\n'.join(out)+'\n}\n$reg("'+name+'",'+name+');'
    # ---- statements
    def st(s,n):
        k=n.type; q=n.named_children; q=[c for c in q if c.type!='comment']
        if k=='block':
            s.scopes.append({}); r='{\n'+'\n'.join(s.st(c) for c in q)+'\n}'; s.scopes.pop(); return r
        if k=='local_declaration_statement': return s.vd([c for c in q if c.type=='variable_declaration'][0])+';'
        if k=='expression_statement': return s.e(q[0])+';'
        if k=='if_statement':
            c=n.child_by_field_name('condition'); a=n.child_by_field_name('consequence'); b=n.child_by_field_name('alternative')
            return 'if('+s.e(c)+')'+s.st(a)+(' else '+s.st(b) if b else '')
        if k=='return_statement': return 'return'+(' '+s.co(q[0],s.ret) if q else '')+';'
        if k=='break_statement': return 'break;'
        if k=='continue_statement': return 'continue;'
        if k=='while_statement': return 'while('+s.e(n.child_by_field_name('condition'))+')'+s.st(n.child_by_field_name('body'))
        if k=='do_statement': return 'do'+s.st(n.child_by_field_name('body'))+'while('+s.e(n.child_by_field_name('condition'))+');'
        if k=='for_statement':
            s.scopes.append({}); i=n.child_by_field_name('initializer'); u=[];seen=0
            cond=n.child_by_field_name('condition'); bd=n.child_by_field_name('body')
            for c in n.children:
                if c.type==';': seen+=1
                elif seen==2 and c.is_named and c.id!=bd.id: u.append(s.e(c))
            a=(s.vd(i) if i.type=='variable_declaration' else s.e(i)) if i else ''
            r='for('+a+';'+(s.e(cond) if cond else '')+';'+','.join(u)+')'+s.st(bd); s.scopes.pop(); return r
        if k=='foreach_statement':
            l=t(n.child_by_field_name('left')); s.scopes[-1][l]=s.tyname(n.child_by_field_name('type'))
            return 'for(const '+l+' of $it('+s.e(n.child_by_field_name('right'))+'))'+s.st(n.child_by_field_name('body'))
        if k=='switch_statement':
            r='switch('+s.e(n.child_by_field_name('value'))+'){\n'
            for sec in n.child_by_field_name('body').named_children:
                if sec.type!='switch_section': continue
                body=[]
                isdef=any(c.type=='default' for c in sec.children)
                for c in sec.named_children:
                    if c.type=='comment': continue
                    if c.type=='constant_pattern': r+='case '+s.e(c.named_children[0])+':'
                    else: body.append(c)
                if isdef: r+='default:'
                r+='\n'+'\n'.join(s.st(c) for c in body)+'\n'
            return r+'}'
        if k=='empty_statement': return ';'
        raise Exception('stmt '+k+' '+t(n)[:80])
    def vd(s,n):
        ty=s.tyname(n.child_by_field_name('type')); o=[]
        for d in n.named_children:
            if d.type!='variable_declarator': continue
            nm=t(d.child_by_field_name('name')); init=[x for x in d.named_children][1:]
            s.scopes[-1][nm]=ty
            o.append(nm+'='+(s.co(init[-1],ty) if init else s.dflt(ty)))
        return 'let '+','.join(o)
    # ---- types
    def ty(s,n):
        k=n.type
        if k=='parenthesized_expression': return s.ty(n.named_children[0])
        if k=='integer_literal': return 'int'
        if k=='real_literal': return 'float'
        if k=='string_literal': return 'string'
        if k=='boolean_literal': return 'bool'
        if k=='identifier':
            x=t(n)
            for sc in reversed(s.scopes):
                if x in sc: return sc[x]
            if x in s.fields: return s.fields[x][0]
            return None
        if k=='member_access_expression':
            nm=t(n.child_by_field_name('name'))
            if t(n.child_by_field_name('expression'))=='this' and nm in s.fields: return s.fields[nm][0]
            return MEM.get(nm)
        if k=='cast_expression': return s.tyname(n.child_by_field_name('type'))
        if k=='prefix_unary_expression': return s.ty(n.named_children[-1])
        if k=='binary_expression':
            a,b=s.ty(n.child_by_field_name('left')),s.ty(n.child_by_field_name('right')); op=t(n.child_by_field_name('operator'))
            if op in('==','!=','<','>','<=','>=','&&','||'): return 'bool'
            if 'string' in(a,b): return 'string'
            if a in VEC or b in VEC:
                return b if a=='Quaternion' and b in VEC else (a if a in VEC else b)
            if a is None or b is None: return None
            if a=='int' and b=='int': return 'int'
            return 'float'
        if k=='conditional_expression': return s.ty(n.named_children[1])
        if k=='element_access_expression':
            x=s.ty(n.child_by_field_name('expression')); return re.sub(r'\[,?\]$','',x) if x else None
        if k=='object_creation_expression': return s.tyname(n.child_by_field_name('type'))
        if k=='invocation_expression':
            f=n.child_by_field_name('function'); nm=t(f.child_by_field_name('name')) if f.type=='member_access_expression' else t(f)
            nm=re.sub('<.*','',nm)
            if nm=='Range': return 'float' if any(s.ty(a.named_children[0])=='float' for a in n.child_by_field_name('arguments').named_children) else 'int'
            return RET.get(nm)
        return None
    def co(s,n,ty):
        r=s.e(n,ty); y=s.ty(n)
        if ty=='Vector2' and not(n.type=='object_creation_expression'): return '$v2('+r+')'
        if ty in VEC and n.type in('identifier','member_access_expression'): return '$cp('+r+')'
        return r
    # ---- expressions
    def e(s,n,want=None):
        k=n.type; q=[c for c in n.named_children if c.type!='comment']
        if k=='identifier':
            x=t(n)
            for sc in reversed(s.scopes):
                if x in sc: return x
            if x in s.fields: return (s.cur if s.fields[x][1] else 'this')+'.'+x
            if x in s.methods or x in INH: return 'this.'+x
            return x
        if k=='integer_literal': return re.sub('[lLuU]$','',t(n))
        if k=='real_literal': return re.sub('[fFdDmM]$','',t(n))
        if k in('string_literal','character_literal'): return '"'+t(n)[1:-1]+'"'
        if k in('boolean_literal','null_literal'): return t(n)
        if k in('this','this_expression'): return 'this'
        if k=='generic_name':
            return s.e_name(t(q[0]))
        if k=='parenthesized_expression': return '('+s.e(q[0])+')'
        if k=='predefined_type': return {'float':'Number','int':'Number','string':'String'}.get(t(n),t(n))
        if k=='member_access_expression': 
            nm=n.child_by_field_name('name'); a=n.child_by_field_name('expression'); nn=t(nm.named_children[0]) if nm.type=='generic_name' else t(nm)
            at=t(a)
            if at=='System' or at=='Spine': return nn
            if at=='this' and nn in s.fields and s.fields[nn][1]: return s.cur+'.'+nn
            return s.e(a)+'.'+nn
        if k=='invocation_expression':
            f=n.child_by_field_name('function'); args=n.child_by_field_name('arguments').named_children
            gen=f if f.type=='generic_name' else (f.child_by_field_name('name') if f.type=='member_access_expression' else None)
            ar=[]
            if gen is not None and gen.type=='generic_name': ar.append('"'+t(gen.named_children[1])[1:-1].split('.')[-1]+'"')
            for a in args:
                if a.type!='argument': continue
                if a.children[0].type=='out' or t(a).startswith('out '): ar.append('($o)=>{'+s.e(a.named_children[-1])+'=$o}')
                else: ar.append(s.e(a.named_children[-1]))
            return s.e(f)+'('+','.join(ar)+')'
        if k=='assignment_expression':
            l=n.child_by_field_name('left'); r=n.child_by_field_name('right'); op=t(n.child_by_field_name('operator')); L=s.e(l); lt=s.ty(l); rt=s.ty(r)
            if op=='=': return L+'='+s.co(r,lt)
            o=op[0]
            if lt=='string' or rt=='string': return L+op+s.e(r)
            if o=='/' and lt=='int' and rt=='int': return L+'=Math.trunc('+L+'/'+s.e(r)+')'
            if lt in NUM and rt in NUM or lt in NUM: 
                return L+op+s.e(r)
            return L+'=$'+{'+':'add','-':'sub','*':'mul','/':'div'}[o]+'('+L+','+s.e(r)+')'
        if k=='binary_expression':
            l=n.child_by_field_name('left'); r=n.child_by_field_name('right'); op=t(n.child_by_field_name('operator')); a,b=s.ty(l),s.ty(r)
            if op in('==','!='):
                neg='!' if op=='!=' else ''
                if r.type=='null_literal': return neg+'$nul('+s.e(l)+')'
                if 'bool' in(a,b): return s.e(l)+op+s.e(r)
                if a in NUM or b in NUM or a in('bool','string') or b in('bool','string') or r.type in('character_literal',): return s.e(l)+op+'='+s.e(r)
                return neg+'$eq('+s.e(l)+','+s.e(r)+')'
            if op=='as': return s.e(l)
            if op in('&&','||','<','>','<=','>='): return s.e(l)+op+s.e(r)
            if op in '+-*/%':
                if op=='+' and 'string' in(a,b): return s.e(l)+'+'+s.e(r)
                if a in NUM and b in NUM:
                    if op=='/' and a=='int' and b=='int': return 'Math.trunc('+s.e(l)+'/'+s.e(r)+')'
                    return s.e(l)+op+s.e(r)
                if op=='%': return s.e(l)+op+s.e(r)
                return '$'+{'+':'add','-':'sub','*':'mul','/':'div'}[op]+'('+s.e(l)+','+s.e(r)+')'
        if k=='as_expression': return s.e(q[0])
        if k=='cast_expression':
            ty=s.tyname(n.child_by_field_name('type')); v=s.e(n.child_by_field_name('value'))
            return 'Math.trunc('+v+')' if ty in('int','long') else '('+v+')'
        if k=='prefix_unary_expression': return n.children[0].text.decode()+s.e(q[-1])
        if k=='postfix_unary_expression': return s.e(q[0])+n.children[-1].text.decode()
        if k=='conditional_expression': return '('+s.e(q[0])+'?'+s.e(q[1])+':'+s.e(q[2])+')'
        if k=='element_access_expression':
            subs=[c for c in q if c.type=='bracketed_argument_list'][0].named_children
            return s.e(n.child_by_field_name('expression'))+''.join('['+s.e(a.named_children[-1])+']' for a in subs)
        if k=='object_creation_expression':
            ty=s.tyname(n.child_by_field_name('type')); ty=re.sub('<.*','',ty); a=n.child_by_field_name('arguments')
            if ty=='Random': ty='SysRandom'
            return 'new '+ty+'('+','.join(s.e(c.named_children[-1]) for c in (a.named_children if a else []))+')'
        if k=='array_creation_expression':
            ty=[c for c in q if c.type=='array_type'][0]; el=t(ty.child_by_field_name('type')); init=[c for c in q if c.type=='initializer_expression']
            if init: return s.e(init[0])
            rk=ty.child_by_field_name('rank').named_children; d='()=>'+(s.dflt(el) if el not in s.structs else 'new '+el+'()')
            if len(rk)==2: return '$arr('+s.e(rk[0])+',()=>$arr('+s.e(rk[1])+','+d+'))'
            return '$arr('+s.e(rk[0])+','+d+')'
        if k=='initializer_expression': return '['+','.join(s.e(c) for c in q)+']'
        if k=='variable_declaration': return s.vd(n)
        raise Exception('expr '+k+' '+t(n)[:80])
    def e_name(s,x): return 'this.'+x if x in INH or x in s.methods else x
files=sys.argv[2:]; out=[]; cm={}
for f in files:
    src=open(f,encoding='utf-8-sig',errors='replace').read()
    c=C(src); tr=P.parse(src.encode())
    out.append('//## '+os.path.basename(f)+'\n'+c.run(tr.root_node)); cm[os.path.basename(f)[:-3]]=re.findall(r'class\s+(\w+)',src)
open(sys.argv[1],'w').write('\n'.join(out))
print({k:v for k,v in cm.items() if k not in v})
