/*
 * DinoHack Mod — DevTools edition
 * Targets compatible web-hosted games exposing Runner.getInstance().
 * Not compatible with protected chrome:// pages or arbitrary Dino clones.
 */
(() => {
  "use strict";

  const VERSION = "0.1.0";
  const existing = window.dinoHack;
  if (existing && existing.version === VERSION && !existing.destroyed) {
    console.info("[DinoHack] Already active. Use dinoHack.destroy() before reinstalling.");
    return;
  }

  const RunnerClass = window.Runner;
  if (!RunnerClass || typeof RunnerClass.getInstance !== "function" ||
      !RunnerClass.prototype || typeof RunnerClass.prototype.update !== "function") {
    console.warn("[DinoHack] Compatible Runner API not found on this page.");
    return;
  }

  const runner = () => RunnerClass.getInstance();
  const proto = RunnerClass.prototype;
  const originalUpdate = proto.update;
  const originalGameOver = proto.gameOver;
  let originalGravity;
  try { originalGravity = runner()?.tRex?.config?.GRAVITY; } catch (_) { originalGravity = undefined; }

  const state = {
    god: false, bot: false, night: false, lowGravity: false, rainbow: false,
    enemiesOn: false, kills: 0, lasers: [], enemies: [], particles: [],
    hue: 0, spawnTick: 0, destroyed: false, ui: null, keyHandler: null
  };

  const style = document.createElement("style");
  style.dataset.dinohack = "style";
  style.textContent = `
    #dinohack-panel{position:fixed;z-index:2147483646;left:50%;bottom:14px;transform:translateX(-50%);
      display:flex;flex-wrap:wrap;gap:6px;max-width:min(94vw,900px);padding:10px;
      color:#f7f8fc;background:rgba(13,18,30,.94);border:1px solid #35435b;border-radius:14px;
      box-shadow:0 12px 36px #0006;font:600 12px/1.2 system-ui,sans-serif;backdrop-filter:blur(12px)}
    #dinohack-panel button{border:1px solid #35435b;border-radius:8px;padding:8px 10px;
      background:#202b40;color:#f7f8fc;font:inherit;cursor:pointer}
    #dinohack-panel button[aria-pressed=true]{background:#b7f36b;color:#14200b;border-color:#b7f36b}
    #dinohack-panel button:focus-visible{outline:2px solid #b7f36b;outline-offset:2px}
    #dinohack-panel .dh-brand{padding:8px 6px;color:#b7f36b}
  `;
  document.documentElement.appendChild(style);

  function spawnBurst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      state.particles.push({x, y, vx:(Math.random()-.5)*7, vy:(Math.random()-.5)*7,
        life:18, color});
    }
  }

  function updateBot(r) {
    if (!state.bot || !r.playing) return;
    const obstacle = r.horizon?.obstacles?.[0];
    if (!obstacle) { r.tRex.setDuck(false); return; }
    const distance = obstacle.xPos - r.tRex.xPos;
    const trigger = Math.max(70, r.currentSpeed * 17);
    if (distance > 0 && distance < trigger) {
      const bird = obstacle.typeConfig?.type === "PTERODACTYL";
      if (bird && obstacle.yPos < 75) r.tRex.setDuck(true);
      else {
        r.tRex.setDuck(false);
        if (!r.tRex.jumping) r.tRex.startJump(r.currentSpeed);
      }
    } else r.tRex.setDuck(false);
  }

  function patchedUpdate(...args) {
    originalUpdate.apply(this, args);
    if (state.destroyed) return;
    const r = runner();
    if (!r?.canvasCtx || !r?.tRex || !r.dimensions) return;
    const ctx = r.canvasCtx;
    updateBot(r);

    if (state.rainbow) {
      state.hue = (state.hue + 3) % 360;
      r.canvas.style.filter = `hue-rotate(${state.hue}deg) saturate(1.7)`;
    } else r.canvas.style.filter = "";

    if (state.enemiesOn && r.playing && ++state.spawnTick > 125) {
      state.spawnTick = 0;
      state.enemies.push({x:r.dimensions.WIDTH+20,y:Math.random()>.5?38:88,w:26,h:18});
    }

    for (let i=state.enemies.length-1;i>=0;i--) {
      const e=state.enemies[i]; e.x -= r.currentSpeed*1.25;
      e.y += Math.sin(e.x*.055)*.7;
      ctx.save(); ctx.fillStyle="#ff5578"; ctx.fillRect(e.x,e.y,e.w,e.h);
      ctx.fillStyle="#fff"; ctx.fillRect(e.x+5,e.y+5,6,5); ctx.restore();
      const t=r.tRex;
      if (!state.god && e.x<t.xPos+t.config.WIDTH-5 && e.x+e.w>t.xPos+5 &&
          e.y<t.yPos+t.config.HEIGHT-5 && e.y+e.h>t.yPos+5) r.gameOver();
      if(e.x < -40) state.enemies.splice(i,1);
    }

    for(let i=state.lasers.length-1;i>=0;i--){
      const l=state.lasers[i]; l.x+=17;
      ctx.save(); ctx.fillStyle="#65eaff"; ctx.shadowColor="#65eaff"; ctx.shadowBlur=12;
      ctx.fillRect(l.x,l.y,19,4); ctx.restore();
      let hit=false;
      const obstacles=r.horizon?.obstacles||[];
      for(let j=obstacles.length-1;j>=0;j--){
        const o=obstacles[j], h=o.typeConfig?.height||30;
        if(l.x+19>o.xPos && l.x<o.xPos+o.width && l.y+4>o.yPos && l.y<o.yPos+h){
          spawnBurst(o.xPos+o.width/2,o.yPos+12,"#ffcf70"); obstacles.splice(j,1);
          state.kills++; hit=true; break;
        }
      }
      if(!hit) for(let j=state.enemies.length-1;j>=0;j--){
        const e=state.enemies[j];
        if(l.x+19>e.x&&l.x<e.x+e.w&&l.y+4>e.y&&l.y<e.y+e.h){
          spawnBurst(e.x+e.w/2,e.y+e.h/2,"#ff5578");state.enemies.splice(j,1);
          state.kills++;hit=true;break;
        }
      }
      if(hit||l.x>r.dimensions.WIDTH+30)state.lasers.splice(i,1);
    }

    for(let i=state.particles.length-1;i>=0;i--){
      const p=state.particles[i];p.x+=p.vx;p.y+=p.vy;p.life--;
      ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,3,3);
      if(p.life<=0)state.particles.splice(i,1);
    }

    if(state.kills){
      ctx.save();ctx.fillStyle="#172033";ctx.font="bold 13px monospace";
      ctx.fillText(`DRONES / OBSTACLES: ${state.kills}`,12,22);ctx.restore();
    }
  }

  function setGod(value) {
    state.god = Boolean(value);
    proto.gameOver = state.god ? function(){ /* intentional god-mode override */ } : originalGameOver;
    sync();
  }
  function setBot(value){state.bot=Boolean(value);if(!state.bot)runner()?.tRex?.setDuck(false);sync();}
  function setEnemies(value){state.enemiesOn=Boolean(value);if(!state.enemiesOn)state.enemies.length=0;sync();}
  function setNight(value){
    state.night=Boolean(value);
    document.documentElement.classList.toggle("dinohack-night",state.night);
    if(state.night){
      if(!document.getElementById("dinohack-night-style")){
        const s=document.createElement("style");s.id="dinohack-night-style";
        s.textContent="html.dinohack-night body{background:#101827!important;color:#eaf0ff}";
        document.head.appendChild(s);
      }
    }
    sync();
  }
  function setLowGravity(value){
    const r=runner(), cfg=r?.tRex?.config;
    if(!cfg)return;
    state.lowGravity=Boolean(value);
    if (originalGravity === undefined) originalGravity = cfg.GRAVITY;
    cfg.GRAVITY=state.lowGravity ? Math.max(.15,(originalGravity||.6)*.45) : originalGravity;
    sync();
  }
  function setRainbow(value){state.rainbow=Boolean(value);if(!state.rainbow){const r=runner();if(r?.canvas)r.canvas.style.filter="";}sync();}
  function shoot(){
    const r=runner();if(!r?.playing||!r.tRex)return;
    state.lasers.push({x:r.tRex.xPos+32,y:r.tRex.yPos+(r.tRex.ducking?25:17)});
  }
  function clear(){
    const r=runner();if(r?.horizon?.obstacles)r.horizon.obstacles.length=0;
    state.enemies.length=0;
  }
  function setSpeed(value=6){const r=runner();if(r?.setSpeed)r.setSpeed(Math.max(1,Math.min(30,Number(value)||6)));}
  function reset(){
    setGod(false);setBot(false);setEnemies(false);setNight(false);setRainbow(false);
    setLowGravity(false);setSpeed(6);state.kills=0;state.lasers.length=0;state.particles.length=0;
  }

  const toggles = [
    ["Enemies","enemiesOn",setEnemies],["God mode","god",setGod],
    ["Autopilot","bot",setBot],["Moon gravity","lowGravity",setLowGravity],
    ["Night","night",setNight],["Rainbow","rainbow",setRainbow]
  ];
  const panel=document.createElement("div");panel.id="dinohack-panel";panel.setAttribute("role","toolbar");
  panel.setAttribute("aria-label","DinoHack controls");
  const brand=document.createElement("span");brand.className="dh-brand";brand.textContent="🦖 DinoHack";panel.appendChild(brand);
  const toggleButtons={};
  function addButton(label,fn,key){
    const b=document.createElement("button");b.type="button";b.textContent=label;
    if(key){b.setAttribute("aria-pressed",String(state[key]));toggleButtons[key]=b;}
    b.addEventListener("click",fn);panel.appendChild(b);
  }
  addButton("🔫 Fire [F]",shoot);
  toggles.forEach(([label,key,fn])=>addButton(label,()=>fn(!state[key]),key));
  addButton("💥 Clear [C]",clear);
  addButton("⚡ Speed 12",()=>setSpeed(12));
  addButton("Reset",reset);
  addButton("Close",()=>api.destroy());
  document.body.appendChild(panel);state.ui=panel;

  function sync(){Object.entries(toggleButtons).forEach(([key,b])=>b.setAttribute("aria-pressed",String(state[key])));}
  function onKey(e){
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    const tag=document.activeElement?.tagName;
    if(["INPUT","TEXTAREA","SELECT"].includes(tag)||document.activeElement?.isContentEditable)return;
    const actions={f:shoot,g:()=>setGod(!state.god),b:()=>setBot(!state.bot),
      e:()=>setEnemies(!state.enemiesOn),n:()=>setNight(!state.night),
      r:()=>setRainbow(!state.rainbow),l:()=>setLowGravity(!state.lowGravity),c:clear};
    const fn=actions[e.key.toLowerCase()];if(fn){e.preventDefault();fn();}
  }
  window.addEventListener("keydown",onKey);

  proto.update=patchedUpdate;
  const api={
    version:VERSION,
    get destroyed(){return state.destroyed;},
    getState(){return {god:state.god,bot:state.bot,night:state.night,lowGravity:state.lowGravity,
      rainbow:state.rainbow,enemiesOn:state.enemiesOn,kills:state.kills};},
    godMode(value=!state.god){setGod(value);},
    autoPlay(value=!state.bot){setBot(value);},
    shoot, toggleEnemies(value=!state.enemiesOn){setEnemies(value);},
    nightMode(value=!state.night){setNight(value);},
    rainbowMode(value=!state.rainbow){setRainbow(value);},
    lowGravity(value=!state.lowGravity){setLowGravity(value);},
    setSpeed,clearObstacles:clear,reset,
    destroy(){
      if(state.destroyed)return;
      reset();state.destroyed=true;
      if(proto.update===patchedUpdate)proto.update=originalUpdate;
      if(proto.gameOver!==originalGameOver)proto.gameOver=originalGameOver;
      window.removeEventListener("keydown",onKey);
      panel.remove();style.remove();document.getElementById("dinohack-night-style")?.remove();
      document.documentElement.classList.remove("dinohack-night");
      const r=runner();if(r?.canvas)r.canvas.style.filter="";
      if(window.dinoHack===api)delete window.dinoHack;
      console.info("[DinoHack] Removed. Reload the game if its state looks unusual.");
    }
  };
  window.dinoHack=api;
  console.info(`%c🦖 DinoHack ${VERSION} loaded — press F to fire`, "color:#9ce85b;font-weight:bold");
})();
