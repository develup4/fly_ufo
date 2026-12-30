{const P=Classes.UFO.prototype,g=P.GameOver;
P.GameOver=function(){const r=GameObject.Find('Result').GetComponent('Result');lastRun=meta.finish({score:r.score,money:r.money,km:Math.max(0,Math.floor(this.topY/10||0)),combo:level?level.best:0,newAch:r.m_arrAchievement.map((v,i)=>v&&!r.old.has(i)?i:-1).filter(i=>i>=0)});lastRun.ach=lastRun.newAch.length;meta.run=null;g.call(this)};
const u=P.Update;P.Update=function(){this.topY=Math.max(this.topY||0,this.transform.position.y);u.call(this)}}
