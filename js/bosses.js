"use strict";
(() => {
  const {clamp,approach,kinds}=HK;
  const encounters={
    guardian:{name:"The Forest Guardian",phases:["Ancient roots","The wild awakens"],color:"#b6d588",
      sequences:[["slam","sweep","roots","rush"],["rush sweep","roots","slam roots","sweep rush"]]},
    executioner:{name:"The Fallen Executioner",phases:["Iron sentence","Broken armour"],color:"#e5ab7c",
      sequences:[["overhead","spin","rush","vault","feint cleave"],["feint rush","spin cleave","vault","overhead spin"]]},
    king:{name:"The Hollow King",phases:["The Fallen Monarch","The Corruption","The Last King"],color:"#edcf8e",
      sequences:[["cut thrust","guard","delayed","thrust cut"],["blink mirrors","bolts vault","blink cut","mirrors thrust"],
        ["judgment","blink cut thrust","mirrors","vault bolts","delayed cleave"]]}
  };
  // Timings include a commitment cue and an opening after every attack.
  const moves={
    sweep:  {tell:.64,active:.22,rest:.60,reach:85,damage:16},
    slam:   {tell:.87,active:.20,rest:1.02,reach:53,damage:20},
    roots:  {tell:.48,active:.18,rest:.70,reach:0,damage:15},
    rush:   {tell:.65,active:.57,rest:.69,reach:38,damage:17},
    overhead:{tell:.93,active:.20,rest:.91,reach:59,damage:22},
    spin:   {tell:.66,active:.85,rest:.80,reach:73,damage:17},
    vault:  {tell:.63,active:.76,rest:.86,reach:52,damage:21},
    feint:  {tell:.30,active:.19,rest:.12,reach:0,damage:0},
    cleave: {tell:.52,active:.20,rest:.64,reach:74,damage:18},
    cut:    {tell:.42,active:.17,rest:.48,reach:57,damage:13},
    thrust: {tell:.52,active:.33,rest:.56,reach:49,damage:15},
    delayed:{tell:.91,active:.23,rest:.74,reach:79,damage:20},
    guard:  {tell:.48,active:.51,rest:.50,reach:0,damage:0},
    riposte:{tell:.37,active:.24,rest:.72,reach:67,damage:18},
    blink:  {tell:.54,active:.12,rest:.09,reach:0,damage:0},
    bolts:  {tell:.68,active:.24,rest:.65,reach:0,damage:13},
    mirrors:{tell:.50,active:.27,rest:.82,reach:0,damage:14},
    judgment:{tell:1.40,active:.27,rest:1.06,reach:0,damage:26}
  };
  const unguardable=new Set(["slam","roots","vault","judgment"]);
  const longRange=new Set(["rush","vault","roots","blink","bolts","mirrors","judgment"]);
  const names={sweep:"Bough sweep",slam:"Earthshatter",roots:"Briar snare",rush:"Charge",overhead:"The falling axe",spin:"Iron wheel",vault:"Leaping strike",feint:"False edge",cleave:"Cleaving blow",cut:"Royal cut",thrust:"Lunge",delayed:"Held blade",guard:"Royal guard",riposte:"Riposte",blink:"Shadow step",bolts:"Dusk volley",mirrors:"Shade chorus",judgment:"Crownfall"};
  const isBoss=e=>!!encounters[e.type];
  function enter(g,retry=false){
    const b=g.boss;if(!b||b.dead||g.arena)return;
    g.arena=true;g.bossRetry=true;g.projectiles=[];g.hazards=[];
    g.player.invuln=Math.max(g.player.invuln,.7);
    g.player.x=Math.max(g.player.x,g.level.arenaLeft+7);
    if(retry){g.player.x=g.level.arenaLeft+54;b.x=Math.min(b.home,g.player.x+195);}
    for(const e of g.enemies)if(e!==b && !e.dead){
      e.x=e.home;e.y=e.homeY;e.vx=e.vy=0;e.state="idle";e.cool=.5;
    }
    b.engaged=true;b.dir=-1;b.sequence=[];b.pattern=0;b.actionCount=0;b.vx=0;
    g.state(b,"entrance",retry?.24:.98);
    g.notice(encounters[b.type].name,retry?.8:1.6);g.emit("sound","entrance",b.type);
    g.burst(b.x,b.y-7,20,b.type==="guardian"?"moss":"metal",1);
  }
  function begin(g,b,move){
    const p=g.player,d=moves[move];
    b.dir=p.x>=b.x?1:-1;b.move=move;b.actionCount++;b.vx=0;
    b.target=clamp(p.x+clamp(p.vx*.12,-20,20),g.level.arenaLeft+20,g.level.length-26);
    b.origin=b.x;b.goal=clamp(b.target-b.dir*52,g.level.arenaLeft+20,g.level.length-26);
    b.safe=[];
    if(move==="blink")b.goal=clamp(p.x+b.dir*61,g.level.arenaLeft+20,g.level.length-26);
    if(move==="judgment"){
      const start=g.level.arenaLeft+30,end=g.level.length-25;
      for(let x=start+((b.actionCount%2)*45);x<end;x+=139)b.safe.push(x);
      if(end-b.safe.at(-1)>80)b.safe.push(end-7);
    }
    if(move==="guard")b.countered=false;
    const speed=b.phase>1?.88:1;
    g.state(b,"wind",d.tell*speed);
    g.emit("sound",unguardable.has(move)?"omen":"windup",b.type);
  }
  function choose(g,b){
    const table=encounters[b.type].sequences[b.phase-1];
    if(!b.sequence.length){b.sequence=table[b.pattern++%table.length].split(" ");}
    const next=b.sequence[0],distance=Math.abs(g.player.x-b.x);
    if(distance>moves[next].reach+32 && !longRange.has(next) && next!=="guard" && next!=="feint"){
      // When the player disengages, use a telegraphed gap closer.
      if(distance>210 && b.pursuit>.65){begin(g,b,b.type==="king"&&b.phase>1?"blink":"rush");b.pursuit=0;return;}
      b.dir=Math.sign(g.player.x-b.x)||b.dir;return;
    }
    b.sequence.shift();begin(g,b,next);b.pursuit=0;
  }
  function addHazard(g,kind,x,delay,width,damage,source){
    g.hazards.push({kind,x,y:g.level.ground,delay,width,damage,source,age:0,active:kind==="root"?.29:.21,hit:false,dir:x<g.player.x?1:-1});
  }
  function waves(g,b){
    for(const dir of [-1,1])g.projectiles.push({x:b.x+dir*11,y:b.y-5,vx:dir*167,vy:0,life:2.1,kind:"wave",damage:14,source:b});
    g.burst(b.x,b.y,24,b.type==="guardian"?"moss":"dust",1.3);g.shake=3.3;g.emit("sound","slam");
  }
  function release(g,b){
    const d=moves[b.move],p=g.player;
    g.state(b,"strike",d.active);b.vx=0;
    switch(b.move){
      case "roots":
        for(const [offset,delay] of [[0,.57],[-55,.78],[55,.91]])addHazard(g,"root",b.target+offset,delay,14,d.damage,b);
        break;
      case "mirrors":
        for(const side of [-1,1])addHazard(g,"clone",clamp(b.target+side*57,g.level.arenaLeft+20,g.level.length-20),.73+(side+1)*.12,47,d.damage,b);
        break;
      case "bolts":{
        const angle=Math.atan2(p.y-19-(b.y-38),p.x-b.x);
        for(const offset of [-.22,0,.22]){
          const a=angle+offset;g.projectiles.push({x:b.x,y:b.y-38,vx:Math.cos(a)*153,vy:Math.sin(a)*153,life:3.3,kind:"shade",damage:d.damage,source:b});
        }g.emit("sound","shadow");break;
      }
      case "blink":g.burst(b.x,b.y-27,19,"shade");b.x=b.goal;b.dir=Math.sign(p.x-b.x)||1;g.burst(b.x,b.y-27,19,"shade");g.emit("sound","shadow");break;
      case "slam":waves(g,b);break;
      case "vault":b.origin=b.x;b.goal=b.target;g.emit("sound","jump");break;
      case "judgment":g.emit("sound","crownfall");g.shake=3;break;
      case "rush":b.vx=b.dir*(b.phase>1?343:292);g.emit("sound","heavy");break;
      case "thrust":case "riposte":b.vx=b.dir*233;g.emit("sound","swing");break;
      case "spin":b.vx=b.dir*99;g.emit("sound","heavy");break;
      case "guard":case "feint":break;
      default:b.vx=b.dir*64;g.emit("sound",d.damage>=18?"heavy":"swing");
    }
  }
  function strike(g,b,dt){
    const d=moves[b.move],p=g.player,frac=1-clamp(b.timer/b.duration,0,1);
    if(b.move==="vault"){
      b.x=b.origin+(b.goal-b.origin)*frac;b.y=g.level.ground-Math.sin(frac*Math.PI)*88;
      if(b.timer<=0){b.y=g.level.ground;waves(g,b);}
    }else{b.x+=b.vx*dt;if(b.move!=="rush" && b.move!=="spin")b.vx=approach(b.vx,0,470*dt);}
    const delta=p.x-b.x;
    const close=Math.abs(delta)<d.reach+p.w*.5,vertical=p.y>b.y-b.h*.9 && p.y-p.h<b.y+3;
    const front=delta*b.dir>=-13 || ["slam","spin","vault"].includes(b.move);
    let impact=d.reach>0 && close && front && vertical && (b.move!=="vault"||frac>.89);
    if(b.move==="judgment")impact=!b.safe.some(x=>Math.abs(p.x-x)<=30);
    if(impact && !b.didHit){
      b.didHit=true;g.hurt(d.damage,Math.sign(delta)||b.dir,false,b,!unguardable.has(b.move));
    }
    if(b.state!=="strike")return;
    if(b.timer<=0){
      b.vx=0;
      g.state(b,"recover",b.sequence.length?.14:d.rest*(b.phase>1?.88:1));
    }
  }
  function tick(g,b,dt){
    if(!g.arena || !b.engaged)return;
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
    b.phase=next;b.pattern=0;b.sequence=[];b.vx=0;b.vy=0;b.y=g.level.ground;b.safe=[];
    g.projectiles=[];g.hazards=[];g.state(b,"roar",next===3?1.04:.75);
    g.burst(b.x,b.y-b.h/2,30,b.type==="executioner"?"metal":b.type==="guardian"?"moss":"shade",1.5);
    g.notice(encounters[b.type].phases[next-1],1.65);g.emit("sound","transform",next);g.shake=2.2;
  }
  function hazards(g,dt){
    const p=g.player;
    g.hazards=g.hazards.filter(h=>{
      h.age+=dt;
      if(h.age>=h.delay && !h.hit){
        const height=h.kind==="root"?46:59;
        if(Math.abs(p.x-h.x)<h.width+p.w*.42 && p.y>h.y-height && p.y-p.h<h.y+4){
          h.hit=true;g.hurt(h.damage,Math.sign(p.x-h.x)||1,false,h.source,h.kind==="clone");
        }
      }
      return h.age<h.delay+h.active;
    });
  }
  HK.Boss={encounters,moves,names,isBoss,enter,tick,phase,hazards,unguardable,begin};
})();
