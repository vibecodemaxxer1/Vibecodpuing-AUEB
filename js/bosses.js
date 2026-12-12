"use strict";
(() => {
  const {clamp,approach,kinds}=HK;
  const encounters={
    guardian:{name:"The Forest Guardian",phases:["Ancient roots","The wild awakens"],color:"#b6d588",
      sequences:[["slam","sweep","roots","rush"],["rush sweep","roots","slam roots","sweep rush"]]},
    executioner:{name:"The Fallen Executioner",phases:["Iron sentence","Broken armour"],color:"#e5ab7c",
      sequences:[["overhead","spin","vault","feint cleave","rush"],["feint rush","spin cleave","vault","feint overhead spin"]]},
    king:{name:"The Hollow King",phases:["The Fallen Monarch","The Corruption","The Last King"],color:"#edcf8e",
      sequences:[["cut thrust","guard","delayed","thrust cut"],["blink mirrors","bolts vault","blink cut","mirrors thrust"],
        ["judgment","blink cut thrust","mirrors","judgment","vault bolts","delayed cleave"]]}
  };
  // Travel is locked at the tell. The warning and strike use the same path,
  // including when the arena walls shorten a charge.
  const moves={
    sweep:  {tell:.64,active:.22,rest:.60,reach:85,damage:16},
    slam:   {tell:.87,active:.20,rest:1.02,reach:53,damage:20,radial:true},
    roots:  {tell:.48,active:.18,rest:.70,reach:0,damage:15},
    rush:   {tell:.68,active:.57,rest:.69,reach:38,damage:17,travel:167,lateTravel:196},
    overhead:{tell:.93,active:.20,rest:.91,reach:59,damage:22},
    spin:   {tell:.68,active:.78,rest:.80,reach:68,damage:17,travel:70,radial:true},
    vault:  {tell:.55,active:.71,rest:.86,reach:52,damage:21,radial:true},
    feint:  {tell:.34,active:.22,rest:.12,reach:0,damage:0,travel:-35},
    cleave: {tell:.55,active:.20,rest:.64,reach:74,damage:18,travel:14},
    cut:    {tell:.45,active:.17,rest:.51,reach:57,damage:13,travel:6},
    thrust: {tell:.52,active:.33,rest:.56,reach:49,damage:15,travel:56},
    delayed:{tell:.91,active:.23,rest:.74,reach:79,damage:20},
    guard:  {tell:.48,active:.51,rest:.50,reach:0,damage:0},
    riposte:{tell:.45,active:.24,rest:.72,reach:67,damage:18,travel:39},
    blink:  {tell:.54,active:.12,rest:.09,reach:0,damage:0},
    bolts:  {tell:.68,active:.24,rest:.65,reach:0,damage:13},
    mirrors:{tell:.50,active:.27,rest:.96,reach:0,damage:14},
    judgment:{tell:1.40,active:.27,rest:1.06,reach:0,damage:26}
  };
  const unguardable=new Set(["slam","roots","vault","judgment"]);
  const longRange=new Set(["rush","vault","roots","blink","bolts","mirrors","judgment"]);
  const indirectSounds={guard:"block",feint:"guard",blink:"shadow",bolts:"shadow",mirrors:"shadow"};
  const names={sweep:"Bough sweep",slam:"Earthshatter",roots:"Briar snare",rush:"Charge",overhead:"The falling axe",spin:"Iron wheel",vault:"Leaping strike",feint:"False edge",cleave:"Cleaving blow",cut:"Royal cut",thrust:"Lunge",delayed:"Held blade",guard:"Royal guard",riposte:"Riposte",blink:"Shadow step",bolts:"Dusk volley",mirrors:"Shade chorus",judgment:"Crownfall"};
  const isBoss=e=>!!encounters[e.type];
  // A missed swing leaves the boss overextended. Taking the hit still leaves
  // the player the same breathing room to get up, but no frontal damage bonus.
  const exposed=b=>b.state==="stagger" || (b.state==="recover" && b.duration>=.46 && !b.connected);
  const isMeleeTell=b=>b.state==="wind" && moves[b.move]?.reach>0 && !unguardable.has(b.move);
  const parryCue=b=>isMeleeTell(b) && b.timer<=.145;
  const tactics={
    slam:"Jump the wave",roots:"Leave the marks",rush:"Roll through",spin:"Parry or retreat",
    vault:"Jump before impact",feint:"Wait for the swing",guard:"Hold your strike",
    bolts:"Dodge or parry",mirrors:"Parry a shade",judgment:"Stand under an arrow"
  };
  function cue(b){
    if(exposed(b))return b.crashed?"Wall stun · Strike now":"Opening · Strike now";
    if(b.state==="recover" && b.duration>=.46 && b.connected)return "Braced · Evade to punish";
    if(b.state!=="wind" && !(b.state==="strike" && ["guard","feint","vault"].includes(b.move)))return "";
    const tip=b.move==="rush" && b.type==="guardian" && b.wall?"Dodge to stun":tactics[b.move];
    return names[b.move]+(tip?" · "+tip:"");
  }
  function warning(b){
    const d=moves[b.move];
    if(!d)return null;
    if(b.move==="roots")return {x:b.target,radius:20};
    if(b.move==="blink")return {x:b.goal,radius:20};
    if(b.move==="vault")return {x:b.target,radius:b.reach};
    if(!d.reach)return null;
    const near=b.origin-b.dir*(d.radial?b.reach:13),far=b.goal+b.dir*b.reach;
    return {x:(near+far)/2,radius:Math.abs(far-near)/2};
  }
  function enter(g,retry=false){
    const b=g.boss;if(!b||b.dead||g.arena)return;
    g.arena=true;g.bossRetry=true;g.projectiles=[];g.hazards=[];
    g.player.invuln=Math.max(g.player.invuln,.7);
    g.player.x=Math.max(g.player.x,g.level.arenaLeft+7);
    if(retry){g.player.x=g.level.arenaLeft+54;b.x=Math.min(b.home,g.player.x+195);}
    for(const e of g.enemies)if(e!==b && !e.dead){
      e.x=e.home;e.y=e.homeY;e.vx=e.vy=0;e.state="idle";e.cool=.5;
    }
    b.engaged=true;b.dir=-1;b.sequence=[];b.pattern=0;b.vx=0;
    g.state(b,"entrance",retry?.24:.98);
    g.notice(encounters[b.type].name,retry?.8:1.6);g.emit("sound","entrance",b.type);
    g.burst(b.x,b.y-7,20,b.type==="guardian"?"moss":"metal",1);
  }
  function begin(g,b,move){
    const p=g.player,d=moves[move];
    b.dir=p.x>=b.x?1:-1;b.move=move;b.vx=0;
    // Let a later impact close this move's opening without affecting the next one.
    b.moveId=(b.moveId||0)+1;
    b.target=clamp(p.x+clamp(p.vx*.12,-20,20),g.level.arenaLeft+20,g.level.length-26);
    b.travel=b.phase>1 && d.lateTravel ? d.lateTravel : d.travel||0;
    const goal=b.x+b.dir*b.travel;
    b.origin=b.x;b.goal=clamp(goal,g.level.arenaLeft+17,g.level.length-25);
    b.reach=d.reach+p.w*.5;b.wall=b.goal!==goal;b.crashed=false;b.connected=false;
    b.safe=[];
    if(move==="blink")b.goal=clamp(p.x+b.dir*61,g.level.arenaLeft+20,g.level.length-26);
    if(move==="vault")b.goal=b.target;
    if(move==="judgment"){
      // Start between two lanes. The nearest safe edge is 38 px away,
      // including when the player starts against an arena wall.
      const start=g.level.arenaLeft+30,end=g.level.length-30;
      let first=p.x-68;
      while(first>start+136)first-=136;
      if(first<start)first+=136;
      for(let x=first;x<=end;x+=136)b.safe.push(x);
    }
    const speed=b.phase>1?.91:1;
    g.state(b,"wind",d.tell*speed);
    g.emit("sound",indirectSounds[move] || (unguardable.has(move)?"omen":"windup"),b.type);
  }
  function choose(g,b){
    const table=encounters[b.type].sequences[b.phase-1];
    if(!b.sequence.length){b.sequence=table[b.pattern++%table.length].split(" ");}
    const next=b.sequence[0],distance=Math.abs(g.player.x-b.x);
    const reach=next==="feint"?90:moves[next].reach+Math.max(0,moves[next].travel||0)+5;
    if(distance>reach && !longRange.has(next) && next!=="guard"){
      if(distance>200 && b.pursuit>.55){
        const closer=b.type==="executioner"?"vault":b.type==="king"&&b.phase>1?"blink":"rush";
        begin(g,b,closer);b.pursuit=0;return;
      }
      b.dir=Math.sign(g.player.x-b.x)||b.dir;return;
    }
    b.sequence.shift();begin(g,b,next);b.pursuit=0;
  }
  function addHazard(g,kind,x,delay,width,damage,source){
    g.hazards.push({kind,x,y:g.level.ground,delay,width,damage,source,moveId:source.moveId,age:0,active:kind==="root"?.29:.21,hit:false,dir:x<g.player.x?1:-1});
  }
  function waves(g,b){
    for(const dir of [-1,1])g.projectiles.push({x:b.x+dir*11,y:b.y-5,vx:dir*167,vy:0,life:2.1,kind:"wave",damage:14,source:b,cause:"wave",moveId:b.moveId});
    g.burst(b.x,b.y,24,b.type==="guardian"?"moss":"dust",1.3);g.shake=3.3;g.emit("sound","slam");
  }
  function release(g,b){
    const d=moves[b.move],p=g.player;
    g.state(b,"strike",d.active);b.vx=0;
    switch(b.move){
      case "roots":
        for(const [offset,delay] of [[0,.57],[-55,.78],[55,.91]])addHazard(g,"root",b.target+offset,delay,20,d.damage,b);
        break;
      case "mirrors":{
        // One shade marks the player's position and one blocks the retreat.
        // Leave the path back towards the King open, even at an arena edge.
        addHazard(g,"clone",b.target,.73,42,d.damage,b);
        const other=b.target+b.dir*90;
        if(other>g.level.arenaLeft+12 && other<g.level.length-12)addHazard(g,"clone",other,1.02,42,d.damage,b);
        break;
      }
      case "bolts":{
        const angle=Math.atan2(p.y-19-(b.y-38),p.x-b.x);
        for(const offset of [-.22,0,.22]){
          const a=angle+offset;g.projectiles.push({x:b.x,y:b.y-38,vx:Math.cos(a)*153,vy:Math.sin(a)*153,life:3.3,kind:"shade",damage:d.damage,source:b,cause:"bolts",moveId:b.moveId});
        }g.emit("sound","shadow");break;
      }
      case "blink":g.burst(b.x,b.y-27,19,"shade");b.x=b.goal;b.dir=Math.sign(p.x-b.x)||1;g.burst(b.x,b.y-27,19,"shade");g.emit("sound","shadow");break;
      case "slam":waves(g,b);break;
      case "vault":g.emit("sound","jump");break;
      case "judgment":g.emit("sound","crownfall");g.shake=3;break;
      case "guard":case "feint":break;
      default:g.emit("sound",d.damage>=17?"heavy":"swing");
    }
  }
  function strike(g,b,dt){
    const d=moves[b.move],p=g.player,frac=1-clamp(b.timer/b.duration,0,1);
    if(b.travel){
      // Stop on contact with a wall, rather than slowing down in advance.
      const step=Math.min(Math.abs(b.goal-b.origin),Math.abs(b.travel)*frac);
      const x=b.origin+Math.sign(b.goal-b.origin)*step;
      b.vx=(x-b.x)/dt;b.x=x;
    }
    if(b.move==="vault"){
      b.x=b.origin+(b.goal-b.origin)*frac;b.y=g.level.ground-Math.sin(frac*Math.PI)*88;
      if(b.timer<=0){b.y=g.level.ground;waves(g,b);}
    }
    const delta=p.x-b.x;
    const quake=b.move==="slam" || b.move==="vault";
    const vertical=p.y>b.y-(quake?33:b.h*.9) && p.y-p.h<b.y+3;
    const front=delta*b.dir>=-13 || d.radial;
    let impact=d.reach>0 && Math.abs(delta)<b.reach && front && vertical && (b.move!=="vault"||b.timer<=0);
    // Crownfall is a single pulse. The strike animation is afterglow, so a
    // player who was safe at impact is free to move in and punish immediately.
    if(b.move==="judgment" && !b.didHit){
      impact=!b.safe.some(x=>Math.abs(p.x-x)<=30);
      if(!impact)b.didHit=true;
    }
    if(impact && !b.didHit){
      const hp=p.hp;
      b.didHit=true;g.hurt(d.damage,Math.sign(delta)||b.dir,false,b,!unguardable.has(b.move));
      if(p.hp<hp)b.connected=true;
    }
    if(b.state!=="strike")return;
    if(b.type==="guardian" && b.move==="rush" && b.wall && b.x===b.goal && !b.connected){
      b.vx=0;b.crashed=true;b.sequence=[];
      g.state(b,"stagger",1.20);g.burst(b.x,b.y-16,23,"moss",1.4);g.emit("sound","slam");g.shake=2.6;
      return;
    }
    if(b.timer<=0){
      b.vx=0;
      if(b.connected)b.dir=Math.sign(p.x-b.x)||b.dir;
      g.state(b,"recover",b.sequence.length?.14:d.rest*(b.phase>1?.92:1));
    }
  }
  function tick(g,b,dt){
    if(!g.arena || !b.engaged)return;
    if(b.pendingPhase && !g.player.fury)phase(g,b);
    // Also cover interruptions by a delayed projectile during a leap.
    if(b.move==="vault" && b.state!=="strike")b.y=g.level.ground;
    b.timer-=dt;b.flash=Math.max(0,b.flash-dt);
    if(b.state==="idle"){
      b.pursuit=(b.pursuit||0)+dt;choose(g,b);
      if(b.state==="idle"){
        b.vx=approach(b.vx,b.dir*kinds[b.type].speed*(b.phase>1?1.32:1),680*dt);b.x+=b.vx*dt;
      }
    }else if(b.state==="wind"){if(b.timer<=0)release(g,b);}
    else if(b.state==="strike")strike(g,b,dt);
    else if(b.timer<=0){b.state="idle";b.vx=0;}
    b.x=clamp(b.x,g.level.arenaLeft+17,g.level.length-25);b.stride+=Math.abs(b.vx)*dt*.13;
  }
  function phase(g,b){
    const fraction=b.hp/b.max;
    const next=b.type==="king"?(fraction<=.32?3:fraction<=.67?2:1):(fraction<=.5?2:1);
    if(next<=b.phase)return;
    // Do not eat the remaining cuts of an earned Fury with roar immunity.
    if(g.player.fury>0){b.pendingPhase=true;return;}
    b.pendingPhase=false;b.crashed=false;b.pursuit=0;
    b.phase=next;b.pattern=0;b.sequence=[];b.vx=0;b.vy=0;b.y=g.level.ground;b.safe=[];
    g.projectiles=[];g.hazards=[];g.state(b,"roar",next===3?1.04:.75);
    g.burst(b.x,b.y-b.h/2,30,b.type==="executioner"?"metal":b.type==="guardian"?"moss":"shade",1.5);
    g.notice(encounters[b.type].phases[next-1],1.65);g.emit("sound","transform",next);g.shake=2.2;
  }
  function hazards(g,dt){
    const p=g.player;
    let dispelled=false;
    for(const h of g.hazards){
      h.age+=dt;
      if(h.age>=h.delay && !h.hit && !(dispelled && h.kind==="clone")){
        const height=h.kind==="root"?46:59;
        if(Math.abs(p.x-h.x)<h.width && p.y>h.y-height && p.y-p.h<h.y+4){
          const shade=h.kind==="clone";
          if(shade && p.parry>0)dispelled=true;
          const hp=p.hp;
          h.hit=true;g.hurt(h.damage,Math.sign(p.x-h.x)||h.dir,false,h.source,shade,shade?"mirrors":"roots");
          if(p.hp<hp && h.source.moveId===h.moveId)h.source.connected=true;
        }
      }
    }
    g.hazards=g.hazards.filter(h=>h.age<h.delay+h.active && !(dispelled && h.kind==="clone"));
  }
  HK.Boss={encounters,moves,names,isBoss,enter,tick,phase,hazards,unguardable,begin,warning,exposed,cue,isMeleeTell,parryCue};
})();
