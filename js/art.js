"use strict";
(() => {
  const {W,H,levels,random,clamp} = HK;
  const canvas = (w,h) => {const a=document.createElement("canvas");a.width=w;a.height=h;return a;};
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function poly(c,points,color){c.fillStyle=color;c.beginPath();c.moveTo(Math.round(points[0]),Math.round(points[1]));for(let i=2;i<points.length;i+=2)c.lineTo(Math.round(points[i]),Math.round(points[i+1]));c.closePath();c.fill();}
  function line(c,x,y,xx,yy,color,size=1){
    x=Math.round(x);y=Math.round(y);xx=Math.round(xx);yy=Math.round(yy);
    const dx=Math.abs(xx-x),sx=x<xx?1:-1,dy=-Math.abs(yy-y),sy=y<yy?1:-1;let err=dx+dy;
    c.fillStyle=color;
    for(;;){c.fillRect(x,y,size,size);if(x===xx && y===yy)break;const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}
  }
  function stamp(rows,palette){
    const b=canvas(Math.max(...rows.map(s=>s.length)),rows.length),c=b.getContext("2d");
    rows.forEach((s,y)=>[...s].forEach((ch,x)=>{if(palette[ch])rect(c,x,y,1,1,palette[ch]);}));return b;
  }
  const metal={o:"#141b23",a:"#303c4a",b:"#495c68",c:"#79949c",d:"#b3c5c6",e:"#ecdfbd",
    r:"#5a2731",s:"#963b3b",t:"#d0604a",k:"#3d302a",l:"#69503a",m:"#9a784f",g:"#c6a050",y:"#e9c578",
    h:"#a5744f",f:"#d79f6a",p:"#f2c99a",w:"#d8cda7",n:"#938d76",u:"#3396ae",i:"#a3edf1"};
  const bodies={
    hero:stamp([
      "       ookkko","      oklmllko","     oklmmmlkko","     oklllkfffo","     okkphfpffpo","      okfffohho",
      "     orkkffhfo","    osstsshhro","   osttssrrsso","  osstssrobcddo","  osrssobcdeedco",
      "  orsrroabcccbbo","  orsrrollbccbo","   orroklmllbbo","   oroklllblbao","    oklmbbccbo",
      "    oabbbclllo","   oklmmygyglo","   orrsklymloo","   orssoabbbaoo","  orssroabcbboo","  orrrooabbabao","   orooaabooao"
    ],metal),
    skeleton:stamp([
      "       onnnno","      onwwewno","     onwweewwno","     onwwwwwwwo","     onnooonowo","      onooownwo",
      "       onwnoowo","       onnwnno","       onwnwwo","        onno","    oabonwno","   oaccbnwwwno",
      "   obcboonwnwwo","    obonnnnnno","      onwownwo","      onnnwnno","       onwwwo","       onwnno",
      "     orrnnwno","     orssggglo","     orrsklloo"
    ],metal),
    goblin:stamp([
      "       ooo","      oaaao","   oooalllllo","    ogqmqqqqqo","    oqqqvqqvvo","   oqvqvoqyyvo",
      "    oqqvqqqqqqo","     oqqvvqwqo","      oqvvqoo","    okkllvvlo","   oqvmmlkkmmo","   ovqqllmlkqo",
      "   ovqoklmlqvo","     oklllmlo","     oygggglo","    orrsskklo","    orrrskkko"
    ],{...metal,q:"#729447",v:"#a7b65a",g:"#4b6c3e"}),
    archer:stamp([
      "         ooo","       ovqqqo","      ovqqvvqo","     ovqvqvvqvo","     oqqkkkqqvo","     ovqkhfpfo",
      "      ovkhfffo","       okhhho","     ovvvqhhqo","    ovqvqqqvvqo","   ovqqkkllvvqo","   oqqqkmlkkqo",
      "   ovvolmmlllo","    oookllmmlo","      ovqllmqo","      ovqqklqo","     okmmlmklo","     oygmggglo","    ovvvqqkklo",
      "    oqqvvqkvqo","   ovqooqqqqvo"
    ],{...metal,q:"#495941",v:"#788261"}),
    knight:stamp([
      "       orsstttsoo","     orsstrrsso","      orrssro","       oabcco","      obcddcco","     oabccddcco",
      "     oabcccccdo","     oboooooddo","     oabbbddcco","      oabccco","      oabccbo","    oaabcdddcboo",
      "  oabcddeedccccco"," oabccddcbbcccddco"," oabbccboabccbbbbo","  oabboabbcccbbo","    oaabbcccccbo","    oabbccddbcbo",
      "    oaabbcbbccbo","    oabgggggggbo","    oallmggmllbo","   oabccbrssbcbo","   obccbrsssbccbo",
      "   oabbbrsssbcbbo","   obboorrssobbbo","   oaooorrrooobbo"
    ],metal),
    king:stamp([
      "       yo  yo    yo","       ggo gy   ggo","       gygyygygyggo","      olygygyggyglo","      oaabbcccddco",
      "      oabbccooboo","     orabbiibbiibo","     orrabbbccbbbo","     orraabbccdco","    orrraabbccbo",
      "    orsrrabbbbo","   orsstggyyggo","  osstsggddyyggggo"," orstsobccdggcddcco","orssroabccdcccbddco",
      "orrroaabgbbdccbcco"," orroabggbccccbbo"," orroabbbggbbcbo"," oroabbbbcggbcbo","  ooaabbcccgccbo","   oabbbbcccccbo",
      "   oaggmyyggggbo","   oalrrsgglmlbo","  oaabrrssrrbbbo","  obbbrsstsrbccbo"," obbborrsssrbbccbo"," oaboorrrsrrboaboo"
    ],metal)
  };
  const icons={
    crest:stamp([
      "       yy    yy","      yggg  gggg","     gglgyyyglggg","   oooggyggggggooo","   ogggggggggggggo","   ogrrrsssrrrsrgo",
      "   ogrsssssrrrsrgo","   ogrssssdrrrsrgo","   ogrsssddrrrsrgo","   ogrsrsddrrrsrgo","   ogrsrsdcrrrsrgo","   ogrsrsdcrrrsrgo",
      "    ogrysdcrysoo","    ogrggyyggro","     ogssglrgo","      ogsglgo","       ogyyo","        ogo"
    ],metal),
    coin:stamp(["   ggg","  gyyyg"," gyeygyg"," gyeygyg"," gyeygyg"," gyyygyg","  gggyg","   ggg"],metal),
    bonfire:stamp(["          t","         tt","    s    ts","    st  stts","    sttsttts","   sttttyttss","   sttyyytyts","   styyeyyyts","    tyyeyytt","    syyyyys","  klmsyyysmlk","   klmllmmk","  bbcclllcbb"," abccbbcddcba"],metal)
  };
  function uiIcon(el){
    const c=el.getContext("2d"),type=el.dataset.pixel;
    c.imageSmoothingEnabled=false;c.clearRect(0,0,el.width,el.height);
    if(type==="portrait"){rect(c,0,0,24,26,"#253330");c.drawImage(bodies.hero,0,0,17,15,0,2,26,24);return;}
    const s=icons[type];if(!s)return;
    const factor=Math.min(el.width/s.width,el.height/s.height);
    const w=Math.round(s.width*factor),h=Math.round(s.height*factor);
    c.drawImage(s,(el.width-w)>>1,(el.height-h)>>1,w,h);
  }
  function titleType(el){
    const c=el.getContext("2d",{willReadFrequently:true}),w=el.width,h=el.height;
    const mask=canvas(w,h),m=mask.getContext("2d",{willReadFrequently:true});
    function word(s,size,top,height,width){
      const b=canvas(340,70),q=b.getContext("2d");
      q.font="bold "+size+"px Georgia";q.textBaseline="alphabetic";q.fillStyle="#fff";
      const measure=q.measureText(s),ascent=measure.actualBoundingBoxAscent||Math.round(size*.74);
      q.fillText(s,2,ascent+2);
      m.drawImage(b,0,1,Math.ceil(measure.width)+4,ascent+3,0,top,width,height);
    }
    word("THE HOLLOW",37,1,44,266);word("KINGDOM",49,46,53,268);
    const bits=m.getImageData(0,0,w,h).data,rand=random(31);
    const isInk=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&bits[(y*w+x)*4+3]>100;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(isInk(x,y)){rect(c,x+2,y+3,1,1,"#171c19");rect(c,x+1,y+2,1,1,"#705f3e");}
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(isInk(x,y)){
      const upper=!isInk(x,y-1),lower=!isInk(x+1,y+1),t=(y<46?y/45:(y-46)/54),noise=rand()*11;
      const r=upper?255:lower?167:Math.round(247-22*t+noise),g=upper?245:lower?142:Math.round(235-30*t+noise),b=upper?205:lower?94:Math.round(197-34*t+noise);
      rect(c,x,y,1,1,"rgb("+r+","+g+","+b+")");
    }
  }
  function sword(c,x,y,angle,length,broad,royal=false){
    const dx=Math.cos(angle),dy=Math.sin(angle),nx=-dy,ny=dx;
    const at=(d,n)=>[x+dx*d+nx*n,y+dy*d+ny*n];
    poly(c,[...at(2,-broad-1),...at(length-3,-broad),...at(length+2,0),...at(length-4,broad+1),...at(2,broad+1)],"#26323a");
    poly(c,[...at(3,-broad),...at(length-4,-broad+1),...at(length+1,0),...at(3,1)],royal?"#fbe7a7":"#e0e9df");
    poly(c,[...at(3,1),...at(length,0),...at(length-4,broad),...at(3,broad)],royal?"#b68a53":"#819da8");
    line(c,...at(-5,0),...at(3,0),"#49362c",2);line(c,...at(2,-4),...at(2,4),"#d8b567",2);rect(c,...at(-5,0),2,2,"#bca26b");
  }
  function leg(c,x,y,step,left,type){
    const bone=type==="skeleton",armored=type==="knight"||type==="king"||type==="hero",gob=type==="goblin";
    const s=left?step:-step,tip=x+Math.round(s*4),knee=x+Math.round(s*1.6),lift=Math.round(Math.max(0,-s)*3);
    const end=y-lift,mid=y-5-lift,upper=y-(gob?7:11);
    line(c,x,upper,knee,mid,"#192028",bone?3:5);line(c,knee,mid,tip,end-2,"#152028",bone?3:4);
    line(c,x+1,upper,knee+1,mid,bone?"#d0c8ab":left?"#39444b":"#56594f",bone?1:3);
    line(c,knee+1,mid,tip+1,end-3,bone?"#9b9b87":armored?(left?"#4d626c":"#93a2a3"):"#634f3b",bone?1:2);
    rect(c,tip,end-2,bone?5:6,2,bone?"#a8a68d":"#42382e");rect(c,tip,end,bone?5:7,1,"#101a20");
  }
  const bark={x:"#182321",a:"#373d32",b:"#5c503b",d:"#897557",s:"#435653",i:"#71837b",h:"#b7b99b",m:"#51663d",g:"#7e9851",l:"#b5bc73",o:"#edb359",e:"#fff2af"};
  const timber=stamp([
    "            mmgmm","          mmgglgmxx","        xxmmmgmmabxx","       xbbbsiiisabax",
    "       xdbsihhisbdabx","      xbbsiisassbbbdx","      xbdaxeeaxxoeax","       bbaxooabxoaxx",
    "      xbdbabbdabdbbx","       xbabdiibbdbx","    mmxxbdbsibadbbxmm","  mmgggmxbdabbdbxmmgggmx",
    " xgglgmmmbdbbbdgmgllggmmx","xmmgmmmsssiiisimmggmgssmx","xbmmmsihhhiiissiisihhiiix",
    "xdabbsihisssaaaabsiiissix","xbdbbssssabmggmbbsisssbx"," xbbdabbabmgoegmbbabbdx",
    "  xdbbabbbmgoolgmbabbdx","  xabbdabbbgggmbbbbdx","   xbdbbdabsmmabdbabx","   xxbbbdsiiissabdbx",
    "   xmbddsiihissbdbmx","  xmmggmsssiisbbmgmmx","  xgmgmabdbbbbabmgmgx","  xmbbabbdbbdbbbabmmx",
    "   xbbdxbbddbbxbdbx","   xbax xbdbbx xbdx"
  ],bark);
  const iron=stamp([
    "       xxxx","      xaaaax","     xarrraax","    xarrssraax","    xrrsrraabx","    xarbbcccbx",
    "     abboogobox","    xaabbbccbax","     xabccbbax","    xaabbcbaxx","   xabbrrrabaxx",
    " xabcdccsrsabcddx","xabdeedccrbcdedccx","xabcccbbraabccccbx"," xbbbaabbrabcbbbx","  xabbbcllmlbbbx",
    "  xabccclmmlbcbx","   abbblmlklbbx","   abblmlllbcbx","   ablgmyggglbx","  xallrsgglllabx",
    "  xabrrsrssrabax","  xabrsrssrrabbx","  xabrsrrsrrbbbx","  xbarrssrrsabax","   xarrsrsrrbax"
  ],{...metal,x:"#17202a"});
  function axe(c,x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    rect(c,-12,-1,42,3,"#362d2b");rect(c,-11,-1,40,1,"#a38764");
    for(let i=0;i<5;i++)rect(c,-9+3*i,0,1,2,"#5d4940");
    poly(c,[19,-3,25,-7,26,-13,36,-9,41,-2,40,8,36,13,28,16,27,9,20,4],"#29313a");
    poly(c,[21,-2,27,-7,27,-11,35,-7,39,-1,38,7,33,12,29,13,29,7,22,3],"#76848a");
    poly(c,[27,-11,35,-8,40,-2,40,6,36,12,28,16,31,11,36,5,37,0,33,-6],"#d4d7c6");
    line(c,24,1,33,5,"#4c575c",2);rect(c,24,-2,4,4,"#bf9e62");c.restore();
  }
  function largeActor(c,b,x,y,t){
    const tree=b.type==="guardian",scale=tree?1.85:1.55,pose=b.state==="wind"?1-clamp(b.timer/b.duration,0,1):0;
    const swing=b.state==="strike"?1-clamp(b.timer/b.duration,0,1):0;
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale*b.dir,scale);
    const step=Math.abs(b.vx)>6?Math.sin(b.stride*.66):Math.sin(t*1.7)*.15;
    const bob=Math.round(Math.abs(step)*1.3)+Math.round(pose*2);
    if(tree){
      for(const side of [-1,1]){
        const k=side*6,foot=k+Math.round(step*side*3);line(c,k,-15,foot,-2,"#292e28",6);
        line(c,k+1,-13,foot+1,-3,"#695b43",3);line(c,foot,-4,foot-4,-1,"#8d805a",2);rect(c,foot-1,-1,8,2,"#48543b");
        const ax=side*6,ay=-32+bob;
        line(c,ax,ay,ax+side*7,ay-9,"#594e3c",3);line(c,ax+side*7,ay-9,ax+side*9,ay-14,"#8d805e",2);
        line(c,ax+side*5,ay-6,ax+side*13,ay-8,"#736b47",2);rect(c,ax+side*10,ay-11,4,3,"#7c9056");
        rect(c,ax+side*8,ay-14,3,2,"#afab6a");
      }
      c.drawImage(timber,-13,-37+bob);
      for(const side of [-1,1]){
        const lift=(b.move==="slam"?8:side===1?10:4)*pose,reach=side===1?Math.sin(swing*Math.PI)*9:0;
        const hx=side*(15+reach),hy=-10-lift+bob;
        line(c,side*11,-23+bob,hx,hy,"#29322c",6);line(c,side*11,-23+bob,hx,hy,"#756445",4);
        line(c,side*12,-21+bob,hx+1,hy-2,"#a28b60",2);rect(c,hx-1,hy,6,4,"#424c3b");
        for(let j=0;j<3;j++)line(c,hx+j*2,hy+2,hx+j*2+side,hy+6-j%2,"#aca17a");
      }
      if(b.phase>1){rect(c,-3,-19+bob,5,2,"#ffd77a");line(c,-2,-18+bob,-5,-12+bob,"#c39052");}
    }else{
      leg(c,-5,0,step,true,"knight");leg(c,3,0,step,false,"knight");c.drawImage(iron,-10,-35+bob);
      if(b.phase>1){poly(c,[-8,-24,-3,-22,2,-18,0,-13,-6,-16],"#703f39");line(c,1,-22,-5,-15,"#ad8561");}
      const angle=b.state==="strike"?(b.move==="spin"?swing*Math.PI*4:-2.3+swing*3.3):.18-pose*2.7;
      axe(c,8,-17+bob-4*pose,angle);
      line(c,3,-23+bob,8,-17+bob-4*pose,"#839094",3);rect(c,7,-18+bob-4*pose,3,3,"#a18a69");
    }
    c.restore();
  }
  const litSprite=canvas(208,150),litContext=litSprite.getContext("2d");
  const bladePoses={
    ground:[[-1.88,.93],[1.32,-1.62],[-2.35,1.18],[-2.64,1.28]],
    aerial:[-2.22,1.42],launch:[1.37,-2.16],slide:[-.53,-.08],plunge:[-.76,1.49]
  };
  function ease(t){const f=clamp(t,0,1);return f*f*(3-2*f);}
  function actor(c,a,type,x,y,t){
    const flash=a.flash>0||a.hurt>.14,king=type==="king" && a.phase>1;
    if(!flash && !king){body(c,a,type,x,y,t);return;}
    // Tint the small assembled sprite once. Filtering its individual pixels,
    // weapon lines and limbs creates hundreds of intermediate rendering layers.
    const q=litContext;
    q.clearRect(0,0,208,150);q.imageSmoothingEnabled=false;
    body(q,a,type,104,108,t);
    q.save();q.globalCompositeOperation="source-atop";
    q.fillStyle=flash?"rgba(255,244,198,.63)":a.phase===3?"rgba(234,177,106,.23)":"rgba(155,102,197,.39)";
    q.fillRect(0,0,208,150);q.restore();
    c.drawImage(litSprite,Math.round(x)-104,Math.round(y)-108);
  }
  function body(c,a,type,x,y,t){
    if(type==="guardian" || type==="executioner"){largeActor(c,a,x,y,t);return;}
    const player=type==="hero",boss=type==="king",gob=type==="goblin",sk=type==="skeleton",arch=type==="archer";
    const img=bodies[type],phase=a.state==="wind"?1-clamp(a.timer/a.duration,0,1):0;
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(a.dir||1,1);
    if(player && a.invuln>0 && a.hurt<=0 && !a.roll && Math.floor(a.invuln*15)%2)c.globalAlpha=.68;
    if(boss)c.scale(1.6,1.6);else if(type==="knight")c.scale(1.12,1.12);
    if(player){
      if(a.dash){c.translate(0,-6);c.rotate(.30*a.dashX*a.dir);c.scale(1.08,.81);}
      else if(a.attack?.kind==="slide"){c.translate(0,-2);c.transform(1,0,-.28,.58,0,0);}
      else if(!a.roll){c.transform(1,0,-.09*a.lean,1-a.airPose*.035,0,0);}
    }
    if(!player && a.state==="wind"){
      if(gob)c.scale(1+phase*.10,1-phase*.19);
      if(arch)c.transform(1,0,phase*.08,1-phase*.06,0,0);
      if(type==="knight")c.rotate(-phase*.11);
    }
    if(player && a.roll>0){c.translate(0,-9);c.rotate((.34-a.roll)/.34*Math.PI*2);c.scale(1,.74);c.translate(0,17);}
    const moving=Math.abs(a.vx)>10,step=a.grounded?(moving?Math.sin(a.stride):.12):clamp(-a.vy/240,-.85,.88);
    const bob=a.grounded?(moving?Math.round(Math.abs(step)*1.5):Math.round(Math.sin(t*3)*.65)):0;
    const base=-(gob?6:9)-img.height+bob;
    leg(c,-4,-1,step,true,type);
    if(player || boss){
      const flow=Math.round(Math.sin(t*7+a.x*.04)*2)-(moving?3:0),cape=boss?5:0;
      poly(c,[-3,base+9,-9,base+12,-11,base+22,-13+flow-cape,-7,-18+flow-cape,-4,-9+flow,-4,-6+flow,-7,-4,-5,2,-14],"#391f2c");
      poly(c,[-5,base+10,-9,base+14,-10,base+22,-15+flow,-6,-10+flow,-7,-5+flow,-10,0,-13],"#873541");
      line(c,-7,base+13,-11+flow,-9,"#b34a47",1);line(c,-5,base+12,-8+flow,-12,"#d3674e");
    }
    leg(c,2,0,step,false,type);
    c.drawImage(img,-Math.floor(img.width*.54),base);
    if(boss && a.phase>1){
      for(let j=0;j<3;j++){
        const fx=-8-j*3,fy=base+12+Math.sin(t*5+j)*3;
        poly(c,[fx,fy,fx-4,fy+2,fx-8,fy-3,fx-6,fy+5,fx-1,fy+8],a.phase===3?"#a16b5d":"#665273");
      }
      if(a.phase===3){
        const lift=Math.round(Math.sin(t*3)*1.5);
        for(let j=0;j<5;j++){const xx=-9+j*4,yy=base-4+Math.abs(2-j)+lift;rect(c,xx,yy,2,4,"#e8c479");rect(c,xx,yy-1,1,1,"#fff1c1");}
        line(c,-2,base+14,3,base+18,"#ffe3a2");line(c,3,base+18,-1,base+23,"#d4a967");
      }
    }
    const gripY=gob?-14:boss?-23:base+15,shoulderX=4;
    let angle=gob?.28:.36,reach=9,handY=gripY+5;
    if(player && a.attack){
      const hit=a.attack,spec=hit.spec,active=hit.time-spec.wind;
      const [wind,finish]=hit.kind==="ground"?bladePoses.ground[hit.index]:bladePoses[hit.kind];
      if(active<0){
        const f=ease(hit.time/spec.wind);angle+=(wind-angle)*f;reach-=5*f;handY-=8*f;
      }else if(active<=spec.active){
        const f=ease(active/(hit.kind==="plunge"?.065:spec.active));angle=wind+(finish-wind)*f;
        reach=4+(hit.kind==="plunge"?1:9)*f;handY=gripY-3+4*f;
      }else{
        const f=ease((active-spec.active)/(spec.total-spec.active-spec.wind));
        angle=finish+(.36-finish)*f;reach=13-4*f;handY=gripY+1+4*f;
      }
    }else if(player && (a.parry || a.fury)){
      angle=a.parry?-1.32:-1.8+a.furyHits%3;reach=11;handY-=5;
    }else if(!player){
      if(a.state==="wind"){angle=-1.1-phase*1.5;reach=4-phase*4;handY-=Math.round(4+phase*6);}
      else if(a.state==="strike"){const f=1-Math.max(0,a.timer/a.duration);angle=a.move==="charge"?-.07:-1.65+f*2.5;reach=11;handY=gripY+1;}
      else if(a.state==="stagger"){angle=1.5;reach=4;}
      else if(a.state==="roar"){angle=-1.4;handY-=8;}
    }
    if(arch){
      const bowX=14,by=gripY+2;
      line(c,7,gripY,bowX,by,"#9f825a",3);
      for(let j=-13;j<14;j++){const bx=bowX+5-Math.round(j*j/26);rect(c,bx,by+j,2,2,"#a77b47");}
      line(c,bowX-2,by-13,bowX-2-phase*8,by,"#c4b995");line(c,bowX-2-phase*8,by,bowX-2,by+13,"#c4b995");
      if(a.state==="wind")line(c,3,by,24,by,"#d4c396");
      line(c,-6,base+11,-12,base+1,"#6b4c39",3);rect(c,-13,base,3,4,"#cabba9");
    }else{
      sword(c,reach,handY,angle,gob?12:boss?29:type==="knight"?28:player?28:22,boss?3:type==="knight"?2.5:1.75,boss);
      line(c,shoulderX,gripY,reach-3,handY+1,sk?"#9a967d":gob?"#749a46":"#374750",sk?3:4);
      line(c,shoulderX,gripY,reach-2,handY,sk?"#d1c6a5":gob?"#9ab15b":"#8c9996",2);
      rect(c,reach-1,handY-1,3,3,sk?"#c9bda0":gob?"#a3af67":"#aa855c");
      if(type==="knight"){
        poly(c,[-9,-25,-2,-24,-1,-14,-5,-9,-10,-14,-11,-22],"#222934");
        poly(c,[-8,-24,-3,-23,-2,-15,-5,-11,-9,-15,-10,-22],"#9b9479");
        poly(c,[-8,-22,-4,-22,-4,-15,-6,-13,-8,-16],"#526474");rect(c,-7,-21,2,7,"#c6ad72");
      }
    }
    if(!player && a.state==="wind" && phase>.45){
      const flash=.5+.5*Math.sin(t*29),cx=arch?16:reach+Math.cos(angle)*19,cy=arch?gripY:handY+Math.sin(angle)*19;
      rect(c,cx-3,cy,7,1,"#ffbf6b");rect(c,cx,cy-3,1,7,"#ffbf6b");if(flash>.35)rect(c,cx-1,cy-1,3,3,"#fff3d3");
    }
    c.restore();
  }
  function flame(c,x,y,t,scale=1,blue=false){
    const beat=Math.floor(t*9)%4,k=[0,2,-1,1][beat],r=scale, colors=blue?["#287186","#56bfcc","#d0f4d0"]:["#aa432d","#f18c3d","#ffe094"];
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(r,r);
    poly(c,[-5,0,-6,-4,-4,-7,-4,-12+k,-1,-8,2,-17-k,3,-10,5,-12,6,-6,5,-2,3,0],colors[0]);
    poly(c,[-3,0,-4,-5,-2,-9,0,-7,2,-13+k,2,-6,4,-7,3,-2,1,0],colors[1]);poly(c,[-2,-1,-2,-4,0,-7+k,2,-3,1,-1],colors[2]);c.restore();
  }
  function glow(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"rgba(255,154,64,0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function forestBank(c,s,rnd){
    const {x,y,w}=s,depth=s.floor?H-y:13;
    c.save();c.beginPath();c.rect(x,y-11,w,depth+21);c.clip();
    rect(c,x,y,w,depth,"#242b29");
    const slate=["#353b38","#3e453f","#494e44","#525447"],lit=["#4b5148","#596052","#626452"];
    for(let row=0;row<(s.floor?5:1);row++){
      let xx=x-(row%2)*13,yy=y+row*11+4;
      while(xx<x+w){
        const bw=12+Math.floor(rnd()*26),bh=7+Math.floor(rnd()*7),shift=Math.floor(rnd()*5),top=yy+shift-2,edge=3+rnd()*5;
        poly(c,[xx,top+3,xx+edge,top,xx+bw-6,top+1,xx+bw-1,top+5,xx+bw-4,top+bh,xx+9,top+bh+2,xx+1,top+bh-2],slate[Math.floor(rnd()*4)]);
        line(c,xx+edge,top,xx+bw-7,top+1,lit[Math.floor(rnd()*3)]);
        line(c,xx+2,top+3,xx+edge,top,"#676a55");
        if(rnd()>.45){line(c,xx+bw*.47,top+1,xx+bw*.43,top+5,"#303833");rect(c,xx+bw*.43,top+5,4,1,"#303833");}
        xx+=bw-1;
      }
    }
    if(s.floor){
      for(let xx=x+9;xx<x+w;xx+=19+rnd()*31){
        let rx=xx,ry=y+1;
        for(let part=0;part<3;part++){const nx=rx+(rnd()-.55)*18,ny=ry+3+rnd()*6;line(c,rx,ry,nx,ny,"#3d362e",2);line(c,rx,ry,nx,ny,"#726549");if(part===1)line(c,nx,ny,nx+6,ny+4,"#5b533e");rx=nx;ry=ny;}
      }
      const shade=c.createLinearGradient(0,y+6,0,H);shade.addColorStop(0,"#101a1a00");shade.addColorStop(1,"#0c151bd9");c.fillStyle=shade;c.fillRect(x,y+5,w,depth);
    }
    for(let xx=x;xx<x+w;){
      const patch=3+Math.floor(rnd()*10),m=2+Math.floor(rnd()*4);
      rect(c,xx,y,patch,m,"#596447");rect(c,xx,y,patch-1,2,"#8d985e");rect(c,xx+1,y+2,patch*.62,m,"#66764e");
      if(rnd()>.6)line(c,xx+2,y+m-1,xx+1,y+m+4,"#4c6547");xx+=patch;
    }
    for(let xx=x;xx<x+w;xx+=2+Math.floor(rnd()*3)){
      const height=1+Math.floor(rnd()*4);line(c,xx,y,xx+Math.floor(rnd()*4)-1,y-height,["#899858","#607e51","#a4aa69"][Math.floor(rnd()*3)]);
    }
    // Fern fronds grow in clumps along the cut bank.
    for(let xx=x+15;xx<x+w-3;xx+=20+rnd()*32){
      for(let b=0;b<4;b++){
        const dx=(b-1.6)*3.2,dy=4+rnd()*6;line(c,xx,y,xx+dx,y-dy,"#647c4d");
        for(let j=1;j<=3;j++){const f=j/4;rect(c,xx+dx*f-2,y-dy*f-1,3,1,b%2?"#78915a":"#536e49");rect(c,xx+dx*f+1,y-dy*f-2,2,1,"#8d9c63");}
      }
    }
    c.restore();
  }
  function terrain(level){
    const out=canvas(level.length,H),c=out.getContext("2d"),rnd=random(level.seed),z=level.index;
    const palettes=[["#1b2428","#323c38","#485042","#60704b","#7e9457","#a6ac66"],["#29282d","#403c3d","#574d43","#78634a","#96815c","#b4a078"],["#222634","#323747","#424958","#576171","#717c87","#a2a28f"]];
    const p=palettes[z];
    for(const s of level.solids){
      const {x,y,w}=s;
      if(z===0){forestBank(c,s,rnd);continue;}
      if(!s.floor && z===1){
        rect(c,x,y,w,4,"#ac865c");rect(c,x,y+3,w,5,"#5b463c");rect(c,x,y+7,w,2,"#2a2627");
        for(let xx=x+3;xx<x+w-2;xx+=13){rect(c,xx,y,1,5,"#554339");rect(c,xx+2,y+1,2,1,"#dac298");}
        for(const xx of [x+8,x+w-12]){rect(c,xx,y+8,5,250-y-8,"#46392f");rect(c,xx,y+8,2,250-y-8,"#7c634c");line(c,xx,y+22,xx+13,y+8,"#735a43",3);}continue;
      }
      const depth=s.floor?H-y:13;rect(c,x,y,w,depth,p[0]);
      for(let yy=y+2;yy<y+depth;yy+=8){
        let xx=x-(Math.floor((yy-y)/8)%2)*11;
        while(xx<x+w){
          const bw=11+Math.floor(rnd()*16),left=Math.max(x,xx),ww=Math.min(x+w,xx+bw-1)-left;
          if(ww>1){rect(c,left,yy,ww,6,p[1+Math.floor(rnd()*2)]);rect(c,left+1,yy,Math.max(1,ww-3),1,p[2]);if(rnd()>.57)rect(c,left+2,yy+1,Math.max(1,ww*.45),1,p[3]);}
          xx+=bw;
        }
      }
      for(let xx=x;xx<x+w;xx+=2){
        const height=1+Math.floor(rnd()*4);rect(c,xx,y,2,height,p[3+Math.floor(rnd()*2)]);if(rnd()>.56)rect(c,xx,y,2,1,p[5]);
        if(z===0 && rnd()>.37)line(c,xx,y,xx+Math.floor(rnd()*5)-2,y-2-Math.floor(rnd()*4),p[3+Math.floor(rnd()*3)]);
      }
      if(!s.floor && z===0){for(let xx=x+3;xx<x+w;xx+=7){const h=rnd()*12;line(c,xx,y+9,xx-2,y+12+h,p[2]);rect(c,xx-2,y+10+h,2,2,p[3]);}}
      if(s.floor){const g=c.createLinearGradient(0,y+6,0,H);g.addColorStop(0,"#10141800");g.addColorStop(1,"#0c111bdc");c.fillStyle=g;c.fillRect(x,y+6,w,H-y-5);}
    }
    return out;
  }
  function prop(c,x,y,kind,z,t,lit){
    c.save();c.translate(Math.round(x),y);
    const stone=["#26333a","#3e5050","#59675f","#92947a"];
    if(kind==="shrine"){
      rect(c,-14,-3,28,3,stone[0]);rect(c,-12,-6,24,3,stone[2]);rect(c,-8,-10,16,5,stone[1]);
      poly(c,[-7,-10,-6,-14,5,-14,9,-10,6,-8,-5,-9],stone[2]);
      line(c,0,-11,3,-43,"#2d3639",3);line(c,1,-14,3,-36,"#bac8bd",2);line(c,-3,-36,8,-35,"#c7a969",3);
      rect(c,3,-43,2,7,"#916e45");rect(c,2,-44,4,2,"#d9b677");
      if(lit){glow(c,0,-13,29,"rgba(255,166,65,.19)");flame(c,-1,-8,t,.79);}
    }else if(kind==="torch"){
      rect(c,-3,-30,6,30,"#353739");rect(c,-2,-28,2,27,"#78644e");rect(c,-5,-32,10,5,"#51555a");rect(c,-6,-33,12,2,"#bda370");
      glow(c,0,-36,34,"rgba(254,157,48,.23)");flame(c,0,-32,t,1);
    }else if(kind==="ruin" || kind==="armor"){
      const h=kind==="armor"?51:34;
      for(let yy=-5;yy>-h;yy-=6){const w=yy<-h+9?10:17;rect(c,-w/2,yy,w,6,stone[0]);rect(c,-w/2,yy,w-2,4,stone[1]);rect(c,-w/2+1,yy,w*.55,1,stone[2]);rect(c,1,yy+1,1,4,stone[0]);}
      rect(c,-12,-4,25,4,stone[1]);rect(c,-10,-6,20,2,stone[2]);if(kind==="armor"){rect(c,-7,-45,15,21,"#642e3b");poly(c,[-7,-24,8,-24,8,-16,1,-20,-7,-16],"#642e3b");rect(c,-1,-44,2,18,"#b59358");}
    }else if(kind==="gate"){
      const brick=(xx,yy,ww)=>{rect(c,xx,yy,ww,7,"#233037");rect(c,xx+1,yy,ww-2,5,"#566060");rect(c,xx+1,yy,ww-3,1,"#8a8b76");};
      for(const xx of [-22,16])for(let yy=-7;yy>=-51;yy-=7)brick(xx,yy,11);
      for(let j=0;j<4;j++){brick(-22+4*j,-55-j*4,11);brick(16-4*j,-55-j*4,11);}
      brick(-4,-69,14);rect(c,-3,-66,12,3,"#a48e62");
      poly(c,[17,-49,24,-49,24,-28,21,-31,17,-28],"#873b3e");
    }else if(kind==="crate"||kind==="cart"){
      const w=kind==="cart"?38:22,h=kind==="cart"?12:20,off=kind==="cart"?8:0;
      rect(c,-w/2,-h-off,w,h,"#382f2b");for(let j=0;j<h-1;j+=4)rect(c,-w/2+1,-h-off+j,w-2,3,j%3?"#79593e":"#5f4939");
      line(c,-w/2+2,-off-2,w/2-3,-h-off+1,"#9c7851",2);rect(c,-w/2,-h-off,3,h,"#a27c54");rect(c,w/2-3,-h-off,3,h,"#896645");
      if(kind==="cart"){for(const k of [-12,11]){rect(c,k-4,-9,9,8,"#26282b");rect(c,k-2,-7,5,4,"#796951");}line(c,18,-15,29,-11,"#79634c",2);}
    }else if(kind==="sign"){rect(c,-2,-25,4,25,"#68513c");poly(c,[-12,-27,7,-27,13,-23,7,-19,-12,-19],"#896d45");rect(c,-10,-25,14,1,"#b59967");line(c,0,-23,7,-23,"#d4c18c");}
    else if(kind==="stump"){poly(c,[-15,0,-10,-4,-8,-17,4,-16,6,-4,16,0],"#473e30");rect(c,-8,-17,13,3,"#8b7854");line(c,-6,-12,-8,-2,"#6b5b40",2);}
    else if(kind==="throne"){rect(c,-22,-4,44,4,stone[1]);rect(c,-15,-57,30,53,"#3e4148");rect(c,-10,-50,20,36,"#6b333e");for(const v of [-16,13]){rect(c,v,-62,3,58,"#8c7754");rect(c,v-2,-65,7,3,"#cfad76");}rect(c,-17,-18,34,5,"#b39461");}
    c.restore();
  }
  function arenaScenery(c,g,cam,t){
    const b=g.boss,L=g.level;
    if(cam+W<L.antechamber-35)return;
    for(const wx of [L.arenaLeft-5,L.length-48]){
      const x=wx-cam;
      if(b.type==="guardian"){
        for(let i=0;i<5;i++){
          const dx=Math.sin(i*2.7)*16;
          line(c,x+dx,250,x+dx*.5,219-i*3,"#303a32",5);line(c,x+dx*.5,222-i*3,x+dx*1.3,207-i*3,"#61714d",3);
          rect(c,x+dx*1.3-2,206-i*3,5,3,"#8a9b5b");
        }
      }else if(b.type==="executioner"){
        rect(c,x-4,164,7,86,"#413a37");rect(c,x-3,164,2,86,"#8b7055");rect(c,x-10,161,29,5,"#73604c");
        for(let i=0;i<25;i+=3)rect(c,x+12,166+i,2,2,"#a49579");
        poly(c,[x-4,173,x+5,173,x+5,208,x,202,x-4,208],"#88433f");
      }else prop(c,x,250,"torch",2,t,true);
    }
    if(g.arena && b.type==="king" && b.phase>=2){
      c.fillStyle=b.phase===3?"rgba(100,31,53,.28)":"rgba(47,32,93,.19)";c.fillRect(0,0,W,H);
      if(b.phase===3)for(let i=0;i<28;i++){
        const x=(i*87.3+Math.sin(t*.8+i)*9)%W,y=250-(i*41+t*(7+i%5))%225;
        rect(c,x,y,1+i%2,2,i%3?"#d19c7a":"#e8c99a");
      }
    }
  }
  function floorMark(c,x,y,width,color,progress){
    c.globalAlpha=.16;rect(c,x-width,y-3,width*2,4,color);c.globalAlpha=.88;
    rect(c,x-width,y-1,width*2,1,color);
    for(const side of [-1,1]){rect(c,x+side*width,y-5,1,6,color);rect(c,x+side*width-side*3,y-3,3,1,color);}
    rect(c,x-width,y-2,width*2*progress,1,color);c.globalAlpha=1;
  }
  function warnings(c,g,cam,t){
    const b=g.boss;if(!g.arena||b.dead)return;
    const x=b.x-cam,y=g.level.ground,wind=b.state==="wind",active=b.state==="strike",f=clamp(1-b.timer/b.duration,0,1);
    if(wind||active){
      if(b.move==="judgment"){
        c.fillStyle=active?"rgba(230,136,104,.24)":"rgba(120,49,71,.13)";c.fillRect(0,0,W,y);
        for(const safe of b.safe){
          const sx=safe-cam;c.fillStyle=active?"rgba(36,134,144,.40)":"rgba(75,168,173,.21)";c.fillRect(sx-30,15,60,y-15);
          floorMark(c,sx,y,30,"#a4f4dc",1);line(c,sx-4,226,sx,230,"#b2f3dd");line(c,sx,230,sx+4,226,"#b2f3dd");
        }
        for(let xx=g.level.arenaLeft;xx<g.level.length;xx+=13)if(!b.safe.some(s=>Math.abs(s-xx)<33)){
          if(active)line(c,xx-cam+7,20,xx-cam,248,"#f1cca1",2);else rect(c,xx-cam,247-f*6,2,3,"#d69a88");
        }
      }else if(wind){
        const color=HK.Boss.unguardable.has(b.move)?"#e99e79":"#eac879";
        const d=HK.Boss.moves[b.move];
        if(b.move==="vault" || b.move==="roots")floorMark(c,b.target-cam,y,b.move==="roots"?18:48,color,f);
        else if(b.move==="blink"){floorMark(c,b.goal-cam,y,20,"#c79fe2",f);rect(c,b.goal-cam-1,y-50,2,45,"#ad8abe");}
        else if(["rush","thrust","riposte"].includes(b.move)){const width=b.move==="rush"?154:80;floorMark(c,x+b.dir*width*.5,y,width*.5,color,f);}
        else if(d.reach>0)floorMark(c,x+(b.move==="spin"?0:b.dir*d.reach*.44),y,b.move==="spin"?d.reach:d.reach*.57,color,f);
        const cx=x+b.dir*12,cy=b.y-b.h-8;
        rect(c,cx-3,cy,7,1,color);rect(c,cx,cy-3,1,7,color);
        if(f>.72)rect(c,cx-1,cy-1,3,3,"#fff4cf");
      }
    }
    for(const h of g.hazards){
      const sx=h.x-cam,armed=h.age>=h.delay,progress=Math.min(1,h.age/h.delay);
      floorMark(c,sx,y,h.width,h.kind==="root"?"#d5bb78":"#ccb1e8",progress);
      if(h.kind==="root"){
        const height=armed?45:3+5*progress;
        for(let n=-1;n<=1;n++){const xx=sx+n*8,tip=xx+n*5;
          poly(c,[xx-4,y,xx-3,y-height*.45,tip,y-height+Math.abs(n)*5,xx+3,y-height*.4,xx+4,y],"#73694a");
          line(c,xx-2,y-2,tip,y-height+3,"#b1aa77",2);
        }
      }else{
        c.save();c.globalAlpha=armed?.76:.22+progress*.21;
        const clone={...b,dir:h.dir,state:armed?"strike":"wind",move:"cut",timer:1-progress,duration:1,flash:0};
        actor(c,clone,"king",sx,y,t);c.restore();
        if(armed)line(c,sx-h.width,y-30,sx+h.width,y-17,"#d8b8ec",2);
      }
    }
  }
  class Art {
    constructor(el) {
      this.c=el.getContext("2d",{alpha:false});this.c.imageSmoothingEnabled=false;
      this.atlas=new Image();this.atlas.src="assets/realms.png";this.floors=levels.map(terrain);
      this.foliage=levels.map(level=>{const rnd=random(87+level.seed);return Array.from({length:Math.floor(level.length/13)},()=>({x:rnd()*level.length,h:3+rnd()*7,n:rnd()*7})).filter(v=>!level.pits.some(([a,b])=>v.x>a && v.x<b));});
    }
    draw(game,motion=true){
      const c=this.c,l=game.level,z=l.index,t=game.time,cam=Math.round(game.camera),p=game.player;
      c.save();c.imageSmoothingEnabled=false;c.fillStyle=["#142d3b","#292b42","#162437"][z];c.fillRect(0,0,W,H);
      if(motion && game.shake>.15)c.translate(Math.round(Math.sin(t*135)*game.shake),Math.round(Math.cos(t*102)*game.shake*.62));
      if(this.atlas.complete && this.atlas.naturalWidth){
        const sh=this.atlas.height/3, sy=Math.round(z*sh)+1;
        c.drawImage(this.atlas,0,sy,this.atlas.width,Math.floor(sh)-2,Math.round(-25-cam*.27),-5,1450,326);
      }
      // Distant motes and thin drifts move more slowly than the ruins and platforms.
      for(let i=0;i<34;i++){
        const mx=((i*89.77-cam*.41+t*(z===0?2.1:1.1))%W+W)%W,my=57+(i*19.77+Math.sin(t*.72+i)*7)%171;
        c.globalAlpha=.18+(1+Math.sin(t*1.4+i))* .22;rect(c,mx,my,i%5?1:2,1,z===0?"#d2da8c":"#e1bd92");
      }c.globalAlpha=1;
      for(const [x,kind] of l.props){const sx=x-cam*.72-100;if(sx>-45 && sx<W+45 && ["ruin","cart","armor"].includes(kind)){c.globalAlpha=.56;prop(c,sx,246,kind,z,t,false);c.globalAlpha=1;}}
      arenaScenery(c,game,cam,t);
      for(const [x,kind] of l.props){if(x-cam>-45 && x-cam<W+45)prop(c,x-cam,250,kind,z,t,x<120||(x>l.antechamber-15?game.bossRetry||game.boss.dead:game.checkpointLit));}
      c.drawImage(this.floors[z],cam,0,W,H,0,0,W,H);
      if(z===0)for(const plant of this.foliage[z]){
        const sx=plant.x-cam;if(sx<0||sx>W)continue;
        const bend=Math.sin(t*2.3+plant.n)*2;
        line(c,sx,251,sx+bend-2,250-plant.h,"#72834d");line(c,sx-2,250,sx-4+bend,247-plant.h*.4,"#536d49");
        if(plant.n>6.2)rect(c,sx+bend-3,249-plant.h,2,2,plant.n>6.6?"#caac79":"#9d859e");
      }
      for(const it of game.items){
        if(game.taken.has(it.id)||it.x-cam<-12||it.x-cam>W+12)continue;
        const x=Math.round(it.x-cam),y=Math.round(it.y+Math.sin(t*3.4+it.x)*2.1);
        if(it.type==="coin"){const w=Math.round(5+3*Math.sin(t*4+it.x));c.drawImage(icons.coin,x-w/2,y-4,w,9);}
        else{rect(c,x-2,y-7,4,3,"#ba9b69");rect(c,x-2,y-4,4,3,"#c3d1bb");rect(c,x-4,y-2,8,7,"#617778");rect(c,x-3,y,6,5,"#b54a4a");rect(c,x-2,y-1,2,3,"#efb197");rect(c,x-2,y+5,4,1,"#959c8b");}
      }
      warnings(c,game,cam,t);
      if(game.bossDead>.36){
        const b=game.boss,progress=(1.15-game.bossDead)/.79;
        c.save();c.globalAlpha=.85*(1-progress);c.translate(Math.round(b.x-cam),b.y);c.rotate(-.8*progress*b.dir);c.scale(1,1-progress*.35);
        actor(c,b,b.type,0,0,t);c.restore();
      }
      for(const e of game.enemies){
        if(e.dead||e.x-cam<-60||e.x-cam>W+60)continue;
        const boss=HK.Boss.isBoss(e);
        this.shadow(e,cam,l,e.w+7);
        c.save();
        if(e.state==="entrance"){
          const intro=e.timer/e.duration;c.globalAlpha=.18+.82*(1-intro);
          c.translate(0,Math.round((e.type==="guardian"?16:-12)*intro*intro));
        }
        if(e.type==="king" && e.phase>1){
          glow(c,e.x-cam,e.y-35,40,e.phase===3?"rgba(222,144,82,.31)":"rgba(148,103,198,.34)");
        }
        actor(c,e,e.type,e.x-cam,e.y,t);c.restore();
        if(e.hp<e.max && !boss){rect(c,e.x-cam-11,e.y-e.h-7,22,3,"#272325");rect(c,e.x-cam-10,e.y-e.h-6,20*e.hp/e.max,1,"#da925f");}
        if(e.state==="roar")this.arc(e.x-cam,e.y-25,24+t*15%26,t*5,t*5+4,"#eabe6d",2);
        if(e.state==="strike" && (e.move==="swipe"||boss && HK.Boss.moves[e.move]?.reach>0)){c.save();c.translate(Math.round(e.x-cam),Math.round(e.y-e.h*.53));c.scale(e.dir,1);const f=1-clamp(e.timer/e.duration,0,1);this.arc(0,0,boss?HK.Boss.moves[e.move].reach:HK.kinds[e.type].range,-1.7+f*2,-1.2+f*2.1,"#dae2d1",2);c.restore();}
      }
      this.shadow(p,cam,l,p.roll?29:23);
      if(p.fury || p.energy===100)glow(c,p.x-cam,p.y-17,p.fury?44:23,"rgba(103,218,216,.27)");
      if(p.parry)this.arc(p.x-cam,p.y-17,20,p.dir===1?-1.35:1.75,p.dir===1?1.35:4.5,"#d2f3df",2);
      if(p.dash){for(let i=1;i<=3;i++){c.globalAlpha=.30/i;actor(c,p,"hero",p.x-cam-i*9*p.dashX,p.y-i*9*p.dashY,t);}c.globalAlpha=1;}
      actor(c,p,"hero",p.x-cam,p.y,t);
      if(p.energy===100 && p.furyReadyAt!==null && t-p.furyReadyAt<1.25){
        const x=clamp(Math.round(p.x-cam),33,W-33),y=Math.max(2,Math.round(p.y-p.h-19));
        c.save();c.globalAlpha=clamp((1.25-(t-p.furyReadyAt))*5,0,1);
        rect(c,x-30,y,60,13,"#12332f");rect(c,x-30,y,60,1,"#a4f5d6");
        c.font="bold 9px monospace";c.textAlign="center";c.fillStyle="#e0ffeb";c.fillText("FURY READY",x,y+10);
        c.restore();
      }
      for(const echo of game.echoes){
        c.save();c.translate(Math.round(echo.x-cam),Math.round(echo.y));c.rotate(echo.angle);c.globalAlpha=Math.min(1,echo.life*7);
        poly(c,[-92,14,-30,3,52,-9,91,-12,32,-1,-64,15],"#8ee1d9");line(c,-76,12,83,-11,"#f0ffe5",2);c.restore();
      }
      if(p.attack && p.attack.swung){
        const a=p.attack,f=(a.time-a.spec.wind)/a.spec.active;
        if(f>=0 && f<=1.35){
          c.save();c.translate(Math.round(p.x-cam),Math.round(p.y-17));c.scale(p.dir,a.index===1?-1:1);
          if(a.kind==="plunge")c.rotate(1.30);
          if(a.kind==="launch")c.scale(1,-1);
          if(a.kind==="slide")c.scale(1,.40);
          const end=-1.8+Math.min(f,1)*2.72,start=end-1.42;
          c.globalAlpha=clamp(1.35-f,0,1);
          this.arc(0,0,a.spec.reach-3,start,end,a.index>=2?"#f4cb79":"#f5f2d5",a.index>=2?4:3);
          this.arc(1,0,a.spec.reach-8,start+.19,end-.07,"#abc9c1",2);
          this.arc(1,1,a.spec.reach-13,start+.52,end-.14,"#7faaa9",1);c.restore();
        }
      }
      for(const b of game.projectiles){
        const x=b.x-cam;if(b.kind==="arrow"){const d=Math.sign(b.vx);line(c,x-d*13,b.y-13*b.vy/Math.abs(b.vx),x,b.y,"#d8bc86");rect(c,x-1,b.y-1,3,2,"#d3dadd");rect(c,x-d*13,b.y-1,4,2,"#ad8066");}
        else if(b.kind==="shade"){line(c,x-b.vx*.085,b.y-b.vy*.085,x,b.y,"#a381be",3);rect(c,x-3,b.y-3,6,6,"#d3abe9");rect(c,x-1,b.y-1,3,3,"#f3e3ed");}
        else {flame(c,x,b.y+5,t*1.5,.9);rect(c,x-8,b.y+4,17,2,"#ffd194");}
      }
      const colors={hit:["#f5de99","#fffcdb","#a78b59"],metal:["#eef5ef","#8ba0a2","#d7c499"],dust:["#79806c","#5b635b","#a39778"],bone:["#b5b19a","#878978","#d3c9b2"],gold:["#e3bf6b","#f7df92","#bf8a4c"],heal:["#9dc77a","#d9daa5","#92ab6b"],hurt:["#ad5d54","#dc8a73","#925049"],ember:["#ebac60","#f2ca89","#d9694b"]};
      for(const b of game.particles){
        c.globalAlpha=Math.min(1,b.life/b.max*2);
        const palette=colors[b.type]||({fury:["#91d5cb","#d9ffff","#7cbbb5"],moss:["#95ad67","#bfaa7a","#647c50"],shade:["#bd98d3","#dfc0e8","#8e78a3"]})[b.type];
        const col=palette[Math.floor(b.seed*3)];rect(c,b.x-cam,b.y,b.size,b.size,col);
        if(b.type==="hit"||b.type==="metal")line(c,b.x-cam,b.y,b.x-cam-b.vx*.028,b.y-b.vy*.027,col);
      }c.globalAlpha=1;
      for(let i=0;i<12;i++){
        const x=((i*153.4-t*(z===0?6:2)-cam*1.13)%(W+8)+W+8)%(W+8)-4;
        const y=(i*35.61+t*(z===0?8:3.2))%265+Math.sin(t+i)*4;
        if(z===0){rect(c,x,y,3,1,i%3?"#a28b52":"#698255");rect(c,x+1,y-1,2,1,"#80915c");}
        else{c.globalAlpha=.55;rect(c,x,y,1,1,"#d0c0a3");c.globalAlpha=1;}
      }
      if(game.boss.state==="entrance" && game.boss.duration>.4){
        const bar=Math.round(6*Math.sin(Math.PI*game.boss.timer/game.boss.duration));rect(c,0,0,W,bar,"#111918");rect(c,0,H-bar,W,bar,"#111918");
      }
      if(game.flash>0 && motion){c.fillStyle="rgba(129,35,34,"+game.flash+")";c.fillRect(0,0,W,H);}
      c.restore();
    }
    arc(x,y,r,a,b,color,width){const c=this.c;let prev=[x+Math.cos(a)*r,y+Math.sin(a)*r*.77];for(let n=1;n<=13;n++){const q=a+(b-a)*n/13,pt=[x+Math.cos(q)*r,y+Math.sin(q)*r*.77];line(c,...prev,...pt,color,width);prev=pt;}}
    shadow(a,cam,level,w){
      let y=Infinity;
      for(const s of level.solids)if(a.x>=s.x && a.x<=s.x+s.w && s.y>=a.y-1)y=Math.min(y,s.y);
      if(!Number.isFinite(y))return;
      const c=this.c,scale=clamp(1-(y-a.y)/140,.25,1);
      c.globalAlpha=.36*scale;rect(c,a.x-cam-w*scale/2,y+1,w*scale,2,"#090e11");c.globalAlpha=1;
    }
  }
  Object.assign(HK,{Art,uiIcon,titleType});
})();
