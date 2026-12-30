# screenshots of every menu
def tap(x,y,t=.1): ev("touchEv(0,9,%d,%d)"%(x,y)); run(t); ev("touchEv(3,9,%d,%d)"%(x,y)); run(.3)
def go(s): ev("nextScene='%s';0"%s); run(.4); time.sleep(.5)
go('Store'); shot('m1'); 
ev("popMail()"); time.sleep(.3); shot('m2'); pg.click('text=모두 받기'); 
ev("Object.assign(meta.s,{coin:45000,exp:120,lv:4});for(const [s,k] of [[31240,71],[58000,120],[12000,40]])meta.finish({score:s,money:300,km:k,combo:9,newAch:[]});meta.save();0"); time.sleep(4); go('Store'); shot('m3'); pg.click('text=내 기록'); time.sleep(.2); shot('m4')
ev("popAch()"); time.sleep(.2); shot('m5'); ev("closePop()"); ev("popOption()"); shot('m6'); ev("closePop()")
time.sleep(4); go('FlightReady'); shot('m7'); tap(78,405); shot('m8'); ev("closePop()"); tap(60,525); tap(210,525); shot('m9')
go('Store_'); tap(210,350); time.sleep(4); shot('m10')
