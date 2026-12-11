"use strict";
(() => {
  const {W,H,levels,random,clamp} = HK;
  const canvas = (w,h) => {const a=document.createElement("canvas");a.width=w;a.height=h;return a;};
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function poly(c,points,color){c.fillStyle=color;c.beginPath();c.moveTo(Math.round(points[0]),Math.round(points[1]));for(let i=2;i<points.length;i+=2)c.lineTo(Math.round(points[i]),Math.round(points[i+1]));c.closePath();c.fill();}
  function line(c,x,y,xx,yy,color,size=1){
    if(!Number.isFinite(x+y+xx+yy))return;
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
  // Sword-shrine emblems use the same enamel, gilding and light in every realm.
  const enamel={
    d:"#10202a",b:"#254255",s:"#337780",t:"#5fc7bb",m:"#9fffe0",i:"#effff0",
    r:"#b5623a",g:"#f4a449",y:"#ffcf64",h:"#fff4ae"
  };
  const runeSprites={
    echo:stamp([
      "                smi","        mt     smim","       mit    smimt",
      "      mitt   smimts","     mitt   smimts","    mitt   smimts",
      "   mitt   smimts","  smtt   smimts","  mtt   smimts",
      " tt  h smimts"," s   yh iimts","     ryhimts","      rhyts",
      "      ryhy","     rgr yhyg","    ygr   rg","   hgr",
      "  yyh","  gr"
    ],enamel),
    gale:stamp([
      "                  him","              hhiimts","          hhiimmttss",
      "       hhiimmttsss","     hiimmttss  imt","    himmts  iimmts",
      "   himts immmttss","  himts imttss im","  imts imts  imts",
      " imts imts immts"," its imts tttss"," ts imt  ss",
      " s imt  hyyg","  imt  hy  yg","  mt   yg  rg",
      "  t    rg  yg","  s rgg   yg","     yyyyyg","      rggg"
    ],enamel),
    return:stamp([
      "        hyy","      hhyyyrg","   hhyyrrrgyyyygg"," hhyyrbbsssbbrgyrg",
      " hyrbsstttttssbgrg"," hyrbsttmmmttsbgrg"," hyrbstmimtstsbgrg",
      " hyrbsmiimssssbgrg"," hyrbmiihhhhhbbgrg"," hyrmiihyyyyyhbgrg",
      " hyrbmiihsbbyhbgrg"," hyrbsmiimsbyhbgrg","  hybstmimbyhbbgr",
      "  gyrbstmbyhdbgrg","   hyrbsbyrbbgrg","    hyrbsbbbgrg",
      "     gyrbbbgrg","      gyrbgrg","       gyyrg","        grg"
    ],enamel),
    dive:stamp([
      "         hy","        hygr","         yg","         gr",
      "     hy  yg  hy","      yhyyyyyg","       rggggr","        imts",
      "    t   imts   m","    t   imts   t","  m s   imts   s t",
      "  t     imts     s","  t  t  imts  t","  s  s  imts  s",
      " h      imts      h","  yy    imts    yy"," rgyhg  mtss  ghygr",
      "   rgyh  mt  hygr","      rh im hg"," smttmmhhiihhmttmts",
      " mss   gg  gg   ssm","s     gr    rg     s"
    ],enamel),
    dawn:stamp([
      "         h","         h","    y   hhy   y","     h  yyg  h",
      "      g  g  g","        hhh"," y    hhyyygg    y","  hg hygghggry gh",
      "    hyggghgggry","    hyggiiiggry","   hygghiiihrgry",
      "hhhhyghiiiiihrgyhhh"," y yhgghiiihrgyg y","    hggriiirrgy",
      "    ygrrrhrrrgy","     ygrrhrrgy"," sht  ygyyygg  ths",
      "  imtss grg sstmi","   immmtttttmmmi","     sttmmmtts","        tmt"
    ],enamel),
    eclipse:stamp([
      "         g","         h","        yhy","      ggyhygg",
      "    gyhhyiiyyyg","   ghighhggyyrrg","  ghyygbbdddddrgg",
      "  hygbsbbddddddrg"," hygbttsbdddddddrg"," hybsttbsdddhddddg",
      " yhbstsbbddyhydd r"," yhbstsbdghhihhg"," yhbbsbddddyhydd",
      " hygbsbdddddhddd s","  hygbsbbddddddsts","  ghyggbsbdddsttm",
      "   gyhygggssstmi","    gyhhyyyyymi","      rgggggg","         g"
    ],enamel)
  };
  function runeIcon(el,id){
    const c=el.getContext("2d"),sprite=runeSprites[id];
    c.imageSmoothingEnabled=false;c.clearRect(0,0,el.width,el.height);
    if(!sprite)return;
    glow(c,12,13,12,"rgba(71,220,192,.27)");
    for(const [x,y] of [[2,5],[19,22]]){
      rect(c,x-1,y,3,1,enamel.g);rect(c,x,y-1,1,3,enamel.y);rect(c,x,y,1,1,enamel.h);
    }
    rect(c,5,3,1,1,enamel.y);rect(c,22,18,1,1,enamel.g);
    c.drawImage(sprite,(el.width-sprite.width)>>1,(el.height-sprite.height)>>1);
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
    const active=b.state==="strike",swing=active?1-clamp(b.timer/b.duration,0,1):0;
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale*b.dir,scale);
    const step=Math.abs(b.vx)>6?Math.sin(b.stride*.66):Math.sin(t*1.7)*.15;
    const stun=b.state==="stagger"?ease(b.timer/.25):0,rush=b.move==="rush";
    const bob=Math.round(Math.abs(step)*1.3+pose*2+stun*3);
    if(stun)c.transform(1,0,.19*stun,.9,0,0);
    else if(rush)c.transform(1,0,active?-.21:.12*pose,active?.86:1-.1*pose,0,0);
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
        const slam=b.move==="slam",sweep=b.move==="sweep" && side===1;
        const lift=(slam?22:sweep?12:rush?5:1)*ease(pose/.8);
        const reach=active?(sweep?20*(1-ease(swing)):slam?6:rush?3:0):0;
        const hx=side*(15+reach),hy=-10-lift+bob+(active?(slam?4:sweep?-8*(1-swing):0):0);
        line(c,side*11,-23+bob,hx,hy,"#29322c",6);line(c,side*11,-23+bob,hx,hy,"#756445",4);
        line(c,side*12,-21+bob,hx+1,hy-2,"#a28b60",2);rect(c,hx-1,hy,6,4,"#424c3b");
        for(let j=0;j<3;j++)line(c,hx+j*2,hy+2,hx+j*2+side,hy+6-j%2,"#aca17a");
      }
      if(pose>0 || active){
        const color=b.move==="slam" || b.move==="roots"?"#ff8b67":"#ffdc76";
        rect(c,-3,-31+bob,2,1,color);rect(c,2,-31+bob,2,1,color);
        line(c,-1,-21+bob,-4,-16+bob,color);
      }
      if(b.phase>1){rect(c,-3,-19+bob,5,2,"#ffd77a");line(c,-2,-18+bob,-5,-12+bob,"#c39052");}
    }else{
      leg(c,-5,0,step,true,"knight");leg(c,3,0,step,false,"knight");c.drawImage(iron,-10,-35+bob);
      if(b.phase>1){poly(c,[-8,-24,-3,-22,2,-18,0,-13,-6,-16],"#703f39");line(c,1,-22,-5,-15,"#ad8561");}
      let angle=.18-pose*(rush?.67:b.move==="feint"?1.5:2.7);
      if(active){
        if(b.move==="spin")angle=swing*Math.PI*4;
        else if(b.move==="vault")angle=-2.2+2.55*ease((swing-.58)/.4);
        else if(b.move==="feint")angle=-1.32-.33*swing;
        else angle=rush?-.12:-.18+.48*ease(swing);
      }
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
  function actor(c,a,type,x,y,t,motion=true){
    const flash=motion && (a.flash>0||a.hurt>.14),king=type==="king" && a.phase>1;
    if(!flash && !king){body(c,a,type,x,y,t,motion);return;}
    // Tint the small assembled sprite once. Filtering its individual pixels,
    // weapon lines and limbs creates hundreds of intermediate rendering layers.
    const q=litContext;
    q.clearRect(0,0,208,150);q.imageSmoothingEnabled=false;
    body(q,a,type,104,108,t,motion);
    q.save();q.globalCompositeOperation="source-atop";
    q.fillStyle=flash?"rgba(255,244,198,.63)":a.phase===3?"rgba(234,177,106,.23)":"rgba(155,102,197,.39)";
    q.fillRect(0,0,208,150);q.restore();
    c.drawImage(litSprite,Math.round(x)-104,Math.round(y)-108);
  }
  function body(c,a,type,x,y,t,motion){
    if(type==="guardian" || type==="executioner"){largeActor(c,a,x,y,t);return;}
    const player=type==="hero",boss=type==="king",gob=type==="goblin",sk=type==="skeleton",arch=type==="archer";
    const img=bodies[type],phase=a.state==="wind"?1-clamp(a.timer/a.duration,0,1):0;
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(a.dir||1,1);
    if(player && a.invuln>0 && a.hurt<=0 && !a.roll && !a.fury && !a.parry)c.globalAlpha*=motion ? .82+.15*Math.sin(a.invuln*24) : .8;
    if(boss)c.scale(1.6,1.6);else if(type==="knight")c.scale(1.12,1.12);
    if(player){
      if(a.dash){c.translate(0,-6);c.rotate(.30*a.dashX*a.dir);c.scale(1.08,.81);}
      else if(a.attack?.kind==="slide"){c.translate(0,-2);c.transform(1,0,-.28,.58,0,0);}
      else if(!a.roll){
        const swing=a.attack,weight=swing?.index===3 ? .16 : .08;
        const thrust=swing?(swing.swung?Math.max(0,1-(swing.time-swing.spec.wind)/.2):-swing.time/swing.spec.wind):0;
        c.transform(1,0,-.09*a.lean-weight*thrust,1-a.airPose*.035,0,0);
      }
    }
    if(!player && a.state==="wind"){
      if(gob)c.scale(1+phase*.10,1-phase*.19);
      if(arch)c.transform(1,0,phase*.08,1-phase*.06,0,0);
      if(type==="knight")c.rotate(-phase*.11);
    }
    if(!player && a.state==="stagger")c.rotate(-.16*clamp(a.timer*7,0,1));
    if(player && a.roll>0){c.translate(0,-11);c.rotate((.34-a.roll)/.34*Math.PI*2);c.scale(.79,.68);c.translate(0,16);}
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
    if(player){
      line(c,-4,base+8,-7,base+11,"#ef6a49",2);
      line(c,-3,base+9,2,base+9,"#f49359");
      if(a.ward){
        line(c,0,base+11,5,base+11,"#ffdb72",2);
        line(c,4,base+11,6,base+14,"#fff0b0");
        rect(c,-4,base+17,8,2,"#e6a544");
      }
    }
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
      // The leading edge already connects during hit-stop. Wind up early,
      // then follow through and recover using the simulation's attack clock.
      const contact=hit.kind==="plunge"?1.43:hit.kind==="slide"?-.13:wind*.13;
      if(active<0){
        const f=hit.time/spec.wind,back=ease(f/.68),cut=ease((f-.68)/.32);
        angle+=(wind-angle)*back+(contact-wind)*cut;reach+=-5*back+8*cut;handY+=-8*back+3*cut;
      }else if(active<=spec.active){
        const f=ease(active/(hit.kind==="plunge"?.065:spec.active));angle=contact+(finish-contact)*f;
        reach=hit.kind==="plunge"?5:12+f;handY=gripY+6*f;
        if(hit.landed){angle=1.09-ease(active/.15)*.64;handY=gripY-5;}
      }else{
        const f=ease((active-spec.active)/(spec.total-spec.active-spec.wind));
        angle=finish+(.36-finish)*f;reach=13-4*f;handY=gripY+6-f;
      }
    }else if(player && a.roll){
      angle=-2.28;reach=7;handY=-10;
    }else if(player && (a.parry || a.fury)){
      angle=a.parry?-1.32:-1.8+a.furyHits%3;reach=11;handY-=5;
    }else if(!player){
      if(a.state==="wind"){angle=-1.1-phase*1.5;reach=4-phase*4;handY-=Math.round(4+phase*6);}
      else if(a.state==="strike"){const f=1-Math.max(0,a.timer/a.duration);angle=["rush","pounce","thrust","riposte"].includes(a.move)?-.07:a.move==="guard"?-1.42:-.65+f*1.6;reach=11;handY=gripY+1;}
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
      const heavy=player && a.attack?.index===3;
      if(player && a.grounded && handY+29*Math.sin(angle)>0)angle=Math.asin(-handY/29);
      sword(c,reach,handY,angle,gob?12:boss?29:type==="knight"?28:player?(a.roll?19:28):22,boss||heavy?3:type==="knight"?2.5:1.75,boss||heavy);
      if(player && a.counter>0){
        // Reversal fades down the length of the blade as its window expires.
        const dx=Math.cos(angle),dy=Math.sin(angle),end=4+24*a.counter/3;
        const tx=reach+dx*end,ty=handY+dy*end;
        glow(c,tx,ty,10,"#6bffe4ae");
        line(c,reach+dx*4,handY+dy*4,tx,ty,"#59d9c5",2);
        line(c,reach+dx*4,handY+dy*4,tx,ty,"#ddffea");
        diamond(c,tx,ty,2,"#f1ffdf");
      }
      if(heavy && !a.attack.swung && a.attack.time>a.attack.spec.wind*.36){
        const sx=reach+Math.cos(angle)*26,sy=handY+Math.sin(angle)*26;
        rect(c,sx-3,sy,7,1,"#ffd77e");rect(c,sx,sy-3,1,7,"#fffee6");
      }
      line(c,shoulderX,gripY,reach-3,handY+1,sk?"#9a967d":gob?"#749a46":"#374750",sk?3:4);
      line(c,shoulderX,gripY,reach-2,handY,sk?"#d1c6a5":gob?"#9ab15b":"#8c9996",2);
      rect(c,reach-1,handY-1,3,3,sk?"#c9bda0":gob?"#a3af67":"#aa855c");
      if(type==="knight"){
        const guarding=!a.broken && !["recover","stagger","strike"].includes(a.state);
        c.save();c.translate(guarding?17:5,guarding?0:7);
        poly(c,[-9,-25,-2,-24,-1,-14,-5,-9,-10,-14,-11,-22],"#222934");
        poly(c,[-8,-24,-3,-23,-2,-15,-5,-11,-9,-15,-10,-22],"#9b9479");
        poly(c,[-8,-22,-4,-22,-4,-15,-6,-13,-8,-16],"#526474");rect(c,-7,-21,2,7,"#c6ad72");
        if(guarding){line(c,-3,-23,-2,-15,"#f4d395");rect(c,-7,-20,4,2,"#ffe7a4");}
        if(a.broken){line(c,-9,-22,-4,-19,"#132334",2);line(c,-4,-19,-7,-14,"#132334",2);}
        c.restore();
      }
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
  // The cut-out diamond is shared by the ward stone, the bell and its keepers.
  function diamond(c,x,y,r,color){
    for(let n=-r;n<=r;n++){
      const k=r-Math.abs(n);
      rect(c,x-k,y+n,k*2+1,1,color);
    }
  }
  function objective(c,x,y,t){
    y+=Math.round(Math.sin(t*3+x*.01)*1.5);
    diamond(c,x,y,6,"#291c22");diamond(c,x,y,5,"#ffd478");
    diamond(c,x,y,3,"#62352a");diamond(c,x,y,1,"#fff4bd");
    rect(c,x-7,y,3,1,"#fff1c1");rect(c,x+5,y,3,1,"#fff1c1");
  }
  function missedObjective(c,g,cam,t){
    const seal=g.seal;
    if(!seal)return;
    const behind=seal.bell?.[0]<cam || seal.ids?.some(id=>{
      const e=g.enemies[id];return e && !e.dead && e.x<cam;
    });
    if(!behind)return;
    rect(c,0,168,31,20,"#0a1422c9");objective(c,20,178,t);
    line(c,8,173,3,178,gold,2);line(c,3,178,8,183,gold,2);
  }
  function barrier(c,x,y,t,z){
    if(x<-36 || x>W+36)return;
    c.save();c.translate(x,y);
    const stone=["#42524c","#55433e","#44485c"][z];
    // Narrow streams show that even a double jump cannot clear the seal.
    const light=c.createLinearGradient(0,-y,0,-10);
    light.addColorStop(0,"#e750660a");light.addColorStop(.6,"#c83b5852");light.addColorStop(1,"#ff64509e");
    c.fillStyle=light;c.fillRect(-6,-y,13,y);
    rect(c,-1,-y,3,y,"#fa786985");rect(c,0,-y,1,y,"#ffa277b8");
    for(const dir of [-1,1]){
      for(let i=0;i<8;i++){
        const height=(i*34+t*22+dir*11+250)%250;
        const dx=(3+Math.round(3*Math.sin(height*.075)))*dir;
        rect(c,dx,-height,1,1+i%3,"#ffd097");
      }
      for(let n=0;n<6;n++){
        const xx=(8+(n%2))*dir;
        rect(c,xx-3,-n*7-7,7,8,"#1b2430");rect(c,xx-2,-n*7-6,5,6,stone);
        rect(c,xx-2,-n*7-6,4,1,"#7d7a68");rect(c,xx-2*dir,-n*7-6,1,5,"#c55d57");
      }
      poly(c,[5*dir,-41,15*dir,-41,17*dir,-59,9*dir,-48],"#202630");
      line(c,7*dir,-42,15*dir,-54,"#b48761",2);line(c,7*dir,-42,15*dir,-54,"#ffb868");
      rect(c,dir*10-5,-31,10,2,"#a27e58");
      if(z===0){
        line(c,dir*10,-24,dir*16,-9,"#556442",2);
        rect(c,dir*13-3,-20,6,3,"#7b894a");
      }
    }
    rect(c,-16,-4,33,4,"#252630");rect(c,-14,-5,29,2,"#877258");
    glow(c,0,-53,43,"rgba(245,74,67,.46)");
    const cy=-53+Math.round(Math.sin(t*2)*2);
    diamond(c,0,cy,14,"#411c30");diamond(c,0,cy,12,"#f48764");
    diamond(c,0,cy,10,"#82354a");diamond(c,0,cy,8,"#382232");
    objective(c,0,cy,0);c.restore();
  }
  const bellSprite=stamp([
    "         ddd","        dgggd","        dg gd","         dgd","        hhhhd",
    "      hhyyeeggd","     hyeyyyggbbd","    heyyggggbbbd","    heyygggghbbd",
    "    hyyygggghbbd","    hyyygggghbbd","    hyyyggghbbbd","   hyeeyyyyygggbd",
    "   hygggggghbbbbd","  hyeeyyyyygggggbd"," heeyyyyyygggggbbbd","hyhhhhhbbbbbbbbbbbgd",
    " hbbbbbbbbybbbbbbbd","         egg","         ygb","          b"
  ],{d:"#2b2022",b:"#794234",h:"#b77039",g:"#dc943e",y:"#ffcf64",e:"#fff5c3"});
  function bell(c,x,y,t){
    if(x<-36 || x>W+36)return;
    c.save();c.translate(x,y);
    glow(c,0,-2,32,"rgba(255,191,75,.38)");
    rect(c,-15,-15,31,4,"#3e2d2b");rect(c,-13,-15,27,1,"#e1aa60");
    for(const d of [-1,1]){
      const dx=14*d;
      rect(c,dx-2,-17,5,6,"#77503d");rect(c,dx-2,-17,5,1,"#ebbc6a");
      poly(c,[dx-2,-11,dx+2,-11,dx+2,1,dx,-2,dx-2,0],"#ac4840");
    }
    rect(c,-1,-14,3,6,"#bc8d48");c.drawImage(bellSprite,-10,-10);
    objective(c,0,-26,t);c.restore();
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
  const gold="#ffcf67",danger="#ff8669",arcane="#d7aafd",opening="#95ffe2";
  function floorMark(c,x,y,width,color,progress){
    c.save();
    c.globalAlpha=.2;rect(c,x-width,y-12,width*2,12,color);
    c.globalAlpha=.88;rect(c,x-width-1,y-4,width*2+2,5,"#201a27");
    rect(c,x-width,y-1,width*2,1,color);
    rect(c,x-width*progress,y-3,width*2*progress,2,color);
    for(const side of [-1,1]){
      const end=x+side*width;
      rect(c,end,y-11,1,11,color);line(c,end,y-11,end-4*side,y-7,color);
    }
    c.restore();
  }
  function chevron(c,x,y,color){
    for(const side of [-1,1]){
      line(c,x-1+side*5,y-4,x-1,y+1,"#122830",4);
      line(c,x+side*5,y-4,x,y+1,color,2);
    }
  }
  // Crownfall and the castle's training floor use exactly the same notation.
  function lanes(c,cam,y,left,right,safe,progress,active,motion){
    c.save();c.beginPath();c.rect(left-cam,0,right-left,y+1);c.clip();
    rect(c,0,0,W,y,active&&motion?"#cf633943":"#ac404528");
    for(let xx=left+5;xx<right;xx+=12){
      if(safe.some(s=>Math.abs(s-xx)<=31))continue;
      const x=xx-cam,tip=active?y:y-94+progress*84;
      rect(c,x,y-4,6,3,danger);
      rect(c,x,tip-(active?y:24),2,active?y:24,active?"#ffc289":"#ffa78388");
      if(!active){
        line(c,x-2,tip-2,x+2,tip+2,danger,2);line(c,x-2,tip+2,x+2,tip-2,danger,2);
      }
    }
    for(const center of safe){
      const x=center-cam;
      rect(c,x-30,0,60,y,"#319d9380");
      for(const side of [-1,1])rect(c,x+30*side,0,1,y,"#b2fef5a3");
      floorMark(c,x,y,30,opening,1);
      const tip=y-57+progress*10;
      rect(c,x-2,tip-12,6,11,"#122830");rect(c,x,tip-10,2,11,opening);
      chevron(c,x,tip,opening);
    }
    c.restore();
  }
  function countdown(c,x,y,color,left,ready){
    const gap=7+Math.round(left*11);
    for(const d of [-1,1]){
      rect(c,x+d*gap-3,y-2,7,5,"#221722");
      rect(c,x+d*gap-2,y-1,5,3,color);
    }
    diamond(c,x,y,8,"#1e1922");
    if(color===gold){
      if(ready)glow(c,x,y,19,"rgba(255,201,63,.68)");
      const r=ready?9:5;
      rect(c,x-1,y-r+2,3,2*r-3,color);rect(c,x-r,y,2*r+1,1,color);rect(c,x,y-r,1,2*r+1,color);
      if(ready){diamond(c,x,y,3,"#fffde1");rect(c,x,y-6,1,13,"#fffde1");}
    }else if(color===danger){
      line(c,x-4,y-4,x+3,y+3,color,2);line(c,x+3,y-4,x-4,y+3,color,2);
    }else{
      rect(c,x-1,y-4,3,5,color);rect(c,x-1,y+2,3,2,color);
    }
  }
  function enemyMark(c,g,e,cam,t){
    const boss=HK.Boss.isBoss(e),x=e.x-cam,y=e.y-e.h;
    if(e.hp<e.max && !boss){
      rect(c,x-12,y-7,24,4,"#221925");rect(c,x-11,y-6,Math.max(1,22*e.hp/e.max),2,"#f09a6b");
    }
    // The target marker yields to the timing cue while the enemy attacks.
    const wind=e.state==="wind",strike=e.state==="strike",move=boss && HK.Boss.moves[e.move];
    const advance=e.move==="pounce" || move?.travel>0;
    if(wind || (strike && advance && !e.didHit)){
      const color=boss ? (HK.Boss.unguardable.has(e.move)?danger:move?.reach?gold:arcane) : e.move==="shoot"?arcane:gold;
      // Distant charges hit later than the wind-up. Estimate contact from
      // remaining distance, updating on approach as the player moves.
      let until=wind?e.timer:0;
      if(advance){
        const front=(g.player.x-e.x)*e.dir;
        const speed=boss?e.travel/move.active:248;
        const reach=boss?e.reach:HK.kinds.goblin.range+7;
        until+=Math.max(0,front-reach)/speed;
      }
      const ready=until<=(g.assist ? .215 : .145);
      const left=until/(wind ? e.duration : .48);
      const spark=boss && !g.assist && !advance ? HK.Boss.parryCue(e) : ready;
      countdown(c,x,y-(e.type==="executioner"?42:boss?23:18),color,clamp(left,0,1),spark);
    }else if((boss && HK.Boss.exposed(e)) || e.broken>0){
      chevron(c,x,y-15,opening);chevron(c,x,y-21,opening);
    }else if(g.seal?.ids?.includes(e.id))objective(c,x,y-15,t);
  }
  function warnings(c,g,cam,t,motion){
    const y=g.level.ground,trial=g.trial;
    if(trial)lanes(c,cam,y,trial.left,trial.right,trial.safe,clamp(1-trial.time/trial.duration,0,1),trial.time<=0,motion);
    for(const e of g.enemies){
      if(e.dead||e.state!=="wind")continue;
      if(e.move==="pounce")floorMark(c,e.x-cam+e.dir*41,e.y,54,gold,1-e.timer/e.duration);
      if(e.move==="shoot" && e.aim){
        const x=e.x+e.dir*12,sy=e.y-23,dx=e.aim.x-x,dy=e.aim.y-sy,steps=Math.ceil(Math.hypot(dx,dy)/7);
        for(let i=1;i<steps;i++)rect(c,x-cam+dx*i/steps,sy+dy*i/steps,3,1,"#ffdf95");
        diamond(c,e.aim.x-cam,e.aim.y,3,"#ff945d");diamond(c,e.aim.x-cam,e.aim.y,1,"#fffad9");
      }
    }
    const b=g.boss;if(!g.arena||b.dead)return;
    const wind=b.state==="wind",active=b.state==="strike",f=clamp(1-b.timer/b.duration,0,1);
    if(b.move==="judgment" && (wind||active)){
      lanes(c,cam,y,g.level.arenaLeft,g.level.length,b.safe,f,active,motion);
    }else if(wind||active && b.move==="vault"){
      const color=HK.Boss.isMeleeTell(b)?gold:HK.Boss.unguardable.has(b.move)?danger:arcane;
      const mark=HK.Boss.warning(b);
      if(mark)floorMark(c,mark.x-cam,y,mark.radius,color,active?1:f);
      if(b.move==="blink")rect(c,b.goal-cam-1,y-50,2,45,arcane);
    }
    for(const h of g.hazards){
      const sx=h.x-cam,armed=h.age>=h.delay,progress=Math.min(1,h.age/h.delay);
      floorMark(c,sx,y,h.width,h.kind==="root"?danger:arcane,progress);
      if(h.kind==="root"){
        const height=armed?45:3+5*progress;
        for(let n=-1;n<=1;n++){const xx=sx+n*8,tip=xx+n*5;
          poly(c,[xx-4,y,xx-3,y-height*.45,tip,y-height+Math.abs(n)*5,xx+3,y-height*.4,xx+4,y],"#73694a");
          line(c,xx-2,y-2,tip,y-height+3,"#b1aa77",2);
        }
      }else{
        c.save();c.globalAlpha=armed?.76:.22+progress*.21;
        const clone={...b,dir:h.dir,state:armed?"strike":"wind",move:"cut",timer:1-progress,duration:1,flash:0};
        actor(c,clone,"king",sx,y,t,motion);c.restore();
        if(!armed)countdown(c,sx,y-b.h-13,gold,1-progress,h.delay-h.age<=(g.assist ? .215 : .145));
        if(armed)line(c,sx-h.width,y-30,sx+h.width,y-17,"#d8b8ec",2);
      }
    }
  }
  const palettes={
    hit:["#f5de99","#fffcdb","#a78b59"],metal:["#eef5ef","#8ba0a2","#d7c499"],
    dust:["#79806c","#5b635b","#a39778"],bone:["#b5b19a","#878978","#d3c9b2"],
    gold:["#e3bf6b","#f7df92","#bf8a4c"],heal:["#9dc77a","#d9daa5","#92ab6b"],
    hurt:["#ad5d54","#dc8a73","#925049"],ember:["#ebac60","#f2ca89","#d9694b"],
    fury:["#91d5cb","#d9ffff","#7cbbb5"],moss:["#95ad67","#bfaa7a","#647c50"],
    shade:["#bd98d3","#dfc0e8","#8e78a3"]
  };
  function ring(c,x,y,r,color){
    // Sample at pixel centres so expanding circles keep hard, even edges.
    const radius=Math.round(r);x=Math.round(x);y=Math.round(y);c.fillStyle=color;
    for(let i=0;i<=radius*.71;i++){
      const j=Math.round(Math.sqrt(radius*radius-i*i));
      for(let d=-1;d<=1;d+=2)for(let s=-1;s<=1;s+=2){
        c.fillRect(x+d*i,y+s*j,1,1);c.fillRect(x+d*j,y+s*i,1,1);
      }
    }
  }
  function echoEffect(c,e,cam,motion,runes){
    const pulse=e.kind==="pulse",final=e.beat===4,r=pulse?e.radius:final?154:123;
    const life=clamp(e.life/(pulse?.27:.21),0,1);
    c.save();c.translate(Math.round(e.x-cam),Math.round(e.y));
    c.globalAlpha=life;
    if(pulse){
      ring(c,0,0,r*(motion?1-life*life:1),gold);
      if(motion)ring(c,0,0,r*(.93-life*life*.93),"#ffe9b576");
    }else{
      // Alternating cuts end in a wider cross. Keep the centre transparent
      // so the hero and every target remain visible through the effect.
      const eclipse=final && runes.has("eclipse"),dawn=final && runes.has("dawn");
      if(dawn){
        for(const d of [-1,1]){
          const x=d*18,y=motion?-12-(1-life)*24:-24;
          rect(c,x-4,y-1,9,3,"#a4ffbf");rect(c,x-1,y-4,3,9,"#f2ffd1");
        }
      }
      if(eclipse)ring(c,0,0,r-6,"#d4b8ff");
      c.rotate(e.angle+(eclipse?Math.PI/4:0));
      for(let i=0;i<(final?2:1);i++){
        c.rotate(i*Math.PI/2);
        for(const d of [-1,1]){
          c.save();c.scale(d,d);
          const w=final?6:3;
          if(motion)poly(c,[7,1,25,-w*2,r*.66,-w,r,0,r*.66,w,24,w],eclipse?"#ab73f2aa":"#48d6d877");
          poly(c,[9,0,r*.49,-w,r,0,r*.4,w*.7],eclipse?"#ecceff":final?"#ffdd8a":"#96ffec");
          line(c,17,0,r-10,0,"#f1fffa",final?2:1);c.restore();
        }
      }
    }
    c.restore();
  }
  function projectile(c,b,cam,t){
    const x=b.x-cam;
    if(b.kind==="arrow"){
      const color=b.friendly?opening:gold;
      c.save();c.translate(Math.round(x),Math.round(b.y));c.rotate(Math.atan2(b.vy,b.vx));
      rect(c,-17,-1,18,3,"#1d2027");
      rect(c,-15,0,15,1,color);rect(c,-15,-1,4,3,b.friendly?"#4baaa7":"#c37643");
      poly(c,[-4,-3,2,0,-4,3],color);rect(c,-3,0,4,1,"#fffde8");c.restore();
    }else if(b.kind==="shade"){
      line(c,x-b.vx*.085,b.y-b.vy*.085,x,b.y,"#a381be",3);
      diamond(c,x,b.y,5,"#332144");diamond(c,x,b.y,4,arcane);diamond(c,x,b.y,2,"#fce5ff");
    }else{
      flame(c,x,b.y+5,t*1.5,.9);rect(c,x-8,b.y+4,17,2,"#ffd194");
    }
  }
  class Art {
    constructor(el) {
      this.c=el.getContext("2d",{alpha:false});this.c.imageSmoothingEnabled=false;
      this.atlas=new Image();this.atlas.src="assets/realms.png";this.floors=levels.map(terrain);
      this.foliage=levels.map(level=>{const rnd=random(87+level.seed);return Array.from({length:Math.floor(level.length/13)},()=>({x:rnd()*level.length,h:3+rnd()*7,n:rnd()*7})).filter(v=>!level.pits.some(([a,b])=>v.x>a && v.x<b));});
    }
    draw(game,motion=true){
      const c=this.c,l=game.level,z=l.index,t=motion?game.time:0,cam=Math.round(game.camera),p=game.player;
      c.save();c.imageSmoothingEnabled=false;c.fillStyle=["#142d3b","#292b42","#162437"][z];c.fillRect(0,0,W,H);
      if(motion && game.shake>.15)c.translate(Math.round(Math.sin(t*135)*game.shake),Math.round(Math.cos(t*102)*game.shake*.62));
      if(this.atlas.complete && this.atlas.naturalWidth){
        const sh=this.atlas.height/3, sy=Math.round(z*sh)+1;
        c.drawImage(this.atlas,0,sy,this.atlas.width,Math.floor(sh)-2,Math.max(-725,Math.round(-25-cam*.27)),-5,1450,326);
      }
      // Distant motes and thin drifts move more slowly than the ruins and platforms.
      for(let i=0;i<34;i++){
        const mx=((i*89.77-cam*.41+t*(z===0?2.1:1.1))%W+W)%W,my=57+(i*19.77+Math.sin(t*.72+i)*7)%171;
        c.globalAlpha=.18+(1+Math.sin(t*1.4+i))* .22;rect(c,mx,my,i%5?1:2,1,z===0?"#d2da8c":"#e1bd92");
      }c.globalAlpha=1;
      for(const [x,kind] of l.props){const sx=x-cam*.72-100;if(sx>-45 && sx<W+45 && ["ruin","cart","armor"].includes(kind)){c.globalAlpha=.56;prop(c,sx,246,kind,z,t,false);c.globalAlpha=1;}}
      rect(c,0,0,W,H,"#06102118");
      arenaScenery(c,game,cam,t);
      for(const [x,kind] of l.props){if(x-cam>-45 && x-cam<W+45)prop(c,x-cam,250,kind,z,t,x<120||(x>l.antechamber-15?game.bossRetry||game.boss.dead:game.checkpointLit));}
      c.drawImage(this.floors[z],cam,0,W,H,0,0,W,H);
      if(z===0)for(const plant of this.foliage[z]){
        const sx=plant.x-cam;if(sx<0||sx>W)continue;
        const bend=Math.sin(t*2.3+plant.n)*2;
        line(c,sx,251,sx+bend-2,250-plant.h,"#72834d");line(c,sx-2,250,sx-4+bend,247-plant.h*.4,"#536d49");
        if(plant.n>6.2)rect(c,sx+bend-3,249-plant.h,2,2,plant.n>6.6?"#caac79":"#9d859e");
      }
      if(game.seal){
        const {gate,bell:point}=game.seal;
        barrier(c,gate-cam,l.ground,t,z);
        if(point)bell(c,point[0]-cam,point[1],t);
      }
      for(const it of game.items){
        if(game.taken.has(it.id)||it.x-cam<-12||it.x-cam>W+12)continue;
        const x=Math.round(it.x-cam),y=Math.round(it.y+Math.sin(t*3.4+it.x)*2.1);
        if(it.type==="coin"){const w=motion?Math.round(6+2*Math.sin(t*4+it.x)):8;c.drawImage(icons.coin,Math.round(x-w/2),y-4,w,9);}
        else{glow(c,x,y,15,"rgba(255,123,97,.27)");rect(c,x-2,y-7,4,3,"#ba9b69");rect(c,x-2,y-4,4,3,"#c3d1bb");rect(c,x-4,y-2,8,7,"#617778");rect(c,x-3,y,6,5,"#db5343");rect(c,x-2,y-1,2,3,"#efb197");rect(c,x-2,y+5,4,1,"#959c8b");}
      }
      warnings(c,game,cam,t,motion);
      if(p.fury){
        const r=p.furyHits===4?154:123;
        glow(c,p.x-cam,p.y-17,r,"#22b8be68");
        ring(c,p.x-cam,p.y-17,r,p.furyHits===4?"#ffdb85b0":"#8affdd77");
      }
      if(game.bossDead>.36){
        const b=game.boss,progress=(1.15-game.bossDead)/.79;
        c.save();c.globalAlpha=.85*(1-progress);c.translate(Math.round(b.x-cam),b.y);c.rotate(-.8*progress*b.dir);c.scale(1,1-progress*.35);
        actor(c,b,b.type,0,0,t,motion);c.restore();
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
        actor(c,e,e.type,e.x-cam,e.y,t,motion);c.restore();
        if(e.state==="roar" && motion)this.arc(e.x-cam,e.y-25,24+t*15%26,t*5,t*5+4,"#eabe6d",2);
        if(e.state==="strike" && (e.move==="swipe" || e.move==="pounce" || boss && HK.Boss.moves[e.move]?.reach>0 && e.move!=="vault")){
          c.save();c.translate(Math.round(e.x-cam),Math.round(e.y-e.h*.53));c.scale(e.dir,1);
          if(e.move==="spin" || e.move==="rush")c.scale(1,.48);
          const f=1-clamp(e.timer/e.duration,0,1),r=boss?HK.Boss.moves[e.move].reach:HK.kinds[e.type].range;
          const color=HK.Boss.unguardable.has(e.move)?danger:"#ffdfa0";
          this.arc(0,0,r,-1.1+f*1.6,.15+f*1.1,color,2);
          if(e.move==="spin")this.arc(0,0,r,Math.PI-.9+f,Math.PI+.3+f,color,2);
          c.restore();
        }
        if(e.state==="strike" && e.move==="guard")this.arc(e.x-cam,e.y-27,35,e.dir>0?-1.35:1.75,e.dir>0?1.35:4.5,arcane,3);
      }
      this.shadow(p,cam,l,p.roll?29:23);
      if(p.ward){
        const x=p.x-cam,y=p.y-16;
        glow(c,x,y,27,"rgba(249,183,77,.36)");
        for(const side of [-1,1]){
          const angle=side*Math.PI/2+Math.sin(t*4)*.3;
          this.arc(x,y,25,angle-.48,angle+.48,"#ffd770",1);
          diamond(c,x+Math.cos(angle)*25,y+Math.sin(angle)*19,2,"#fff2be");
        }
      }
      if(p.fury || p.energy===100)glow(c,p.x-cam,p.y-17,p.fury?44:23,"rgba(103,218,216,.27)");
      if(p.parry)this.arc(p.x-cam,p.y-17,20,p.dir===1?-1.35:1.75,p.dir===1?1.35:4.5,"#d2f3df",2);
      if(p.dash && motion){for(let i=1;i<=3;i++){c.globalAlpha=.30/i;actor(c,p,"hero",p.x-cam-i*9*p.dashX,p.y-i*9*p.dashY,t);}c.globalAlpha=1;}
      if((p.dash || p.roll) && game.runes.has("gale")){
        c.save();c.translate(Math.round(p.x-cam),Math.round(p.y-11));
        if(p.dash)c.rotate(Math.atan2(p.dashY,p.dashX));else c.scale(p.dir,1);
        for(let i=0;i<3;i++){
          const y=i*7-7;
          line(c,-26-i*4,y,-6,y,"#6decc7");
          line(c,-12,y,-1,y-2,"#d1fff1");
        }
        c.restore();
      }
      for(const echo of game.echoes)echoEffect(c,echo,cam,motion,game.runes);
      actor(c,p,"hero",p.x-cam,p.y,t,motion);
      if(p.attack && p.attack.swung){
        const a=p.attack,f=(a.time-a.spec.wind)/a.spec.active;
        if(a.landed){
          const progress=clamp((a.time-a.spec.wind)/.16,0,1);
          c.save();c.translate(Math.round(p.x-cam),Math.round(p.y-2));c.scale(1,.27);
          c.globalAlpha=1-progress;this.arc(0,0,a.spec.reach,Math.PI,Math.PI*2,"#ffdf95",3);c.restore();
        }else if(f>=0 && f<=1.35){
          c.save();
          if(p.grounded){c.beginPath();c.rect(0,0,W,p.y+2);c.clip();}
          c.translate(Math.round(p.x-cam),Math.round(p.y-17));c.scale(p.dir,a.index===1?-1:1);
          if(a.kind==="plunge"){c.scale(.48,1);c.rotate(1.30);}
          if(a.kind==="launch")c.scale(1,-1);
          if(a.kind==="slide")c.scale(1,.40);
          const end=.12+Math.min(f,1)*1.12,start=end-1.45;
          c.globalAlpha=clamp(1.35-f,0,1);
          this.arc(0,0,a.spec.reach-3,start,end,a.index>=2?"#f4cb79":"#f5f2d5",a.index>=2?4:3);
          this.arc(1,0,a.spec.reach-8,start+.19,end-.07,"#abc9c1",2);
          this.arc(1,1,a.spec.reach-13,start+.52,end-.14,"#7faaa9",1);c.restore();
        }
      }
      for(const b of game.particles){
        if(!motion && b.seed<.7)continue;
        c.globalAlpha=Math.min(1,b.life/b.max*2);
        const palette=palettes[b.type]||palettes.gold;
        const col=palette[Math.floor(b.seed*3)];rect(c,b.x-cam,b.y,b.size,b.size,col);
        if(b.type==="hit"||b.type==="metal")line(c,b.x-cam,b.y,b.x-cam-b.vx*.028,b.y-b.vy*.027,col);
      }c.globalAlpha=1;
      for(const b of game.projectiles)projectile(c,b,cam,t);
      for(const e of game.enemies){
        if(!e.dead && e.x>cam-20 && e.x<cam+W+20)enemyMark(c,game,e,cam,t);
      }
      missedObjective(c,game,cam,t);
      if(motion)for(let i=0;i<12;i++){
        const x=((i*153.4-t*(z===0?6:2)-cam*1.13)%(W+8)+W+8)%(W+8)-4;
        const y=(i*35.61+t*(z===0?8:3.2))%265+Math.sin(t+i)*4;
        if(z===0){rect(c,x,y,3,1,i%3?"#a28b52":"#698255");rect(c,x+1,y-1,2,1,"#80915c");}
        else{c.globalAlpha=.55;rect(c,x,y,1,1,"#d0c0a3");c.globalAlpha=1;}
      }
      if(motion && game.boss.state==="entrance" && game.boss.duration>.4){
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
  Object.assign(HK,{Art,uiIcon,titleType,runeIcon});
})();
