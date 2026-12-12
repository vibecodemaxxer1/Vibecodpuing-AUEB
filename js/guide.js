"use strict";
(() => {
  const tips={
    combo:"{KeyJ}  Chain three cuts  ·  {KeyK}  Heavy strike",
    parry:"{KeyF}  Parry at the gold spark  ·  {ShiftLeft}  Roll through",
    airBell:"{Space} then {KeyJ}  Slash the bell to blast nearby foes",
    break:"{KeyK}  Break the shield  ·  {ShiftLeft}  Roll behind",
    clean:"{Space} twice  Double jump  ·  {KeyJ}  Ring the bell",
    launch:"{KeyS} + {KeyK}  Launch  ·  {Space} then {KeyJ}  Follow up",
    reflect:"{KeyF}  Parry an arrow just before it hits to send it back",
    multi:"Lure the knights under the bell  ·  {Space} then {KeyJ}  Ring it",
    plunge:"{Space} then {KeyK}  Plunge onto the patrol",
    lane:"Stand under a turquoise arrow when the floor lights up"
  };
  const deathAdvice={
    fall:"Jump just before the gap. Press jump again in the air or dash across.",
    skeleton:"A heavy strike can stop a skeleton before its swing.",
    goblin:"The line on the ground shows the pounce. Roll toward the goblin or parry on contact.",
    archer:"Move after the dotted line appears. A last-second parry sends the arrow back.",
    knight:"Break the shield with a heavy cut, or roll through and strike from behind.",
    trial:"Stand under a turquoise arrow when the court lights up.",
    roots:"Leave the marked ground or double jump above the roots.",
    slam:"Jump just before the slam and stay above the wave.",
    wave:"The ground wave goes through a parry. Jump over it or roll through it.",
    vault:"Jump as the enemy lands. The impact spreads along the ground.",
    judgment:"Stand under a turquoise arrow until the light falls.",
    mirrors:"Parry a shade just before it hits to dispel the pair.",
    bolts:"Dodge through the volley or parry the first bolt.",
    spin:"Parry the first swing or retreat outside the marked area.",
    riposte:"Wait out Royal Guard. Striking it triggers a counterattack."
  };
  const touch={KeyJ:"Slash",KeyK:"Heavy",KeyF:"Parry",ShiftLeft:"Roll",Space:"Jump",KeyS:"↓",KeyD:"▶",KeyL:"Fury"};
  const coarse=matchMedia("(pointer: coarse)");
  const touchTips={
    combo:"Tap Slash three times to chain cuts",
    parry:"Parry at the gold spark, or roll through the blow",
    airBell:"Jump and slash the bell to blast nearby foes",
    break:"Use Heavy on the shield or roll behind it",
    clean:"Double jump to the rooftop and slash the bell",
    launch:"Hold ↓ and tap Heavy, then jump and slash",
    reflect:"Tap Parry just before the arrow hits to send it back",
    multi:"Draw both knights under the bell, then jump and slash",
    plunge:"Jump, then tap Heavy to plunge"
  };
  function hint(g){
    const p=g.player,s=g.seal;
    if(g.trial)return "Stay inside a lit lane until the red marks strike";
    if(g.restAt!==null && g.checkpointLit)return "Safe at the shrine  ·  {KeyD}  Continue east";
    if(!s)return g.boss.dead?"{KeyD}  Continue through the east gate":"Cross the shrine for a full heal and a direct boss retry";
    if(!g.checkpointLit && g.sealIndex>=2)return "Reach the sword shrine to choose a rune";
    if(g.level.index===0 && g.sealIndex===0 && p.x<160)return coarse.matches?"Hold ▶ to approach the diamond, then tap Slash":"{KeyD}  Move toward the diamond  ·  {Space}  Jump  ·  {KeyJ}  Slash";
    if(g.level.pits.some(([a,b])=>p.x>a-110 && p.x<b))return coarse.matches?"Tap Jump twice, then Roll in the air to dash":"{Space} twice  Double jump  ·  {ShiftLeft}  Dash in the air";
    if(s.bell && Math.abs(p.x-s.bell[0])<96)return coarse.matches?"Double jump and slash the bell in midair":"{Space} twice  Reach the bell  ·  {KeyJ}  Strike it midair";
    if(p.x>s.gate-50 && (s.bell || s.ids.some(id=>!g.killed.has(id))))return "Follow the gold diamond to break the seal";
    if(s.feat==="lane" && !s.trial)return s.bell?"{Space} twice then {KeyJ}  Ring the high bell":"Defeat the remaining marked foes";
    if(s.feat==="multi" && !s.bell)return s.ids.some(id=>g.killed.has(id))?"Finish the remaining knight":"Catch both knights in one sword swing";
    if(s.feat==="parry" && s.achieved)return "{KeyK}  Knock a foe into the ravine for bonus Fury";
    return (coarse.matches && touchTips[s.feat]) || tips[s.feat] || "";
  }
  function message(el,value){if(el.textContent!==value)el.textContent=value;}
  function route(g,keys,showHints){
    const $=id=>document.getElementById(id);
    const p=g.player,s=g.seal,goal=$("objective"),tip=$("tip");
    message($("coins"),p.ward?"WARD":p.gold+" / "+HK.Road.wardCost);
    $("coins").parentElement.classList.toggle("armed",p.ward);
    goal.hidden=g.arena;
    if(!g.arena){
      const shrine=!g.checkpointLit && g.sealIndex>=2;
      const remaining=s?.ids.filter(id=>!g.killed.has(id)).length;
      const title=g.trial?"Crownfall":shrine?"Kindle the sword shrine":!s?(g.boss.dead?"East gate open":"Enter the arena"):
        s.bell && s.ids.length && !remaining?"Strike the bell":
        !s.bell && s.feat==="multi"?(remaining===1?"Defeat the last knight":"Defeat both knights"):
        !s.bell && s.feat==="lane" && !s.trial?(remaining===1?"Defeat the last guard":"Defeat the marked guards"):s.title;
      message($("goal"),title);
      const bonus=$("feat");
      const missed=s && (s.feat==="clean" && s.damaged || s.feat==="lane" && !s.trial && !g.trial ||
        s.feat==="multi" && g.enemies.filter(e=>!e.dead && e.home<=s.gate).length<2);
      message(bonus,shrine?"Choose a rune":!s?"":s.achieved?"✓ "+s.bonus:missed?"":s.bonus+"  ·  +3 gold");
      bonus.classList.toggle("achieved",!!s?.achieved);
      const track=$("seal-track");
      if(track.dataset.step!==String(g.sealIndex)){
        track.dataset.step=g.sealIndex;
        [...track.children].forEach((el,i)=>el.className=i<g.sealIndex?"done":i===g.sealIndex?"current":"");
      }
    }
    const text=g.arena?"":hint(g);
    tip.hidden=!showHints || !text;
    if(!tip.hidden)message(tip,text.replace(/\{(\w+)\}/g,(_,code)=>coarse.matches?touch[code]:keys.label(code)));
  }
  function failure(g){
    return deathAdvice[g.lastHit] || (g.bossRetry?"Parry at the gold spark or dodge the last blow. Strike hard when the chevrons appear.":"Follow the diamonds to break the seal.");
  }
  HK.Guide={route,failure};
})();
