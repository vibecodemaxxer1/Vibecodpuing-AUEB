"use strict";
HK.Audio = class {
  constructor() {
    let settings = {};
    try { settings = JSON.parse(localStorage.getItem("hk-audio") || "{}") || {}; } catch {}
    this.volume = HK.clamp(Number.isFinite(settings.volume) ? settings.volume : .65,0,1);
    this.muted = !!settings.muted;
    this.music = settings.music !== false;
    this.motion = settings.motion !== false;
    this.ambientAt = 0;
    this.zone=0;
  }
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        const n = Math.round(this.ctx.sampleRate * 1.5);
        this.noise = this.ctx.createBuffer(1,n,this.ctx.sampleRate);
        const data = this.noise.getChannelData(0);
        for(let i=0;i<n;i++) data[i] = Math.random()*2-1;
        this.score=new HK.Score(this.ctx,this.master,this.noise);
        this.apply(false);
      } catch { this.ctx = null; return; }
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(()=>{});
  }
  apply(save = true) {
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume*.54,this.ctx.currentTime,.018);
    if (save) try { localStorage.setItem("hk-audio",JSON.stringify({volume:this.volume,muted:this.muted,music:this.music,motion:this.motion})); } catch {}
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
    osc.connect(amp);amp.connect(this.master);osc.start(t);osc.stop(t+duration+.02);
    osc.onended=()=>{osc.disconnect();amp.disconnect();};
  }
  hiss(duration, cutoff, gain, end = cutoff, filter = "lowpass") {
    if (!this.ctx || this.muted || !this.volume) return;
    const c=this.ctx,t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();
    s.buffer=this.noise;s.loop=true;f.type=filter;f.Q.value=.7;
    f.frequency.setValueAtTime(cutoff,t);f.frequency.exponentialRampToValueAtTime(end,t+duration);
    a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(gain,t+Math.min(.018,duration*.3));a.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(f);f.connect(a);a.connect(this.master);s.start(t,Math.random());s.stop(t+duration+.025);
    s.onended=()=>{s.disconnect();f.disconnect();a.disconnect();};
  }
  play(name, variant=0) {
    if (!this.ctx || this.muted) return;
    const variation=.90+Math.random()*.20;
    if(["hit","parry","slam","fury","transform"].includes(name))this.score.duck();
    switch(name) {
      case "swing": this.hiss(.16,1100,.29,4800,"bandpass");this.tone(185+variant*22,.1,"triangle",.09,43);break;
      case "heavy":case "slam": this.hiss(.32,3200,.46,110);this.tone(113,.31,"sawtooth",.14,31);break;
      case "hit":this.hiss(.095,3260*variation,.49,340);this.tone(153*variation,.14,"sine",.41,40);this.tone(683*variation,.15,"triangle",.078,548*variation);break;
      case "block":this.tone(1160,.18,"triangle",.22,700);this.hiss(.07,4800,.21);break;
      case "hurt":this.tone(139,.19,"sawtooth",.17,43);this.hiss(.16,1600,.3,140);break;
      case "step":this.hiss(.085,[850,630,1420][variant]*variation,.25,160);this.tone([84,127,162][variant]*variation,.07,"sine",.17,44);break;
      case "jump":this.hiss(.095,400,.17,2000);break;
      case "roll":case "dash":this.hiss(.21,1900*variation,.35,290);this.tone(85,.14,"sine",.17,43);break;
      case "doubleJump":this.hiss(.20,800,.21,2450,"bandpass");this.tone(333,.25,"sine",.10,490);break;
      case "fall":this.hiss(.34,variant==="skeleton"?3100:950,.31,180);this.tone(91,.31,"sine",.33,30);break;
      case "guard":case "windup":this.hiss(.095,2400,.13,3800,"bandpass");break;
      case "parry":this.tone(680,.36,"sine",.24);this.tone(1022,.45,"sine",.14,1022,.018);this.hiss(.09,3500,.25,1100);break;
      case "ready":
        this.tone(440,.36,"sine",.23);this.tone(659.25,.43,"triangle",.17,659.25,.095,.025);
        this.tone(880,.58,"sine",.19,880,.205,.025);break;
      case "fury":case "crownfall":this.hiss(.61,520,.51,3600,"bandpass");this.tone(112,.76,"sine",.47,33);[220,330,440].forEach((f,i)=>this.tone(f,.64,"triangle",.10,f*1.01,i*.04,.12));break;
      case "furyCut":this.hiss(.20,900+variant*260,.41,4900,"bandpass");this.tone(369+variant*41,.21,"sine",.16,180);break;
      case "omen":case "entrance":case "transform":this.tone(83,.59,"triangle",.24,52);this.tone(124,.7,"sine",.17,80);this.hiss(.46,640,.22,1480,"bandpass");break;
      case "shadow":this.hiss(.31,1700,.23,420,"bandpass");this.tone(214,.38,"sine",.17,102);break;
      case "triumph":[196,246.94,293.66,392].forEach((f,i)=>this.tone(f,.72,"triangle",.12,f,i*.12,.07));break;
      case "arrow":this.tone(790,.1,"triangle",.08,275);this.hiss(.11,3400,.14,800);break;
      case "coin":this.tone(988,.11,"sine",.19);this.tone(1480,.21,"triangle",.12,1480,.058);break;
      case "heal":case "checkpoint":case "win":
        (name==="win"?[196,246.94,293.66,392,493.88]:[293.66,349.23,440]).forEach((n,i)=>this.tone(n,.8,"sine",.21,n,i*.105,.033));break;
      case "death":this.tone(146.83,1.1,"triangle",.24,73.42);break;
      case "start":this.tone(293.66,.35,"triangle",.19);this.tone(440,.48,"sine",.18,440,.07);break;
    }
  }
  update(zone,boss,mode) {
    if(!this.ctx || this.ctx.state!=="running" || document.hidden)return;
    const t=this.ctx.currentTime,realm=["forest","village","castle"][zone];
    const combat=boss && !boss.dead && !["title","victory"].includes(mode);
    const cue=combat?(boss.type==="king"?"king"+boss.phase:boss.type):mode==="title"?"forest":realm;
    this.score.update(cue,t,this.music && !this.muted && this.volume>0);
    if(this.muted || t<this.ambientAt)return;
    this.ambientAt=t+3.1+Math.random()*3.2;
    if(zone===0){this.hiss(1.7,520,.087,1340,"bandpass");this.hiss(.35,2600,.032,1720,"highpass");}
    else if(zone===1){this.hiss(1.5,780,.072,240,"bandpass");this.tone(154,.49,"triangle",.035,112);}
    else{this.hiss(1.85,370,.079,170,"bandpass");this.hiss(.095,2200,.086,690);}
  }
};
