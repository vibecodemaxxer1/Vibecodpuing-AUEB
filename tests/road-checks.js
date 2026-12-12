"use strict";
(() => {
  const dt=1/120;
  function assert(value,why){if(!value)throw new Error(why);}
  function check(name,run){
    const result={name,pass:true,detail:""};
    try {run();} catch(error){result.pass=false;result.detail=error.message;}
    window.checkResults.push(result);
    document.getElementById("results").textContent+="\n\n"+(result.pass?"PASS":"FAIL")+"  "+name+
      (result.detail?"\n      "+result.detail:"");
  }
  function fresh(zone=0,x=70){
    const g=new HK.Game();g.start();
    if(zone || x!==70)g.load(zone,x);
    g.items=[];
    return g;
  }
  function frames(g,n){for(let i=0;i<n;i++)g.step(dt);}
  function tap(g,key){g.press(key);g.release(key);}
  function until(g,done,action){
    for(let i=0;i<600 && !done();i++)g.step(dt);
    assert(done(),"Timed out waiting for "+action);
  }
  // Keep the first scout alive long enough to compare complete attacks.
  function duel(rune,distance=24){
    const g=fresh(),p=g.player,e=g.enemies[0];
    tap(g,"KeyD"); // Leave the shrine before the opponent starts its windup.
    if(rune)g.runes.add(rune);
    e.x=e.home=p.x+distance;e.hp=e.max=300;e.cool=5;
    g.enemies=[e];p.invuln=0;
    return {g,p,e};
  }
  check("Gold ward preserves change, converts extra drops to Fury and blocks one hit",()=>{
    const g=fresh(),p=g.player;
    function collect(value){
      g.items.push({id:g.items.length,type:"coin",value,x:p.x,y:p.y-16});frames(g,1);
    }
    collect(5);collect(5);assert(!p.ward && p.gold===10,"Ward activated early");
    collect(5);assert(p.ward && p.gold===15-HK.Road.wardCost,"Lost change when ward formed");
    collect(3);assert(g.coins===18 && p.energy===6 && p.gold===3,"Protected pickup did not grant Fury");
    p.invuln=0;g.hurt(20,1);
    assert(!p.ward && p.hp===100 && !g.seal.damaged,"Blocked damage spoiled a clean fight");
    frames(g,90);g.hurt(20,1);
    assert(p.hp===80 && g.seal.damaged,"Ward blocked a second attack");
  });
  check("An aerial bell strike defeats the archer, awards the feat and releases the gate once",()=>{
    const g=fresh(0,HK.levels[0].checkpoint),p=g.player,seal=g.seal;
    const archer=g.enemies.find(e=>e.type==="archer");
    p.x=seal.bell[0]-43;
    tap(g,"KeyJ");frames(g,40);
    assert(g.seal===seal && !p.energy,"Grounded cut rang the elevated bell");
    g.press("Space");frames(g,30);tap(g,"KeyJ");
    until(g,()=>g.seal!==seal,"aerial strike");
    assert(!p.grounded && archer.dead,"Bell pulse did not defeat the nearby archer");
    assert(g.feats===1 && g.coins===3 && p.energy===28,"Incorrect bell, feat or seal reward");
    frames(g,60);assert(g.sealIndex===3 && g.feats===1 && p.energy===28,"Duplicate bell credit");
    assert(HK.levels[0].seals[2].bell,"Strike mutated shared level data");
  });
  check("Parrying the village lookout returns its arrow and completes the seal",()=>{
    const g=fresh(1,HK.levels[1].checkpoint),p=g.player,archer=g.enemies[g.seal.ids[0]];
    g.enemies=[archer];p.x=1320;p.y=216;
    until(g,()=>g.projectiles.some(b=>b.source===archer && b.x-p.x<28),"incoming arrow");
    tap(g,"KeyF");until(g,()=>g.projectiles.some(b=>b.friendly),"reflection");
    assert(!archer.dead && p.hp===100 && p.energy===18,"Reflection should travel before hitting");
    until(g,()=>archer.dead,"returned arrow impact");
    assert(!g.projectiles.length && g.sealIndex===3 && g.feats===1,"Return did not clear the lookout feat");
    assert(p.hp===100 && p.energy===28,"Reflected hit hurt the player or charged twice");
  });
  check("The castle trial telegraphs once, rewards shelter and punishes exposed ground",()=>{
    for(const shelter of [false,true]){
      const g=fresh(2),p=g.player;g.enemies=[];
      for(const id of g.seal.ids)g.killed.add(id);
      frames(g,1);
      const start=g.seal.trial,energy=p.energy;
      p.x=start-4;g.press("KeyD");until(g,()=>g.trial,"court warning");
      for(const x of g.trial.safe){
        assert(!g.level.pits.some(([a,b])=>x+30>a && x-30<b),"Safe lane overlaps a pit");
      }
      const lane=g.trial.safe.find(x=>x>p.x);
      if(shelter)until(g,()=>p.x>=lane-8,"reaching a lane");
      g.release("KeyD");assert(p.hp===100 && !g.trial.hit,"Trial struck before the warning ended");
      until(g,()=>g.trial.hit,"court pulse");
      assert(p.hp===(shelter?100:84) && g.seal.achieved===shelter,"Wrong trial outcome");
      assert(p.energy===energy+(shelter?15:0),"Wrong safe lane reward");
      frames(g,160);assert(!g.trial && p.hp===(shelter?100:84),"Warning retriggered in place");
    }
  });
  check("Defense buffers across attack commitment and expires on early taps",()=>{
    for(const [key,elapsed,action] of [["KeyF",27,"parry"],["ShiftLeft",46,"roll"]]){
      const g=fresh(),p=g.player;
      tap(g,"KeyK");frames(g,elapsed);tap(g,key);
      assert(p.attack && !p[action],"Defense skipped attack commitment");
      frames(g,12);assert(!p.attack && p[action]>0 && !p.buffer,"Lost buffered "+action);
    }
    const g=fresh();tap(g,"KeyK");tap(g,"ShiftLeft");frames(g,64);
    assert(!g.player.roll && !g.player.rollCool && !g.player.buffer,"Expired tap triggered a late roll");
  });
  check("Assist widens parry timing and reduces damage from a missed defense",()=>{
    for(const assist of [false,true]){
      const {g,p,e}=duel(null);g.assist=assist;e.cool=0;
      until(g,()=>e.state==="wind" && e.timer<.17,"early parry timing");
      tap(g,"KeyF");until(g,()=>p.hp<100 || p.energy>0,"incoming strike");
      assert(assist?p.hp===100 && p.energy===18:p.hp<100 && !p.energy,"Wrong parry window");
      frames(g,120);
      const hp=p.hp;g.hurt(20,1);
      assert(hp-p.hp===(assist?12:20),"Damage assist mismatch");
    }
  });
  check("Holding slash chains only when enabled and stops after release",()=>{
    for(const hold of [true,false]){
      const {g,p,e}=duel(null);g.holdAttack=hold;
      g.press("KeyJ");frames(g,95);g.release("KeyJ");frames(g,80);
      assert(!p.attack && !p.queue && e.max-e.hp===(hold?22+26+38:22),"Unexpected held slash sequence");
    }
  });
  check("Fury keeps its charge out of reach and never auto-casts on a late target",()=>{
    const {g,p,e}=duel(null,250);p.energy=100;
    tap(g,"KeyL");frames(g,30);e.x=p.x+60;frames(g,8);
    assert(!p.fury && p.energy===100 && !p.buffer,"Out-of-range Fury spent or retained a stale tap");
    tap(g,"KeyL");assert(p.fury>0 && !p.energy,"Second, in-range activation failed");
  });
  check("Echo Edge adds one pulse to a confirmed third cut without farming extra Fury",()=>{
    function combo(rune){
      const {g,p,e}=duel(rune);
      for(let i=0;i<3;i++){tap(g,"KeyJ");until(g,()=>!p.attack,"cut recovery");}
      assert(p.streak===3,"Combo lost contact or counted a free extra hit");
      return {damage:e.max-e.hp,energy:p.energy};
    }
    const plain=combo(null),echo=combo("echo");
    assert(echo.damage===plain.damage+22 && echo.energy===plain.energy,"Wrong echo damage or energy");
  });
  check("Gale Step hits each crossed foe once per roll or air dash",()=>{
    for(const airborne of [false,true]){
      const {g,p,e}=duel("gale",42);
      if(airborne){g.press("Space");frames(g,2);}
      tap(g,"ShiftLeft");frames(g,60);
      assert(p.x>e.x && e.max-e.hp===16 && p.energy===6,"Incorrect pass-through hit or reward");
    }
  });
  check("Reversal rewards only the next sword hit after a successful parry",()=>{
    const {g,p,e}=duel("return");e.cool=0;
    until(g,()=>e.state==="wind" && e.timer<.08,"scout windup");
    tap(g,"KeyF");until(g,()=>p.counter>0,"parry");
    tap(g,"KeyJ");until(g,()=>!p.attack,"counter cut");
    assert(e.max-e.hp===22+42 && !p.counter,"Counter bonus missed its first cut");
    const hp=e.hp;tap(g,"KeyJ");until(g,()=>!p.attack,"follow-up");
    assert(hp-e.hp===26,"Counter bonus persisted into a second hit");
  });
  check("Skybreaker strikes beyond sword reach only upon landing",()=>{
    const {g,p,e}=duel("dive",84);g.state(e,"recover",5);
    g.press("Space");frames(g,33);g.release("Space");tap(g,"KeyK");
    assert(p.attack?.kind==="plunge","Jump did not lead into a plunge");
    until(g,()=>p.grounded || e.hp<e.max,"landing");
    assert(p.grounded && e.max-e.hp===30,"Early, missing or double shockwave");
  });
  check("One plunge produces one landing, and short hops cannot trigger Skybreaker",()=>{
    for(const high of [true,false]){
      const {g,p,e}=duel("dive",84);g.state(e,"recover",5);
      let slams=0;g.events.sound=name=>{if(name==="slam")slams++;};
      g.press("Space");frames(g,high?32:2);g.release("Space");tap(g,"KeyK");
      until(g,()=>p.grounded,"plunge landing");
      for(let i=0;i<60;i++){tap(g,"Space");frames(g,2);}
      assert(slams===Number(high) && e.max-e.hp===(high?30:0),"Repeated or shallow impact");
      assert(!p.attack,"Landing kept the previous attack active");
    }
  });
  check("Pause clears buffered actions and sprint history, walking through a gate preserves direction",()=>{
    const g=fresh(),p=g.player;
    tap(g,"KeyD");g.press("KeyD");tap(g,"KeyK");tap(g,"KeyF");tap(g,"KeyJ");
    assert(p.sprint===1 && p.queue && p.buffer,"Failed to prepare queued input");
    g.pause();g.resume();g.press("KeyD");
    assert(!p.sprint && !p.queue && !p.buffer,"Stale actions after resume");
    g.load(0,g.level.length-90);g.boss.dead=true;
    g.press("KeyD");g.press("KeyR");frames(g,95);
    assert(g.level.index===1 && g.player.x>100 && g.player.vx===221,"Lost held sprint across gate");
    g.release("KeyD");frames(g,32);assert(g.player.vx===0,"Stuck movement after keyup");
  });
  check("Restored shrines stay quiet until the first input, including after a long absence",()=>{
    for(const l of HK.levels){
      for(const x of [65,l.checkpoint]){
        const g=new HK.Game();
        g.start({version:3,zone:l.index,x,killed:[],taken:[]});
        frames(g,120*22);
        assert(g.player.hp===100 && g.mode==="play" && !g.projectiles.length,"Unprovoked damage at a save");
        g.press("KeyD");frames(g,20);
        assert(g.restAt===null && g.player.x>x+5,"Start input did not release shelter");
      }
    }
  });
  check("Fury keeps its charge across a sealed barrier",()=>{
    const g=fresh(1),p=g.player;
    for(const e of g.enemies)if(e.home<g.seal.gate)e.dead=true;
    const foe=g.enemies.find(e=>e.home>g.seal.gate);
    foe.x=foe.home=g.seal.gate+12;
    p.x=g.seal.gate-13;p.energy=100;
    tap(g,"KeyL");frames(g,24);
    assert(p.energy===100 && !p.fury && foe.hp===foe.max,"Spent Fury through a seal");
  });
  check("Knocking a marked foe into a pit grants its drop and opens the road",()=>{
    const g=fresh(),p=g.player;
    g.enemies[0].dead=true;g.killed.add(0);frames(g,1);
    const goblin=g.enemies[1],guard=g.enemies[2];
    goblin.dead=true;g.killed.add(1);
    p.x=749;p.dir=-1;
    guard.x=guard.home=706;guard.dir=1;guard.cool=3;
    // Keep this target alive through the heavy, so the drop must come from the fall.
    guard.hp=guard.max=92;
    const energy=p.energy;
    tap(g,"KeyK");until(g,()=>guard.dead,"fall");
    assert(g.killed.has(guard.id) && g.totalKills===1 && g.sealIndex===2,"Missing gate credit");
    assert(p.energy===energy+10+12+10 && g.coins===3 && g.taken.has("drop2"),"Incorrect fall reward");
    frames(g,90);assert(g.coins===3 && g.totalKills===1,"Duplicate reward");
  });
  check("Dawnfire heals on the final cut while Eclipse adds damage and clears nearby arrows",()=>{
    function cast(rune){
      const {g,p,e}=duel(rune);
      p.energy=100;p.hp=42;p.stamina=16;p.regenDelay=2;
      g.projectiles=[90,220].map(d=>({source:e,x:p.x+d,y:p.y-54,vx:-10,vy:0,kind:"arrow",life:3,damage:12}));
      tap(g,"KeyL");until(g,()=>p.furyHits===3,"third Fury cut");
      assert(g.projectiles.length===2 && p.hp===42 && p.stamina===16,"Finisher effect fired early");
      until(g,()=>p.furyHits===4,"last Fury cut");
      if(rune==="dawn")assert(p.hp===72 && p.stamina===100 && g.projectiles.length===2,"Dawnfire did not restore resources");
      else assert(p.hp===42 && g.projectiles.length===1 && g.projectiles[0].x>p.x+155,"Wrong Eclipse radius");
      return e.max-e.hp;
    }
    assert(cast("eclipse")===cast("dawn")+36,"Eclipse damage was not a single 36-point bonus");
  });
  check("Death and Continue restore the castle build, ward, feats and arena together",()=>{
    const g=fresh(2,HK.levels[2].antechamber);
    g.runes=new Set(["gale","dive","eclipse"]);g.feats=7;
    HK.Road.gold(g,10);HK.Road.gold(g,5);g.addEnergy(89);frames(g,1);
    const save=JSON.parse(JSON.stringify(g.checkpoint));
    assert(save.version===3 && save.bossRetry,"Missing arena save");
    g.player.invuln=0;g.hurt(20,1);g.runes.clear();g.feats=0;g.hurt(200,1,true);
    assert(g.mode==="dead" && !g.player.ward,"Expected a spent ward and death");
    g.restart();
    const continued=new HK.Game();continued.start(save);
    for(const run of [g,continued]){
      assert(run.arena && !run.seal && run.player.hp===100 && run.boss.engaged,"Failed direct arena retry");
      assert(run.player.ward && run.player.gold===3 && run.coins===15 && run.feats===7,"Lost ward or feat progress");
      assert(run.player.energy===89 && [...run.runes].join()==="gale,dive,eclipse","Lost charge or rune choices");
    }
  });
})();
