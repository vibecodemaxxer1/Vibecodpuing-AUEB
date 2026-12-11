"use strict";
// Exercise the real synthesizer, loop boundary and crossfade with offline PCM.
// No sound is sent to the device and these checks never change saved settings.
window.audioChecks=(async()=>{
  const output=document.getElementById("results"),names=Object.keys(HK.sheets);
  const rate=22050;
  function report(result){
    checkResults.push(result);output.textContent+="\n\n"+(result.pass?"PASS":"FAIL")+"  "+result.name+"\n      "+result.detail;
  }
  function mixer(seconds){
    const sound=new HK.Audio();
    Object.assign(sound,{muted:false,volume:1,effects:1,music:true});
    sound.connect(new OfflineAudioContext(2,Math.ceil(seconds*rate),rate));
    return sound;
  }
  function peakOf(data){
    let peak=0;for(const sample of data)peak=Math.max(peak,Math.abs(sample));
    return peak;
  }
  async function check(name,run){
    const result={name:"Audio · "+name,pass:false};
    try {result.detail=await run();result.pass=true;}catch(error){result.detail=error.message;}
    report(result);
  }
  for(let i=0;i<names.length;i++){
    const from=names[i],to=names[(i+1)%names.length];
    const result={name:"Audio · "+from+" loop and crossfade into "+to,pass:false,detail:""};
    try{
      const sheet=HK.sheets[from],boundary=sheet.bar;
      const change=boundary+.55,seconds=change+1.03;
      const ctx=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate),noise=ctx.createBuffer(1,rate,rate);
      const rnd=HK.random(214);const samples=noise.getChannelData(0);for(let n=0;n<samples.length;n++)samples[n]=rnd()*2-1;
      const score=new HK.Score(ctx,ctx.destination,noise);
      score.switchTo(from,0);const ch=score.channels[0];ch.start=boundary-sheet.length;
      ch.idx=sheet.notes.findIndex(n=>n.at>=sheet.length-boundary-.001);
      for(let t=0;t<seconds;t+=.045)score.update(t<change?from:to,t);
      const mix=await ctx.startRendering(),data=mix.getChannelData(0);
      const peak=peakOf(data);
      if(!(peak>.02 && peak<.99))throw Error("peak outside mix headroom: "+peak);
      let minimum=1;
      for(let t=boundary-.15;t<seconds-.09;t+=.07){
        let sum=0;const start=Math.floor(t*rate),length=Math.round(.06*rate);
        for(let n=start;n<start+length;n++)sum+=data[n]**2;
        minimum=Math.min(minimum,Math.sqrt(sum/length));
      }
      if(!(minimum>.0006))throw Error("unexpected silence across loop or transition: "+minimum);
      if(ch.cycle<1 || score.current!==to)throw Error("transport transition failed");
      result.pass=true;result.detail="Peak "+peak.toFixed(3)+", minimum transition RMS "+minimum.toFixed(4);
    }catch(error){result.detail=error.message;}
    report(result);
  }
  await check("Realm percussion joins and leaves on the existing beat",async()=>{
    const counts=[];
    for(const name of ["forest","village","castle"]){
      const {bar}=HK.sheets[name],sound=mixer(bar*2),score=sound.score;
      const beats=[],play=score.voice.bind(score);
      score.voice=(note,at,bus)=>{if(note.battle)beats.push(at);play(note,at,bus);};
      score.update(name,0);
      const track=score.channels[0];
      for(let t=.04;t<bar*2;t+=.04)score.update(name,t,true,t>.2 && t<bar-.18);
      if(track!==score.channels[0] || beats.length<3 || beats.some(t=>t<.2 || t>bar)){
        throw Error(name+" rhythm lost playhead or continued into rest");
      }
      const peak=peakOf((await sound.ctx.startRendering()).getChannelData(0));
      if(!(peak>.02 && peak<.95))throw Error(name+" battle mix peak "+peak);
      counts.push(name+" "+beats.length);
    }
    return "Scheduled combat accents · "+counts.join(", ");
  });
  await check("Full-volume Fury finisher and simultaneous defeats",async()=>{
    const sound=mixer(.9);
    sound.play("furyCut",4);
    for(let i=0;i<8;i++){sound.play("hit");sound.play("fall","skeleton");}
    sound.play("seal");
    const mix=await sound.ctx.startRendering();
    const peak=Math.max(peakOf(mix.getChannelData(0)),peakOf(mix.getChannelData(1)));
    if(!(peak>.1 && peak<.95))throw Error("Impact peak outside headroom "+peak);
    return "Combined peak "+peak.toFixed(3);
  });
  await check("Music mute during ducking and independent effects fade",async()=>{
    const sound=mixer(.6),score=sound.score;
    // Keep a sustained input on the score bus throughout the mute test.
    const tone=sound.ctx.createOscillator();tone.connect(score.volume);tone.start();tone.stop(.6);
    score.update("forest",0);sound.play("bell");
    sound.effects=0;sound.apply(false);
    score.update("forest",.04,false);
    const samples=(await sound.ctx.startRendering()).getChannelData(0);
    const head=peakOf(samples.subarray(0,rate*.05)),tail=peakOf(samples.subarray(rate*.4));
    if(!(head>.04 && tail<.0001))throw Error("Unexpected levels "+head+" then "+tail);
    return "Peak before mute "+head.toFixed(3)+", after rebound "+tail.toFixed(5);
  });
  return checkResults;
})();
