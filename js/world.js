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
    goblin:   {hp:37, speed:86, range:29, wind:.43, damage:9, height:27, width:18, recover:.52},
    archer:   {hp:40, speed:35, range:225, wind:.79, damage:12, height:34, width:17, recover:1.55},
    knight:   {hp:103,speed:30, range:46, wind:.84, damage:20, height:43, width:22, recover:1.08},
    guardian: {hp:320,speed:53,range:65,damage:16,height:69,width:40},
    executioner:{hp:375,speed:68,range:64,damage:17,height:58,width:31},
    king:     {hp:485,speed:81,range:66,damage:18,height:62,width:32}
  };
  // Coordinates use feet as the actor origin. Every ledge is a one-way surface.
  // A seal owns one stretch of road. Only the indexed keepers are required.
  // Ringing a bell opens a shortcut or softens the guard below it.
  const levels = [
    {name:"The Forgotten Forest", length:2830, seed:152, ground:250, checkpoint:1060,
      pits:[[631,691],[1440,1504]],
      ledges:[[225,209,94],[344,181,73],[592,224,69],[802,209,118],[1196,215,100],[1318,185,87],[1643,212,90]],
      foes:[["skeleton",401],["goblin",785],["skeleton",953],["archer",1237,215],["goblin",1610],["skeleton",1755],["knight",1914],["guardian",2619]],
      loot:[[251,195],[277,195],[303,195],[377,167],[650,192],[673,195],[842,195],[871,195],[977,232,"heal"],[1342,170],[1367,170],[1466,196],[1670,197],[1696,197],[1800,232,"heal"]],
      props:[[42,"shrine"],[329,"stump"],[524,"ruin"],[747,"sign"],[1137,"ruin"],[1415,"stump"],[1613,"ruin"],[1842,"torch"]],
      seals:[
        {gate:538,ids:[0],title:"Defeat the marked scout",feat:"combo",bonus:"Land three cuts"},
        {gate:1000,ids:[1,2],title:"Clear the ravine",feat:"parry",bonus:"Parry a blow"},
        {gate:1416,ids:[],bell:[1348,158],title:"Strike the treetop bell",feat:"airBell",bonus:"Ring it in midair"},
        {gate:2022,ids:[5,6],title:"Break the iron guard",feat:"break",bonus:"Crack a shield"}
      ]},
    {name:"The Fallen Village", length:3150, seed:308, ground:250, checkpoint:1110,
      pits:[[692,759],[1624,1712]],
      ledges:[[157,214,106],[298,179,128],[450,142,88],[618,219,65],[845,207,129],[1270,216,94],[1395,174,108],[1567,208,55],[1785,202,96],[1930,166,107],[2178,211,85]],
      foes:[["goblin",315],["archer",365,179],["skeleton",575],["goblin",878],["knight",1001],["archer",1426,174],["goblin",1548],["knight",2018],["knight",2124],["archer",1980,166],["executioner",2939]],
      loot:[[184,198],[218,198],[271,170],[324,163],[472,126],[506,126],[737,195],[891,190],[924,190],[965,232,"heal"],[1292,200],[1320,200],[1446,158],[1474,158],[1650,166],[1680,166],[1831,185],[2076,232,"heal"],[2224,195]],
      props:[[70,"shrine"],[247,"crate"],[455,"torch"],[628,"cart"],[791,"sign"],[1043,"crate"],[1328,"cart"],[1504,"torch"],[1752,"crate"],[1840,"cart"],[2130,"torch"]],
      seals:[
        {gate:586,ids:[],bell:[488,116],title:"Ring the rooftop bell",feat:"clean",bonus:"Take no damage"},
        {gate:1058,ids:[3,4],title:"Defeat the gate patrol",feat:"launch",bonus:"Launch a foe"},
        {gate:1590,ids:[5],title:"Silence the lookout",feat:"reflect",bonus:"Return an arrow"},
        {gate:2340,ids:[7,8],bell:[2028,141],title:"Ring the bell and defeat the knights",feat:"multi",bonus:"Hit two with one swing"}
      ]},
    {name:"The Hollow Castle", length:3240, seed:402, ground:250, checkpoint:1290,
      pits:[[755,817]],
      ledges:[[179,210,133],[340,178,90],[568,210,122],[716,223,63],[930,214,105],[1100,174,93],[1485,211,127],[1654,177,106],[1942,206,93],[2138,165,108]],
      foes:[["skeleton",302],["archer",398,178],["knight",606],["goblin",905],["archer",1159,174],["knight",1518],["goblin",1736],["archer",2164,165],["knight",2204],["skeleton",2340],["king",2958]],
      loot:[[211,195],[240,195],[269,195],[369,163],[395,163],[605,195],[777,195],[800,195],[962,199],[1020,232,"heal"],[1136,157],[1160,157],[1540,195],[1570,195],[1696,160],[1725,160],[1840,232,"heal"],[1996,190],[2180,148],[2210,148]],
      props:[[70,"shrine"],[154,"torch"],[479,"armor"],[685,"torch"],[871,"armor"],[1070,"torch"],[1370,"armor"],[1770,"torch"],[1950,"armor"],[2280,"torch"],[2614,"torch"],[3110,"torch"],[3185,"throne"]],
      seals:[
        {gate:700,ids:[0,2],title:"Breach the outer wall",feat:"plunge",bonus:"Land a plunge"},
        {gate:1216,ids:[3],bell:[1129,144],title:"Cross the sun court",feat:"lane",bonus:"Shelter under an arrow",trial:852},
        {gate:1840,ids:[5,6],title:"Cut through the vanguard",feat:"combo",bonus:"Land three cuts"},
        {gate:2452,ids:[7,8,9],title:"Defeat the royal guard",feat:"lane",bonus:"Shelter under an arrow",trial:2015}
      ]}
  ];
  levels.forEach((level, index) => {
    level.index = index;
    level.arenaLeft=level.length-672;
    level.antechamber=level.arenaLeft-27;
    level.props.push([level.checkpoint,"shrine"],[level.antechamber,"shrine"]);
    if(index<2)level.props.push([level.length-80,"gate"]);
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
