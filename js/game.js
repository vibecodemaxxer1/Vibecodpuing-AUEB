"use strict";
(() => {
  const {W, H, clamp, approach, levels, kinds, Road} = HK;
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
  const movementKeys=["KeyA","KeyD","KeyR","ArrowLeft","ArrowRight"];
  const plungeDrop=30; // One character height to power Skybreaker.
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
      const restored=Road.restore(saved);
      if (restored) {
        this.checkpoint=restored;this.restart();return;
      }
      this.coins=0;this.totalKills=0;
      this.load(0,70);
      this.save(70);
    }
    load(zone,x,saved=null) {
      this.level=levels[zone];this.killed=new Set(saved?.killed || []);this.taken=new Set(saved?.taken || []);
      const energy=saved?.energy ?? (zone>0?this.player?.energy:0) ?? 0;
      const previous=saved || (zone?this.player:null);
      this.player={x,y:250,vx:0,vy:0,w:14,h:31,dir:1,hp:100,stamina:100,grounded:true,coyote:.1,
        gold:previous?.gold??0,ward:!!previous?.ward,counter:0,buffer:null,galeHits:new Set(),
        jumpBuffer:0,attack:null,queue:null,combo:0,chain:0,roll:0,rollCool:0,invuln:.8,hurt:0,
        regenDelay:0,step:0,stride:0,safeX:x,groundY:250,airJump:true,airDash:true,dash:0,dashX:0,dashY:0,
        sprint:0,lastDir:0,lastTap:-1,parry:0,parryCool:0,energy:clamp(energy,0,100),fury:0,furyHits:0,
        streak:0,streakTime:0,lean:0,airPose:0,furyReadyAt:null};
      this.enemies=this.level.foes.map(([type,ex,ey],id)=>{
        const k=kinds[type];
        return {id,type,x:ex,y:ey||250,home:ex,homeY:ey||250,h:k.height,w:k.width,hp:k.hp,max:k.hp,
          vx:0,vy:0,dir:-1,state:"idle",timer:0,duration:1,cool:.45,flash:0,grounded:true,dead:this.killed.has(id),
          stride:id,phase:1,pattern:0,move:"swipe",didHit:false,engaged:false,broken:0};
      });
      this.boss=this.enemies.at(-1);
      this.items=this.level.loot.map(([lx,ly,type],id)=>({id,x:lx,y:ly,type:type||"coin",value:1}));
      for (const e of this.enemies) if(e.dead && !HK.Boss.isBoss(e)) this.addDrop(e);
      this.projectiles=[];this.particles=[];this.freeze=0;this.shake=0;this.flash=0;
      this.arena=false;this.bossDead=0;this.bossRetry=!!saved?.bossRetry;this.hazards=[];this.slow=0;
      this.echoes=[];this.zoneDelay=.4;this.checkpointLit=x>=this.level.checkpoint;
      this.restAt=x<this.level.antechamber?x:null;
      Road.load(this,x,saved);
      this.camera=clamp(x-W*.32,0,this.level.length-W);this.camY=0;
      this.keys.clear();this.mode="play";this.emit("mode","play");
      this.notice(this.level.name,2.4);
      if(this.bossRetry)HK.Boss.enter(this,true);
    }
    save(x) {
      this.checkpoint={version:3, zone:this.level.index,x,coins:this.coins,totalKills:this.totalKills,energy:this.player.energy,bossRetry:this.bossRetry,
        gold:this.player.gold,ward:this.player.ward,runes:[...this.runes],feats:this.feats,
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
    clearInput(){
      this.keys.clear();
      const p=this.player;
      p.sprint=0;p.lastDir=0;p.lastTap=-1;
      p.jumpBuffer=0;p.queue=null;p.buffer=null;
    }
    pause() {
      if(this.mode!=="play")return;
      this.mode="pause";this.clearInput();this.emit("mode","pause");
    }
    resume() {
      if(this.mode!=="pause")return;
      this.mode="play";this.keys.clear();this.emit("mode","play");
    }
    title() {this.mode="title";this.keys.clear();this.emit("mode","title");}
    press(key) {
      if(this.mode!=="play" || this.keys.has(key)) return;
      this.restAt=null;
      this.keys.add(key);
      const p=this.player;
      if(key==="Space" || key==="ArrowUp"){p.jumpBuffer=.16;p.jumpCut=false;}
      if(key==="KeyJ" || key==="Mouse0") this.queueAttack(false);
      if(key==="KeyK") this.queueAttack(true);
      if(key==="ShiftLeft" || key==="ShiftRight")this.defend("dodge");
      if(key==="KeyF")this.defend("parry");
      if(key==="KeyL")this.defend("fury");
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
    // A short buffer carries a tap across attack recovery and hit-stop.
    defend(action) {
      const p=this.player;
      if(action==="fury" && p.energy<100){this.notice("Fury needs a full meter",.9);return;}
      p.buffer={action,ttl:.13};
      if(this[action]())p.buffer=null;
    }
    dodge() {
      const p=this.player;
      if(p.fury>0 || p.dash>0 || p.parry>0)return;
      if(!p.grounded){
        if(!p.airDash || p.hurt>.13 || !this.spend(17))return;
        const vertical=Number(this.down())-Number(this.keys.has("KeyW")||this.keys.has("ArrowUp"));
        const horizontal=this.direction() || (vertical?0:p.dir),length=Math.hypot(horizontal,vertical);
        p.airDash=false;p.dash=.175;p.dashX=horizontal/length;p.dashY=vertical/length;
        if(horizontal)p.dir=horizontal;p.attack=null;p.queue=null;p.invuln=Math.max(p.invuln,.14);
        p.galeHits.clear();this.emit("sound","dash");this.burst(p.x,p.y-13,9,"fury",.6);return true;
      }
      if(p.rollCool>0 || p.hurt>.14 || (p.attack && p.attack.time<p.attack.spec.wind+p.attack.spec.active) || !this.spend(23))return;
      p.attack=null;p.queue=null;p.roll=.34;p.rollCool=.54;p.invuln=Math.max(.31,p.invuln);
      const dir=this.direction();if(dir)p.dir=dir;
      p.galeHits.clear();p.vx=p.dir*269;this.emit("sound","roll");this.burst(p.x,p.y-2,7,"dust",.8);return true;
    }
    down(){return this.keys.has("KeyS")||this.keys.has("ArrowDown");}
    parry(){
      const p=this.player;
      if(p.parryCool || p.roll || p.dash || p.hurt || p.fury || (p.attack && p.attack.time<p.attack.spec.wind))return;
      p.parry=this.assist?.215:.145;p.parryCool=.48;p.attack=null;p.queue=null;
      if(this.direction())p.dir=this.direction();
      this.emit("sound","guard");return true;
    }
    targetable(e){
      if(e.dead || this.seal && e.home>this.seal.gate)return false;
      if(e===this.boss)return this.arena && e.state!=="entrance" && e.state!=="roar";
      return !this.arena;
    }
    fury(){
      const p=this.player;
      if(p.energy<100 || p.fury || p.hurt>.12)return;
      if(!this.enemies.some(e=>this.targetable(e) &&
          Math.hypot(e.x-p.x,(e.y-e.h*.5)-(p.y-16))<=123))return;
      p.energy=0;p.fury=.70;p.furyHits=0;p.attack=null;p.queue=null;p.roll=0;p.dash=0;p.parry=0;
      p.invuln=.73;this.slow=.27;this.freeze=.035;this.shake=2.2;
      this.burst(p.x,p.y-19,25,"fury",1.3);this.emit("sound","fury");return true;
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
      if(p.attack || p.roll>.025 || p.hurt>0 || p.dash>.055 || p.parry){
        const ttl=p.attack ? p.attack.spec.total-p.attack.time+.12 : Math.max(.26,p.roll+.09);
        p.queue={heavy,down:this.down(),ttl};return;
      }
      this.startAttack(heavy,this.down());
    }
    startAttack(heavy,down){
      const p=this.player;
      const kind=!p.grounded?(down||heavy?"plunge":"aerial"):down?(heavy?"launch":"slide"):"ground";
      const index=heavy||kind==="plunge"?3:(p.chain>0 && kind==="ground"?p.combo:0);
      const cost=kind==="launch"?16:kind==="slide"?12:kind==="ground" && heavy?27:0;
      if(cost && !this.spend(cost))return;
      const dir=this.direction();
      if(dir)p.dir=dir;
      p.dash=0;p.parry=0;p.roll=0;
      p.attack={kind,index,spec:techniques[kind]||swings[index],time:0,hits:new Set(),swung:false};
      if(kind==="aerial")p.vy=Math.min(p.vy,12);
      if(kind==="plunge"){
        p.attack.startY=p.y;p.vy=Math.max(p.vy,130);
      }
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
      Road.step(this,dt);
      if(this.mode!=="play")return;
      if(!this.bossRetry && !this.boss.dead && p.x>=this.level.antechamber){
        this.bossRetry=true;p.hp=100;p.stamina=100;this.save(this.level.antechamber);
        this.notice("Arena shrine kindled",1.15);this.emit("sound","checkpoint");
      }
      if(!this.arena && !this.boss.dead && p.x>=this.level.arenaLeft)HK.Boss.enter(this);
      if(this.bossDead>0){
        this.bossDead-=dt;
        if(this.bossDead<=0){
          this.arena=false;this.bossRetry=false;
          if(this.level.index===levels.length-1){this.mode="victory";this.keys.clear();this.emit("sound","win");this.emit("mode","victory");}
          else{this.notice("Gate opened · Journey east",2.2);this.save(Math.round(this.boss.home));}
        }return;
      }
      if(this.boss.dead && this.level.index<levels.length-1 && p.x>this.level.length-80 && this.zoneDelay<=0){
        const held=movementKeys.filter(code=>this.keys.has(code));
        this.load(this.level.index+1,65);
        for(const code of held)this.press(code);
        this.save(65);this.emit("sound","checkpoint");
      }
    }
    updatePlayer(dt) {
      const p=this.player;
      p.previousX=p.x;p.previousY=p.y;
      for(const k of ["roll","rollCool","invuln","hurt","regenDelay","chain","jumpBuffer","coyote","dash","parry","parryCool","streakTime","counter"])p[k]=Math.max(0,p[k]-dt);
      if(p.buffer){
        const b=p.buffer;
        if(this[b.action]())p.buffer=null;
        else if((b.ttl-=dt)<=0){
          if(b.action==="fury")this.notice("Move closer to unleash Fury",1);
          p.buffer=null;
        }
      }
      if(!p.streakTime)p.streak=0;
      if(p.fury){
        p.fury=Math.max(0,p.fury-dt);
        const beat=Math.min(4,Math.floor((.7-p.fury+.025)/.16));
        if(beat>p.furyHits){
          p.furyHits=beat;this.echoes.push({x:p.x,y:p.y-18,angle:beat*1.52,life:.21,kind:"fury",beat});
          this.burst(p.x,p.y-17,10,"fury",.9);this.emit("sound","furyCut",beat);
          const final=beat===4, eclipse=final && this.runes.has("eclipse");
          if(final && this.runes.has("dawn")){p.hp=Math.min(100,p.hp+30);p.stamina=100;this.burst(p.x,p.y,14,"heal");}
          if(eclipse)this.projectiles=this.projectiles.filter(b=>b.friendly || Math.hypot(b.x-p.x,b.y-p.y+16)>154);
          for(const e of this.enemies)if(!e.dead && Math.hypot(e.x-p.x,(e.y-e.h*.5)-(p.y-16))<=(final?154:123)){
            const damage=HK.Boss.isBoss(e)?(final?36:12):(final?60:26);
            this.hitEnemy(e,{kind:"fury",index:3,spec:{damage:damage+(eclipse?36:0),push:final?225:10}});
          }
          if(final){this.freeze=.07;this.shake=3.1;}
        }
      }
      if(p.queue && (p.queue.ttl-=dt)<=0)p.queue=null;
      if(!p.regenDelay && !p.roll && !p.attack)p.stamina=Math.min(100,p.stamina+dt*35);
      if(p.grounded){p.coyote=.115;p.airJump=true;p.airDash=true;}
      const aboutToLand=!p.grounded && p.vy>0 && this.level.solids.some(s=>p.x>s.x-3 && p.x<s.x+s.w+3 && s.y>=p.y && s.y-p.y<p.vy*.08);
      const jumpReady=p.attack?.kind!=="plunge" || p.attack.landed && p.attack.time>=.27;
      if(jumpReady && p.jumpBuffer>0 && (p.coyote>0 || (p.airJump && !aboutToLand)) && p.roll<.08 && !p.hurt && !p.fury){
        const second=p.coyote<=0;
        if(second)p.airJump=false;
        p.vy=p.jumpCut?-155:second?-279:-330;p.grounded=false;p.coyote=0;p.jumpBuffer=0;p.dash=0;p.roll=0;
        if(p.attack && (p.attack.landed || p.attack.kind==="launch" && p.attack.hits.size || p.attack.time>=p.attack.spec.wind+p.attack.spec.active)){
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
      if(p.attack?.kind==="plunge" && !p.attack.landed && p.attack.time>=p.attack.spec.wind && !p.grounded)p.vy=430;
      this.physics(p,dt,p.dash?0:810);
      p.lean=approach(p.lean,Math.min(1,Math.abs(p.vx)/202),dt*8);
      p.airPose=approach(p.airPose,p.grounded?0:1,dt*10);
      p.x=clamp(p.x,this.arena?this.level.arenaLeft+4:10,this.seal?this.seal.gate-13:this.level.length-18);
      if((p.dash || p.roll) && this.runes.has("gale")){
        for(const e of this.enemies){
          if(e.dead || p.galeHits.has(e.id) || Math.abs(e.x-p.x)>e.w*.5+10 || p.y<e.y-e.h || p.y>e.y+24)continue;
          p.galeHits.add(e.id);
          this.hitEnemy(e,{kind:"gale",index:0,spec:{damage:16,push:18},bonus:true});
        }
      }
      if(p.grounded && !wasGround){
        p.airJump=p.airDash=true;p.dash=0;
        if(p.attack?.kind==="plunge" && !p.attack.landed){
          const a=p.attack,deep=p.y-a.startY>=plungeDrop;
          a.landed=true;a.time=a.spec.wind;
          if(deep && this.runes.has("dive"))Road.pulse(this,p.x,p.y-10,104,30,"dive");
          this.shake=deep?2:.6;this.burst(p.x,p.y,deep?15:5,"dust",deep?1.3:.7);
          if(deep)this.emit("sound","slam");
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
          Road.ring(this,a);
          for(const e of this.enemies){
            const dx=(e.x-p.x)*p.dir;
            const plunge=a.kind==="plunge",reach=plunge && !a.landed?18:a.spec.reach;
            if(!this.targetable(e) || a.hits.has(e.id) || (plunge?Math.abs(dx)>reach+e.w*.5:dx<-(e.w*.5+4)||dx>reach+e.w*.5) ||
              e.y-e.h>p.y+(plunge?9:-2) || e.y<p.y-p.h-9)continue;
            a.hits.add(e.id);this.hitEnemy(e,a);
            if(a.hits.size>=2)Road.feat(this,"multi");
          }
          if(a.kind==="ground" && a.index===2 && a.hits.size && !a.echo && this.runes.has("echo")){
            a.echo=true;Road.pulse(this,p.x+p.dir*34,p.y-15,68,22,"echo");
          }
        }
        if(a.time>=a.spec.total || a.landed && a.time>.30){p.attack=null;p.chain=a.kind==="ground"?.42:0;}
      }
      if(!p.attack && p.queue && !p.hurt && !p.parry && p.roll<.025 && p.dash<.055){const q=p.queue;p.queue=null;this.startAttack(q.heavy,q.down);}
      if(this.holdAttack && (this.keys.has("KeyJ") || this.keys.has("Mouse0")) &&
        !p.attack && !p.queue && !p.roll && !p.dash && !p.fury && !p.parry && !p.hurt && !this.down())this.startAttack(false,false);
    }
    hitEnemy(e,a) {
      const p=this.player,heavy=a.index>=2,boss=HK.Boss.isBoss(e),fury=a.kind==="fury";
      if(!this.targetable(e))return;
      if(e.move==="guard" && e.state==="strike" && !fury){
        e.sequence=[];HK.Boss.begin(this,e,"riposte");this.emit("sound","block");return;
      }
      const shield=e.type==="knight" && !e.broken && (p.x-e.x)*e.dir>=-3 && !["recover","stagger","strike"].includes(e.state);
      const guard=shield && !heavy;
      if(shield && heavy){
        e.broken=1.5;this.emit("sound","break");this.burst(e.x,e.y-25,12,"metal");
        Road.feat(this,"break");
      }
      const exposed=HK.Boss.exposed(e);
      const braced=boss && !fury && !exposed && (p.x-e.x)*e.dir>=-3;
      // Prepared bosses take chip damage from the front. A whiff or
      // successful parry leaves the whole recovery open to a punish.
      let multiplier=guard?.48:1;
      if(boss && !fury){
        const piercing=a.index===3 && a.kind!=="plunge" && a.kind!=="dive";
        const frontal=piercing ? .44 : .12;
        multiplier=exposed?1.30:braced?frontal:.86;
      }
      if(a.kind==="plunge" && e.y-a.startY<plungeDrop)multiplier*=.5;
      const riposte=p.counter && !a.bonus && !fury;
      const damage=Math.max(1,Math.round(a.spec.damage*multiplier))+(riposte?42:0);
      if(riposte){p.counter=0;this.burst(e.x,e.y-e.h*.5,16,"fury");}
      e.hp-=damage;e.flash=.12;
      if(!fury && !a.bonus){
        p.streak++;p.streakTime=1.65;
        if(p.streak>=3)Road.feat(this,"combo");
        Road.feat(this,a.kind);
        this.addEnergy(braced?(a.kind==="ground" && a.index===3?5:1):guard?2:(heavy?10:6)+Math.min(5,Math.floor(p.streak/3)*2));
      }else if(a.kind==="gale")this.addEnergy(6);
      this.emit("sound",guard||braced?"block":"hit");
      this.burst(e.x-p.dir*5,e.y-e.h*.55,heavy?17:10,guard||braced?"metal":"hit",heavy?1.2:.88);
      this.freeze=Math.max(this.freeze,fury?.016:heavy?.052:.025);this.shake=Math.max(this.shake,heavy?2.6:.85);
      if(e.hp<=0)return this.defeat(e);
      if(boss){
        if(braced && !a.bonus && !e.guardTip){
          e.guardTip=true;this.notice("Guarded · Dodge or parry first",1.25);
        }
        HK.Boss.phase(this,e);return;
      }
      if(!guard && (e.type!=="knight" || heavy || e.state!=="wind")){
        this.state(e,"stagger",heavy?.40:.22);
        e.displaced=true;
        const pushDir=a.bonus||a.kind==="plunge"?Math.sign(e.x-(a.origin??p.x))||p.dir:p.dir;
        e.vx=pushDir*a.spec.push;e.vy=heavy?-53:-22;
        if(a.kind==="launch"){e.vy=e.type==="knight"?-218:-320;this.state(e,"stagger",.71);e.grounded=false;}
        if(a.kind==="aerial" && !e.grounded){e.vy=-95;p.vy=Math.min(p.vy,-66);}
      }
    }
    defeat(e,overEdge=false){
      const p=this.player;
      e.dead=true;this.killed.add(e.id);this.totalKills++;
      this.emit("sound","fall",e.type);
      if(overEdge){
        // Put the payout in reach and use the normal drop id for persistence.
        e.x=p.x;e.y=p.y;
        this.addEnergy(12);this.burst(p.x,p.y-14,12,"gold");
        this.notice("Over the edge · +12 Fury",1.1);
      }else this.burst(e.x,e.y-15,18,e.type==="skeleton"?"bone":"dust",1.25);
      if(!HK.Boss.isBoss(e)){this.addDrop(e);return;}
      this.bossDead=1.15;this.hazards=[];this.projectiles=[];p.invuln=2;p.hp=Math.min(100,p.hp+26);
      this.burst(e.x,e.y-30,42,"gold",1.85);this.shake=3.5;this.notice(HK.Boss.encounters[e.type].name+" defeated",1.4);
      this.emit("sound","triumph");
    }
    addDrop(e) {
      const value=e.type==="knight"?5:3;
      this.items.push({id:"drop"+e.id,x:e.x,y:e.y-11,type:"coin",value});
    }
    hurt(damage,dir,force=false,source=null,parryable=true,cause=null) {
      const p=this.player;
      if(!force && parryable && p.parry>0 && this.mode==="play"){
        Road.feat(this,"parry");
        if(this.runes.has("return"))p.counter=3;
        p.parry=0;p.parryCool=.13;p.invuln=.22;p.stamina=Math.min(100,p.stamina+14);
        p.streak++;p.streakTime=1.65;this.addEnergy(18);this.freeze=.055;this.shake=1.8;
        if(source && !source.dead && !(source.move==="vault" && source.state==="strike")){
          source.sequence=[];source.vx=0;this.state(source,"stagger",HK.Boss.isBoss(source)?.68:.77);
        }
        this.burst(p.x+p.dir*12,p.y-20,18,"fury");this.emit("sound","parry");this.notice(p.counter?"Reversal · Strike now":"Perfect parry",.65);return;
      }
      if((p.invuln>0&&!force)||this.mode!=="play")return;
      if(p.ward && !force){
        p.ward=false;p.invuln=.68;this.burst(p.x,p.y-17,20,"gold");
        this.emit("sound","ward");this.notice("Ward absorbed the hit",.95);return;
      }
      if(this.seal)this.seal.damaged=true;
      if(this.assist)damage=Math.ceil(damage*.6);
      this.lastHit=cause || (force?"fall":source===this.boss?source.move:source?.type||"trial");
      p.streak=0;p.streakTime=0;p.dash=0;p.parry=0;
      p.hp=Math.max(0,p.hp-damage);p.invuln=.82;p.hurt=.23;p.roll=0;p.attack=null;p.queue=null;p.chain=0;p.vx=dir*131;p.vy=-79;
      this.emit("sound","hurt");this.shake=2.7;this.flash=.19;this.burst(p.x,p.y-15,9,"hurt");
      if(!p.hp){this.mode="dead";this.keys.clear();this.emit("sound","death");this.emit("mode","dead");}
    }
    state(e,name,seconds){e.state=name;e.timer=seconds;e.duration=seconds;e.didHit=false;}
    updateEnemies(dt) {
      const p=this.player;
      if(this.restAt!==null && (this.keys.size || Math.abs(p.x-this.restAt)>12))this.restAt=null;
      for(const e of this.enemies){
        if(e.dead)continue;
        if(HK.Boss.isBoss(e)){HK.Boss.tick(this,e,dt);continue;}
        if(this.restAt!==null || this.arena || (this.seal && e.home>this.seal.gate) || Math.abs(e.x-p.x)>W*.85 && e.state==="idle")continue;
        const k=kinds[e.type],dx=p.x-e.x,dist=Math.abs(dx),toward=dx<0?-1:1;
        e.flash=Math.max(0,e.flash-dt);e.broken=Math.max(0,e.broken-dt);e.cool-=dt;e.timer-=dt;
        if(e.state==="idle"){
          // Give a jumper room to land. Do not bait a pounce over a pit
          // that the goblin cannot actually clear.
          const acrossGap=e.type==="goblin" && this.level.pits.some(([a,b])=>
            (e.x>=b && p.x<b) || (e.x<=a && p.x>a));
          const alert=!acrossGap && dist<285 && Math.abs(p.y-e.y)<120;
          let walk=0;
          if(alert){
            e.dir=toward;
            const canReach=e.type==="archer" || Math.abs((p.y-p.h*.48)-(e.y-e.h*.47))<e.h*.62+8;
            if(dist<(e.type==="goblin"?89:k.range) && canReach && e.cool<=0){
              e.move=e.type==="archer"?"shoot":e.type==="goblin"?"pounce":"swipe";
              if(e.move==="shoot")e.aim={x:p.x,y:p.y-19};
              this.emit("sound","tell",e.type);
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
              const sy=e.y-23,sx=e.x+e.dir*12,dx=e.aim.x-sx,dy=e.aim.y-sy,travel=Math.max(.08,Math.hypot(dx,dy)/213);
              this.projectiles.push({x:sx,y:sy,vx:dx/travel,vy:dy/travel,kind:"arrow",life:2.1,damage:k.damage,source:e});
              e.aim=null;
              this.emit("sound","arrow");this.state(e,"recover",.64);e.vx=-e.dir*57;
            }else{
              this.state(e,"strike",.24);e.vx=e.dir*(e.type==="goblin"?275:76);
              if(e.type==="goblin")e.vy=-98;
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
        if(this.seal)e.x=Math.min(e.x,this.seal.gate-17);
        if(e.grounded && e.state!=="stagger")e.displaced=false;
        if(e.y>H+20){
          if(e.displaced)this.defeat(e,true);
          else{e.x=e.home;e.y=e.homeY;e.vx=e.vy=0;e.state="idle";e.cool=.75;}
        }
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
        if(b.friendly){
          const target=b.source;
          if(!target || target.dead)return false;
          if(boxEntry(ox,oy,dx,dy,target.x-target.w*.5-3,target.y-target.h,target.x+target.w*.5+3,target.y)!==Infinity){
            this.hitEnemy(target,{kind:"reflect",index:3,spec:{damage:46,push:50},bonus:true});return false;
          }
          return b.life>0;
        }
        if(dy>0 && b.kind!=="wave")for(const s of this.level.solids){
          const crossing=(s.y-oy)/dy;
          if(crossing>=0 && crossing<=1 && ox+dx*crossing>=s.x && ox+dx*crossing<=s.x+s.w)surface=Math.min(surface,crossing);
        }
        if(contact!==Infinity && contact<=surface){
          const reflect=b.kind==="arrow" && p.parry>0 && b.source && !b.source.dead;
          const hp=p.hp;
          this.hurt(b.damage,Math.sign(b.vx),false,b.source,b.kind!=="wave",b.cause);
          if(p.hp<hp && b.moveId && b.source.moveId===b.moveId)b.source.connected=true;
          if(!reflect)return false;
          const rx=b.source.x-b.x,ry=b.source.y-b.source.h*.5-b.y,rate=345/Math.max(1,Math.hypot(rx,ry));
          Object.assign(b,{friendly:true,vx:rx*rate,vy:ry*rate,life:1.6});
          Road.feat(this,"reflect");this.emit("sound","reflect");return true;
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
        else{Road.gold(this,i.value);this.emit("sound","coin");}
        this.burst(i.x,i.y,7,i.type==="heal"?"heal":"gold",.65);
      }
    }
  }
  HK.Game=Game;
})();
