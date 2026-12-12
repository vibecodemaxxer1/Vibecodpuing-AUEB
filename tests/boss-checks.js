"use strict";
(() => {
  const B=HK.Boss, dt=1/120;
  function assert(value,why){if(!value)throw new Error(why);}
  function check(name,run){
    const result={name,pass:true,detail:""};
    try {run();} catch(error){result.pass=false;result.detail=error.message;}
    window.checkResults.push(result);
    document.getElementById("results").textContent+="\n\n"+(result.pass?"PASS":"FAIL")+"  "+name+
      (result.detail?"\n      "+result.detail:"");
  }
  function fight(zone){
    const g=new HK.Game();
    g.start();g.load(zone,HK.levels[zone].arenaLeft+8);g.step(dt);
    assert(g.arena && g.boss.engaged,"Failed to enter arena");
    const b=g.boss,p=g.player;
    b.x=g.level.arenaLeft+330;p.x=b.x+27;p.invuln=0;
    return {g,b,p};
  }
  function until(done,step){
    for(let i=0;i<480 && !done();i++)step();
    assert(done(),"Timed out waiting for boss action");
  }
  check("Melee warnings cover both edges of each strike, including travel and walls",()=>{
    for(const [zone,type] of ["guardian","executioner","king"].entries()){
      const moves=new Set(B.encounters[type].sequences.flat().join(" ").split(" "));
      if(type==="king")moves.add("riposte");
      for(const move of moves){
        const d=B.moves[move];
        if(!d.reach || move==="vault")continue;
        for(const phase of [1,2])for(const dir of [-1,1])for(const wall of [true,false]){
          const {g,b,p}=fight(zone);
          if(wall)b.x=dir>0?g.level.length-62:g.level.arenaLeft+62;
          b.phase=phase;p.x=b.x+dir*27;
          B.begin(g,b,move);
          const mark=B.warning(b);
          const covered=x=>Math.abs(x-mark.x)<=mark.radius+.001;
          // Tick the boss alone to isolate its geometry from player knockback.
          until(()=>b.state==="recover" || b.state==="stagger",()=>{
            B.tick(g,b,dt);
            if(b.state!=="strike")return;
            assert(covered(b.x+dir*(d.reach+p.w/2)),move+" reaches beyond the warning");
            assert(covered(b.x-dir*(d.radial?d.reach+p.w/2:13)),move+" hits behind the warning");
          });
        }
      }
    }
  });
  check("Dodging a Guardian charge into a wall breaks the follow-up and opens its guard",()=>{
    for(const dodge of [true,false]){
      const {g,b,p}=fight(0),hp=p.hp;
      b.x=g.level.arenaLeft+100;p.x=b.x-55;
      if(dodge)b.sequence=["sweep"];
      B.begin(g,b,"rush");
      until(()=>b.state==="strike",()=>g.step(dt));
      if(dodge)g.press("ShiftLeft");
      until(()=>b.state!=="strike",()=>g.step(dt));
      if(dodge)assert(p.hp===hp && b.crashed && !b.sequence.length && B.exposed(b),"No wall stun");
      else assert(p.hp<hp && !b.crashed && !B.exposed(b),"Taking the charge should leave the boss braced");
    }
  });
  check("Executioner feint retreats and a vault only hits on landing",()=>{
    const {g,b,p}=fight(1),hp=p.hp;
    B.begin(g,b,"feint");until(()=>b.state==="recover",()=>g.step(dt));
    assert(b.x<b.origin && p.hp===hp,"False edge dealt damage or failed to retreat");
    B.begin(g,b,"vault");
    const mark=B.warning(b);
    until(()=>b.state==="recover",()=>{
      g.step(dt);
      if(b.y<g.level.ground)assert(p.hp===hp,"Vault hit in midair");
    });
    assert(p.hp<hp && b.x===mark.x && b.y===g.level.ground,"Vault missed its landing mark");
  });
  check("Parrying one shade dispels both",()=>{
    const {g,b,p}=fight(2),hp=p.hp;
    b.phase=2;B.begin(g,b,"mirrors");
    until(()=>g.hazards.length===2,()=>g.step(dt));
    const first=g.hazards[0];
    until(()=>first.delay-first.age<.07,()=>g.step(dt));
    g.press("KeyF");until(()=>first.age>=first.delay,()=>g.step(dt));
    assert(!g.hazards.length && p.hp===hp && B.exposed(b),"Shade parry failed to clear the attack");
  });
  check("Crownfall always leaves a reachable lane and pulses only once",()=>{
    const {g,b,p}=fight(2),hp=p.hp;
    b.phase=3;
    for(let x=g.level.arenaLeft+4;x<=g.level.length-18;x++){
      p.x=x;B.begin(g,b,"judgment");
      const nearest=Math.min(...b.safe.map(s=>Math.abs(x-s)));
      assert(nearest>30 && nearest<90,"Bad lane spacing at "+x);
    }
    p.x=b.safe[0];until(()=>b.state==="strike",()=>g.step(dt));g.step(dt);
    p.x+=65;until(()=>b.state==="recover",()=>g.step(dt));
    assert(p.hp===hp,"Afterglow damaged the player after a safe pulse");
  });
  check("Fury keeps its full damage through a phase threshold",()=>{
    function cast(acrossThreshold){
      const {g,b,p}=fight(0);
      const before=acrossThreshold?Math.floor(b.max/2)+1:b.max;
      b.hp=before;
      g.state(b,"recover",3);p.energy=100;g.press("KeyL");
      until(()=>!p.fury,()=>g.step(dt));
      assert(b.phase===(acrossThreshold?2:1),"Incorrect phase after Fury");
      return before-b.hp;
    }
    const damage=cast(false);
    assert(damage>0 && cast(true)===damage,"Phase immunity swallowed a cut");
  });
  check("A delayed bolt keeps its own death tip during the King's next move",()=>{
    const {g,b,p}=fight(2);
    p.x=b.x+155;p.hp=1;B.begin(g,b,"bolts");
    until(()=>g.projectiles.length>0,()=>g.step(dt));
    B.begin(g,b,"vault");
    until(()=>g.mode==="dead",()=>g.step(dt));
    assert(b.move==="vault" && g.lastHit==="bolts","Lost the original attack name");
    assert(!b.connected,"A prior move spoiled the current opening");
  });
  check("A connected ground wave keeps the Guardian braced",()=>{
    const {g,b,p}=fight(0);
    p.x=b.x+75;B.begin(g,b,"slam");
    until(()=>p.hp<100,()=>g.step(dt));
    assert(g.lastHit==="wave" && b.state==="recover" && !B.exposed(b),"Hit was treated as a miss");
  });
})();
