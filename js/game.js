"use strict";
(() => {
  const {W, H, clamp, approach, levels, kinds} = HK;
  const swings = [
    {wind:.085, active:.115, total:.295, reach:47, damage:22, push:101},
    {wind:.065, active:.135, total:.31, reach:53, damage:26, push:128},
    {wind:.115, active:.145, total:.425, reach:61, damage:38, push:192},
    {wind:.285, active:.165, total:.68, reach:65, damage:53, push:232}
  ];
  const techniques={
    aerial:{wind:.045,active:.15,total:.295,reach:54,damage:24,push:62},
    slide:{wind:.045,active:.21,total:.37,reach:48,damage:24,push:103},
    launch:{wind:.15,active:.16,total:.45,reach:47,damage:32,push:33},
    plunge:{wind:.06,active:.70,total:.84,reach:42,damage:37,push:115}
  };
  // Clip a moving point against both slabs. The returned fraction orders a
  // projectile's first contact with a hurtbox against its first terrain hit.
  function boxEntry(x,y,dx,dy,left,top,right,bottom){
    let enter=0,exit=1;
    for(const [pos,travel,lo,hi] of [[x,dx,left,right],[y,dy,top,bottom]]){
      if(Math.abs(travel)<.00001){if(pos<lo || pos>hi)return Infinity;continue;}
      const a=(lo-pos)/travel,b=(hi-pos)/travel;
      enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
      if(enter>exit)return Infinity;
    }
    return enter;
  }
  class Game {
    constructor(events={}) {
      this.events=events;
      this.mode="title";this.keys=new Set();this.time=0;this.particles=[];
      this.level=levels[0];this.camera=0;this.camY=0;this.shake=0;this.flash=0;
    }
    emit(name,...args) { this.events[name]?.(...args); }
    start(saved) {
      this.checkpoint=null;
      if (saved && [1,2].includes(saved.version) && levels[saved.zone] && Array.isArray(saved.killed) && Array.isArray(saved.taken)) {
        this.checkpoint=saved;this.restart();return;
      }
      this.coins=0;this.totalKills=0;
      this.load(0,70);
      this.save(70);
    }
    load(zone,x,saved=null) {
      this.level=levels[zone];this.killed=new Set(saved?.killed || []);this.taken=new Set(saved?.taken || []);
      const energy=saved?.energy ?? (zone>0?this.player?.energy:0) ?? 0;
      this.player={x,y:250,vx:0,vy:0,w:14,h:31,dir:1,hp:100,stamina:100,grounded:true,coyote:.1,
        jumpBuffer:0,attack:null,queue:null,combo:0,chain:0,roll:0,rollCool:0,invuln:.8,hurt:0,
        regenDelay:0,step:0,stride:0,safeX:x,groundY:250,airJump:true,airDash:true,dash:0,dashX:0,dashY:0,
        sprint:0,lastDir:0,lastTap:-1,parry:0,parryCool:0,energy:clamp(energy,0,100),fury:0,furyHits:0,
        streak:0,streakTime:0,lean:0,airPose:0,furyReadyAt:null};
      this.enemies=this.level.foes.map(([type,ex,ey],id)=>{
        const k=kinds[type];
        return {id,type,x:ex,y:ey||250,home:ex,homeY:ey||250,h:k.height,w:k.width,hp:k.hp,max:k.hp,
          vx:0,vy:0,dir:-1,state:"idle",timer:0,duration:1,cool:.45,flash:0,grounded:true,dead:this.killed.has(id),
          stride:id,phase:1,pattern:0,move:"swipe",didHit:false,engaged:false};
      });
      this.boss=this.enemies.at(-1);
      this.items=this.level.loot.map(([lx,ly,type],id)=>({id,x:lx,y:ly,type:type||"coin",value:1}));
      for (const e of this.enemies) if(e.dead && !HK.Boss.isBoss(e)) this.addDrop(e);
      this.projectiles=[];this.particles=[];this.freeze=0;this.shake=0;this.flash=0;
      this.arena=false;this.bossDead=0;this.bossRetry=!!saved?.bossRetry;this.hazards=[];this.slow=0;
      this.echoes=[];this.zoneDelay=.4;this.checkpointLit=x>=this.level.checkpoint;
      this.camera=clamp(x-W*.32,0,this.level.length-W);this.camY=0;
      this.keys.clear();this.mode="play";this.emit("mode","play");
      this.notice(this.level.name,2.4);
      if(this.bossRetry)HK.Boss.enter(this,true);
    }
    save(x) {
      this.checkpoint={version:2, zone:this.level.index,x,coins:this.coins,totalKills:this.totalKills,energy:this.player.energy,bossRetry:this.bossRetry,
        killed:[...this.killed],taken:[...this.taken]};
      this.emit("save",this.checkpoint);
    }
    restart() {
      if(!this.checkpoint) return this.start();
      const s=this.checkpoint;
      this.coins=s.coins;this.totalKills=s.totalKills;
      this.load(s.zone,s.x,s);
    }
    notice(message,seconds=1.8) {this.noticeTime=seconds;this.emit("notice",message);}
    pause() {
      if(this.mode!=="play")return;
      this.mode="pause";this.keys.clear();this.emit("mode","pause");
    }
    resume() {
      if(this.mode!=="pause")return;
      this.mode="play";this.keys.clear();this.emit("mode","play");
    }
    title() {this.mode="title";this.keys.clear();this.emit("mode","title");}
    press(key) {
      if(this.mode!=="play" || this.keys.has(key)) return;
      this.keys.add(key);
      const p=this.player;
      if(key==="Space" || key==="ArrowUp"){p.jumpBuffer=.16;p.jumpCut=false;}
      if(key==="KeyJ" || key==="Mouse0") this.queueAttack(false);
      if(key==="KeyK") this.queueAttack(true);
      if(key==="ShiftLeft" || key==="ShiftRight") this.dodge();
      if(key==="KeyF")this.parry();
      if(key==="KeyL")this.fury();
      const dir=["KeyA","ArrowLeft"].includes(key)?-1:["KeyD","ArrowRight"].includes(key)?1:0;
      if(dir){if(dir===p.lastDir && this.time-p.lastTap<.27)p.sprint=dir;p.lastDir=dir;p.lastTap=this.time;}
    }
    release(key) {
      this.keys.delete(key);
      if(this.player && !this.direction())this.player.sprint=0;
      if(this.mode==="play" && (key==="Space"||key==="ArrowUp")){
        this.player.jumpCut=true;if(this.player.vy < -155)this.player.vy=-155;
      }
    }
    spend(amount) {
      const p=this.player;if(p.stamina<amount)return false;
      p.stamina-=amount;p.regenDelay=.36;return true;
    }
    dodge() {
      const p=this.player;
      if(p.fury>0 || p.dash>0)return;
      if(!p.grounded){
        if(!p.airDash || p.hurt>.13 || !this.spend(17))return;
        const vertical=Number(this.down())-Number(this.keys.has("KeyW")||this.keys.has("ArrowUp"));
        const horizontal=this.direction() || (vertical?0:p.dir),length=Math.hypot(horizontal,vertical);
        p.airDash=false;p.dash=.175;p.dashX=horizontal/length;p.dashY=vertical/length;
        if(horizontal)p.dir=horizontal;p.attack=null;p.queue=null;p.invuln=Math.max(p.invuln,.14);
        this.emit("sound","dash");this.burst(p.x,p.y-13,9,"fury",.6);return;
      }
      if(p.rollCool>0 || p.hurt>.14 || (p.attack && p.attack.time<p.attack.spec.wind+p.attack.spec.active) || !this.spend(23))return;
      p.attack=null;p.queue=null;p.roll=.34;p.rollCool=.54;p.invuln=Math.max(.31,p.invuln);
      const dir=this.direction();if(dir)p.dir=dir;
      p.vx=p.dir*269;this.emit("sound","roll");this.burst(p.x,p.y-2,7,"dust",.8);
    }
    down(){return this.keys.has("KeyS")||this.keys.has("ArrowDown");}
    parry(){
      const p=this.player;
      if(p.parryCool || p.roll || p.dash || p.hurt || p.fury || (p.attack && p.attack.time<p.attack.spec.wind))return;
      p.parry=.145;p.parryCool=.48;p.attack=null;p.queue=null;
      if(this.direction())p.dir=this.direction();
      this.emit("sound","guard");
    }
    fury(){
      const p=this.player;
      if(p.energy<100 || p.fury || p.hurt>.12)return;
      p.energy=0;p.fury=.70;p.furyHits=0;p.attack=null;p.queue=null;p.roll=0;p.dash=0;p.parry=0;
      p.invuln=.73;this.slow=.27;this.freeze=.035;this.shake=2.2;
      this.burst(p.x,p.y-19,25,"fury",1.3);this.emit("sound","fury");
    }
    addEnergy(amount){
      const p=this.player,old=p.energy;p.energy=Math.min(100,p.energy+amount);
      if(old<100 && p.energy===100){
        p.furyReadyAt=this.time;
        this.emit("sound","ready");this.burst(p.x,p.y-17,16,"fury",.85);
      }
    }
    direction() {
      return Number(this.keys.has("KeyD")||this.keys.has("ArrowRight"))-Number(this.keys.has("KeyA")||this.keys.has("ArrowLeft"));
    }
    queueAttack(heavy) {
      const p=this.player;
      if(p.fury)return;
      if(p.attack || p.roll>.025 || p.hurt>0 || p.dash>.055){
        const ttl=p.attack ? p.attack.spec.total-p.attack.time+.12 : .26;
        p.queue={heavy,down:this.down(),ttl};return;
      }
      this.startAttack(heavy,this.down());
    }
    startAttack(heavy,down){
      const p=this.player;
      const index=heavy?3:(p.chain>0?p.combo:0);
      const kind=!p.grounded?(down||heavy?"plunge":"aerial"):down?(heavy?"launch":"slide"):"ground";
      const cost=kind==="launch"?16:kind==="slide"?12:kind==="ground" && heavy?27:0;
      if(cost && !this.spend(cost))return;
      const dir=this.direction();
      if(dir)p.dir=dir;
      p.dash=0;p.parry=0;p.roll=0;
      p.attack={kind,index,spec:techniques[kind]||swings[index],time:0,hits:new Set(),swung:false};
      if(kind==="aerial")p.vy=Math.min(p.vy,12);
      if(kind==="plunge")p.vy=Math.max(p.vy,130);
      p.queue=null;p.combo=kind==="ground"&&!heavy?(index+1)%3:0;p.chain=0;
    }
    burst(x,y,n,type,strength=1) {
      for(let i=0;i<n;i++){
        const life=(.19+Math.random()*.32)*Math.sqrt(strength);
        this.particles.push({x,y,vx:(Math.random()-.5)*190*strength,vy:-Math.random()*134*strength,
          life,max:life,type,size:Math.random()>.7?3:2,seed:Math.random()});
      }
      if(this.particles.length>220) this.particles.splice(0,this.particles.length-220);
    }
    physics(a,dt,gravity=810) {
      const previous=a.y,previousX=a.x;
      a.x+=a.vx*dt;a.vy+=gravity*dt;a.y+=a.vy*dt;a.grounded=false;
      if(a.vy<0) return;
      let landing=null;
      for(const s of this.level.solids){
        if(previous>s.y+.7 || a.y<s.y)continue;
        const fraction=clamp((s.y-previous)/Math.max(.001,a.y-previous),0,1);
        const crossX=previousX+(a.x-previousX)*fraction;
        if(crossX+a.w*.38>s.x && crossX-a.w*.38<s.x+s.w && (!landing||s.y<landing.y))landing=s;
      }
      if(landing){a.y=landing.y;a.vy=0;a.grounded=true;}
    }
    step(dt) {
      if(this.mode!=="play")return;
      if(this.freeze>0){this.freeze=Math.max(0,this.freeze-dt);return;}
      if(this.slow>0){this.slow=Math.max(0,this.slow-dt);dt*=.49;}
      this.time+=dt;
      this.shake=Math.max(0,this.shake-dt*18);this.flash=Math.max(0,this.flash-dt*2.6);
      this.zoneDelay-=dt;
      if(this.noticeTime>0 && (this.noticeTime-=dt)<=0)this.emit("notice","");
      this.updatePlayer(dt);
      if(this.mode!=="play")return;
      this.updateEnemies(dt);
      if(this.mode!=="play")return;
      this.updateProjectiles(dt);
      HK.Boss.hazards(this,dt);
      if(this.mode!=="play")return;
      this.updateLoot(dt);
      for(const b of this.particles){b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=260*dt;}
      this.particles=this.particles.filter(b=>b.life>0);
      this.echoes=this.echoes.filter(b=>(b.life-=dt)>0);
      const p=this.player;
      const minCam=this.arena?this.level.length-W:0;
      const target=clamp(p.x-W*.42+clamp(p.vx*.21,-46,46),minCam,this.level.length-W);
      this.camera+=(target-this.camera)*(1-Math.exp(-dt*(this.arena?7:6.7)));
      if(!this.checkpointLit && Math.abs(p.x-this.level.checkpoint)<31 && p.grounded){
        this.checkpointLit=true;p.hp=100;p.stamina=100;this.save(this.level.checkpoint);
        this.burst(p.x,p.y-18,20,"gold");this.notice("Checkpoint kindled · Health restored",2.4);this.emit("sound","checkpoint");
      }
      if(!this.bossRetry && !this.boss.dead && p.x>=this.level.antechamber){
        this.bossRetry=true;p.hp=100;p.stamina=100;this.save(this.level.antechamber);
        this.notice("Arena shrine kindled",1.15);this.emit("sound","checkpoint");
      }
      if(!this.arena && !this.boss.dead && p.x>=this.level.arenaLeft)HK.Boss.enter(this);
      if(this.bossDead>0){
        this.bossDead-=dt;
        if(this.bossDead<=0){
          this.arena=false;this.bossRetry=false;
          if(this.level.index===2){this.mode="victory";this.keys.clear();this.emit("sound","win");this.emit("mode","victory");}
          else{this.notice("Gate opened · Journey east",2.2);this.save(Math.round(this.boss.home));}
        }return;
      }
      if(this.level.index<2 && p.x>this.level.length-80 && this.zoneDelay<=0){
        const guardian=this.enemies[this.enemies.length-1];
        if(!guardian.dead){this.zoneDelay=1.5;}
        else {const zone=this.level.index+1;this.load(zone,65);this.save(65);this.emit("sound","checkpoint");}
      }
    }
    updatePlayer(dt) {
      const p=this.player;
      p.previousX=p.x;p.previousY=p.y;
      for(const k of ["roll","rollCool","invuln","hurt","regenDelay","chain","jumpBuffer","coyote","dash","parry","parryCool","streakTime"])p[k]=Math.max(0,p[k]-dt);
      if(!p.streakTime)p.streak=0;
      if(p.fury){
        p.fury=Math.max(0,p.fury-dt);
        const beat=Math.min(4,Math.floor((.7-p.fury+.025)/.16));
        if(beat>p.furyHits){
          p.furyHits=beat;this.echoes.push({x:p.x,y:p.y-18,angle:beat*1.52,life:.21,kind:"fury"});
          this.burst(p.x,p.y-17,10,"fury",.9);this.emit("sound","furyCut",beat);
          for(const e of this.enemies)if(!e.dead && Math.hypot(e.x-p.x,(e.y-e.h*.5)-(p.y-16))<99)
            this.hitEnemy(e,{kind:"fury",index:3,spec:{damage:HK.Boss.isBoss(e)?11:27,push:30}});
        }
      }
      if(p.queue && (p.queue.ttl-=dt)<=0)p.queue=null;
      if(!p.regenDelay && !p.roll && !p.attack)p.stamina=Math.min(100,p.stamina+dt*35);
      if(p.grounded){p.coyote=.115;p.airJump=true;p.airDash=true;}
      const aboutToLand=!p.grounded && p.vy>0 && this.level.solids.some(s=>p.x>s.x-3 && p.x<s.x+s.w+3 && s.y>=p.y && s.y-p.y<p.vy*.08);
      if(p.jumpBuffer>0 && (p.coyote>0 || (p.airJump && !aboutToLand)) && p.roll<.08 && !p.hurt && !p.fury){
        const second=p.coyote<=0;
        if(second)p.airJump=false;
        p.vy=p.jumpCut?-155:second?-279:-330;p.grounded=false;p.coyote=0;p.jumpBuffer=0;p.dash=0;p.roll=0;
        if(p.attack && (p.attack.kind==="launch" && p.attack.hits.size || p.attack.time>=p.attack.spec.wind+p.attack.spec.active)){
          p.attack=null;p.queue=null;
        }
        this.emit("sound",second?"doubleJump":"jump");this.burst(p.x,p.y,second?11:5,second?"fury":"dust",.6);
      }
      const dir=this.direction();
      if(p.dash){p.vx=p.dashX*360;p.vy=p.dashY*328;}
      else if(p.attack?.kind==="slide")p.vx=p.dir*(106+198*Math.max(0,1-p.attack.time/p.attack.spec.total));
      else if(p.roll>0)p.vx=p.dir*(191+220*p.roll);
      else if(!p.hurt){
        if(dir && !p.attack)p.dir=dir;
        const running=p.sprint===dir || this.keys.has("KeyR");
        const speed=p.fury?83:p.attack?(!p.grounded?130:p.attack.index===3?28:78):running?221:157;
        p.vx=approach(p.vx,dir*speed,(p.grounded?(dir?1400:1740):875)*dt);
      }else p.vx=approach(p.vx,0,320*dt);
      const wasGround=p.grounded;
      if(p.attack?.kind==="plunge" && p.attack.time>=p.attack.spec.wind && !p.grounded)p.vy=430;
      this.physics(p,dt,p.dash?0:810);
      p.lean=approach(p.lean,Math.min(1,Math.abs(p.vx)/202),dt*8);
      p.airPose=approach(p.airPose,p.grounded?0:1,dt*10);
      p.x=clamp(p.x,this.arena?this.level.arenaLeft+4:10,this.level.length-18);
      if(p.grounded && !wasGround){
        p.airJump=p.airDash=true;p.dash=0;
        if(p.attack?.kind==="plunge"){
          p.attack.landed=true;p.attack.time=p.attack.spec.wind;
          this.shake=2;this.burst(p.x,p.y,15,"dust",1.3);this.emit("sound","slam");
        }
      }
      if(!wasGround && p.grounded){this.burst(p.x,p.y,5,"dust",.65);this.emit("sound","step");}
      if(p.grounded && p.y===250 && !this.level.pits.some(([a,b])=>p.x>a-25&&p.x<b+25))p.safeX=p.x;
      if(p.y>H+40){
        this.hurt(22,0,true);
        if(this.mode==="play"){p.x=p.safeX;p.y=226;p.vy=0;p.vx=0;p.invuln=1.1;this.notice("Watch your footing",1.1);}
        return;
      }
      p.stride+=Math.abs(p.vx)*dt*.13;
      if(p.grounded && Math.abs(p.vx)>65 && !p.roll && !p.attack){
        p.step-=dt;if(p.step<=0){this.emit("sound","step",this.level.index);p.step=Math.abs(p.vx)>180?.20:.265;this.burst(p.x,p.y,1,"dust",.45);}
      }
      const a=p.attack;
      if(a){
        a.time+=dt;
        if(a.time>=a.spec.wind && !a.swung){a.swung=true;this.emit("sound",a.index===3?"heavy":"swing",a.index);p.vx+=p.dir*(a.index>=2?116:79);}
        if(a.time>=a.spec.wind && a.time<=a.spec.wind+a.spec.active){
          for(const e of this.enemies){
            const dx=(e.x-p.x)*p.dir;
            const plunge=a.kind==="plunge",reach=plunge && !a.landed?18:a.spec.reach;
            if(e.dead || a.hits.has(e.id) || (plunge?Math.abs(dx)>reach+e.w*.5:dx<-(e.w*.5+4)||dx>reach+e.w*.5) ||
              e.y-e.h>p.y+(plunge?9:-2) || e.y<p.y-p.h-9)continue;
            a.hits.add(e.id);this.hitEnemy(e,a);
          }
        }
        if(a.time>=a.spec.total || a.landed && a.time>.22){p.attack=null;p.chain=a.kind==="ground"?.42:0;}
      }
      if(!p.attack && p.queue && !p.hurt && p.roll<.025 && p.dash<.055){const q=p.queue;p.queue=null;this.startAttack(q.heavy,q.down);}
    }
    hitEnemy(e,a) {
      const p=this.player,heavy=a.index>=2,boss=HK.Boss.isBoss(e),fury=a.kind==="fury";
      if(e.dead || boss && (!this.arena || e.state==="entrance" || e.state==="roar"))return;
      if(e.move==="guard" && e.state==="strike" && !fury){
        e.sequence=[];HK.Boss.begin(this,e,"riposte");this.emit("sound","block");return;
      }
      const guard=e.type==="knight" && e.dir!==p.dir && !heavy && e.state!=="recover" && e.state!=="stagger";
      const exposed=HK.Boss.exposed(e);
      const braced=boss && !fury && !exposed && (p.x-e.x)*e.dir>=-3;
      const multiplier=guard?.48:boss&&!fury?(exposed?1.20:braced?.43:.86):1;
      const damage=Math.max(1,Math.round(a.spec.damage*multiplier));
      e.hp-=damage;e.flash=.12;
      if(!fury){p.streak++;p.streakTime=1.65;this.addEnergy((heavy?10:6)+Math.min(5,Math.floor(p.streak/3)*2));}
      this.emit("sound",guard||braced?"block":"hit");
      this.burst(e.x-p.dir*5,e.y-e.h*.55,heavy?17:10,guard||braced?"metal":"hit",heavy?1.2:.88);
      this.freeze=fury?.016:heavy?.052:.025;this.shake=heavy?2.6:.85;
      if(e.hp<=0){
        e.dead=true;this.killed.add(e.id);this.totalKills++;
        this.burst(e.x,e.y-15,18,e.type==="skeleton"?"bone":"dust",1.25);
        this.emit("sound","fall",e.type);
        if(boss){
          this.bossDead=1.15;this.hazards=[];this.projectiles=[];p.invuln=2;p.hp=Math.min(100,p.hp+26);
          this.burst(e.x,e.y-30,42,"gold",1.85);this.shake=3.5;this.notice(HK.Boss.encounters[e.type].name+" defeated",1.4);
          this.emit("sound","triumph");
        }else this.addDrop(e);
      }else{
        if(boss){HK.Boss.phase(this,e);}
        else if(!guard && (e.type!=="knight" || heavy || e.state!=="wind")){
          this.state(e,"stagger",heavy?.40:.22);e.vx=p.dir*a.spec.push;e.vy=heavy?-53:-22;
          if(a.kind==="launch"){e.vy=e.type==="knight"?-218:-320;this.state(e,"stagger",.71);e.grounded=false;}
          if(a.kind==="aerial" && !e.grounded){e.vy=-95;p.vy=Math.min(p.vy,-66);}
        }
      }
    }
    addDrop(e) {
      const value=e.type==="knight"?5:3;
      this.items.push({id:"drop"+e.id,x:e.x,y:e.y-11,type:"coin",value});
    }
    hurt(damage,dir,force=false,source=null,parryable=true) {
      const p=this.player;
      if(!force && parryable && p.parry>0 && this.mode==="play"){
        p.parry=0;p.parryCool=.13;p.invuln=.22;p.stamina=Math.min(100,p.stamina+14);
        p.streak++;p.streakTime=1.65;this.addEnergy(18);this.freeze=.055;this.shake=1.8;
        if(source && !source.dead && !(source.move==="vault" && source.state==="strike")){
          source.sequence=[];source.vx=0;this.state(source,"stagger",HK.Boss.isBoss(source)?.68:.77);
        }
        this.burst(p.x+p.dir*12,p.y-20,18,"fury");this.emit("sound","parry");this.notice("Perfect parry",.65);return;
      }
      if((p.invuln>0&&!force)||this.mode!=="play")return;
      p.streak=0;p.streakTime=0;p.dash=0;p.parry=0;
      p.hp=Math.max(0,p.hp-damage);p.invuln=.82;p.hurt=.23;p.roll=0;p.attack=null;p.queue=null;p.chain=0;p.vx=dir*131;p.vy=-79;
      this.emit("sound","hurt");this.shake=2.7;this.flash=.19;this.burst(p.x,p.y-15,9,"hurt");
      if(!p.hp){this.mode="dead";this.keys.clear();this.emit("sound","death");this.emit("mode","dead");}
    }
    state(e,name,seconds){e.state=name;e.timer=seconds;e.duration=seconds;e.didHit=false;}
    updateEnemies(dt) {
      const p=this.player;
      for(const e of this.enemies){
        if(e.dead)continue;
        if(HK.Boss.isBoss(e)){HK.Boss.tick(this,e,dt);continue;}
        if(this.arena || Math.abs(e.x-p.x)>W*.85 && e.state==="idle")continue;
        const k=kinds[e.type],dx=p.x-e.x,dist=Math.abs(dx),toward=dx<0?-1:1;
        e.flash=Math.max(0,e.flash-dt);e.cool-=dt;e.timer-=dt;
        if(e.state==="idle"){
          const alert=dist<285 && Math.abs(p.y-e.y)<120;
          let walk=0;
          if(alert){
            e.dir=toward;
            const canReach=e.type==="archer" || Math.abs((p.y-p.h*.48)-(e.y-e.h*.47))<e.h*.62+8;
            if(dist<k.range && canReach && e.cool<=0){
              e.move=e.type==="archer"?"shoot":"swipe";
              e.pattern++;this.state(e,"wind",k.wind*(e.type==="knight" && e.pattern%2===0?1.19:1));e.vx=0;
            }else if(e.type==="archer")walk=dist<78?-toward:(dist>222?toward:0);
            else if(dist>k.range*.72)walk=toward;
          }else{
            const target=e.home+Math.sin(this.time*.69+e.id*1.9)*(e.type==="archer"?5:26);
            if(Math.abs(target-e.x)>4){walk=Math.sign(target-e.x);e.dir=walk;}
          }
          if(e.state==="idle")e.vx=approach(e.vx,walk*k.speed*(alert?1:.36),dt*490);
        }else if(e.state==="wind"){
          e.vx=0;
          if(e.timer<=0){
            if(e.move==="shoot"){
              const sy=e.y-23,travel=Math.max(.35,dist/213);
              this.projectiles.push({x:e.x+e.dir*12,y:sy,vx:e.dir*213,vy:clamp((p.y-19-sy)/travel,-110,100),kind:"arrow",life:2.1,damage:k.damage,source:e});
              this.emit("sound","arrow");this.state(e,"recover",.64);e.vx=-e.dir*57;
            }else{
              this.state(e,"strike",.22);e.vx=e.dir*(e.type==="goblin"?156:76);
              if(e.type==="goblin")e.vy=-94;
              this.emit("sound","swing");
            }
          }
        }else if(e.state==="strike"){
          const front=(p.x-e.x)*e.dir;
          if(!e.didHit && front>-13 && front<k.range+7 && p.y>e.y-e.h-5 && p.y-p.h<e.y-4){
            e.didHit=true;this.hurt(k.damage,e.dir,false,e);
          }
          e.vx=approach(e.vx,0,230*dt);
          if(e.state==="strike" && e.timer<=0)this.state(e,"recover",k.recover);
        }else{
          e.vx=approach(e.vx,0,365*dt);
          if(e.timer<=0){e.cool=.23;e.state="idle";}
        }
        // Keep ground patrols on their platform. Knockback can still push them into a pit.
        if(e.state!=="stagger" && e.grounded && e.vx){
          const ahead=e.x+Math.sign(e.vx)*(e.w*.4+3)+e.vx*dt;
          if(!this.level.solids.some(s=>Math.abs(s.y-e.y)<2 && ahead>=s.x && ahead<=s.x+s.w))e.vx=0;
        }
        this.physics(e,dt);
        e.x=clamp(e.x,10,this.level.length-25);
        if(e.y>H+65){e.x=e.home;e.y=e.homeY;e.vx=e.vy=0;e.state="idle";e.cool=.75;}
        e.stride+=Math.abs(e.vx)*dt*.14;
      }
    }
    updateProjectiles(dt) {
      const p=this.player;
      this.projectiles=this.projectiles.filter(b=>{
        const ox=b.x,oy=b.y;
        b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
        const h=p.roll>0||p.attack?.kind==="slide"?16:p.h;
        const dx=b.x-ox,dy=b.y-oy,r=b.kind==="wave"?7:3;
        const px=p.previousX??p.x,py=p.previousY??p.y;
        const contact=boxEntry(ox-px,oy-py,dx-(p.x-px),dy-(p.y-py),-p.w*.55-r,-h-r,p.w*.55+r,2);
        let surface=Infinity;
        if(dy>0 && b.kind!=="wave")for(const s of this.level.solids){
          const crossing=(s.y-oy)/dy;
          if(crossing>=0 && crossing<=1 && ox+dx*crossing>=s.x && ox+dx*crossing<=s.x+s.w)surface=Math.min(surface,crossing);
        }
        if(contact!==Infinity && contact<=surface){
          this.hurt(b.damage,Math.sign(b.vx),false,b.source,b.kind!=="wave");return false;
        }
        return surface===Infinity && b.life>0;
      });
    }
    updateLoot(dt) {
      const p=this.player;
      for(const i of this.items){
        if(this.taken.has(i.id))continue;
        const dx=p.x-i.x,dy=p.y-16-i.y,dist=Math.hypot(dx,dy);
        if(i.type==="coin" && dist<39 && dist>12){i.x+=dx*dt*9;i.y+=dy*dt*9;}
        if(dist>20 || (i.type==="heal" && p.hp>=100))continue;
        this.taken.add(i.id);
        if(i.type==="heal"){const healing=Math.min(42,100-p.hp);p.hp+=healing;this.emit("sound","heal");this.notice("Healing draught · +"+healing+" health",1.5);}
        else{this.coins+=i.value;this.emit("sound","coin");}
        this.burst(i.x,i.y,7,i.type==="heal"?"heal":"gold",.65);
      }
    }
  }
  HK.Game=Game;
})();
