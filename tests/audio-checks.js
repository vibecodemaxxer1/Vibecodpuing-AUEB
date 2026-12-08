"use strict";
// Exercise the real synthesizer, loop boundary and crossfade with offline PCM.
// No sound is sent to the device and these checks never change saved settings.
window.audioChecks=(async()=>{
  const output=document.getElementById("results"),names=Object.keys(HK.sheets);
  for(let i=0;i<names.length;i++){
    const from=names[i],to=names[(i+1)%names.length];
    const result={name:"Audio · "+from+" loop and crossfade into "+to,pass:false,detail:""};
    try{
      const rate=22050,sheet=HK.sheets[from],boundary=sheet.bar;
      const change=boundary+.55,seconds=change+1.03;
      const ctx=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate),noise=ctx.createBuffer(1,rate,rate);
      const rnd=HK.random(214);const samples=noise.getChannelData(0);for(let n=0;n<samples.length;n++)samples[n]=rnd()*2-1;
      const score=new HK.Score(ctx,ctx.destination,noise);
      score.switchTo(from,0);const ch=score.channels[0];ch.start=boundary-sheet.length;
      ch.idx=sheet.notes.findIndex(n=>n.at>=sheet.length-boundary-.001);
      for(let t=0;t<seconds;t+=.045)score.update(t<change?from:to,t);
      const mix=await ctx.startRendering(),data=mix.getChannelData(0);
      let peak=0;for(const sample of data)peak=Math.max(peak,Math.abs(sample));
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
    checkResults.push(result);output.textContent+="\n\n"+(result.pass?"PASS":"FAIL")+"  "+result.name+"\n      "+result.detail;
  }
  return checkResults;
})();
