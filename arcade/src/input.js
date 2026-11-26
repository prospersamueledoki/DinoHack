(() => {
  "use strict";
  const keys = {jump:false,duck:false,fire:false};
  const prevent = new Set(["ArrowUp","ArrowDown"," "]);
  window.addEventListener("keydown",e=>{
    if(prevent.has(e.key))e.preventDefault();
    if(e.key===" "||e.key==="ArrowUp")keys.jump=true;
    if(e.key==="ArrowDown")keys.duck=true;
    if(["f","F","j","J"].includes(e.key))keys.fire=true;
    if(["p","P"].includes(e.key))window.DinoGame?.togglePause();
  });
  window.addEventListener("keyup",e=>{
    if(e.key===" "||e.key==="ArrowUp")keys.jump=false;
    if(e.key==="ArrowDown")keys.duck=false;
    if(["f","F","j","J"].includes(e.key))keys.fire=false;
  });
  function bind(id,key){
    const el=document.getElementById(id);
    el.addEventListener("pointerdown",e=>{e.preventDefault();keys[key]=true;el.setPointerCapture?.(e.pointerId);});
    const release=e=>{e.preventDefault();keys[key]=false;};
    ["pointerup","pointercancel","lostpointercapture"].forEach(type=>el.addEventListener(type,release));
  }
  bind("touchJump","jump");bind("touchDuck","duck");bind("touchFire","fire");
  window.DinoInput={keys};
})();
