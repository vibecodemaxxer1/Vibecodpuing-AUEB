"use strict";
(() => {
  // Original sixteen-bar arrangements. Pitches are scale degrees, with the
  // second eight bars answering the opening phrase and resolving into the loop.
  const themes={
    forest:{bpm:88,beats:3,tonic:50,scale:[0,2,3,5,7,9,10],lead:"flute",bed:"viola",pluck:"lute",
      bass:[0,3,6,0,2,3,4,0,5,3,0,6,3,2,4,0],
      melody:["4:1 6:.5 7:1.5","9:1 7:1 6:1","4:1.5 2:.5 3:1","0:2 -:1","2:.5 4:.5 6:1 8:1","7:1.5 5:.5 3:1","4:2 3:.5 1:.5","0:2 -:1"]},
    village:{bpm:67,beats:4,tonic:50,scale:[0,1,3,5,7,8,10],lead:"cello",bed:"choir",pluck:"dulcimer",
      bass:[0,5,1,0,3,1,4,4,5,3,0,1,5,1,4,0],
      melody:["4:2 3:1 1:1","0:3 -:1","1:1.5 2:.5 1:2","0:4","3:2 5:1 4:1","2:1 1:2 -:1","-:1 4:2 3:1","1:3 0:1"]},
    castle:{bpm:74,beats:4,tonic:45,scale:[0,2,3,5,7,8,11],lead:"horn",bed:"choir",pluck:"viola",
      bass:[0,0,5,4,3,1,4,0,5,3,6,4,1,3,4,0],
      melody:["0:2 -:1 4:1","6:1 7:3","5:2 3:2","4:3 -:1","3:1.5 2:.5 0:2","1:2 3:1 5:1","6:2 4:2","0:3 -:1"]},
    guardian:{bpm:114,beats:4,tonic:45,scale:[0,2,3,5,7,9,10],lead:"horn",bed:"cello",pluck:"lute",drums:1,
      bass:[0,0,3,6,5,3,4,0,2,3,6,4,5,3,4,0],
      melody:["0:1 -:.5 2:.5 4:2","3:.75 2:.25 0:1 4:2","5:1 4:1 3:2","6:1 4:1 2:2","5:1.5 4:.5 2:2","3:1 5:1 7:2","8:1 6:1 4:2","0:3 -:1"]},
    executioner:{bpm:124,beats:4,tonic:43,scale:[0,1,3,5,7,8,10],lead:"cello",bed:"horn",pluck:"dulcimer",drums:2,
      bass:[0,1,0,4,5,1,4,0,3,1,5,4,0,1,4,0],
      melody:["0:1.5 1:.5 4:1 -:1","5:1 4:.5 1:.5 0:2","0:.5 2:.5 4:1 7:2","6:1 4:1 -:2","5:2 3:1 1:1","1:.5 0:.5 1:1 4:2","4:1.5 3:.5 1:1 0:1","0:3 -:1"]},
    king1:{bpm:98,beats:4,tonic:45,scale:[0,2,3,5,7,8,11],lead:"horn",bed:"viola",pluck:"dulcimer",drums:1,
      bass:[0,5,3,4,0,6,4,0,5,3,1,4,3,5,4,0],
      melody:["0:1.5 4:.5 7:2","6:1 5:1 2:2","3:2 2:1 0:1","4:3 -:1","7:1.5 6:.5 4:2","6:1 3:1 1:2","4:2 6:1 4:1","0:3 -:1"]},
    king2:{bpm:112,beats:4,tonic:45,scale:[0,1,3,5,7,8,11],lead:"choir",bed:"cello",pluck:"viola",drums:2,
      bass:[0,5,1,4,0,6,4,0,5,3,1,4,3,5,4,0],
      melody:["7:1.5 6:.5 4:2","5:1 4:.5 2:.5 1:2","1:1 3:1 7:2","6:3 -:1","0:1 4:1 7:2","8:1.5 6:.5 3:2","4:1 6:1 8:2","7:3 -:1"]},
    king3:{bpm:134,beats:4,tonic:45,scale:[0,2,3,5,7,8,11],lead:"horn",bed:"choir",pluck:"viola",drums:3,
      bass:[0,5,3,4,0,6,4,0,5,3,1,4,3,5,4,0],
      melody:["0:.5 4:.5 7:1 9:2","8:1 7:1 5:2","3:.5 5:.5 7:1 10:2","6:1.5 4:.5 6:2","7:1 9:1 11:2","10:1 8:.5 6:.5 3:2","4:.5 6:.5 8:1 6:2","7:3 4:1"]}
  };
  const voices={
    flute:{harm:[1,.19,.15,.035,.02],attack:.083,release:.24,cut:3600,pan:.18,vib:7},
    viola:{harm:[.85,.56,.47,.29,.25,.19,.12,.08,.04],attack:.13,release:.34,cut:2500,pan:-.32,vib:5},
    cello:{harm:[1,.66,.5,.38,.24,.21,.13,.09],attack:.12,release:.39,cut:1550,pan:-.14,vib:6},
    horn:{harm:[.9,.61,.41,.26,.17,.09,.04],attack:.135,release:.32,cut:1900,pan:.12,vib:2},
    choir:{harm:[.61,.3,.2,.39,.45,.16,.09,.13,.20,.10],attack:.22,release:.54,cut:2150,pan:.27,vib:4},
    lute:{harm:[1,.68,.30,.34,.15,.12,.10,.08,.04],attack:.009,release:.35,cut:3500,pan:-.29,pluck:true},
    dulcimer:{harm:[1,.27,.39,.24,.13,.09,.14,.08],attack:.006,release:.49,cut:2900,pan:.36,pluck:true}
  };
  const hz=midi=>440*2**((midi-69)/12);
  // Quiet passages and fights share a playhead. Negative accents are taps
  // on the rim, positive ones are low drum strokes, in beats within the bar.
  const battleRhythms={
    forest: [[0,.31],[.75,-.12],[1.5,-.14],[2,.19],[2.5,-.1]],
    village:[[0,.32],[.5,-.12],[1.5,.20],[2,-.18],[2.75,-.12],[3.5,.19]],
    castle: [[0,.33],[.75,-.13],[1,.23],[1.5,-.11],[2,.27],[2.5,-.14],[3,-.17],[3.75,-.11]]
  };
  function arrange(name){
    const theme=themes[name],beat=60/theme.bpm,notes=[],rand=HK.random(441+theme.bpm);
    const pitch=d=>theme.tonic+theme.scale[((d%7)+7)%7]+12*Math.floor(d/7);
    function note(at,len,voice,degree,octave,gain,battle=false){
      notes.push({at:at*beat,len:len*beat,voice,freq:hz(pitch(degree)+octave*12),gain:gain*(.92+rand()*.13),drift:rand(),battle});
    }
    for(let b=0;b<16;b++){
      const base=b*theme.beats,root=theme.bass[b],beats=theme.beats,answer=b>=8;
      note(base,beats*.92,"cello",root,-1,.19);
      for(const [j,gain] of [[2,.086],[4,.105]])note(base+.025*j,beats-.18,theme.bed,root+j,0,gain);
      const pattern=theme.drums?[0,.75,1.5,2,2.5,3.5]:name==="forest"?[0,.5,1,2,2.5]:name==="village"?[.5,2.5]:[0,1.5,3];
      pattern.forEach((v,i)=>note(base+v,.46,theme.pluck,root+[0,4,2,7,4,2][i],0,.12));
      let cursor=0;
      for(const token of theme.melody[b%8].split(" ")){
        const [degree,span]=token.split(":"),len=Number(span);
        if(degree!=="-"){
          const d=Number(degree)+(answer && b%4===0?2:0);
          note(base+cursor+.016,len*.90,theme.lead,d,theme.lead==="cello"?0:1,.25);
          if(answer && b%2===0 && len>=1)note(base+cursor+.09,len*.75,"viola",d-2,0,.094);
        }cursor+=len;
      }
      if(theme.drums){
        const hits=theme.drums===1?[0,2,3.5]:theme.drums===2?[0,.75,2,2.75,3.5]:[0,.5,1.5,2,2.75,3.5,3.75];
        hits.forEach((v,i)=>note(base+v,.35,i%3===0?"drum":"frame",0,-1,i%3===0?.37:.16));
      }else if(battleRhythms[name]){
        for(const [at,gain] of battleRhythms[name]){
          note(base+at,.35,gain>0?"drum":"frame",0,-1,Math.abs(gain),true);
        }
      }
    }
    return {notes:notes.sort((a,b)=>a.at-b.at),length:16*theme.beats*beat,bar:theme.beats*beat};
  }
  const sheets=Object.fromEntries(Object.keys(themes).map(name=>[name,arrange(name)]));
  class Score{
    constructor(c,output,noise){
      this.c=c;this.noise=noise;this.channels=[];this.waves={};
      // Separate mute/pause from impact ducking so a scheduled rebound can
      // never override the player's music setting.
      this.gate=c.createGain();this.gate.connect(output);
      this.volume=c.createGain();this.volume.gain.value=.36;this.volume.connect(this.gate);
      const room=c.createConvolver(),length=Math.floor(c.sampleRate*1.35),ir=c.createBuffer(2,length,c.sampleRate),rand=HK.random(98);
      for(let k=0;k<2;k++){const a=ir.getChannelData(k);for(let n=0;n<length;n++)a[n]=(rand()*2-1)*(1-n/length)**3.6;}
      room.buffer=ir;this.room=room;const wet=c.createGain();wet.gain.value=.22;room.connect(wet);wet.connect(this.volume);
      for(const [name,v] of Object.entries(voices)){
        const imag=Float32Array.from([0,...v.harm]);this.waves[name]=c.createPeriodicWave(new Float32Array(imag.length),imag);
      }
    }
    switchTo(name,t){
      if(this.current===name)return;
      const old=this.channels.at(-1),sheet=sheets[name],bus=this.c.createGain();
      const related=old && name.startsWith("king") && old.name.startsWith("king");
      const bar=related?Math.floor(Math.max(0,t-old.start)/old.sheet.bar)%16:0;
      if(old){old.end=t+1.05;old.bus.gain.cancelAndHoldAtTime?.(t);old.bus.gain.linearRampToValueAtTime(.0001,old.end);}
      bus.gain.setValueAtTime(.0001,t);bus.gain.linearRampToValueAtTime(1,t+(old?.94:.44));
      bus.connect(this.volume);bus.connect(this.room);
      const offset=bar*sheet.bar;
      this.channels.push({name,bus,sheet,start:t+.025-offset,idx:Math.max(0,sheet.notes.findIndex(n=>n.at>=offset)),cycle:0,end:Infinity});
      this.current=name;
    }
    voice(n,t,bus){
      const c=this.c,amp=c.createGain(),osc=c.createOscillator(),filter=c.createBiquadFilter();
      const nodes=[amp,filter,osc];filter.type="lowpass";filter.Q.value=.55;
      let end;
      if(n.voice==="drum"||n.voice==="frame"){
        const low=n.voice==="drum";end=t+(low?.35:.17);
        osc.frequency.setValueAtTime(low?112:217,t);osc.frequency.exponentialRampToValueAtTime(low?44:107,end);
        filter.frequency.value=low?1600:2900;amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(n.gain,t+.006);amp.gain.exponentialRampToValueAtTime(.0001,end);
        const noise=c.createBufferSource(),skin=c.createBiquadFilter(),gain=c.createGain();noise.buffer=this.noise;
        skin.type="bandpass";skin.frequency.value=low?520:1760;gain.gain.setValueAtTime(low?.40:.72,t);gain.gain.exponentialRampToValueAtTime(.001,t+.11);
        noise.connect(skin);skin.connect(gain);gain.connect(amp);noise.start(t,n.drift*.4);noise.stop(end);nodes.push(noise,skin,gain);
      }else{
        const v=voices[n.voice],attack=Math.min(v.attack,n.len*.37),release=v.release;
        end=t+n.len+release;osc.setPeriodicWave(this.waves[n.voice]);osc.frequency.value=n.freq;
        filter.frequency.setValueAtTime(v.pluck?v.cut:Math.min(v.cut,n.freq*3.1),t);
        filter.frequency.exponentialRampToValueAtTime(v.pluck?Math.max(420,n.freq*2):v.cut,t+Math.max(.07,n.len*.65));
        amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(n.gain,t+attack);
        amp.gain.exponentialRampToValueAtTime(n.gain*(v.pluck?.18:.79),t+n.len);
        amp.gain.exponentialRampToValueAtTime(.0001,end);
        const pan=c.createStereoPanner();pan.pan.value=v.pan+(n.drift-.5)*.11;filter.connect(pan);pan.connect(amp);nodes.push(pan);
        if(!v.pluck){
          const vib=c.createOscillator(),depth=c.createGain();vib.frequency.value=4.5+n.drift;depth.gain.setValueAtTime(0,t);depth.gain.linearRampToValueAtTime(v.vib,t+.23);
          vib.connect(depth);depth.connect(osc.detune);vib.start(t);vib.stop(end);nodes.push(vib,depth);
          if(n.len>.6 && n.voice!=="flute"){
            const second=c.createOscillator(),layer=c.createGain();second.setPeriodicWave(this.waves[n.voice]);second.frequency.value=n.freq;second.detune.value=-5+n.drift*2;layer.gain.value=.26;
            second.connect(layer);layer.connect(filter);second.start(t);second.stop(end);nodes.push(second,layer);
          }
        }
      }
      if(n.voice==="drum"||n.voice==="frame")filter.connect(amp);
      osc.connect(filter);amp.connect(bus);osc.start(t);osc.stop(end+.008);
      osc.onended=()=>nodes.forEach(node=>node.disconnect());
    }
    update(name,t,enabled=true,battle=false,quiet=false){
      const level=enabled?(quiet?.42:1):0;
      if(this.level!==level){
        this.gate.gain.setTargetAtTime(level,t,enabled?.08:.025);
        this.level=level;
      }
      this.audible=enabled;
      if(!enabled)return;
      this.switchTo(name,t);
      this.channels=this.channels.filter(ch=>{
        if(t>ch.end+.6){ch.bus.disconnect();return false;}
        const sheet=ch.sheet;
        // Resume at the musical playhead after tab suspension.
        if(t-ch.start-ch.cycle*sheet.length>sheet.length){ch.cycle=Math.floor((t-ch.start)/sheet.length);ch.idx=0;}
        let next;
        while((next=ch.start+ch.cycle*sheet.length+sheet.notes[ch.idx].at)<Math.min(t+.16,ch.end)){
          const n=sheet.notes[ch.idx];
          if(next>=t-.014 && (!n.battle || battle))this.voice(n,Math.max(t+.001,next),ch.bus);
          if(++ch.idx===sheet.notes.length){ch.idx=0;ch.cycle++;}
        }
        return true;
      });
    }
    duck(amount=1){
      if(!this.audible)return;
      const t=this.c.currentTime,gain=this.volume.gain;
      gain.cancelScheduledValues(t);
      gain.setTargetAtTime(.36-.14*amount,t,.025);
      gain.setTargetAtTime(.36,t+.11,.15);
    }
  }
  HK.Score=Score;HK.sheets=sheets;
})();
