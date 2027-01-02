# average distance of four autopilots; used to tune LV.T in game/level.js
ev(open(P+'test/bot.js').read()+';0')
def test(tag,setup,rows):
    for name,a in rows:
        R=[]
        for _ in range(8):
            ev("localStorage.clear();meta=new Meta();meta.s.help=1;Object.assign(meta.s,%s);0"%setup); R.append(ev("BOT.run(%s)"%a))
        print(tag,name,'km %.0f'%(sum(r['km'] for r in R)/8),'sec %.0f'%(sum(r['sec'] for r in R)/8),'score %.0f'%(sum(r['score'] for r in R)/8),'fever score %.0f'%(sum(r['fv'] for r in R)/8),'hits %.1f'%(sum(r['hits'] for r in R)/8),'coin',sorted(r['coin'] for r in R),'km',sorted(r['km'] for r in R),flush=True)
rows=(('edge',"'edge',420"),('center',"'center',420"),('casual',"'plan',420,14,1"),('skilled',"'plan',420,5,0"))
test('LV1','{}',rows); test('MAX','{hp:30,eng:10}',rows)
