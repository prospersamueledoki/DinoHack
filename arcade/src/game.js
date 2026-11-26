(() => {
  "use strict";
  const R=window.DinoRenderer, I=window.DinoInput, {ctx,W,H,palette}=R;
  const $=id=>document.getElementById(id);
  const ui={score:$("score"),best:$("best"),kills:$("kills"),level:$("level"),status:$("gameStatus"),
    overlay:$("overlay"),title:$("overlayTitle"),text:$("overlayText"),start:$("startButton"),pause:$("pauseButton")};
  const ground=H-74;
  let raf=0,last=0,elapsed=0,distance=0,score=0,kills=0,speed=5,spawn=0,fireCooldown=0;
  let mode="ready",obstacles=[],bullets=[],particles=[];
  const player={x:105,y:ground-48,vy:0,w:46,h:48,grounded:true,ducking:false,invulnerable:0};
  let best=Number(localStorage.getItem("dinohack-best")||0);
  ui.best.textContent=String(best).padStart(6,"0");

  function reset(){
    elapsed=0;distance=0;score=0;kills=0;speed=5;spawn=50;fireCooldown=0;
    obstacles=[];bullets=[];particles=[];
    Object.assign(player,{y:ground-48,vy:0,grounded:true,ducking:false,invulnerable:0});
    updateUI();
  }
  function start(){
    cancelAnimationFrame(raf);reset();mode="playing";ui.overlay.classList.add("hidden");
    ui.status.textContent="RUN IN PROGRESS";last=performance.now();raf=requestAnimationFrame(loop);
  }
  function gameOver(){
    mode="over";ui.status.textContent="RUN TERMINATED";
    if(score>best){best=score;localStorage.setItem("dinohack-best",String(best));}
    ui.best.textContent=String(best).padStart(6,"0");
    ui.title.textContent="Run terminated.";
    ui.text.textContent=`You scored ${score} and eliminated ${kills} threats. Ready for another run?`;
    ui.start.textContent="RUN IT BACK →";ui.overlay.classList.remove("hidden");
  }
  function togglePause(){
    if(mode==="playing"){mode="paused";ui.status.textContent="PAUSED";ui.title.textContent="Take a breath.";
      ui.text.textContent="Your run is paused. Jump back in when you're ready.";ui.start.textContent="RESUME →";ui.overlay.classList.remove("hidden");}
    else if(mode==="paused"){mode="playing";ui.overlay.classList.add("hidden");last=performance.now();raf=requestAnimationFrame(loop);}
  }
  function spawnObstacle(){
    const drone=Math.random()<Math.min(.35,.12+(score/12000));
    const h=drone?22:34+Math.random()*16;
    obstacles.push({kind:drone?"drone":"cactus",x:W+25,y:drone?ground-105-Math.random()*35:ground-h,
      w:drone?36:20+Math.random()*13,h,hp:1});
  }
  function burst(x,y,color){
    for(let i=0;i<13;i++)particles.push({x,y,vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6,life:24,color});
  }
  function overlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  function update(dt){
    elapsed+=dt;distance+=speed*dt;score=Math.floor(elapsed*10);
    speed=Math.min(12,5+score/1800);
    const keys=I.keys;
    player.ducking=keys.duck&&player.grounded;
    const ph=player.ducking?25:48;
    if(keys.jump&&player.grounded&&!player.ducking){player.vy=-12.8;player.grounded=false;}
    player.vy+=.62*dt*60;player.y+=player.vy*dt*60;
    if(player.y>=ground-ph){player.y=ground-ph;player.vy=0;player.grounded=true;}
    if(player.invulnerable>0)player.invulnerable-=dt;
    spawn-=dt*60;if(spawn<=0){spawnObstacle();spawn=65+Math.random()*55-(speed-5)*3;}
    const pbox={x:player.x+7,y:player.y+5,w:player.ducking?49:34,h:ph-8};
    for(let i=obstacles.length-1;i>=0;i--){
      const o=obstacles[i];o.x-=speed*dt*60;
      if(overlaps(pbox,o)){gameOver();return;}
      if(o.x+o.w<0)obstacles.splice(i,1);
    }
    if(keys.fire&&fireCooldown<=0){
      bullets.push({x:player.x+43,y:player.y+(player.ducking?12:17),w:19,h:5});
      fireCooldown=.19;
    }
    fireCooldown-=dt;
    for(let i=bullets.length-1;i>=0;i--){
      const b=bullets[i];b.x+=17*dt*60;let hit=false;
      for(let j=obstacles.length-1;j>=0;j--){
        const o=obstacles[j];if(overlaps(b,o)){burst(o.x+o.w/2,o.y+o.h/2,o.kind==="drone"?palette.coral:"#f0b75b");
          obstacles.splice(j,1);kills++;hit=true;break;}
      }
      if(hit||b.x>W+30)bullets.splice(i,1);
    }
    for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.life--;if(p.life<=0)particles.splice(i,1);}
    updateUI();
  }
  function render(){
    R.drawBackground(distance,Math.floor(score/1500)+1);
    obstacles.forEach(R.drawObstacle);bullets.forEach(R.drawBullet);particles.forEach(R.drawParticle);
    if(!(player.invulnerable>0&&Math.floor(elapsed*18)%2===0))R.drawDino(player);
    ctx.fillStyle="#617b86";ctx.font="11px ui-monospace,monospace";ctx.fillText("KEEP MOVING  /  KEEP FIRING",20,25);
  }
  function updateUI(){
    ui.score.textContent=String(score).padStart(6,"0");
    ui.kills.textContent=String(kills).padStart(3,"0");
    const level=Math.min(9,Math.floor(score/1500)+1);
    ui.level.textContent=`0${level} / ${level<3?"LOW":level<6?"MEDIUM":"HIGH"}`;
  }
  function loop(now){
    if(mode!=="playing")return;
    const dt=Math.min(.033,(now-last)/1000||0);last=now;
    update(dt);render();
    if(mode==="playing")raf=requestAnimationFrame(loop);
  }
  ui.start.addEventListener("click",()=>{if(mode==="paused"){mode="playing";ui.overlay.classList.add("hidden");last=performance.now();raf=requestAnimationFrame(loop);}else start();});
  ui.pause.addEventListener("click",togglePause);
  $("touchJump").addEventListener("click",()=>{});
  $("soundToggle").addEventListener("click",()=>{});
  window.addEventListener("blur",()=>{if(mode==="playing")togglePause();});
  window.DinoGame={start,togglePause,getState:()=>({mode,score,kills,best,level:Math.floor(score/1500)+1})};
  reset();render();
})();
