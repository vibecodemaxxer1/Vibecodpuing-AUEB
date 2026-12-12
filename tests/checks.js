"use strict";
(() => {
  const results=[],dt=1/60;
  function check(name,run){try {const result=run();results.push({name,pass:true,detail:result||""});}catch(e){results.push({name,pass:false,detail:e.message});}}
  function assert(expr,why){if(!expr)throw new Error(why);}
  function fresh(){const g=new HK.Game();g.start();return g;}
  function frames(g,n){for(let i=0;i<n;i++)g.step(dt);}
  function tap(g,key){g.release(key);g.press(key);g.release(key);}
  // Place isolated movement and item fixtures past the forest patrols.
  // The full campaign below has to fight through every seal using controls.
  function clearPatrol(g){
    const index=g.sealIndex;
    for(const id of g.seal.ids){g.enemies[id].dead=true;g.killed.add(id);}
    frames(g,1);assert(g.sealIndex===index+1,"patrol did not open the road");
  }
  function enemyFixture(type){
    const g=fresh(),e=g.enemies.find(v=>v.type===type);
    g.enemies=[e];g.player.x=155;e.x=e.home=179;e.y=e.homeY=250;e.cool=8;
    return [g,e];
  }
  check("Acceleration, jump height, landing and buffered jump",()=>{
    const g=fresh(),p=g.player;
    g.press("KeyD");frames(g,1);assert(p.vx>0 && p.vx<157,"movement should accelerate");
    frames(g,15);assert(p.vx===157,"running speed");g.release("KeyD");frames(g,15);
    g.press("Space");frames(g,22);assert(p.y<194 && !p.grounded,"jump should clear a normal ledge");
    g.release("Space");frames(g,40);assert(p.grounded && p.y===250,"ground collision");
    p.y=247;p.vy=160;p.grounded=false;p.coyote=0;
    g.press("Space");frames(g,4);assert(p.vy<0 && p.y<248,"jump pressed before landing should fire on landing");
  });
  check("Double jump, third-jump limit, one-way platforms and pit recovery",()=>{
    const g=fresh(),p=g.player;p.x=250;
    g.press("Space");frames(g,30);g.release("Space");g.press("Space");frames(g,1);assert(p.vy<0 && !p.airJump,"second jump must lift the player");
    g.release("Space");g.press("Space");frames(g,1);assert(p.vy>-160,"third jump must not fire");
    frames(g,56);assert(p.y===209 && p.grounded,"must land on the upper surface");
    clearPatrol(g);p.x=673;p.y=248;p.vy=70;p.grounded=false;p.safeX=576;
    frames(g,65);assert(p.hp===78 && p.x===576 && p.grounded,"pit must return player to safe ground");
  });
  check("Three-hit combo, one damage event per swing and heavy recovery",()=>{
    const [g,e]=enemyFixture("knight");e.dir=1;e.hp=e.max=300;
    let strikes=0;g.events.sound=n=>{if(n==="hit"||n==="block")strikes++;};
    tap(g,"KeyJ");assert(g.player.attack.index===0,"first cut");
    frames(g,9);tap(g,"KeyJ");frames(g,13);assert(g.player.attack?.index===1,"second cut was not buffered");
    tap(g,"KeyJ");frames(g,22);assert(g.player.attack?.index===2,"finisher was not buffered");
    frames(g,43);assert(strikes>0 && strikes<=3,"repeated damage in a single active window");
    e.x=g.player.x+23;e.y=250;e.cool=5;g.player.stamina=100;
    const hp=e.hp;tap(g,"KeyK");frames(g,13);assert(e.hp===hp,"heavy attack must telegraph before damage");
    frames(g,14);assert(e.hp===hp-53 && g.player.attack,"heavy damage and longer recovery");
  });
  check("Dodge invulnerability, stamina cost and directional sword reach",()=>{
    const [g,e]=enemyFixture("skeleton");g.player.invuln=0;
    tap(g,"ShiftLeft");g.hurt(20,1);assert(g.player.hp===100 && g.player.stamina===77,"dodge should protect the player and cost stamina");
    frames(g,27);g.hurt(20,1);assert(g.player.hp===80,"dodge invulnerability must expire");
    frames(g,70);g.player.dir=-1;e.x=g.player.x+30;e.cool=5;
    tap(g,"KeyJ");frames(g,20);assert(e.hp===e.max,"melee should not damage a foe behind the player");
    g.player.stamina=5;g.player.rollCool=0;tap(g,"ShiftLeft");assert(g.player.roll===0,"insufficient stamina should block a roll");
  });
  check("Archer anticipation, projectile impact and knight guard",()=>{
    const [g,e]=enemyFixture("archer");e.x=285;e.cool=0;g.player.invuln=0;frames(g,1);
    assert(e.state==="wind" && !g.projectiles.length,"bow draw must be visible before firing");frames(g,49);
    assert(g.projectiles.length===1,"archer should release an arrow");frames(g,45);assert(g.player.hp===88,"arrow should hit once");
    const [g2,k]=enemyFixture("knight");tap(g2,"KeyJ");frames(g2,15);
    assert(k.hp===k.max-11,"knight should resist a frontal light cut");
    tap(g2,"KeyK");frames(g2,30);
    assert(k.hp===k.max-64 && k.broken>0,"heavy strike must break the frontal shield");
    frames(g2,110);assert(k.broken===0,"guard break must expire");
  });
  check("Archers keep their original aim when the player jumps during a draw",()=>{
    const [g,e]=enemyFixture("archer"),p=g.player;
    e.x=285;e.cool=0;frames(g,1);
    const aim={...e.aim};
    frames(g,28);g.press("Space");frames(g,21);
    const shot=g.projectiles[0];
    assert(shot && p.y<200,"expected a jump before the shot");
    const miss=shot.y+(aim.x-shot.x)*shot.vy/shot.vx-aim.y;
    assert(Math.abs(miss)<.01,"archer changed aim after the tell");
  });
  check("Coins, healing, checkpoint persistence, pause and death restart",()=>{
    const g=fresh(),p=g.player;g.items=g.items.filter(i=>i.id===0 || i.type==="heal");p.x=251;p.y=209;frames(g,2);
    assert(g.coins===1,"coin pickup");frames(g,4);assert(g.coins===1,"duplicate pickup");
    clearPatrol(g);p.x=g.items.find(i=>i.type==="heal").x;p.y=250;p.hp=44;
    frames(g,1);assert(p.hp===86,"healing draught");
    clearPatrol(g);p.x=g.level.checkpoint;frames(g,1);
    assert(g.mode==="forge" && g.checkpointLit && p.hp===100,"checkpoint activation");
    HK.Road.choose(g,"gale");
    assert(g.mode==="play" && g.checkpoint.runes.includes("gale"),"rune choice must save the shrine");
    const checkpoint=JSON.parse(JSON.stringify(g.checkpoint));g.pause();const t=g.time;frames(g,15);assert(t===g.time,"pause must freeze simulation");
    g.resume();g.hurt(200,0,true);assert(g.mode==="dead","lethal damage");g.restart();
    assert(g.mode==="play"&&g.player.x===checkpoint.x&&g.coins===checkpoint.coins&&g.player.hp===100,"restart must restore checkpoint state");
    const restored=new HK.Game();restored.start(checkpoint);
    assert(restored.checkpointLit && restored.taken.has(0) && restored.runes.has("gale") && restored.sealIndex===2,"reload must preserve collected items and rune");
  });
  check("Gate wardens block progression until defeated",()=>{
    const road=fresh();road.press("KeyD");road.press("KeyR");frames(road,180);
    assert(road.player.x===road.seal.gate-13 && !road.arena && !road.checkpointLit,"sprinting bypassed a seal");
    road.press("Space");frames(road,10);tap(road,"ShiftLeft");frames(road,12);
    assert(road.player.x<road.seal.gate && !road.player.airDash,"air dash bypassed a seal");
    const g=arena(0);g.player.x=g.level.length-40;frames(g,30);
    assert(g.level.index===0,"living warden must guard the gate");
    g.enemies.at(-1).dead=true;frames(g,98);assert(g.level.index===1 && g.checkpoint.zone===1,"gate should advance to village and save");
  });
  function arena(zone){
    const g=fresh();g.load(zone,HK.levels[zone].arenaLeft+8);frames(g,1);
    assert(g.arena && g.boss.state==="entrance" && g.checkpoint.bossRetry,"entrance and pre-boss save");
    frames(g,65);return g;
  }
  check("Coyote jump, sprint, directional air dash and landing reset",()=>{
    const g=fresh(),p=g.player;
    tap(g,"KeyD");g.press("KeyD");frames(g,16);assert(p.vx>210,"double-tap sprint");
    g.release("KeyD");frames(g,11);assert(p.vx===0,"precise stop");
    g.press("KeyR");g.press("KeyA");frames(g,14);assert(p.vx<-200,"held sprint");g.release("KeyR");g.release("KeyA");
    clearPatrol(g);p.x=631;p.y=250;p.vx=157;g.press("KeyD");
    for(let i=0;i<10 && p.grounded;i++)frames(g,1);
    assert(!p.grounded,"failed to step off the cliff");
    g.press("Space");frames(g,1);assert(p.vy<-300 && p.airJump,"coyote jump must preserve the aerial jump");
    g.press("KeyW");tap(g,"ShiftLeft");frames(g,1);assert(p.dash && p.vx>200 && p.vy< -180 && !p.airDash,"diagonal dash");
    frames(g,14);const st=p.stamina;tap(g,"ShiftLeft");assert(!p.dash && p.stamina===st,"one dash per airtime");
    g.release("KeyD");g.release("KeyW");g.release("Space");frames(g,120);
    assert(p.grounded && p.airDash && p.airJump,"landing resets air resources");
  });
  check("Launch, jump cancel and aerial follow-up",()=>{
    const [g,e]=enemyFixture("skeleton");e.hp=e.max=200;const p=g.player;
    g.press("KeyS");tap(g,"KeyK");g.release("KeyS");frames(g,15);
    assert(p.attack.kind==="launch" && e.vy<0 && !e.grounded,"launcher lifts the enemy");
    g.press("Space");frames(g,3);assert(!p.grounded && !p.attack,"confirmed launch cancels into jump");
    const hp=e.hp;tap(g,"KeyJ");frames(g,11);assert(p.attack?.kind==="aerial" && e.hp<hp && p.streak>=2,"air juggle confirms a hit");
  });
  check("Sliding strike, airborne plunge and ground impact",()=>{
    const [g,e]=enemyFixture("skeleton");e.hp=e.max=220;const p=g.player,x=p.x;
    g.press("KeyS");tap(g,"KeyJ");frames(g,12);assert(p.attack?.kind==="slide" && p.x>x+15 && e.hp<220,"slide travels and cuts");
    const dive=fresh(),hero=dive.player;dive.press("Space");frames(dive,22);
    dive.press("KeyS");tap(dive,"KeyJ");frames(dive,6);assert(hero.attack?.kind==="plunge" && hero.vy>300,"dive commits downward");
    frames(dive,35);assert(hero.grounded && !hero.attack,"dive recovers after landing");
  });
  check("Timed parry, missed parry, chain reset and Fury energy",()=>{
    const [g,e]=enemyFixture("skeleton"),p=g.player;p.invuln=0;
    tap(g,"KeyF");g.hurt(14,1,false,e);assert(p.hp===100 && p.energy===18 && e.state==="stagger","successful parry");
    frames(g,45);tap(g,"KeyF");frames(g,12);g.hurt(14,1,false,e);assert(p.hp===86 && !p.streak,"late parry must fail and break chain");
    frames(g,62);e.x=p.x+150;const energy=p.energy;tap(g,"KeyJ");frames(g,26);assert(p.energy===energy,"air swing generated energy");
    p.energy=94;e.x=p.x+23;p.dir=1;tap(g,"KeyJ");frames(g,12);assert(p.energy===100,"successful sword hit fills the meter");
  });
  check("Hollow Fury consumption, slow motion, four cuts and boss damage cap",()=>{
    const g=arena(0),b=g.boss,p=g.player;b.x=p.x+37;b.state="recover";b.timer=5;
    tap(g,"KeyL");assert(!p.fury,"early Fury");p.energy=100;
    tap(g,"KeyL");assert(p.fury>0 && p.energy===0 && g.slow>0,"activation");
    const hp=b.hp;frames(g,82);assert(p.furyHits===4 && !p.fury && p.energy===0,"four cuts without self charging");
    assert(hp-b.hp===72 && b.hp>0,"three 12-damage cuts and a 36-damage finisher");
  });
  for(const [zone,type] of ["guardian","executioner","king"].entries()){
    check(HK.Boss.encounters[type].name+" patterns, phase changes and direct retry",()=>{
      const g=arena(zone),b=g.boss,p=g.player,def=HK.Boss.encounters[type];
      const seen=new Set(),effects=new Set();p.invuln=1000;
      for(let phase=1;phase<=def.phases.length;phase++){
        if(phase>1){
          b.hp=b.max*(phase===3?.31:type==="king"?.66:.49);HK.Boss.phase(g,b);
          assert(b.phase===phase && b.state==="roar","phase transformation");frames(g,70);
        }
        const needed=new Set(def.sequences[phase-1].join(" ").split(" ")),observed=new Set();
        for(let i=0;i<60*66;i++){
          if(b.state==="idle")p.x=HK.clamp(b.x-34,g.level.arenaLeft+10,g.level.length-20);
          g.step(dt);
          if(b.state==="wind"){observed.add(b.move);seen.add(b.move);}
          for(const effect of [...g.projectiles,...g.hazards])effects.add(effect.kind);
          if([...needed].every(m=>observed.has(m)) && i>60*18)break;
        }
        assert([...needed].every(m=>observed.has(m)),"missing phase "+phase+" tell: "+[...needed].filter(m=>!observed.has(m)).join(", "));
      }
      if(type==="guardian")assert(effects.has("wave") && effects.has("root"),"shockwaves and roots");
      if(type==="king")assert(effects.has("shade") && effects.has("clone"),"shadow bolts and clones");
      g.hurt(999,0,true);g.restart();assert(g.arena && g.boss.phase===1 && g.boss.hp===g.boss.max && g.player.hp===100 && g.boss.duration<.3,"instant retry");
      return seen.size+" distinct telegraphed moves";
    });
  }
  check("Crownfall safe lanes, root warnings and royal counter",()=>{
    const g=arena(2),b=g.boss,p=g.player;
    b.phase=3;p.invuln=0;HK.Boss.begin(g,b,"judgment");const lane=b.safe[1];
    p.x=lane;frames(g,95);assert(p.hp===100,"safe lane protection");
    HK.Boss.begin(g,b,"judgment");p.x=b.safe[1]+65;frames(g,95);assert(p.hp<100,"unsafe lane impact");
    b.phase=1;HK.Boss.begin(g,b,"guard");frames(g,32);
    const hp=b.hp;g.hitEnemy(b,{kind:"ground",index:0,spec:{damage:22,push:1}});
    assert(b.hp===hp && b.move==="riposte" && b.state==="wind","counter includes a fresh tell");
    const g2=arena(0);g2.player.invuln=0;g2.player.x=g2.boss.x-40;HK.Boss.begin(g2,g2.boss,"roots");
    frames(g2,31);assert(g2.hazards.length===3 && g2.player.hp===100,"root warnings precede damage");
    frames(g2,37);assert(g2.player.hp<100,"standing in a root warning causes damage");
  });
  function campaign(route,restoreEverySave=false){
    const g=fresh(),visited=new Set(),checkpoints=new Set();
    let low=100,phase3=false,ticks=0,seals=0,bells=0,bosses=0,latest=null,restores=0;
    g.events.sound=name=>{
      if(name==="seal"){
        assert(!g.seal.bell && g.seal.ids.every(id=>g.killed.has(id)),"gate opened before its objective");
        seals++;
      }
      if(name==="bell")bells++;
      if(name==="triumph")bosses++;
    };
    for(;ticks<120*240 && ["play","forge"].includes(g.mode);ticks++){
      if(restoreEverySave && latest!==g.checkpoint){
        const save=JSON.parse(JSON.stringify(g.checkpoint));
        g.start(save);latest=g.checkpoint;restores++;
        assert(save.totalKills===g.totalKills && save.feats===g.feats && save.runes.join()===[...g.runes].join() &&
          save.ward===g.player.ward && save.energy===g.player.energy && save.gold===g.player.gold,"checkpoint lost build or resources");
      }
      const p=g.player,z=g.level.index,b=g.boss,s=g.seal;
      visited.add(z);
      if(s)assert(p.x<s.gate,"passed a closed seal");
      if(g.arena)assert(g.sealIndex===4 && seals===(z+1)*4,"arena entered without all seals");
      if(g.mode==="forge"){
        HK.Road.choose(g,route[z]);
        assert(g.checkpoint.runes[z]===route[z],"rune choice was not saved");
        checkpoints.add(z);
      }
      if(b.type==="king" && b.phase===3)phase3=true;
      // Follow the marked keepers, then climb to the bell if one remains.
      const foe=g.arena && !b.dead?b:s?.ids.map(id=>g.enemies[id]).find(e=>!e.dead);
      const bell=!foe && s?.bell;
      const dx=(foe?.x??bell?.[0]??g.level.length)-p.x;
      const dy=p.y-(foe?.y??(bell?bell[1]+16:p.y));
      const overhead=dy>37,below=foe && dy<2-foe.h;
      let dir=Math.abs(dx)<32 && p.dir===Math.sign(dx)?0:Math.sign(dx);
      if(below && !g.arena)dir=1;
      // Both the sun courts and Crownfall use the same lane cues.
      const lanes=b.state==="wind" && b.move==="judgment"?b.safe:g.trial?.safe;
      if(lanes){
        const lane=lanes.reduce((a,x)=>Math.abs(x-p.x)<Math.abs(a-p.x)?x:a);
        dir=Math.abs(lane-p.x)<10?0:Math.sign(lane-p.x);
      }
      if(dir===1)g.press("KeyD");else g.release("KeyD");
      if(dir===-1)g.press("KeyA");else g.release("KeyA");
      const gap=g.level.pits.some(([a,r])=>p.x>a-30 && p.x<r && p.vx>65);
      const quake=g.arena && ((b.move==="slam" && b.state==="wind") || (b.move==="vault" && b.state==="strike")) && b.timer<.25;
      if(p.vy>=-10)g.release("Space");
      const climb=overhead && !g.arena && Math.abs(dx)<90 && (p.grounded || (p.airJump && p.vy>=-10));
      if((p.grounded && (gap || quake)) || climb)g.press("Space");
      if(foe?.state==="wind" && foe.timer<.105 && Math.abs(dx)<96 && (foe!==b || HK.Boss.isMeleeTell(b)))tap(g,"KeyF");
      if(foe===b && p.energy===100 && Math.abs(dx)<74 && !["roar","entrance"].includes(b.state))tap(g,"KeyL");
      if((foe||bell) && !overhead && !below && Math.abs(dx)<55 && !lanes && ticks%14===0)tap(g,"KeyJ");
      g.step(1/120);low=Math.min(low,p.hp);
    }
    assert(g.mode==="victory","Campaign ended in "+g.mode+" at "+g.level.name+", x="+Math.round(g.player.x)+", health="+g.player.hp);
    assert(visited.size===3 && checkpoints.size===3 && phase3,"campaign missed a realm, checkpoint or boss phase");
    assert(g.runes.size===3 && route.every(id=>g.runes.has(id)),"a rune was lost between realms");
    assert(seals===12 && bells===4 && bosses===3,"missed a seal, bell or boss");
    if(restoreEverySave)assert(restores===11,"unexpected checkpoint count "+restores);
    return route.join(" / ")+" · "+seals+" seals, "+bells+" bells, "+bosses+" bosses, "+g.totalKills+" foes, "+Math.round(ticks/120)+" simulated seconds. Minimum health "+low+"."+(restores?" Restores "+restores+".":"");
  }
  const paths=window.allRoutes?Array.from({length:8},(_,i)=>i):[0,7];
  for(const mask of paths){
    const route=HK.Road.runes.map((pair,i)=>pair[(mask>>i)&1].id);
    check("Complete campaign via controls at 120 Hz, rune path "+(mask+1),()=>campaign(route));
    if(window.allRoutes)check("Continue at every save, rune path "+(mask+1),()=>campaign(route,true));
  }
  check("Previous saves and upgraded encounter checkpoints",()=>{
    const old={version:1,zone:1,x:1110,coins:12,totalKills:5,killed:[0,1],taken:[0,1]};
    const g=new HK.Game();g.start(old);
    assert(g.level.index===1 && g.player.x===1110 && g.coins===12 && g.enemies[0].dead && g.player.energy===0,"version-one save failed");
    assert(g.sealIndex===2 && g.runes.size===2 && g.checkpoint.version===3,"missing migrated progress");
    g.start({...old,version:2,x:2211,bossRetry:true,energy:78});
    assert(g.arena && g.checkpoint.x===g.level.antechamber && !g.seal,"old arena landmark was not converted");
    const persisted=JSON.parse(JSON.stringify(g.checkpoint));const resumed=new HK.Game();resumed.start(persisted);
    assert(resumed.arena && resumed.player.energy===78 && resumed.coins===12 && resumed.boss.engaged,"boss save or energy lost");
  });
  check("Swept projectile collision, intervening platforms, parried arrows and waves",()=>{
    const [g,e]=enemyFixture("archer"),p=g.player;p.invuln=0;
    const arrow=(x,y,vx,vy,kind="arrow")=>({x,y,vx,vy,kind,damage:12,life:2,source:e});
    g.projectiles=[arrow(p.x-100,p.y-17,12000,0)];g.updateProjectiles(dt);
    assert(p.hp===88 && !g.projectiles.length,"fast arrow tunneled through player");
    p.invuln=0;p.hurt=0;p.x=250;
    g.projectiles=[arrow(250,193,0,3500)];g.updateProjectiles(dt);
    assert(p.hp===88 && !g.projectiles.length,"upper ledge must intercept falling bolt");
    tap(g,"KeyF");g.projectiles=[arrow(p.x-8,p.y-14,160,0)];g.updateProjectiles(dt);
    assert(p.hp===88 && p.energy===18,"projectile parry");
    p.invuln=0;p.parryCool=0;tap(g,"KeyF");g.projectiles=[arrow(p.x-5,p.y-4,120,0,"wave")];g.updateProjectiles(dt);
    assert(p.hp===76,"ground waves require evasion");
  });
  check("Equivalent motion and camera tracking at 30, 60 and 144 display frames per second",()=>{
    const states=[30,60,144].map(rate=>{
      const g=fresh();g.player.x=431;let acc=0;g.press("KeyD");
      for(let f=0;f<rate;f++){acc+=1/rate;while(acc+1e-10>=1/120){g.step(1/120);acc-=1/120;}}
      return [g.player.x,g.player.vx,g.camera];
    });
    assert(states.every(s=>s.every((v,i)=>Math.abs(v-states[0][i])<.001)),"different trajectories");
  });
  window.checkResults=results;
  document.getElementById("results").textContent=results.map(r=>(r.pass?"PASS":"FAIL")+"  "+r.name+(r.detail?"\n      "+r.detail:"")).join("\n\n");
})();
