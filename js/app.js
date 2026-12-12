"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const paths={
    gamepad:'<path d="M7 6h10c2 0 3 2 4 5l1 5c.5 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.5 1-4-2l1-5c1-3 2-5 4-5Z"/><path d="M6 10v4m-2-2h4m8-1h.1m2 2h.1"/>',
    keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M7 15h10"/>',
    settings:'<path d="m9 3 1-1h4l1 3 3 1 2-1 2 4-2 2v3l2 2-2 4-3-1-2 1-1 2h-4l-1-3-3-1-2 1-2-4 2-2v-3L2 8l2-4 3 1 2-1Z"/><circle cx="12" cy="12" r="3.2"/>',
    sword:'<path d="m6 16 2 2L20 6l1-4-4 1Z" fill="currentColor" stroke="none"/><path d="m5 13 6 6m-4-3-4 5m-1-1 2 2" stroke-width="2.4"/>',
    arrow:'<path d="M3 12h16m-6-6 6 6-6 6"/>',
    book:'<path d="M12 6C8 3 5 4 2 5v14c3-1 6-2 10 1 4-3 7-2 10-1V5c-3-1-6-2-10 1Zm0 0v14"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    volume:'<path d="M3 9h4l5-4v14l-5-4H3Zm12 0c2 1 2 5 0 6m3-9c4 3 4 9 0 12"/>',
    muted:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
    expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    shrink:'<path d="M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6"/>',
    pause:'<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor" stroke="none"/>',
    close:'<path d="m5 5 14 14m0-14L5 19"/>',
    mouse:'<rect x="5" y="2" width="14" height="20" rx="6"/><path d="M12 2v9H5"/><path d="M7 8c0-2 1-4 3-4v5H7Z" fill="currentColor" stroke="none"/>'
  };
  function icon(el,name){
    el.dataset.icon=name;el.setAttribute("aria-hidden","true");
    el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
  }
  document.querySelectorAll("i[data-icon]").forEach(el=>icon(el,el.dataset.icon));
  document.querySelectorAll("canvas[data-pixel]").forEach(HK.uiIcon);
  HK.titleType($("wordmark"));
  const sound=new HK.Audio(),art=new HK.Art($("world")),keys=new HK.Keys();
  const key=code=>keys.label(code);
  let saved=null,page="",returnPage="",lastFocus=null,binding=null,storage=true,best=null,newBest=false;
  const totalFeats=HK.levels.reduce((n,l)=>n+l.seals.length,0);
  const prefs={assist:false,hints:true,hold:false};
  function read(name){
    try{return JSON.parse(localStorage.getItem(name));}catch{return null;}
  }
  saved=HK.Road.restore(read("hk-journey"));
  const options=read("hk-options"),record=read("hk-best");
  if(Number.isInteger(record) && record>=0 && record<=totalFeats)best=record;
  for(const k in prefs)if(typeof options?.[k]==="boolean")prefs[k]=options[k];
  const game=new HK.Game({
    sound:(name,v)=>sound.play(name,v),
    mode:updateMode,
    notice:text=>{$("toast").textContent=text;$("toast").classList.toggle("visible",!!text);},
    save:s=>{saved=s;try{localStorage.setItem("hk-journey",JSON.stringify(s));storage=true;}catch{storage=false;}}
  });
  HK.game=game;
  function syncSave(){
    $("start").querySelector("span").textContent=saved?"Continue Journey":"Begin Journey";
    $("new-run").hidden=!saved;
    $("save-location").textContent=best!==null?"Best journey · "+best+" / "+totalFeats+" feats":
      saved?"Feats · "+saved.feats+" / "+totalFeats:"The Forgotten Forest";
    document.querySelector(".story").textContent=saved?
      HK.levels[saved.zone].name+" · "+(saved.bossRetry?"Arena shrine":saved.x>HK.levels[saved.zone].arenaLeft?"East gate":saved.runes.length>saved.zone?"Sword shrine":"Trailhead"):
      "Break the seals of a fallen kingdom.";
  }
  function syncKeys(){
    game.assist=prefs.assist;game.holdAttack=prefs.hold;
    const codes=["KeyA","KeyD","Space","KeyJ","KeyK","ShiftLeft"];
    document.querySelectorAll(".control-grid kbd:not(.mouse-key)").forEach((el,i)=>{if(codes[i])el.textContent=key(codes[i]);});
    document.querySelector(".fury-key-hint kbd").textContent=key("KeyL");
    $("world").setAttribute("aria-label","Sword adventure. Move with "+key("KeyA")+" and "+key("KeyD")+
      ", jump with "+key("Space")+", slash with "+key("KeyJ")+", heavy with "+key("KeyK")+", parry with "+key("KeyF")+". Escape pauses.");
  }
  function syncAudio(){
    const v=Math.round(sound.volume*100);
    $("volume").value=v;$("volume").style.setProperty("--fill",v+"%");$("volume-label").textContent=v+"%";
    icon($("mute").querySelector("i"),sound.muted||!v?"muted":"volume");
    $("mute").setAttribute("aria-label",sound.muted?"Unmute audio":"Mute audio");$("mute").setAttribute("aria-pressed",sound.muted);
    $("mute").title=sound.muted?"Unmute audio":"Mute audio";
    if($("setting-volume")){$("setting-volume").value=v;$("setting-volume").style.setProperty("--fill",v+"%");$("setting-mute").checked=sound.muted;}
  }
  function setVolume(value){sound.unlock();sound.volume=value/100;sound.muted=false;sound.apply();syncAudio();}
  $("volume").addEventListener("input",e=>setVolume(e.target.value));
  $("mute").onclick=()=>{sound.unlock();sound.muted=!sound.muted;sound.apply();syncAudio();};
  function closePanel(){
    page="";binding=null;$("overlay").hidden=true;
    for(const id of ["nav-game","nav-controls","nav-settings"])$(id).classList.toggle("active",id==="nav-game");
  }
  function updateMode(mode){
    closePanel();
    $("title-screen").hidden=mode!=="title";$("hud").hidden=mode==="title" || mode==="victory";
    $("touch-pad").hidden=mode!=="play";$("game").classList.toggle("playing",mode!=="title");
    $("mode-label").textContent=({title:"Main menu",play:game.level.name,pause:"Paused",dead:"Journey ended",forge:"Sword shrine",victory:"Kingdom restored"})[mode];
    if(mode==="victory"){
      saved=null;newBest=best===null || game.feats>best;best=Math.max(best??0,game.feats);
      try{
        localStorage.removeItem("hk-journey");
        localStorage.setItem("hk-best",JSON.stringify(best));
      }catch{storage=false;}
    }
    if(["pause","dead","victory","forge"].includes(mode))panel(mode);
    if(mode==="play")$("world").focus({preventScroll:true});
    if(mode==="title"){syncSave();$("start").focus({preventScroll:true});}
  }
  function btn(label,fn,primary=false){
    const b=document.createElement("button");b.className=primary?"gold-button":"dark-button";b.textContent=label;b.onclick=fn;$("dialog-content").appendChild(b);return b;
  }
  function paragraph(text){const e=document.createElement("p");e.textContent=text;$("dialog-content").appendChild(e);}
  function earnedRunes(){
    const row=document.createElement("div");row.className="earned-runes";
    for(const rune of HK.Road.runes.flat()){
      if(!game.runes.has(rune.id))continue;
      const item=document.createElement("div"),icon=document.createElement("canvas");
      icon.width=24;icon.height=26;icon.setAttribute("aria-hidden","true");HK.runeIcon(icon,rune.id);
      item.append(icon,rune.name);item.title=rune.detail;
      row.appendChild(item);
    }
    $("dialog-content").appendChild(row);
  }
  function openPanel(name){
    if(page===name){leavePanel();return;}
    if(!page)lastFocus=document.activeElement;
    if(game.mode==="play"){game.pause();returnPage="play";}
    else if(!["help","settings","keys"].includes(page))returnPage=game.mode;
    panel(name);
  }
  function leavePanel(){
    if(page==="forge")return;
    if(page==="keys")return panel("settings");
    if(page==="pause")return game.resume();
    if(page==="dead"||page==="victory")return game.title();
    if(returnPage==="play" && game.mode==="pause")game.resume();
    else if(["pause","dead","victory","forge"].includes(game.mode))panel(game.mode);
    else{closePanel();(lastFocus?.isConnected?lastFocus:$("start")).focus({preventScroll:true});}
  }
  function option(label,id,type,initial,update){
    const row=document.createElement("label"),field=document.createElement("input");
    row.className="option";row.append(label,field);field.type=type;field.id="setting-"+id;
    if(type==="range"){
      field.min=0;field.max=100;field.value=Math.round(initial*100);
      const sync=()=>field.style.setProperty("--fill",field.value+"%");
      field.oninput=()=>{sync();update(Number(field.value));};sync();
    }else{
      field.checked=initial;field.onchange=()=>update(field.checked);
    }
    $("dialog-content").appendChild(row);
  }
  function settings(){
    option("Master volume","volume","range",sound.volume,setVolume);
    option("Sound effects","effects","range",sound.effects,v=>{sound.unlock();sound.effects=v/100;sound.apply();});
    for(const [id,title] of [["music","Background music"],["mute","Mute all audio"],["motion","Screen shake & flashes"]]){
      const field=id==="mute"?"muted":id;
      option(title,id,"checkbox",sound[field],v=>{
        sound.unlock();sound[field]=v;sound.apply();syncAudio();
        $("game").classList.toggle("still",!sound.motion);
      });
    }
    for(const [id,title] of [["hints","Combat tips"],["hold","Hold slash to chain attacks"],["assist","Assist · 40% less damage, easier parries"]]){
      option(title,id,"checkbox",prefs[id],v=>{
        prefs[id]=v;syncKeys();try{localStorage.setItem("hk-options",JSON.stringify(prefs));}catch{}
      });
    }
    syncAudio();btn("Change keys",()=>panel("keys"));btn("Done",leavePanel,true);
  }
  function bindings(){
    paragraph("Select an action, then press a key. Shared bindings swap. Arrows and right Shift stay available.");
    const grid=document.createElement("div");grid.className="bindings";$("dialog-content").appendChild(grid);
    for(const {code,label} of keys.actions){
      const b=btn(label,()=>{
        binding=code;
        $("capture").textContent="Press a key for "+label.toLowerCase()+" or Esc to cancel.";
        $("capture").scrollIntoView({block:"nearest"});
      });
      const k=document.createElement("kbd");k.textContent=key(code);b.dataset.bind=code;b.appendChild(k);grid.appendChild(b);
    }
    const status=document.createElement("p");status.id="capture";status.setAttribute("role","status");$("dialog-content").appendChild(status);
    btn("Restore default keys",()=>{keys.reset();syncKeys();panel("keys");});
    btn("Done",leavePanel,true);
  }
  function guide(){
    paragraph("Follow the gold diamonds. Defeat marked foes or slash a bell to break a seal. A bell also strikes nearby enemies.");
    const help=document.createElement("div");help.className="help-list";
    const down=key("KeyS")+" + ";
    const rows=[
      [key("KeyA")+" / "+key("KeyD"),"Move · tap twice to sprint"],[key("KeyR")+" + move","Hold to sprint"],
      [key("Space"),"Jump · again in air"],[key("ShiftLeft"),"Roll or air dash"],
      [key("KeyJ")+" / LMB","Slash · chain three cuts"],[key("KeyK"),"Heavy · break guard"],
      [down+key("KeyK"),"Launch · jump to follow"],[down+key("KeyJ"),"Slide under arrows"],
      [key("KeyJ")+" in air","Aerial slash"],[key("KeyK")+" in air","Plunge"],
      [key("KeyF"),"Parry or reflect an arrow"],[key("KeyL"),"Unleash full Fury"],
      [key("KeyW")+" / "+key("KeyS"),"Aim dash up / down"],["Esc","Pause / resume"]
    ];
    for(const [name,label] of rows){
      const row=document.createElement("div"),k=document.createElement("kbd");k.textContent=name;row.append(k,label);help.appendChild(row);
    }
    $("dialog-content").appendChild(help);
    paragraph("Optional feats earn 3 gold. At 12 gold, a ward blocks the next hit. Extra gold builds Fury. Knock a foe into a pit for 12 Fury. Shrines save your runes for this journey.");
    paragraph("Parry at the gold spark, dodge a red cross and attack under the twin chevrons. Hits and parries build Fury. Cast it near enemies for four protected cuts.");
    btn("Change keys",()=>panel("keys"));btn("Got it",leavePanel,true);
  }
  function panel(name){
    page=name;binding=null;$("overlay").hidden=false;$("dialog-content").replaceChildren();
    $("overlay").className="overlay "+name+"-guide";document.querySelector(".dialog").scrollTop=0;
    $("dialog-title").textContent=({help:"How to Play",settings:"Settings",keys:"Keyboard",pause:"Journey Paused",
      dead:"You Have Fallen",victory:"The Kingdom Awakens",forge:"Choose a Rune",fresh:"Begin Again?"})[name];
    $("dialog-close").hidden=["dead","victory","forge"].includes(name);
    for(const id of ["nav-game","nav-controls","nav-settings"])$(id).classList.toggle("active",id===(name==="help"?"nav-controls":name==="settings"||name==="keys"?"nav-settings":"nav-game"));
    if(name==="pause"){
      paragraph(game.level.name+" · "+game.sealIndex+" / "+game.level.seals.length+" seals · "+game.feats+" feats");
      if(game.runes.size)earnedRunes();
      if(!storage)paragraph("Browser storage unavailable. Checkpoints last until this tab closes.");
      btn("Resume Journey",()=>game.resume(),true);
      btn("How to Play",()=>openPanel("help"));btn("Settings",()=>openPanel("settings"));
      btn(game.bossRetry?"Retry Boss":"Retry Checkpoint",()=>game.restart());btn("Return to Title",()=>game.title());
    }else if(name==="forge"){
      paragraph("Health restored. Keep one technique for the rest of this journey.");
      const row=document.createElement("div");row.className="rune-choices";$("dialog-content").appendChild(row);
      for(const rune of HK.Road.runes[game.level.index]){
        const b=btn("",()=>HK.Road.choose(game,rune.id)),title=document.createElement("strong"),desc=document.createElement("span");
        const sprite=document.createElement("canvas");sprite.width=24;sprite.height=26;
        HK.runeIcon(sprite,rune.id);
        title.textContent=rune.name;desc.textContent=rune.detail;
        b.append(sprite,title,desc);row.appendChild(b);
      }
    }else if(name==="fresh"){
      paragraph("Starting over will replace your saved checkpoint in "+HK.levels[saved.zone].name+".");
      btn("Keep My Save",leavePanel,true);btn("Start a New Journey",()=>{sound.unlock();game.start();});
    }else if(name==="dead"){
      paragraph(HK.Guide.failure(game));btn(game.bossRetry?"Retry Boss":"Retry Checkpoint",()=>game.restart(),true);
      btn("Settings",()=>openPanel("settings"));btn("Return to Title",()=>game.title());
    }else if(name==="victory"){
      earnedRunes();
      paragraph(game.feats+" / "+totalFeats+" feats  ·  "+game.coins+" gold  ·  "+game.totalKills+" foes defeated");
      paragraph(game.feats===totalFeats?"All seals mastered in a single journey.":newBest?"Personal best · Try a different rune path next time.":"Best journey · "+best+" of "+totalFeats+" feats");
      btn("Begin a New Journey",()=>game.start(),true);btn("Return to Title",()=>game.title());
    }else if(name==="help")guide();
    else if(name==="settings")settings();
    else if(name==="keys")bindings();
    const target=$("dialog-content").querySelector("button,input")||$("dialog-close");target.focus({preventScroll:true});
  }
  function begin(){sound.unlock();sound.play("start");game.start(saved);}
  $("new-run").onclick=()=>openPanel("fresh");
  $("start").onclick=begin;$("title-help").onclick=()=>openPanel("help");$("nav-controls").onclick=()=>openPanel("help");$("nav-settings").onclick=()=>openPanel("settings");
  $("all-moves").onclick=()=>openPanel("help");
  $("nav-game").onclick=()=>{if(page==="keys")panel("settings");if(page==="help"||page==="settings"||page==="fresh")leavePanel();else if(game.mode==="pause")game.resume();$("game").scrollIntoView({block:"nearest"});};
  $("pause").onclick=()=>game.pause();$("dialog-close").onclick=leavePanel;
  $("overlay").addEventListener("click",e=>{if(e.target===$("overlay") && ["settings","help"].includes(page))leavePanel();});
  document.querySelector(".brand").onclick=()=>{if(page==="help"||page==="settings")leavePanel();};
  async function fullscreen(){
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else if($("game").requestFullscreen) await $("game").requestFullscreen();
      else $("game").classList.toggle("theater");
    }catch{$("game").classList.toggle("theater");}
    syncFull();
  }
  function syncFull(){const full=!!document.fullscreenElement||$("game").classList.contains("theater");$("fullscreen").querySelector("span").textContent=full?"Exit fullscreen":"Fullscreen";icon($("fullscreen").querySelector("i"),full?"shrink":"expand");$("fullscreen").setAttribute("aria-label",full?"Exit fullscreen":"Fullscreen");}
  $("fullscreen").onclick=fullscreen;document.addEventListener("fullscreenchange",syncFull);
  window.addEventListener("keydown",e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || e.isComposing)return;
    if(binding){
      e.preventDefault();if(e.repeat)return;
      const previous=binding,why=e.code==="Escape"?"":keys.bind(binding,e.code);
      if(why){$("capture").textContent=why;return;}
      syncKeys();panel("keys");document.querySelector('[data-bind="'+previous+'"]').focus();return;
    }
    if(e.code==="Escape"){
      e.preventDefault();if(e.repeat)return;
      if($("game").classList.contains("theater")){$("game").classList.remove("theater");syncFull();}
      if(page)leavePanel();else if(game.mode==="play")game.pause();return;
    }
    if(page){
      const focusables=[...$("overlay").querySelectorAll("button:not([hidden]),input")];
      if(e.key==="Tab"){
        if(e.shiftKey && document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus();}
        else if(!e.shiftKey && document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0].focus();}
      }else if(e.code.startsWith("Arrow") && e.target.type!=="range"){
        const dir=e.code==="ArrowDown"||e.code==="ArrowRight"?1:-1;
        const list=focusables.filter(b=>b!==$("dialog-close"));
        e.preventDefault();list[(list.indexOf(document.activeElement)+list.length+dir)%list.length]?.focus();
      }
      return;
    }
    if(game.mode==="title" && ["ArrowUp","ArrowDown"].includes(e.code)){
      const list=[...document.querySelectorAll(".journey-buttons button:not([hidden])")];
      const i=list.indexOf(document.activeElement);
      if(i>=0){e.preventDefault();list[(i+(e.code==="ArrowUp"?-1:1)+list.length)%list.length].focus();}
      return;
    }
    const logical=keys.resolve(e.code);
    const adjustsRange=e.target.type==="range" && e.code.startsWith("Arrow");
    if(game.mode==="play" && logical && !adjustsRange && !(e.code==="Space" && e.target.tagName==="BUTTON")){
      if(e.code!=="ShiftLeft" && e.code!=="ShiftRight")e.preventDefault();
      if(!e.repeat){
        if(e.target!==$("world"))$("world").focus({preventScroll:true});
        game.press(logical);
      }
    }
  });
  window.addEventListener("keyup",e=>{
    const action=keys.resolve(e.code);
    if(action && game.keys.has(action))game.release(action);
  });
  $("world").addEventListener("pointerdown",e=>{if(e.button===0){e.preventDefault();$("world").focus({preventScroll:true});game.press("Mouse0");}});
  window.addEventListener("pointerup",()=>game.release("Mouse0"));
  document.querySelectorAll("[data-key]").forEach(b=>{
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);game.press(b.dataset.key);};
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>game.release(b.dataset.key);
  });
  function suspend(){if(game.mode==="play")game.pause();game.keys.clear();}
  window.addEventListener("blur",suspend);document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend();});
  window.addEventListener("pointerdown",()=>sound.unlock(),{once:true});window.addEventListener("keydown",()=>sound.unlock(),{once:true});
  syncSave();syncKeys();syncAudio();
  $("game").classList.toggle("still",!sound.motion);
  if(document.activeElement===document.body)$("start").focus({preventScroll:true});
  const embers=$("embers"),ec=embers.getContext("2d");embers.width=720;embers.height=304;
  function titleAnimation(t){
    ec.clearRect(0,0,720,304);
    for(let i=0;i<32;i++){
      const s=(t*.24+i*.258)%1,x=i<19?670+Math.sin(7*i+s*4)*10-s*17:(i*91.41+t*1.6)%715;
      const y=i<19?247-s*62+(i%3)*3:170+Math.sin(i+t*.57)*32;
      ec.globalAlpha=i<19?Math.sin(s*Math.PI)*.82:.3*(1+Math.sin(t*1.5+i));
      ec.fillStyle=i<19?(i%3?"#ffbb6c":"#ffdf97"):"#e8d382";ec.fillRect(Math.round(x),Math.round(y),i%4?1:2,1);
    }
    ec.globalAlpha=1;
  }
  const hpFill=document.querySelector(".health b"),stFill=document.querySelector(".stamina b"),bossFill=document.querySelector(".boss b");
  function hud(){
    const p=game.player;hpFill.style.width=p.hp+"%";stFill.style.width=p.stamina+"%";
    HK.Guide.route(game,keys,prefs.hints);
    hpFill.parentElement.setAttribute("aria-valuenow",p.hp);stFill.parentElement.setAttribute("aria-valuenow",Math.round(p.stamina));
    const meter=document.querySelector(".fury-bar");meter.firstElementChild.style.width=p.energy+"%";meter.setAttribute("aria-valuenow",p.energy);
    const ready=p.energy===100;
    meter.classList.toggle("charged",ready);$("fury-ready").hidden=!ready;
    document.querySelector('#touch-pad [data-key="KeyL"]').classList.toggle("charged",ready);
    const combo=$("combo-readout");combo.hidden=p.streak<2;combo.textContent=p.streak+" HIT COMBO";combo.dataset.tier=p.streak>=9?"high":p.streak>=5?"mid":"low";
    $("boss-hud").hidden=!game.arena || game.bossDead>0 || game.mode==="victory";
    const b=game.boss,cue=$("boss-cue"),tactic=HK.Boss.cue(b);
    cue.hidden=!game.arena || b.dead || !tactic;
    if(game.arena){
      const def=HK.Boss.encounters[b.type];
      bossFill.style.width=Math.max(0,b.hp/b.max*100)+"%";
      bossFill.parentElement.setAttribute("aria-valuenow",Math.max(0,Math.ceil(b.hp)));
      bossFill.parentElement.setAttribute("aria-valuemax",b.max);
      $("boss-name").textContent=def.name;$("boss-phase").textContent=["I","II","III"][b.phase-1]+" · "+def.phases[b.phase-1];
      cue.textContent=tactic;
    }
  }
  let prev=performance.now(),acc=0,lastHud=-100,titleTime=0,painted="";
  function frame(now){
    const elapsed=Math.min((now-prev)/1000,.085);prev=now;
    if(game.mode==="play"){
      acc+=elapsed;
      while(acc>=1/120){game.step(1/120);acc-=1/120;}
    }else acc=0;
    if(game.mode==="title"){
      if(!document.hidden){
        if(sound.motion)titleTime+=elapsed;
        titleAnimation(titleTime);
      }
    }else if(!document.hidden && (game.mode==="play" || game.mode!==painted)){
      art.draw(game,sound.motion);
      if(now-lastHud>=47 || game.mode!==painted){hud();lastHud=now;}
    }
    painted=game.mode;
    sound.update(game.mode==="title"?0:game.level.index,game.arena?game.boss:null,game.mode,game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
