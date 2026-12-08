"use strict";
window.HK = {};
(() => {
  const W = 720, H = 304;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const approach = (v, target, step) => v < target ? Math.min(target, v + step) : Math.max(target, v - step);
  function random(seed) {
    return () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
  }
  const kinds = {
    skeleton: {hp:52, speed:44, range:33, wind:.51, damage:12, height:35, width:17, recover:.72},
    goblin:   {hp:37, speed:86, range:29, wind:.33, damage:9, height:27, width:18, recover:.52},
    archer:   {hp:40, speed:35, range:225, wind:.79, damage:12, height:34, width:17, recover:1.55},
    knight:   {hp:103,speed:30, range:46, wind:.84, damage:20, height:43, width:22, recover:1.08},
    guardian: {hp:320,speed:53,range:65,damage:16,height:69,width:40},
    executioner:{hp:375,speed:68,range:64,damage:17,height:58,width:31},
    king:     {hp:485,speed:81,range:66,damage:18,height:62,width:32}
  };
  // Coordinates use feet as the actor origin. Every ledge is a one-way surface.
  const levels = [
    {name:"The Forgotten Forest", length:2090, seed:152, ground:250, checkpoint:1060,
      pits:[[631,691],[1440,1504]], ledges:[[225,209,94],[344,181,73],[592,224,69],[802,209,118],[1196,215,100],[1318,185,87],[1643,212,90]],
      foes:[["skeleton",401],["goblin",785],["skeleton",953],["archer",1237,215],["goblin",1561],["skeleton",1743],["knight",1914]],
      loot:[[251,195],[277,195],[303,195],[377,167],[650,192],[673,195],[842,195],[871,195],[1106,232,"heal"],[1342,170],[1367,170],[1466,196],[1670,197],[1696,197],[1800,232,"heal"]],
      props:[[42,"shrine"],[329,"stump"],[524,"ruin"],[747,"sign"],[1050,"shrine"],[1137,"ruin"],[1415,"stump"],[1613,"ruin"],[1842,"torch"],[2015,"gate"]]},
    {name:"The Fallen Village", length:2250, seed:308, ground:250, checkpoint:1110,
      pits:[[692,759],[1540,1607]], ledges:[[187,211,119],[352,178,78],[618,219,65],[845,207,129],[1225,211,92],[1347,181,90],[1489,221,55],[1740,211,118]],
      foes:[["goblin",315],["archer",390,178],["skeleton",589],["goblin",878],["knight",1001],["archer",1379,181],["goblin",1686],["knight",1875],["knight",2072]],
      loot:[[208,196],[237,196],[266,196],[381,163],[718,199],[743,198],[918,193],[1143,232,"heal"],[1248,196],[1275,196],[1388,166],[1562,197],[1588,197],[1780,197],[1943,232,"heal"]],
      props:[[70,"shrine"],[247,"crate"],[455,"torch"],[628,"cart"],[791,"sign"],[1043,"crate"],[1100,"shrine"],[1328,"cart"],[1454,"torch"],[1691,"crate"],[1840,"cart"],[1998,"torch"],[2172,"gate"]]},
    {name:"The Hollow Castle", length:2280, seed:402, ground:250, checkpoint:1480,
      pits:[[755,817]], ledges:[[179,210,133],[340,178,90],[568,210,122],[716,223,63],[930,214,105],[1134,208,92],[1285,181,94]],
      foes:[["skeleton",302],["archer",382,178],["knight",606],["goblin",905],["archer",1171,208],["knight",1317],["king",1998]],
      loot:[[211,195],[240,195],[269,195],[369,163],[395,163],[605,195],[777,195],[800,195],[962,199],[1020,232,"heal"],[1316,166],[1345,166],[1515,232,"heal"]],
      props:[[70,"shrine"],[154,"torch"],[479,"armor"],[685,"torch"],[871,"armor"],[1070,"torch"],[1370,"armor"],[1470,"shrine"],[1654,"torch"],[2187,"torch"],[2225,"throne"]]}
  ];
  levels.forEach((level, index) => {
    level.index = index;
    if(index<2){
      const oldEnd=level.length;
      level.length+=660;
      level.props=level.props.filter(([,kind])=>kind!=="gate");
      level.props.push([oldEnd-49,"shrine"],[level.length-80,"gate"]);
      level.foes.push([index===0?"guardian":"executioner",level.length-211]);
      level.antechamber=oldEnd-39;
    }else{
      level.antechamber=1550;
      level.props.push([1541,"shrine"]);
    }
    level.arenaLeft=level.antechamber+27;
    let start = 0;
    level.solids = [];
    for (const [left, right] of level.pits) {
      level.solids.push({x:start, y:level.ground, w:left-start, floor:true});
      start = right;
    }
    level.solids.push({x:start, y:level.ground, w:level.length-start, floor:true});
    level.ledges.forEach(([x,y,w]) => level.solids.push({x,y,w,floor:false}));
  });
  Object.assign(HK, {W,H,levels,kinds,clamp,approach,random});
})();
