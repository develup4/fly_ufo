import os,sys,time,json,threading,http.server
from playwright.sync_api import sync_playwright
# usage: python3 test/run.py test/smoke.py   -> drives build/www in headless Chromium, screenshots in build/shots
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; os.makedirs(P+'build/shots',exist_ok=True)
steps=open(sys.argv[1]).read()
class S(http.server.ThreadingHTTPServer): pass
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=P+'build/www',**k)
    def log_message(s,*a): pass
srv=S(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
w,h=(360,780)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
    pg.on('console',lambda m:print('[c]',m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text else None); pg.on('pageerror',lambda e:print('[E]',str(e)[:600]))
    pg.goto('http://127.0.0.1:%d/index.html'%srv.server_port)
    pg.wait_for_function('window.READY===true',timeout=90000)
    # drive time manually for determinism
    pg.evaluate('paused=true')
    def run(sec): pg.evaluate('(n)=>{for(let i=0;i<n;i++)tick();render()}',int(sec*60))
    def shot(n): pg.evaluate('render()'); pg.screenshot(path=P+'build/shots/%s.png'%n)
    def ev(s): return pg.evaluate(s)
    exec(steps)
    print('errs',ev('[...errs]')); b.close()
