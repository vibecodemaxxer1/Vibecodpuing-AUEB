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
  const sound=new HK.Audio(),art=new HK.Art($("world"));
  let saved=null,page="",returnPage="",lastFocus=null;
  try {const s=JSON.parse(localStorage.getItem("hk-journey"));if([1,2].includes(s?.version) && HK.levels[s.zone] && Number.isFinite(s.x) && Array.isArray(s.killed) && Array.isArray(s.taken))saved=s;}catch{}
  const game=new HK.Game({
    sound:(name,v)=>sound.play(name,v),
    mode:updateMode,
    notice:text=>{$("toast").textContent=text;$("toast").classList.toggle("visible",!!text);},
    save:s=>{saved=s;try{localStorage.setItem("hk-journey",JSON.stringify(s));}catch{}}
  });
  HK.game=game;
  function syncSave(){$("start").querySelector("span").textContent=saved?"Continue Journey":"Begin Journey";}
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
    page="";$("overlay").hidden=true;
    for(const id of ["nav-game","nav-controls","nav-settings"])$(id).classList.toggle("active",id==="nav-game");
  }
  function updateMode(mode){
    closePanel();
    $("title-screen").hidden=mode!=="title";$("hud").hidden=mode==="title";
    $("touch-pad").hidden=mode!=="play";$("game").classList.toggle("playing",mode!=="title");
    $("mode-label").textContent=({title:"Main menu",play:game.level.name,pause:"Paused",dead:"Journey ended",victory:"Kingdom restored"})[mode];
    if(mode==="victory"){saved=null;try{localStorage.removeItem("hk-journey");}catch{}}
    if(["pause","dead","victory"].includes(mode))panel(mode);
    if(mode==="play")$("world").focus({preventScroll:true});
    if(mode==="title"){syncSave();$("start").focus({preventScroll:true});}
  }
  function btn(label,fn,primary=false){
    const b=document.createElement("button");b.className=primary?"gold-button":"dark-button";b.textContent=label;b.onclick=fn;$("dialog-content").appendChild(b);return b;
  }
  function paragraph(text){const e=document.createElement("p");e.textContent=text;$("dialog-content").appendChild(e);}
  function openPanel(name){
    if(page===name){leavePanel();return;}
    if(!page)lastFocus=document.activeElement;
    if(game.mode==="play"){game.pause();returnPage="play";}
    else if(page!=="help" && page!=="settings")returnPage=game.mode;
    panel(name);
  }
  function leavePanel(){
    if(page==="pause")return game.resume();
    if(page==="dead"||page==="victory")return game.title();
    if(returnPage==="play" && game.mode==="pause")game.resume();
    else if(["pause","dead","victory"].includes(game.mode))panel(game.mode);
    else{closePanel();(lastFocus?.isConnected?lastFocus:$("start")).focus({preventScroll:true});}
  }
  function panel(name){
    page=name;$("overlay").hidden=false;$("dialog-content").replaceChildren();
    $("overlay").classList.toggle("move-guide",name==="help");document.querySelector(".dialog").scrollTop=0;
    $("dialog-title").textContent=({help:"How to Play",settings:"Settings",pause:"Journey Paused",dead:"You Have Fallen",victory:"The Kingdom Awakens"})[name];
    $("dialog-close").hidden=name==="dead"||name==="victory";
    for(const id of ["nav-game","nav-controls","nav-settings"])$(id).classList.toggle("active",id===(name==="help"?"nav-controls":name==="settings"?"nav-settings":"nav-game"));
    if(name==="pause"){
      paragraph(game.level.name);btn("Resume Journey",()=>game.resume(),true);
      btn("Retry Checkpoint",()=>game.restart());btn("Return to Title",()=>game.title());
    }else if(name==="dead"){
      paragraph(game.bossRetry?"The arena shrine still burns.":"The checkpoint flame still burns.");btn(game.bossRetry?"Retry Boss":"Retry Checkpoint",()=>game.restart(),true);btn("Return to Title",()=>game.title());
    }else if(name==="victory"){
      paragraph("The Hollow King falls. Dawn returns to the kingdom.");
      paragraph(game.coins+" coins collected  ·  "+game.totalKills+" foes defeated");
      btn("Begin a New Journey",()=>game.start(),true);btn("Return to Title",()=>game.title());
    }else if(name==="help"){
      paragraph("Travel east. Sword shrines heal and save your journey. Each arena shrine gives you an immediate boss retry.");
      const help=document.createElement("div");help.className="help-list";
      for(const [key,label] of [["A / D","Move · tap twice to sprint"],["R + move","Hold to sprint"],["Space","Jump · press again in air"],["Shift","Roll on the ground"],["WASD + Shift","Air dash in held direction"],["J / LMB","Slash · chain three cuts"],["K","Heavy attack"],["S + K","Launch · jump to follow"],["J in air","Aerial slash"],["S + J","Slide on ground · dive in air"],["F","Parry just before impact"],["L","Release full Hollow Fury"],["Esc","Pause / resume"]]){
        const row=document.createElement("div"),k=document.createElement("kbd");k.textContent=key;row.append(k,label);help.appendChild(row);
      }
      $("dialog-content").appendChild(help);
      paragraph("Build Fury with sword hits, uninterrupted combos and perfect parries. Gold glints mark parryable attacks. Jump shockwaves, leave marked ground and seek the turquoise light during Crownfall.");
      btn("Got It",leavePanel,true);
    }else if(name==="settings"){
      const options=[["volume","Master volume","range"],["music","Background music","checkbox"],["mute","Mute all audio","checkbox"],["motion","Screen shake & flashes","checkbox"]];
      for(const [key,title,type] of options){
        const label=document.createElement("label"),i=document.createElement("input");label.className="option";label.append(title);i.id="setting-"+key;i.type=type;
        if(type==="range"){i.min=0;i.max=100;i.value=Math.round(sound.volume*100);i.oninput=()=>setVolume(i.value);}
        else{i.checked=key==="mute"?sound.muted:sound[key];i.onchange=()=>{sound.unlock();sound[key==="mute"?"muted":key]=i.checked;sound.apply();syncAudio();};}
        label.append(i);$("dialog-content").appendChild(label);
      }
      syncAudio();btn("Done",leavePanel,true);
    }
    const target=$("dialog-content").querySelector(".gold-button")||$("dialog-close");target.focus({preventScroll:true});
  }
  function begin(){sound.unlock();sound.play("start");game.start(saved);}
  $("start").onclick=begin;$("title-help").onclick=()=>openPanel("help");$("nav-controls").onclick=()=>openPanel("help");$("nav-settings").onclick=()=>openPanel("settings");
  $("all-moves").onclick=()=>openPanel("help");
  $("nav-game").onclick=()=>{if(page==="help"||page==="settings")leavePanel();else if(game.mode==="pause")game.resume();$("game").scrollIntoView({block:"nearest"});};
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
  const gameKeys=new Set(["KeyA","KeyD","KeyW","KeyS","KeyJ","KeyK","KeyF","KeyL","KeyR","Space","ShiftLeft","ShiftRight","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]);
  window.addEventListener("keydown",e=>{
    if(e.code==="Escape" && !e.repeat){
      e.preventDefault();
      if($("game").classList.contains("theater")){$("game").classList.remove("theater");syncFull();}
      if(page)leavePanel();else if(game.mode==="play")game.pause();return;
    }
    if(page && e.key==="Tab"){
      const focusables=[...$("overlay").querySelectorAll("button:not([hidden]),input")];
      if(e.shiftKey && document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus();}
      else if(!e.shiftKey && document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0].focus();}return;
    }
    const adjustsRange=e.target.type==="range" && e.code.startsWith("Arrow");
    if(game.mode==="play" && gameKeys.has(e.code) && !adjustsRange && !(e.code==="Space" && e.target.tagName==="BUTTON")){
      e.preventDefault();if(!e.repeat)game.press(e.code);
    }
  });
  window.addEventListener("keyup",e=>game.release(e.code));
  $("world").addEventListener("pointerdown",e=>{if(e.button===0){e.preventDefault();$("world").focus({preventScroll:true});game.press("Mouse0");}});
  window.addEventListener("pointerup",()=>game.release("Mouse0"));
  document.querySelectorAll("[data-key]").forEach(b=>{
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);game.press(b.dataset.key);};
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>game.release(b.dataset.key);
  });
  function suspend(){if(game.mode==="play")game.pause();game.keys.clear();}
  window.addEventListener("blur",suspend);document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend();});
  window.addEventListener("pointerdown",()=>sound.unlock(),{once:true});window.addEventListener("keydown",()=>sound.unlock(),{once:true});
  syncSave();syncAudio();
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
    const p=game.player;hpFill.style.width=p.hp+"%";stFill.style.width=p.stamina+"%";$("coins").textContent=game.coins;
    hpFill.parentElement.setAttribute("aria-valuenow",p.hp);stFill.parentElement.setAttribute("aria-valuenow",Math.round(p.stamina));
    const meter=document.querySelector(".fury-bar");meter.firstElementChild.style.width=p.energy+"%";meter.setAttribute("aria-valuenow",p.energy);
    const ready=p.energy===100;
    meter.classList.toggle("charged",ready);$("fury-ready").hidden=!ready;
    document.querySelector('#touch-pad [data-key="KeyL"]').classList.toggle("charged",ready);
    const combo=$("combo-readout");combo.hidden=p.streak<2;combo.textContent=p.streak+" HIT COMBO";combo.dataset.tier=p.streak>=9?"high":p.streak>=5?"mid":"low";
    $("boss-hud").hidden=!game.arena || game.bossDead>0 || game.mode==="victory";
    const b=game.boss,cue=$("boss-cue"),opening=b.state==="stagger" || b.state==="recover" && b.duration>=.65;
    cue.hidden=!game.arena || b.dead || b.state!=="wind" && !opening;
    if(game.arena){
      const def=HK.Boss.encounters[b.type];
      bossFill.style.width=Math.max(0,b.hp/b.max*100)+"%";
      $("boss-name").textContent=def.name;$("boss-phase").textContent=["I","II","III"][b.phase-1]+" · "+def.phases[b.phase-1];
      cue.textContent=opening?"Opening · Strike now":b.move==="judgment"?"Crownfall · Enter the turquoise light":HK.Boss.names[b.move]||"";
    }
  }
  let prev=performance.now(),acc=0,lastHud=-100,titleTime=0;
  function frame(now){
    const elapsed=Math.min((now-prev)/1000,.085);prev=now;
    if(game.mode==="play"){
      acc+=elapsed;
      while(acc>=1/120){game.step(1/120);acc-=1/120;}
    }else acc=0;
    if(game.mode==="title"){
      if(!document.hidden){titleTime+=elapsed;titleAnimation(titleTime);}
    }else if(!document.hidden){art.draw(game,sound.motion);if(now-lastHud>=47){hud();lastHud=now;}}
    sound.update(game.mode==="title"?0:game.level.index,game.arena?game.boss:null,game.mode);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
