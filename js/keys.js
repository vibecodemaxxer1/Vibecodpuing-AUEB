"use strict";
(() => {
  // The simulation and touch controls keep using the original logical codes.
  // Translate physical KeyboardEvent.code values only at the keyboard boundary.
  const actions=Object.freeze([
    ["KeyA","Move left"],["KeyD","Move right"],["KeyW","Aim dash up"],
    ["KeyS","Aim down"],["Space","Jump"],["ShiftLeft","Roll / air dash"],
    ["KeyR","Sprint"],["KeyJ","Slash"],["KeyK","Heavy slash"],
    ["KeyF","Parry"],["KeyL","Hollow Fury"]
  ].map(([code,label])=>Object.freeze({code,label})));
  const fixed=new Map([
    ["ArrowLeft","←"],["ArrowRight","→"],["ArrowUp","↑"],["ArrowDown","↓"],["ShiftRight","R Shift"]
  ]);
  // Whitelist gameplay inputs. Menu navigation, function keys and system
  // modifiers must still work when a saved layout is restored.
  const labels=new Map([
    ["Space","Space"],["ShiftLeft","L Shift"],["Minus","-"],["Equal","="],
    ["BracketLeft","["],["BracketRight","]"],["Backslash","\\"],["Semicolon",";"],
    ["Quote","'"],["Backquote","`"],["Comma",","],["Period","."],["Slash","/"],
    ["IntlBackslash","Intl \\"],["IntlRo","Ro"],["IntlYen","¥"]
  ]);
  for(const key of "ABCDEFGHIJKLMNOPQRSTUVWXYZ")labels.set("Key"+key,key);
  for(const digit of "0123456789"){
    labels.set("Digit"+digit,digit);
    labels.set("Numpad"+digit,"Num "+digit);
  }
  const defaults=()=>new Map(actions.map(({code})=>[code,code]));

  HK.Keys=class {
    constructor(){
      this.actions=actions;
      this.layout=defaults();
      try{
        const saved=JSON.parse(localStorage.getItem("hk-keys"));
        if(!saved || typeof saved!=="object")return;
        const keys=actions.map(({code})=>saved[code]??code);
        // Reject corrupt layouts atomically. No action may become unreachable.
        if(keys.every(key=>labels.has(key)) && new Set(keys).size===actions.length){
          actions.forEach(({code},i)=>this.layout.set(code,keys[i]));
        }
      }catch{} // Storage can be disabled for local files or private tabs.
    }
    label(code){
      return fixed.get(code) ?? labels.get(this.layout.get(code)) ?? code;
    }
    resolve(physicalCode){
      if(fixed.has(physicalCode))return physicalCode;
      for(const [code,key] of this.layout)if(key===physicalCode)return code;
      return null;
    }
    bind(code,physicalCode){
      if(!this.layout.has(code))return "Choose an action to change.";
      if(fixed.has(physicalCode))return "Arrow keys and right Shift are fixed.";
      if(!labels.has(physicalCode))return "Use a letter, number, punctuation, Space or left Shift.";
      const other=this.resolve(physicalCode);
      if(other===code)return "";
      if(other)this.layout.set(other,this.layout.get(code));
      this.layout.set(code,physicalCode);
      this.save();
      return "";
    }
    save(){
      try{localStorage.setItem("hk-keys",JSON.stringify(Object.fromEntries(this.layout)));}catch{}
    }
    reset(){
      this.layout=defaults();
      this.save();
    }
  };
})();
