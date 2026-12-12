"use strict";
(() => {
  const {levels,clamp}=HK;
  const wardCost=12;
  const runes=[
    [
      {id:"echo",name:"Echo Edge",detail:"The third cut of a combo sends out a second hit for 22 damage."},
      {id:"gale",name:"Gale Step",detail:"Roll or air dash through a foe to deal 16 damage and gain 6 Fury."}
    ],[
      {id:"return",name:"Reversal",detail:"After a parry, your next sword hit within 3 seconds deals 42 extra damage."},
      {id:"dive",name:"Skybreaker",detail:"Plunge from at least your own height to send out a 30-damage shockwave."}
    ],[
      {id:"dawn",name:"Dawnfire",detail:"The last cut of Fury restores 30 health and all stamina."},
      {id:"eclipse",name:"Eclipse",detail:"The last cut of Fury deals 36 extra damage and clears nearby projectiles."}
    ]
  ];
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  // Old saves only existed at the start, halfway shrine, arena and exit.
  // Map these landmarks, including the old boss index, onto the new geometry.
  function restore(s){
    if(![1,2,3].includes(s?.version) || !Number.isInteger(s.zone) || !levels[s.zone] ||
      !Number.isFinite(s.x) || !Array.isArray(s.killed) || !Array.isArray(s.taken))return null;
    const z=s.zone,l=levels[z],old=s.version<3,bossId=l.foes.length-1,oldBoss=[7,9,6][z];
    const exit=z<2 && s.killed.includes(old?oldBoss:bossId);
    const arena=!exit && (s.bossRetry===true || old && s.x>=[2051,2211,1550][z]);
    const middle=arena || exit || s.x>=(old?[1060,1110,1480][z]:l.checkpoint);
    const x=exit?l.foes[bossId][1]:arena?l.antechamber:middle?l.checkpoint:z?65:70;
    const choices=runes.slice(0,z+Number(middle)).map((pair,i)=>
      pair.find(r=>r.id===s.runes?.[i])?.id || pair[0].id);
    const killed=s.killed.filter(i=>Number.isInteger(i)&&i>=0&&i<(old?oldBoss:bossId));
    if(exit)killed.push(bossId);
    return {version:3,zone:z,x,killed,taken:s.taken.filter(i=>Number.isInteger(i)||/^drop\d+$/.test(i)),
      coins:count(s.coins),totalKills:count(s.totalKills),energy:clamp(count(s.energy),0,100),bossRetry:arena,
      gold:count(s.gold)%wardCost,ward:s.ward===true,runes:choices,feats:Math.min(count(s.feats),levels.length*4)};
  }

  function load(g,x,s){
    const l=g.level;
    g.runes=new Set(s?.runes || (l.index ? g.runes : []));
    g.feats=s?.feats ?? (l.index ? g.feats : 0);
    g.sealIndex=x>=l.antechamber?l.seals.length:x>=l.checkpoint?2:0;
    g.trial=null;
    next(g);
  }
  function next(g){
    const def=g.level.seals[g.sealIndex];
    g.seal=def?{...def,achieved:false,damaged:false}:null;
  }
  function gold(g,n){
    const p=g.player;g.coins+=n;
    if(p.ward){g.addEnergy(2*n);return;}
    p.gold+=n;
    if(p.gold>=wardCost){
      p.gold-=wardCost;p.ward=true;
      g.burst(p.x,p.y-17,18,"gold");g.emit("sound","ward");
      g.notice("Gold ward · Blocks one hit",1.65);
    }
  }
  function feat(g,kind){
    if(g.seal?.feat===kind)g.seal.achieved=true;
  }
  function pulse(g,x,y,radius,damage,kind){
    g.echoes.push({kind:"pulse",x,y,radius,life:.27});
    for(const e of g.enemies){
      if(e.dead || Math.hypot(e.x-x,e.y-e.h*.5-y)>radius)continue;
      g.hitEnemy(e,{kind,index:3,spec:{damage,push:65},bonus:true,origin:x});
    }
  }
  function ring(g,a){
    const p=g.player,seal=g.seal;
    if(!seal?.bell)return;
    const [x,y]=seal.bell,dx=(x-p.x)*p.dir;
    const plunge=a.kind==="plunge";
    if(Math.abs(y-(p.y-16))>31 || (!plunge && dx< -13) || Math.abs(dx)>a.spec.reach+12)return;
    if(!p.grounded)feat(g,"airBell");
    seal.bell=null;
    g.emit("sound","bell");g.burst(x,y,26,"gold");g.shake=2.5;
    g.addEnergy(18);pulse(g,x,y,185,46,"bell");
    g.notice("Bell struck · +18 Fury",1.1);
  }
  function trial(g,dt){
    const s=g.seal,p=g.player;
    if(s?.trial && p.x>=s.trial){
      const start=s.trial;
      const duration=g.sealIndex===1?1.85:1.4;
      const safe=[start-72,start+68,start+208,start+348].filter(x=>x<s.gate && !g.level.pits.some(([a,b])=>x>a-30 && x<b+30));
      g.trial={left:start-185,right:s.gate,safe,
        time:duration,duration,hit:false};
      s.trial=null;g.emit("sound","omen");
    }
    const t=g.trial;
    if(!t)return;
    t.time-=dt;
    if(t.time<=0 && !t.hit){
      t.hit=true;g.emit("sound","crownfall");
      if(t.safe.some(x=>Math.abs(p.x-x)<=30)){
        feat(g,"lane");g.burst(p.x,p.y-12,16,"fury");g.addEnergy(15);
      }else if(p.x>=t.left && p.x<=t.right)g.hurt(16,0,false,null,false);
    }
    if(t.time<-.24)g.trial=null;
  }
  function step(g,dt){
    const p=g.player,l=g.level,s=g.seal;
    trial(g,dt);
    if(g.mode!=="play")return;
    if(s && !s.bell && !g.trial && !s.trial && s.ids.every(id=>g.killed.has(id))){
      const success=s.achieved || s.feat==="clean" && !s.damaged;
      g.burst(s.gate,l.ground-42,30,"gold",1.4);
      g.emit("sound","seal");g.addEnergy(10);
      g.sealIndex++;next(g);
      if(success){g.feats++;gold(g,3);}
      g.notice(success?"Seal broken · Feat +3 gold":"Seal broken · +10 Fury",1.3);
    }
    if(!g.checkpointLit && g.sealIndex>=2 && p.x>=l.checkpoint-12){
      g.checkpointLit=true;g.restAt=l.checkpoint;
      // Entering by dash, jump or slide should leave the same safe rest point.
      Object.assign(p,{x:l.checkpoint,safeX:l.checkpoint,y:l.ground,vx:0,vy:0,grounded:true,
        hp:100,stamina:100,invuln:1,attack:null,parry:0,roll:0,dash:0,hurt:0,chain:0,combo:0});
      g.projectiles=[];g.clearInput();g.burst(p.x,p.y-18,20,"gold");
      g.emit("sound","checkpoint");g.mode="forge";g.emit("mode","forge");
    }
  }
  function choose(g,id){
    if(g.mode!=="forge")return;
    const rune=runes[g.level.index].find(r=>r.id===id);
    if(!rune)return;
    g.runes.add(id);g.save(g.level.checkpoint);
    g.mode="play";g.emit("mode","play");g.emit("sound","rune");
    g.notice(rune.name+" · Shrine kindled",1.6);
  }
  HK.Road={load,restore,step,gold,ring,feat,pulse,choose,runes,wardCost};
})();
