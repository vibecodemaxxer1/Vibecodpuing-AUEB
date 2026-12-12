"use strict";
// Multiple enemies can take the same hit on one simulation tick. Keep a
// single clear transient per impact instead of stacking identical voices.
const impactSpacing={hit:.033,fall:.06,block:.035,coin:.04,step:.07,tell:.06,break:.05,reflect:.045};
const scoreAccents=new Set(["hit","parry","slam","fury","transform","seal","bell","break","rune"]);
HK.Audio = class {
  constructor() {
    let settings = {};
    try { settings = JSON.parse(localStorage.getItem("hk-audio") || "{}") || {}; } catch {}
    this.volume = HK.clamp(Number.isFinite(settings.volume) ? settings.volume : .65,0,1);
    this.effects = HK.clamp(Number.isFinite(settings.effects) ? settings.effects : .9,0,1);
    this.muted = !!settings.muted;
    this.music = settings.music !== false;
    this.motion = typeof settings.motion==="boolean" ? settings.motion : !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    this.ambientAt = 0;
    this.nextSound = Object.create(null);
    this.battleUntil = 0;
    this.zone=0;
  }
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      try { this.connect(new AC()); }
      catch { this.ctx?.close?.()?.catch(()=>{});this.ctx=null;return; }
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(()=>{});
  }
  connect(c) {
    this.ctx=c;
    this.master=c.createGain();
    this.master.gain.value=this.muted?0:this.volume*.54;
    this.sfx=c.createGain();
    this.sfx.gain.value=this.effects;
    this.sfx.connect(this.master);
    // Keep normal levels linear. Soften only the very loudest peaks when a
    // full-volume finisher coincides with enemy falls and a musical accent.
    const limiter=c.createWaveShaper();
    limiter.curve=Float32Array.from({length:513},(_,i)=>{
      const x=i/256-1;
      return Math.abs(x)<=.75?x:Math.sign(x)*(.75+.2*Math.tanh((Math.abs(x)-.75)/.2));
    });
    this.master.connect(limiter);limiter.connect(c.destination);
    const n=Math.round(c.sampleRate*1.5);
    this.noise=c.createBuffer(1,n,c.sampleRate);
    const data=this.noise.getChannelData(0);
    for(let i=0;i<n;i++)data[i]=Math.random()*2-1;
    this.score=new HK.Score(c,this.master,this.noise);
  }
  apply(save = true) {
    if(this.ctx){
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume*.54,this.ctx.currentTime,.018);
      this.sfx.gain.setTargetAtTime(this.effects,this.ctx.currentTime,.018);
    }
    if (save) try { localStorage.setItem("hk-audio",JSON.stringify({volume:this.volume,effects:this.effects,muted:this.muted,music:this.music,motion:this.motion})); } catch {}
  }
  tone(freq, duration, type, gain, end = freq, delay = 0, attack = .008) {
    if (!this.ctx || this.muted || !this.volume) return;
    const c=this.ctx, t=c.currentTime+delay, osc=c.createOscillator(), amp=c.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(15,end),t+duration);
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.exponentialRampToValueAtTime(Math.max(.001,gain),t+attack);
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration+.01);
    osc.connect(amp);amp.connect(this.sfx);osc.start(t);osc.stop(t+duration+.02);
    osc.onended=()=>{osc.disconnect();amp.disconnect();};
  }
  hiss(duration, cutoff, gain, end = cutoff, filter = "lowpass") {
    if (!this.ctx || this.muted || !this.volume) return;
    const c=this.ctx,t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();
    s.buffer=this.noise;s.loop=true;f.type=filter;f.Q.value=.7;
    f.frequency.setValueAtTime(cutoff,t);f.frequency.exponentialRampToValueAtTime(end,t+duration);
    a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(gain,t+Math.min(.018,duration*.3));a.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(f);f.connect(a);a.connect(this.sfx);s.start(t,Math.random());s.stop(t+duration+.025);
    s.onended=()=>{s.disconnect();f.disconnect();a.disconnect();};
  }
  play(name, variant=0) {
    if (!this.ctx || this.muted || !this.volume || !this.effects) return;
    if(impactSpacing[name]){
      const t=this.ctx.currentTime;
      if(this.nextSound[name]>t)return;
      this.nextSound[name]=t+impactSpacing[name];
    }
    const variation=.90+Math.random()*.20;
    if(scoreAccents.has(name) || name==="furyCut" && variant===4)this.score.duck(this.effects);
    switch(name) {
      case "swing": this.hiss(.16,1100,.29,4800,"bandpass");this.tone(185+(Number(variant)||0)*22,.1,"triangle",.09,43);break;
      case "heavy":case "slam": this.hiss(.32,3200,.46,110);this.tone(113,.31,"sawtooth",.14,31);break;
      case "hit":this.hiss(.095,3260*variation,.49,340);this.tone(153*variation,.14,"sine",.41,40);this.tone(683*variation,.15,"triangle",.078,548*variation);break;
      case "block":this.tone(1160,.18,"triangle",.22,700);this.hiss(.07,4800,.21);break;
      case "break":
        this.hiss(.22,5100,.43,450);this.tone(189,.29,"triangle",.32,54);
        [1430,1051,777].forEach((f,i)=>this.tone(f,.29,"sine",.097,f*.68,i*.038));
        break;
      case "reflect":
        this.hiss(.15,3600,.22,720,"highpass");this.tone(670,.21,"triangle",.15,1480);
        break;
      case "hurt":this.tone(139,.19,"sawtooth",.17,43);this.hiss(.16,1600,.3,140);break;
      case "step":this.hiss(.085,[850,630,1420][variant]*variation,.25,160);this.tone([84,127,162][variant]*variation,.07,"sine",.17,44);break;
      case "jump":this.hiss(.095,400,.17,2000);break;
      case "roll":this.hiss(.21,1900*variation,.35,290);this.tone(85,.14,"sine",.17,43);break;
      case "dash":this.hiss(.25,800,.35,4200,"bandpass");this.tone(466,.18,"triangle",.1,175);break;
      case "doubleJump":this.hiss(.20,800,.21,2450,"bandpass");this.tone(333,.25,"sine",.10,490);break;
      case "fall":this.hiss(.34,variant==="skeleton"?3100:950,.31,180);this.tone(91,.31,"sine",.33,30);break;
      case "guard":this.hiss(.095,2400,.13,3800,"bandpass");break;
      case "tell":
        if(variant==="archer"){
          this.hiss(.41,940,.22,2600,"bandpass");this.tone(221,.4,"triangle",.09,355,0,.1);
        }else if(variant==="knight"){
          this.tone(483,.23,"triangle",.13,462);this.tone(725,.19,"sine",.11,705,.083);
        }else if(variant==="goblin"){
          this.tone(327,.18,"triangle",.14,512);this.hiss(.11,980,.2,2100);
        }else{
          this.hiss(.16,1700,.23,640);this.tone(580,.17,"triangle",.115,390);
        }
        break;
      case "windup":
        this.hiss(.19,1600,.19,3400,"bandpass");this.tone(581,.22,"triangle",.13,685);
        this.tone(884,.25,"sine",.085,978,.036);break;
      case "parry":this.tone(680,.36,"sine",.24);this.tone(1022,.45,"sine",.14,1022,.018);this.hiss(.09,3500,.25,1100);break;
      case "ready":
        this.tone(440,.36,"sine",.23);this.tone(659.25,.43,"triangle",.17,659.25,.095,.025);
        this.tone(880,.58,"sine",.19,880,.205,.025);break;
      case "fury":this.hiss(.61,520,.51,3600,"bandpass");this.tone(112,.76,"sine",.47,33);[220,330,440].forEach((f,i)=>this.tone(f,.64,"triangle",.10,f*1.01,i*.04,.12));break;
      case "furyCut":
        if(variant===4){
          this.hiss(.36,4700,.52,190);this.tone(161,.54,"sine",.39,42);
          [440,660,880].forEach((f,i)=>this.tone(f,.75,"triangle",.125,f,i*.035));
        }else{
          this.hiss(.20,900+variant*260,.41,4900,"bandpass");
          this.tone([330,440,554,660][variant]||330,.21,"sine",.16,180);
        }
        break;
      case "crownfall":
        this.hiss(.63,2700,.54,180);this.tone(146,.63,"sawtooth",.14,35);
        this.tone(104,.9,"sine",.37,30);this.tone(311,.49,"triangle",.14,73,.066);break;
      case "omen":
        this.tone(147,.4,"triangle",.23,82);this.tone(117,.46,"triangle",.16,65,.09);break;
      case "entrance":case "transform":this.tone(83,.59,"triangle",.24,52);this.tone(124,.7,"sine",.17,80);this.hiss(.46,640,.22,1480,"bandpass");break;
      case "shadow":this.hiss(.31,1700,.23,420,"bandpass");this.tone(214,.38,"sine",.17,102);break;
      case "triumph":[196,246.94,293.66,392].forEach((f,i)=>this.tone(f,.72,"triangle",.12,f,i*.12,.07));break;
      case "arrow":this.tone(790,.1,"triangle",.08,275);this.hiss(.11,3400,.14,800);break;
      case "coin":this.tone(988,.11,"sine",.19);this.tone(1480,.21,"triangle",.12,1480,.058);break;
      case "bell":
        // Inharmonic overtones give the hanging bell a recognisable decay.
        this.hiss(.085,3200,.25,480);
        [220,453,588,877,1216].forEach((f,i)=>this.tone(f,2.25-i*.29,"sine",.23/(1+i*.7),f*.998));
        break;
      case "seal":
        this.tone(147,.67,"triangle",.17,110);
        [293.66,440,587.33,739.99].forEach((f,i)=>this.tone(f,.79,"sine",.17,f,i*.074,.026));
        break;
      case "rune":
        this.hiss(.23,3300,.22,520);
        [220,660,880,1320].forEach((f,i)=>this.tone(f,.87,"triangle",.19/(1+i*.34),f,i*.052));
        break;
      case "ward":
        this.hiss(.25,720,.26,2950,"bandpass");this.tone(247,.39,"triangle",.21,330);
        this.tone(494,.43,"sine",.15,660,.03);break;
      case "heal":case "checkpoint":case "win":
        (name==="win"?[196,246.94,293.66,392,493.88]:[293.66,349.23,440]).forEach((n,i)=>this.tone(n,.8,"sine",.21,n,i*.105,.033));break;
      case "death":this.tone(146.83,1.1,"triangle",.24,73.42);break;
      case "start":this.tone(293.66,.35,"triangle",.19);this.tone(440,.48,"sine",.18,440,.07);break;
    }
  }
  update(zone,boss,mode,game) {
    if(!this.ctx || this.ctx.state!=="running" || document.hidden)return;
    const t=this.ctx.currentTime,realm=["forest","village","castle"][zone];
    const combat=boss && !boss.dead && !["title","victory"].includes(mode);
    const cue=combat?(boss.type==="king"?"king"+boss.phase:boss.type):mode==="title"?"forest":realm;
    const player=mode==="play" && !combat && game?.restAt==null ? game?.player : null;
    if(!player || this.zone!==zone)this.battleUntil=0;
    this.zone=zone;
    // Let the groove ring out over a dodge or knockback without repeatedly
    // starting/stopping the underlying theme as enemies move in and out.
    if(player && game.enemies.some(e=>!e.dead && e!==game.boss &&
      Math.abs(e.x-player.x)<(e.type==="archer"?235:182) && Math.abs(e.y-player.y)<118)){
      this.battleUntil=t+.72;
    }
    const quiet=mode==="pause" || mode==="forge" || mode==="dead";
    this.score.update(cue,t,this.music && !this.muted && this.volume>0,t<this.battleUntil,quiet);
    if(this.muted || !this.volume || !this.effects || quiet || t<this.ambientAt)return;
    this.ambientAt=t+3.1+Math.random()*3.2;
    if(zone===0){this.hiss(1.7,520,.087,1340,"bandpass");this.hiss(.35,2600,.032,1720,"highpass");}
    else if(zone===1){this.hiss(1.5,780,.072,240,"bandpass");this.tone(154,.49,"triangle",.035,112);}
    else{this.hiss(1.85,370,.079,170,"bandpass");this.hiss(.095,2200,.086,690);}
  }
};
